'use client';

import { useState } from 'react';
import {
  Brain,
  Sparkles,
  Sliders,
  TrendingUp,
  Activity,
  FileText,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from 'recharts';

interface ShapValue {
  feature: string;
  label: string;
  value: number;
}

interface PredictionResult {
  prediction: 'Stay' | 'Leave';
  probability: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  riskScore: number;
  shapValues: ShapValue[];
  topRiskFactors: string[];
  topRetentionFactors: string[];
  recommendations: string[];
}

export default function PredictionPage() {
  const [formData, setFormData] = useState({
    age: '30',
    department: 'Research & Development',
    jobRole: 'Research Scientist',
    monthlyIncome: '5000',
    jobSatisfaction: '3',
    workLifeBalance: '3',
    yearsAtCompany: '5',
    distanceFromHome: '5',
    overtime: 'No',
  });

  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePredict = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Prediction request failed');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error occurred while calculating prediction.');
    } finally {
      setLoading(false);
    }
  };

  const RISK_COLORS = {
    High: 'text-red-500 bg-red-50 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-950/30',
    Medium: 'text-amber-500 bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-950/30',
    Low: 'text-emerald-500 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-950/30',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Sandbox Prediction Playground
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Run on-the-fly attrition simulations for hiring prospects, candidate evaluations, or what-if HR scenarios.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Side: Input Form */}
        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5 border-b border-slate-100 pb-4 dark:border-slate-800">
            <Sliders size={18} className="text-indigo-500" />
            <span>Simulation Parameters</span>
          </h3>

          <form onSubmit={handlePredict} className="mt-6 space-y-4">
            {/* Age */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Age</label>
              <input
                type="number"
                name="age"
                required
                value={formData.age}
                onChange={handleInputChange}
                min="18"
                max="65"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />
            </div>

            {/* Overtime */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Overtime Requirement</label>
              <select
                name="overtime"
                value={formData.overtime}
                onChange={handleInputChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                <option value="No">No Overtime</option>
                <option value="Yes">Yes, Frequent Overtime</option>
              </select>
            </div>

            {/* Department */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Job Role */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Job Role</label>
              <select
                name="jobRole"
                value={formData.jobRole}
                onChange={handleInputChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                {JOB_ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            {/* Income */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Monthly Salary ($)</label>
              <input
                type="number"
                name="monthlyIncome"
                required
                value={formData.monthlyIncome}
                onChange={handleInputChange}
                min="1000"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />
            </div>

            {/* Distance */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Distance From Home (miles)</label>
              <input
                type="number"
                name="distanceFromHome"
                required
                value={formData.distanceFromHome}
                onChange={handleInputChange}
                min="1"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />
            </div>

            {/* Satisfaction */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Job Satisfaction</label>
              <select
                name="jobSatisfaction"
                value={formData.jobSatisfaction}
                onChange={handleInputChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                <option value="1">1 - Very Dissatisfied</option>
                <option value="2">2 - Dissatisfied</option>
                <option value="3">3 - Satisfied</option>
                <option value="4">4 - Very Satisfied</option>
              </select>
            </div>

            {/* Work Life Balance */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Work Life Balance</label>
              <select
                name="workLifeBalance"
                value={formData.workLifeBalance}
                onChange={handleInputChange}
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              >
                <option value="1">1 - Poor</option>
                <option value="2">2 - Fair</option>
                <option value="3">3 - Good</option>
                <option value="4">4 - Excellent</option>
              </select>
            </div>

            {/* Years at Company */}
            <div>
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Years At Company</label>
              <input
                type="number"
                name="yearsAtCompany"
                required
                value={formData.yearsAtCompany}
                onChange={handleInputChange}
                min="0"
                className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
              />
            </div>

            {/* Run button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:opacity-95 dark:shadow-none"
            >
              {loading ? (
                <span>Recalculating...</span>
              ) : (
                <>
                  <Sparkles size={14} />
                  <span>Run ML Forecast</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Prediction results */}
        <div className="lg:col-span-2 space-y-6">
          {!result ? (
            <div className="flex h-full min-h-[400px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#151f32]">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40">
                <Brain size={24} />
              </div>
              <h4 className="mt-4 font-bold text-slate-700 dark:text-slate-300">Awaiting Simulator Parameters</h4>
              <p className="mt-1.5 max-w-xs text-xs text-slate-400 leading-relaxed">
                Configure features in the left pane and click &quot;Run ML Forecast&quot; to compile attrition reports.
              </p>
            </div>
          ) : (
            <>
              {/* Score panel */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Activity size={18} className="text-indigo-500" />
                      <span>Forecast Result Summary</span>
                    </h3>
                  </div>

                  <span
                    className={`rounded-xl border px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1 ${
                      RISK_COLORS[result.riskLevel]
                    }`}
                  >
                    {result.prediction === 'Leave' ? (
                      <AlertTriangle size={12} />
                    ) : (
                      <CheckCircle size={12} />
                    )}
                    <span>Result: {result.prediction}</span>
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3 items-center border-t border-slate-100 pt-6 dark:border-slate-800">
                  <div className="flex flex-col text-center sm:text-left">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Risk Probability</span>
                    <span className="mt-1 text-3xl font-extrabold text-slate-900 dark:text-white">
                      {result.riskScore}%
                    </span>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                      {result.riskLevel} Attrition Risk
                    </span>
                  </div>

                  <div className="sm:col-span-2 space-y-2">
                    <div className="h-3.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 relative">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${result.riskScore}%`,
                          backgroundColor:
                            result.riskLevel === 'High'
                              ? '#ef4444'
                              : result.riskLevel === 'Medium'
                              ? '#f59e0b'
                              : '#10b981',
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SHAP Chart */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Brain size={16} className="text-indigo-500" />
                  <span>Factor Attribution Analysis</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Local contributions: positive (+) values drive attrition, negative (-) values increase retention.
                </p>

                <div className="mt-6 h-60">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={result.shapValues}
                      layout="vertical"
                      margin={{ left: 20, right: 20, top: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" style={{ fontSize: '10px', fill: '#94a3b8' }} unit="%" />
                      <YAxis
                        dataKey="label"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                        style={{ fontSize: '10px', fill: '#64748b', fontWeight: 600 }}
                        width={120}
                      />
                      <Tooltip formatter={(value) => [`${value}%`, 'Risk Contribution']} />
                      <ReferenceLine x={0} stroke="#cbd5e1" strokeWidth={1} />
                      <Bar dataKey="value" name="Risk Impact">
                        {result.shapValues.map((entry, idx) => (
                          <Cell key={`cell-${idx}`} fill={entry.value >= 0 ? '#ef4444' : '#10b981'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Recommendations */}
              <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <FileText size={16} className="text-indigo-500" />
                  <span>Retention Interventions</span>
                </h3>
                <div className="mt-5 space-y-3">
                  {result.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 rounded-xl bg-indigo-50/40 p-4 border border-indigo-100/30 text-xs dark:bg-indigo-950/10 dark:border-indigo-950/20"
                    >
                      <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-indigo-100 text-indigo-600 font-bold dark:bg-indigo-900/60 dark:text-indigo-400">
                        {idx + 1}
                      </div>
                      <p className="font-semibold text-slate-700 dark:text-slate-300 leading-relaxed">
                        {rec}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
