'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  AlertTriangle,
  Smile,
  TrendingUp,
  ArrowRight,
  TrendingDown,
  RefreshCw,
  Building,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

interface KPIState {
  totalEmployees: number;
  attritionRate: number;
  highRiskEmployees: number;
  avgSatisfaction: number;
}

interface ChartState {
  departmentData: any[];
  ageData: any[];
  jobRoleData: any[];
  monthlyTrends: any[];
  riskOverview: any[];
}

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#3b82f6'];
const RISK_COLORS = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
};

export default function DashboardPage() {
  const [kpis, setKpis] = useState<KPIState | null>(null);
  const [charts, setCharts] = useState<ChartState | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [mounted, setMounted] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [kpiRes, chartRes] = await Promise.all([
        fetch('/api/dashboard/kpis'),
        fetch('/api/dashboard/charts'),
      ]);

      if (!kpiRes.ok || !chartRes.ok) {
        throw new Error('Failed to retrieve dashboard analytics');
      }

      const kpiData = await kpiRes.json();
      const chartData = await chartRes.json();

      setKpis(kpiData);
      setCharts(chartData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    fetchData();
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            HR Attrition Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Real-time attrition forecasting, SHAP explainable AI predictions, and retention recommendations.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={fetchData}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151f32] dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center dark:border-red-950/40 dark:bg-red-950/10">
          <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error}</p>
          <button
            onClick={fetchData}
            className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Retry Loading
          </button>
        </div>
      ) : (
        <>
          {/* KPI Dashboard Cards */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Total Headcount */}
            <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800/80 dark:bg-[#151f32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Total Workforce
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
                  <Users size={18} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {kpis?.totalEmployees}
                </span>
                <span className="text-xs font-medium text-slate-400">Active Staff</span>
              </div>
              <div className="mt-2 text-xs text-indigo-500 font-semibold flex items-center gap-1">
                <ShieldCheck size={12} />
                All employee records synced
              </div>
            </div>

            {/* Card 2: Attrition Rate */}
            <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800/80 dark:bg-[#151f32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Attrition Rate
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {kpis?.attritionRate}%
                </span>
                <span className="text-xs font-medium text-slate-400">Predicted Risk</span>
              </div>
              <div className={`mt-2 text-xs font-semibold flex items-center gap-1 ${
                (kpis?.attritionRate || 0) > 20 ? 'text-red-500' : 'text-emerald-500'
              }`}>
                {(kpis?.attritionRate || 0) > 20 ? (
                  <>
                    <TrendingUp size={12} /> Above industry base rate (15%)
                  </>
                ) : (
                  <>
                    <TrendingDown size={12} /> Healthy attrition boundary
                  </>
                )}
              </div>
            </div>

            {/* Card 3: High Risk Employees */}
            <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800/80 dark:bg-[#151f32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  High Attrition Risk
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400">
                  <AlertTriangle size={18} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {kpis?.highRiskEmployees}
                </span>
                <span className="text-xs font-medium text-slate-400">Staff Members</span>
              </div>
              <div className="mt-2 text-xs text-red-500 font-semibold">
                Critical retention focus needed
              </div>
            </div>

            {/* Card 4: Avg Satisfaction */}
            <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-slate-800/80 dark:bg-[#151f32]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Satisfaction Score
                </span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
                  <Smile size={18} />
                </div>
              </div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
                  {kpis?.avgSatisfaction}
                </span>
                <span className="text-xs font-medium text-slate-400">/ 4.0</span>
              </div>
              <div className="mt-2 text-xs text-emerald-500 font-semibold flex items-center gap-1">
                Satisfactory work wellness
              </div>
            </div>
          </div>

          {/* Charts Row 1: Line Chart (Trends) & Pie Chart (Department Attrition) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Left: Trend line */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#151f32] lg:col-span-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Monthly Risk Trends</h3>
              <p className="text-xs text-slate-400">Monthly average predicted employee resignation risk.</p>
              <div className="mt-6 h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts?.monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                    <Line
                      type="monotone"
                      dataKey="avgRisk"
                      name="Average Attrition Risk"
                      stroke="#6366f1"
                      strokeWidth={3}
                      dot={{ r: 4, strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Right: Department Pie Chart */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Risk by Department</h3>
              <p className="text-xs text-slate-400">Total forecasted attrition cases by department.</p>
              <div className="mt-6 h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={charts?.departmentData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="leave"
                    >
                      {charts?.departmentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} Employees`, 'Leave Risk']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              {/* Legends */}
              <div className="mt-4 space-y-2">
                {charts?.departmentData.map((entry, index) => (
                  <div key={entry.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                      <span className="font-medium text-slate-600 dark:text-slate-300">{entry.name}</span>
                    </div>
                    <span className="font-bold text-slate-800 dark:text-white">
                      {entry.leave} <span className="font-normal text-slate-400">({entry.rate}%)</span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Charts Row 2: Bar Chart (Age Comparison) & Bar Chart (Roles Attrition) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Age attrition bar chart */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Attrition Risk by Age</h3>
              <p className="text-xs text-slate-400">Attrition rates across different employee age brackets.</p>
              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts?.ageData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} axisLine={false} style={{ fontSize: '11px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Attrition Rate']} />
                    <Bar dataKey="rate" name="Attrition Rate" fill="#a855f7" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Role attrition list */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800/80 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">High Risk Job Roles</h3>
              <p className="text-xs text-slate-400">Attrition risk sorted by highest average job role rate.</p>
              <div className="mt-6 space-y-4">
                {charts?.jobRoleData.slice(0, 4).map((role) => (
                  <div key={role.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-300">{role.name}</span>
                      <span className="text-slate-900 dark:text-white">{role.rate}% attrition</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${role.rate}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Risk Overview Table */}
          <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800/80 dark:bg-[#151f32]">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5 dark:border-slate-800">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Top Employees At Risk</h3>
                <p className="text-xs text-slate-400">Top 10 staff members evaluated with high attrition risk coefficients.</p>
              </div>
              <Link
                href="/employees"
                className="flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600"
              >
                <span>Full List</span>
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-55 bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/40 dark:text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Employee ID</th>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Department</th>
                    <th className="px-6 py-4">Job Role</th>
                    <th className="px-6 py-4 text-center">Risk Level</th>
                    <th className="px-6 py-4">Risk Score</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {charts?.riskOverview.map((emp) => (
                    <tr
                      key={emp.id}
                      className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/20"
                    >
                      <td className="whitespace-nowrap px-6 py-4.5 font-semibold text-slate-900 dark:text-white">
                        {emp.employeeId}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4.5 font-medium text-slate-700 dark:text-slate-300">
                        {emp.name}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4.5">{emp.department}</td>
                      <td className="whitespace-nowrap px-6 py-4.5">{emp.jobRole}</td>
                      <td className="whitespace-nowrap px-6 py-4.5 text-center">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-2xs font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${RISK_COLORS[emp.riskLevel as keyof typeof RISK_COLORS]}15`,
                            color: RISK_COLORS[emp.riskLevel as keyof typeof RISK_COLORS],
                          }}
                        >
                          {emp.riskLevel}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4.5 font-semibold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-3">
                          <span className="w-8">{emp.riskScore}%</span>
                          <div className="h-1.5 w-24 rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${emp.riskScore}%`,
                                backgroundColor: RISK_COLORS[emp.riskLevel as keyof typeof RISK_COLORS],
                              }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-6 py-4.5">
                        <Link
                          href={`/employees/${emp.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600"
                        >
                          <span>Analyze</span>
                          <ChevronRight size={14} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
