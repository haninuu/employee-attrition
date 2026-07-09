import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { predictAttrition, EmployeeInput } from '@/lib/ml';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const department = searchParams.get('department') || '';
    const jobRole = searchParams.get('jobRole') || '';
    const riskLevel = searchParams.get('riskLevel') || '';
    const sortField = searchParams.get('sortField') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '10', 10);

    const skip = (page - 1) * limit;

    // Build the query where clause
    const where: any = {
      status: 'active',
    };

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { employeeId: { contains: search } },
      ];
    }

    if (department) {
      where.department = department;
    }

    if (jobRole) {
      where.jobRole = jobRole;
    }

    if (riskLevel) {
      where.predictions = {
        some: {
          riskLevel: riskLevel,
        },
      };
    }

    // Determine sorting
    let orderBy: any = {};
    if (sortField === 'riskScore' || sortField === 'prediction') {
      orderBy = {
        predictions: {
          _count: 'desc', // Fallback, ordering by relation is tricky
        },
      };
    } else {
      orderBy[sortField] = sortOrder;
    }

    // Fetch employees
    const employeesRaw = await prisma.employee.findMany({
      where,
      include: {
        predictions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: sortField !== 'riskScore' && sortField !== 'prediction' ? orderBy : undefined,
    });

    // Map predictions to make sorting simpler in JS for custom fields if requested
    const employees = employeesRaw.map((emp) => {
      const pred = emp.predictions[0];
      return {
        id: emp.id,
        employeeId: emp.employeeId,
        name: emp.name,
        age: emp.age,
        department: emp.department,
        jobRole: emp.jobRole,
        monthlyIncome: emp.monthlyIncome,
        jobSatisfaction: emp.jobSatisfaction,
        workLifeBalance: emp.workLifeBalance,
        yearsAtCompany: emp.yearsAtCompany,
        distanceFromHome: emp.distanceFromHome,
        overtime: emp.overtime,
        status: emp.status,
        createdAt: emp.createdAt,
        riskScore: pred ? pred.riskScore : 0,
        riskLevel: pred ? pred.riskLevel : 'Low',
        prediction: pred ? pred.prediction : 'Stay',
      };
    });

    // Handle relation sorting in JS
    if (sortField === 'riskScore') {
      employees.sort((a, b) =>
        sortOrder === 'asc' ? a.riskScore - b.riskScore : b.riskScore - a.riskScore
      );
    } else if (sortField === 'prediction') {
      employees.sort((a, b) =>
        sortOrder === 'asc'
          ? a.prediction.localeCompare(b.prediction)
          : b.prediction.localeCompare(a.prediction)
      );
    }

    // Apply pagination in memory after sorting
    const total = employees.length;
    const paginatedEmployees = employees.slice(skip, skip + limit);

    return NextResponse.json({
      employees: paginatedEmployees,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching employees:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const creatorId = req.headers.get('x-user-id') || undefined;

    // Validate fields
    const {
      employeeId,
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

    if (!employeeId || !name || !age || !department || !jobRole || !monthlyIncome || !jobSatisfaction || !workLifeBalance || !yearsAtCompany || !distanceFromHome || !overtime) {
      return NextResponse.json({ error: 'Missing required employee fields' }, { status: 400 });
    }

    // Check if employeeId is unique
    const existingEmployee = await prisma.employee.findUnique({
      where: { employeeId },
    });

    if (existingEmployee) {
      return NextResponse.json({ error: `Employee ID ${employeeId} already exists.` }, { status: 400 });
    }

    // 1. Create the employee
    const employee = await prisma.employee.create({
      data: {
        employeeId,
        name,
        age: parseInt(age, 10),
        department,
        jobRole,
        monthlyIncome: parseFloat(monthlyIncome),
        jobSatisfaction: parseInt(jobSatisfaction, 10),
        workLifeBalance: parseInt(workLifeBalance, 10),
        yearsAtCompany: parseInt(yearsAtCompany, 10),
        distanceFromHome: parseFloat(distanceFromHome),
        overtime,
        maritalStatus: maritalStatus || 'Single',
        education: education ? parseInt(education, 10) : 3,
        numCompaniesWorked: numCompaniesWorked ? parseInt(numCompaniesWorked, 10) : 1,
        totalWorkingYears: totalWorkingYears ? parseInt(totalWorkingYears, 10) : parseInt(yearsAtCompany, 10),
        trainingTimesLastYear: trainingTimesLastYear ? parseInt(trainingTimesLastYear, 10) : 2,
        yearsSinceLastPromotion: yearsSinceLastPromotion ? parseInt(yearsSinceLastPromotion, 10) : 0,
        yearsWithCurrManager: yearsWithCurrManager ? parseInt(yearsWithCurrManager, 10) : 0,
        status: 'active',
      },
    });

    // 2. Perform ML Prediction
    const mlInput: EmployeeInput = {
      age: employee.age,
      department: employee.department as any,
      jobRole: employee.jobRole,
      monthlyIncome: employee.monthlyIncome,
      jobSatisfaction: employee.jobSatisfaction,
      overtime: employee.overtime as any,
      distanceFromHome: employee.distanceFromHome,
      yearsAtCompany: employee.yearsAtCompany,
      workLifeBalance: employee.workLifeBalance,
    };

    const predResult = predictAttrition(mlInput);

    // 3. Save Prediction
    const prediction = await prisma.prediction.create({
      data: {
        employeeId: employee.id,
        prediction: predResult.prediction,
        probability: predResult.probability,
        riskLevel: predResult.riskLevel,
        riskScore: predResult.riskScore,
        shapValues: JSON.stringify(predResult.shapValues),
        topRiskFactors: JSON.stringify(predResult.topRiskFactors),
        topRetentionFactors: JSON.stringify(predResult.topRetentionFactors),
        recommendations: JSON.stringify(predResult.recommendations),
        inputData: JSON.stringify(mlInput),
        createdBy: creatorId,
      },
    });

    // 4. Log Action
    await prisma.auditLog.create({
      data: {
        userId: creatorId,
        action: 'EMPLOYEE_CREATE',
        resourceType: 'employee',
        resourceId: employee.id,
        details: `Created employee ${name} (${employeeId}) and calculated attrition risk score (${predResult.riskScore}%)`,
      },
    });

    return NextResponse.json({
      message: 'Employee created and analyzed successfully',
      employee,
      prediction,
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating employee:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
