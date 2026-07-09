'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts';
import {
  SlidersHorizontal,
  TrendingUp,
  Award,
  DollarSign,
  Clock,
  Briefcase,
  Smile,
  ShieldAlert,
} from 'lucide-react';

interface DepartmentStat {
  department: string;
  count: number;
  rate: number;
  avgRisk: number;
  avgSatisfaction: number;
}

interface SatisfactionStat {
  level: string;
  count: number;
  rate: number;
}

interface WorkLifeBalanceStat {
  level: string;
  count: number;
  rate: number;
}

interface IncomeStat {
  bracket: string;
  count: number;
  rate: number;
}

interface OvertimeStat {
  overtime: string;
  count: number;
  rate: number;
  avgSatisfaction: number;
}

interface AnalyticsData {
  total: number;
  departmentComparison: DepartmentStat[];
  satisfactionAnalysis: SatisfactionStat[];
  workLifeBalanceAnalysis: WorkLifeBalanceStat[];
  incomeAnalysis: IncomeStat[];
  overtimeAnalysis: OvertimeStat[];
}

const DEPARTMENTS = ['Sales', 'Research & Development', 'Human Resources'];
const JOB_ROLES = [
  'Sales Representative',
  'Sales Executive',
  'Research Scientist',
  'Laboratory Technician',
  'Manufacturing Director',
  'Research Director',
  'Healthcare Representative',
  'Manager',
  'Human Resources',
];

const COLORS = ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#3b82f6'];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedRole, setSelectedRole] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedDept) params.append('department', selectedDept);
      if (selectedRole) params.append('jobRole', selectedRole);

      const response = await fetch(`/api/analytics?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to retrieve analytics details');
      }

      const resData = await response.json();
      setData(resData);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [selectedDept, selectedRole]);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Workforce Trend Analytics
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Correlative dashboards mapping employee attrition against compensation, satisfaction, overtime, and work-life balance.
        </p>
      </div>

      {/* Filter Row */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            <SlidersHorizontal size={14} />
            <span>Filters</span>
          </div>

          <div className="w-full sm:w-56">
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-56">
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300"
            >
              <option value="">All Job Roles</option>
              {JOB_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : !data || data.total === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-16 text-center dark:border-slate-800 dark:bg-[#151f32]">
          <p className="text-sm font-semibold text-slate-400">No active employees found matching these filters.</p>
        </div>
      ) : (
        <>
          {/* Main Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Department Comparison Chart */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Briefcase size={16} className="text-indigo-500" />
                <span>Department Attrition Comparison</span>
              </h3>
              <p className="text-xs text-slate-400">Average attrition risk rates compared with headcount across departments.</p>

              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.departmentComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="department" tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Average Attrition Rate']} />
                    <Bar dataKey="rate" name="Attrition Rate" fill="#6366f1" radius={[4, 4, 0, 0]}>
                      {data.departmentComparison.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Income Brackets Correlation */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <DollarSign size={16} className="text-indigo-500" />
                <span>Compensation Bracket Correlation</span>
              </h3>
              <p className="text-xs text-slate-400">Attrition probability grouped by monthly income brackets.</p>

              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.incomeAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="bracket" tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Attrition Rate']} />
                    <Bar dataKey="rate" name="Attrition Rate" fill="#ec4899" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Satisfaction vs Attrition */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Smile size={16} className="text-indigo-500" />
                <span>Job Satisfaction Breakdown</span>
              </h3>
              <p className="text-xs text-slate-400">Predicted attrition rates based on reported job satisfaction levels.</p>

              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.satisfactionAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="level" tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Attrition Rate']} />
                    <Bar dataKey="rate" name="Attrition Rate" fill="#a855f7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Work Life Balance Breakdown */}
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Award size={16} className="text-indigo-500" />
                <span>Work-Life Balance Impact</span>
              </h3>
              <p className="text-xs text-slate-400">Predicted attrition rates based on reported work-life balance scores.</p>

              <div className="mt-6 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.workLifeBalanceAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="level" tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} />
                    <YAxis tickLine={false} style={{ fontSize: '10px', fill: '#94a3b8' }} unit="%" />
                    <Tooltip formatter={(value) => [`${value}%`, 'Attrition Rate']} />
                    <Bar dataKey="rate" name="Attrition Rate" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Overtime Analysis Callout */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
            <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 pb-4 dark:border-slate-800">
              <Clock size={16} className="text-indigo-500" />
              <span>Overtime Engagement Correlation</span>
            </h3>

            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {data.overtimeAnalysis.map((ot) => (
                <div
                  key={ot.overtime}
                  className={`rounded-xl border p-5 space-y-3.5 transition-all duration-300 ${
                    ot.overtime === 'Overtime Required'
                      ? 'border-red-100 bg-red-50/10 dark:border-red-950/20 dark:bg-red-950/5'
                      : 'border-emerald-100 bg-emerald-50/10 dark:border-emerald-950/20 dark:bg-emerald-950/5'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wide">
                      {ot.overtime}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide border ${
                        ot.overtime === 'Overtime Required'
                          ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-950/20 dark:text-red-400'
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400'
                      }`}
                    >
                      Rate: {ot.rate}%
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
                    <div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Headcount</span>
                      <div className="mt-0.5 text-base font-extrabold text-slate-800 dark:text-slate-200">
                        {ot.count} <span className="text-[10px] font-medium text-slate-400">staff</span>
                      </div>
                    </div>
                    <div>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Avg Job Satisfaction</span>
                      <div className="mt-0.5 text-base font-extrabold text-slate-800 dark:text-slate-200">
                        {ot.avgSatisfaction} <span className="text-[10px] font-medium text-slate-400">/ 4.0</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
