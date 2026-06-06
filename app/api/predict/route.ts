import { NextResponse } from 'next/server';
import { predictAttrition, EmployeeInput } from '@/lib/ml';
import { prisma } from '@/lib/prisma';

export async function POST(req: Request) {
  try {
    const data = await req.json();
    const userId = req.headers.get('x-user-id') || undefined;

    const {
      age,
      department,
      jobRole,
      monthlyIncome,
      jobSatisfaction,
      overtime,
      distanceFromHome,
      yearsAtCompany,
      workLifeBalance,
    } = data;

    // Validate inputs
    if (
      age === undefined ||
      !department ||
      !jobRole ||
      monthlyIncome === undefined ||
      jobSatisfaction === undefined ||
      !overtime ||
      distanceFromHome === undefined ||
      yearsAtCompany === undefined ||
      workLifeBalance === undefined
    ) {
      return NextResponse.json({ error: 'Missing parameters for prediction' }, { status: 400 });
    }

    const mlInput: EmployeeInput = {
      age: parseInt(age, 10),
      department: department,
      jobRole,
      monthlyIncome: parseFloat(monthlyIncome),
      jobSatisfaction: parseInt(jobSatisfaction, 10),
      overtime: overtime,
      distanceFromHome: parseFloat(distanceFromHome),
      yearsAtCompany: parseInt(yearsAtCompany, 10),
      workLifeBalance: parseInt(workLifeBalance, 10),
    };

    const result = predictAttrition(mlInput);

    // Save this prediction as a standalone audit/log prediction
    await prisma.prediction.create({
      data: {
        prediction: result.prediction,
        probability: result.probability,
        riskLevel: result.riskLevel,
        riskScore: result.riskScore,
        shapValues: JSON.stringify(result.shapValues),
        topRiskFactors: JSON.stringify(result.topRiskFactors),
        topRetentionFactors: JSON.stringify(result.topRetentionFactors),
        recommendations: JSON.stringify(result.recommendations),
        inputData: JSON.stringify(mlInput),
        createdBy: userId,
      },
    });

    // Create Audit Log
    await prisma.auditLog.create({
      data: {
        userId: userId,
        action: 'SANDBOX_PREDICTION',
        resourceType: 'prediction',
        details: `Ran what-if prediction: Risk=${result.riskScore}% (${result.riskLevel} Risk)`,
      },
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error running sandbox prediction:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
