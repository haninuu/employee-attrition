import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const department = searchParams.get('department') || '';
    const jobRole = searchParams.get('jobRole') || '';

    // Build filters
    const where: any = {
      status: 'active',
    };

    if (department) {
      where.department = department;
    }

    if (jobRole) {
      where.jobRole = jobRole;
    }

    // Fetch employees with latest predictions
    const employees = await prisma.employee.findMany({
      where,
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
        total: 0,
        departmentComparison: [],
        satisfactionAnalysis: [],
        incomeAnalysis: [],
        overtimeAnalysis: [],
        workLifeBalanceAnalysis: [],
      });
    }

    // 1. Department Comparison
    const deptStats: Record<string, { count: number; leave: number; totalRisk: number; totalSatisfaction: number }> = {};
    
    // 2. Satisfaction Analysis
    const satStats: Record<number, { count: number; leave: number }> = {
      1: { count: 0, leave: 0 },
      2: { count: 0, leave: 0 },
      3: { count: 0, leave: 0 },
      4: { count: 0, leave: 0 },
    };

    // 3. Income Analysis
    const incomeBrackets = [
      { label: '< $3k', min: 0, max: 2999, count: 0, leave: 0 },
      { label: '$3k - $5k', min: 3000, max: 4999, count: 0, leave: 0 },
      { label: '$5k - $8k', min: 5000, max: 7999, count: 0, leave: 0 },
      { label: '$8k - $12k', min: 8000, max: 11999, count: 0, leave: 0 },
      { label: '$12k+', min: 12000, max: 999999, count: 0, leave: 0 },
    ];

    // 4. Overtime Analysis
    const otStats: Record<string, { count: number; leave: number; totalSatisfaction: number }> = {
      Yes: { count: 0, leave: 0, totalSatisfaction: 0 },
      No: { count: 0, leave: 0, totalSatisfaction: 0 },
    };

    // 5. Work Life Balance Analysis
    const wlbStats: Record<number, { count: number; leave: number }> = {
      1: { count: 0, leave: 0 },
      2: { count: 0, leave: 0 },
      3: { count: 0, leave: 0 },
      4: { count: 0, leave: 0 },
    };

    // Aggregate
    employees.forEach((emp) => {
      const pred = emp.predictions[0];
      const isLeave = pred?.prediction === 'Leave';
      const riskScore = pred?.riskScore || 0;

      // Department
      const dept = emp.department;
      if (!deptStats[dept]) {
        deptStats[dept] = { count: 0, leave: 0, totalRisk: 0, totalSatisfaction: 0 };
      }
      deptStats[dept].count++;
      if (isLeave) deptStats[dept].leave++;
      deptStats[dept].totalRisk += riskScore;
      deptStats[dept].totalSatisfaction += emp.jobSatisfaction;

      // Satisfaction
      const sat = emp.jobSatisfaction;
      if (satStats[sat]) {
        satStats[sat].count++;
        if (isLeave) satStats[sat].leave++;
      }

      // Work Life Balance
      const wlb = emp.workLifeBalance;
      if (wlbStats[wlb]) {
        wlbStats[wlb].count++;
        if (isLeave) wlbStats[wlb].leave++;
      }

      // Income
      const income = emp.monthlyIncome;
      const bracket = incomeBrackets.find((b) => income >= b.min && income <= b.max);
      if (bracket) {
        bracket.count++;
        if (isLeave) bracket.leave++;
      }

      // Overtime
      const ot = emp.overtime;
      if (otStats[ot]) {
        otStats[ot].count++;
        if (isLeave) otStats[ot].leave++;
        otStats[ot].totalSatisfaction += emp.jobSatisfaction;
      }
    });

    const departmentComparison = Object.entries(deptStats).map(([name, stat]) => ({
      department: name,
      count: stat.count,
      rate: parseFloat(((stat.leave / stat.count) * 100).toFixed(1)),
      avgRisk: parseFloat((stat.totalRisk / stat.count).toFixed(1)),
      avgSatisfaction: parseFloat((stat.totalSatisfaction / stat.count).toFixed(2)),
    }));

    const satisfactionAnalysis = Object.entries(satStats).map(([level, stat]) => {
      const labels = ['1 (Very Low)', '2 (Low)', '3 (Medium)', '4 (High)'];
      return {
        level: labels[parseInt(level) - 1],
        count: stat.count,
        rate: stat.count > 0 ? parseFloat(((stat.leave / stat.count) * 100).toFixed(1)) : 0,
      };
    });

    const workLifeBalanceAnalysis = Object.entries(wlbStats).map(([level, stat]) => {
      const labels = ['1 (Poor)', '2 (Fair)', '3 (Good)', '4 (Excellent)'];
      return {
        level: labels[parseInt(level) - 1],
        count: stat.count,
        rate: stat.count > 0 ? parseFloat(((stat.leave / stat.count) * 100).toFixed(1)) : 0,
      };
    });

    const incomeAnalysis = incomeBrackets.map((b) => ({
      bracket: b.label,
      count: b.count,
      rate: b.count > 0 ? parseFloat(((b.leave / b.count) * 100).toFixed(1)) : 0,
    }));

    const overtimeAnalysis = Object.entries(otStats).map(([otStatus, stat]) => ({
      overtime: otStatus === 'Yes' ? 'Overtime Required' : 'No Overtime',
      count: stat.count,
      rate: stat.count > 0 ? parseFloat(((stat.leave / stat.count) * 100).toFixed(1)) : 0,
      avgSatisfaction: stat.count > 0 ? parseFloat((stat.totalSatisfaction / stat.count).toFixed(2)) : 0,
    }));

    return NextResponse.json({
      total,
      departmentComparison,
      satisfactionAnalysis,
      workLifeBalanceAnalysis,
      incomeAnalysis,
      overtimeAnalysis,
    });
  } catch (error) {
    console.error('Error fetching analytics details:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
