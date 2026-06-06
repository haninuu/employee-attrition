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
        reportDate: new Date().toISOString(),
        summary: { totalEmployees: 0, overallRiskRate: 0, highRiskCount: 0 },
        highRiskList: [],
        departmentSummary: [],
        recommendations: [],
      });
    }

    const highRiskEmployees = employees
      .filter((e) => e.predictions[0] && e.predictions[0].riskScore >= 70)
      .map((e) => {
        const pred = e.predictions[0];
        return {
          employeeId: e.employeeId,
          name: e.name,
          department: e.department,
          jobRole: e.jobRole,
          riskScore: pred.riskScore,
          topRiskFactors: pred.topRiskFactors ? JSON.parse(pred.topRiskFactors) : [],
          recommendations: pred.recommendations ? JSON.parse(pred.recommendations) : [],
        };
      });

    const leaveCount = employees.filter(
      (e) => e.predictions[0] && e.predictions[0].prediction === 'Leave'
    ).length;

    const overallRiskRate = parseFloat(((leaveCount / total) * 100).toFixed(1));

    // Department Breakdown
    const deptStats: Record<string, { count: number; leave: number; sumRisk: number }> = {};
    employees.forEach((emp) => {
      const pred = emp.predictions[0];
      const isLeave = pred?.prediction === 'Leave';
      const risk = pred?.riskScore || 0;

      if (!deptStats[emp.department]) {
        deptStats[emp.department] = { count: 0, leave: 0, sumRisk: 0 };
      }
      deptStats[emp.department].count++;
      if (isLeave) deptStats[emp.department].leave++;
      deptStats[emp.department].sumRisk += risk;
    });

    const departmentSummary = Object.entries(deptStats).map(([dept, stat]) => ({
      department: dept,
      headcount: stat.count,
      predictedAttritionCount: stat.leave,
      attritionRate: parseFloat(((stat.leave / stat.count) * 100).toFixed(1)),
      avgRiskScore: parseFloat((stat.sumRisk / stat.count).toFixed(1)),
    }));

    // Collect all recommendations from high risk employees and group them
    const recCounts: Record<string, number> = {};
    highRiskEmployees.forEach((emp) => {
      emp.recommendations.forEach((rec: string) => {
        recCounts[rec] = (recCounts[rec] || 0) + 1;
      });
    });

    const executiveRecommendations = Object.entries(recCounts)
      .map(([rec, count]) => ({
        recommendation: rec,
        affectedEmployeesCount: count,
        priority: count > 3 ? 'High' : count > 1 ? 'Medium' : 'Low',
      }))
      .sort((a, b) => b.affectedEmployeesCount - a.affectedEmployeesCount);

    return NextResponse.json({
      reportDate: new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      summary: {
        totalEmployees: total,
        overallRiskRate,
        highRiskCount: highRiskEmployees.length,
        averageJobSatisfaction: parseFloat(
          (employees.reduce((sum, e) => sum + e.jobSatisfaction, 0) / total).toFixed(2)
        ),
      },
      highRiskList: highRiskEmployees,
      departmentSummary,
      recommendations: executiveRecommendations,
    });
  } catch (error) {
    console.error('Error generating report data:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
