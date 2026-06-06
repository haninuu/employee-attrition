import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { predictAttrition, EmployeeInput } from '@/lib/ml';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;

    const employee = await prisma.employee.findUnique({
      where: { id },
      include: {
        predictions: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!employee || employee.status === 'inactive') {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const latestPrediction = employee.predictions[0];
    let parsedPrediction = null;

    if (latestPrediction) {
      parsedPrediction = {
        ...latestPrediction,
        shapValues: latestPrediction.shapValues ? JSON.parse(latestPrediction.shapValues) : [],
        topRiskFactors: latestPrediction.topRiskFactors ? JSON.parse(latestPrediction.topRiskFactors) : [],
        topRetentionFactors: latestPrediction.topRetentionFactors ? JSON.parse(latestPrediction.topRetentionFactors) : [],
        recommendations: latestPrediction.recommendations ? JSON.parse(latestPrediction.recommendations) : [],
      };
    }

    return NextResponse.json({
      employee,
      latestPrediction: parsedPrediction,
      predictionHistory: employee.predictions,
    });
  } catch (error) {
    console.error('Error fetching employee details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const data = await req.json();
    const updaterId = req.headers.get('x-user-id') || undefined;

    const employeeExists = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employeeExists || employeeExists.status === 'inactive') {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    // Extract fields
    const {
      name,
      age,
      department,
      jobRole,
      monthlyIncome,
      jobSatisfaction,
      workLifeBalance,
      yearsAtCompany,
      distanceFromHome,
      overtime,
      maritalStatus,
      education,
      numCompaniesWorked,
      totalWorkingYears,
      trainingTimesLastYear,
      yearsSinceLastPromotion,
      yearsWithCurrManager,
    } = data;

    // Update Employee record
    const updatedEmployee = await prisma.employee.update({
      where: { id },
      data: {
        name,
        age: age ? parseInt(age, 10) : undefined,
        department,
        jobRole,
        monthlyIncome: monthlyIncome ? parseFloat(monthlyIncome) : undefined,
        jobSatisfaction: jobSatisfaction ? parseInt(jobSatisfaction, 10) : undefined,
        workLifeBalance: workLifeBalance ? parseInt(workLifeBalance, 10) : undefined,
        yearsAtCompany: yearsAtCompany ? parseInt(yearsAtCompany, 10) : undefined,
        distanceFromHome: distanceFromHome ? parseFloat(distanceFromHome) : undefined,
        overtime,
        maritalStatus,
        education: education ? parseInt(education, 10) : undefined,
        numCompaniesWorked: numCompaniesWorked ? parseInt(numCompaniesWorked, 10) : undefined,
        totalWorkingYears: totalWorkingYears ? parseInt(totalWorkingYears, 10) : undefined,
        trainingTimesLastYear: trainingTimesLastYear ? parseInt(trainingTimesLastYear, 10) : undefined,
        yearsSinceLastPromotion: yearsSinceLastPromotion ? parseInt(yearsSinceLastPromotion, 10) : undefined,
        yearsWithCurrManager: yearsWithCurrManager ? parseInt(yearsWithCurrManager, 10) : undefined,
      },
    });

    // Re-run Attrition Prediction with updated details
    const mlInput: EmployeeInput = {
      age: updatedEmployee.age,
      department: updatedEmployee.department as any,
      jobRole: updatedEmployee.jobRole,
      monthlyIncome: updatedEmployee.monthlyIncome,
      jobSatisfaction: updatedEmployee.jobSatisfaction,
      overtime: updatedEmployee.overtime as any,
      distanceFromHome: updatedEmployee.distanceFromHome,
      yearsAtCompany: updatedEmployee.yearsAtCompany,
      workLifeBalance: updatedEmployee.workLifeBalance,
    };

    const predResult = predictAttrition(mlInput);

    // Save New Prediction
    const newPrediction = await prisma.prediction.create({
      data: {
        employeeId: updatedEmployee.id,
        prediction: predResult.prediction,
        probability: predResult.probability,
        riskLevel: predResult.riskLevel,
        riskScore: predResult.riskScore,
        shapValues: JSON.stringify(predResult.shapValues),
        topRiskFactors: JSON.stringify(predResult.topRiskFactors),
        topRetentionFactors: JSON.stringify(predResult.topRetentionFactors),
        recommendations: JSON.stringify(predResult.recommendations),
        inputData: JSON.stringify(mlInput),
        createdBy: updaterId,
      },
    });

    // Log Action
    await prisma.auditLog.create({
      data: {
        userId: updaterId,
        action: 'EMPLOYEE_UPDATE',
        resourceType: 'employee',
        resourceId: id,
        details: `Updated employee ${updatedEmployee.name}. Recalculated risk score to ${predResult.riskScore}%`,
      },
    });

    return NextResponse.json({
      message: 'Employee updated and re-analyzed successfully',
      employee: updatedEmployee,
      prediction: {
        ...newPrediction,
        shapValues: predResult.shapValues,
        topRiskFactors: predResult.topRiskFactors,
        topRetentionFactors: predResult.topRetentionFactors,
        recommendations: predResult.recommendations,
      },
    });
  } catch (error) {
    console.error('Error updating employee:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const deleterId = req.headers.get('x-user-id') || undefined;

    const employee = await prisma.employee.findUnique({
      where: { id },
    });

    if (!employee || employee.status === 'inactive') {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    // Soft delete by setting status to inactive
    await prisma.employee.update({
      where: { id },
      data: { status: 'inactive' },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: deleterId,
        action: 'EMPLOYEE_DELETE',
        resourceType: 'employee',
        resourceId: id,
        details: `Soft deleted employee ${employee.name} (${employee.employeeId})`,
      },
    });

    return NextResponse.json({ message: 'Employee soft-deleted successfully' });
  } catch (error) {
    console.error('Error deleting employee:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
