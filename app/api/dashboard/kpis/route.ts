import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const employees = await prisma.employee.findMany({
      where: { status: 'active' },
      include: {
        predictions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
    });

    const total = employees.length;
    if (total === 0) {
      return NextResponse.json({
        totalEmployees: 0,
        attritionRate: 0,
        highRiskEmployees: 0,
        avgSatisfaction: 0,
      });
    }

    const highRisk = employees.filter(
      (e) => e.predictions[0] && e.predictions[0].riskScore >= 70
    ).length;

    const leaveCount = employees.filter(
      (e) => e.predictions[0] && e.predictions[0].prediction === 'Leave'
    ).length;

    const attritionRate = parseFloat(((leaveCount / total) * 100).toFixed(1));

    const totalSatisfaction = employees.reduce((sum, e) => sum + e.jobSatisfaction, 0);
    const avgSatisfaction = parseFloat((totalSatisfaction / total).toFixed(2));

    return NextResponse.json({
      totalEmployees: total,
      attritionRate,
      highRiskEmployees: highRisk,
      avgSatisfaction,
    });
  } catch (error) {
    console.error('Error fetching dashboard KPIs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
