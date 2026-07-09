'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import {
  User,
  ArrowLeft,
  Briefcase,
  DollarSign,
  MapPin,
  Clock,
  Heart,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Brain,
  Sliders,
  FileText,
  Activity,
  Edit3,
  Check,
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

interface Employee {
  id: string;
  employeeId: string;
  name: string;
  age: number;
  department: string;
  jobRole: string;
  monthlyIncome: number;
  jobSatisfaction: number;
  workLifeBalance: number;
  yearsAtCompany: number;
  distanceFromHome: number;
  overtime: string;
  maritalStatus?: string;
  education?: number;
  numCompaniesWorked?: number;
  totalWorkingYears?: number;
  trainingTimesLastYear?: number;
  yearsSinceLastPromotion?: number;
  yearsWithCurrManager?: number;
}

interface ShapValue {
  feature: string;
  label: string;
  value: number;
}

interface Prediction {
  id: string;
  prediction: 'Stay' | 'Leave';
  probability: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  riskScore: number;
  shapValues: ShapValue[];
  topRiskFactors: string[];
  topRetentionFactors: string[];
  recommendations: string[];
}

export default function EmployeeDetailPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Editing / Simulating Mode State
  const [isSimulating, setIsSimulating] = useState(false);
  const [simData, setSimData] = useState<Partial<Employee>>({});

  const fetchEmployeeData = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/employees/${id}`);
      if (!response.ok) {
        throw new Error('Employee record could not be retrieved');
      }

      const data = await response.json();
      setEmployee(data.employee);
      setPrediction(data.latestPrediction);
      setSimData(data.employee); // Initialize simulator with DB values
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Error loading employee details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchEmployeeData();
    }
  }, [id]);

  const handleSimulateChange = async (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const updatedSim = {
      ...simData,
      [name]: name === 'age' || name === 'monthlyIncome' || name === 'jobSatisfaction' || name === 'workLifeBalance' || name === 'yearsAtCompany' || name === 'distanceFromHome' 
        ? parseFloat(value) 
        : value,
    };
    setSimData(updatedSim);

    // Call dynamic prediction API sandbox to simulate updated score in real time
    try {
      const response = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: updatedSim.age,
          department: updatedSim.department,
          jobRole: updatedSim.jobRole,
          monthlyIncome: updatedSim.monthlyIncome,
          jobSatisfaction: updatedSim.jobSatisfaction,
          overtime: updatedSim.overtime,
          distanceFromHome: updatedSim.distanceFromHome,
          yearsAtCompany: updatedSim.yearsAtCompany,
          workLifeBalance: updatedSim.workLifeBalance,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setPrediction((prev) => prev ? { ...prev, ...result } : result);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    }
  };

  const handleSaveSimulation = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/employees/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(simData),
      });

      if (!response.ok) {
        throw new Error('Failed to update employee details');
      }

      alert('Changes saved successfully. Attrition risk re-evaluated!');
      setIsSimulating(false);
      fetchEmployeeData();
    } catch (err: any) {
      alert(err.message || 'Error updating record.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !employee) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center dark:border-red-950/40 dark:bg-red-950/10">
        <p className="text-sm font-semibold text-red-600 dark:text-red-400">{error || 'Employee not found'}</p>
        <button
          onClick={() => router.push('/employees')}
          className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
        >
          Back to Directory
        </button>
      </div>
    );
  }

  const RISK_COLORS = {
    High: 'text-red-500 bg-red-50 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-950/30',
    Medium: 'text-amber-500 bg-amber-50 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-950/30',
    Low: 'text-emerald-500 bg-emerald-50 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-950/30',
  };

  return (
    <div className="space-y-6">
      {/* Header breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => router.push('/employees')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <ArrowLeft size={16} />
          <span>Back to Directory</span>
        </button>

        <div className="flex gap-2">
          {!isSimulating ? (
            <button
              onClick={() => setIsSimulating(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151f32] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Sliders size={14} />
              <span>Simulate Attrition</span>
            </button>
          ) : (
            <>
              <button
                onClick={() => {
                  setIsSimulating(false);
                  fetchEmployeeData(); // Revert back
                }}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151f32] dark:text-slate-400"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveSimulation}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
              >
                <Check size={14} />
                <span>Save Updates</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Grid of Profile and Risk Analysis */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 1 Column: Profile Summary & simulator */}
        <div className="space-y-6">
          {/* Profile Card */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
            <div className="flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 font-extrabold text-2xl dark:bg-indigo-900/60 dark:text-indigo-400">
                {employee.name.substring(0, 2).toUpperCase()}
              </div>
              <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-white">{employee.name}</h2>
              <span className="text-xs text-slate-400">{employee.jobRole} ({employee.department})</span>
              <span className="mt-1 rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 uppercase dark:bg-slate-800 dark:text-slate-400">
                ID: {employee.employeeId}
              </span>
            </div>

            {/* Profile items details */}
            <div className="mt-8 space-y-4.5 border-t border-slate-100 pt-6 text-sm dark:border-slate-800">
              {/* Age */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Demographic</span>
                {isSimulating ? (
                  <input
                    type="number"
                    name="age"
                    value={simData.age || ''}
                    onChange={handleSimulateChange}
                    className="w-20 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{employee.age} years old</span>
                )}
              </div>

              {/* Monthly Income */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Monthly Salary</span>
                {isSimulating ? (
                  <input
                    type="number"
                    name="monthlyIncome"
                    value={simData.monthlyIncome || ''}
                    onChange={handleSimulateChange}
                    className="w-24 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    ${employee.monthlyIncome.toLocaleString()}
                  </span>
                )}
              </div>

              {/* Overtime */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overtime Req</span>
                {isSimulating ? (
                  <select
                    name="overtime"
                    value={simData.overtime || ''}
                    onChange={handleSimulateChange}
                    className="w-24 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{employee.overtime}</span>
                )}
              </div>

              {/* Commute Distance */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Commute Distance</span>
                {isSimulating ? (
                  <input
                    type="number"
                    name="distanceFromHome"
                    value={simData.distanceFromHome || ''}
                    onChange={handleSimulateChange}
                    className="w-20 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {employee.distanceFromHome} miles
                  </span>
                )}
              </div>

              {/* Job Satisfaction */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Satisfaction</span>
                {isSimulating ? (
                  <select
                    name="jobSatisfaction"
                    value={simData.jobSatisfaction || ''}
                    onChange={handleSimulateChange}
                    className="w-28 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="1">1 (Very Low)</option>
                    <option value="2">2 (Low)</option>
                    <option value="3">3 (Medium)</option>
                    <option value="4">4 (High)</option>
                  </select>
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {employee.jobSatisfaction} / 4
                  </span>
                )}
              </div>

              {/* Work Life Balance */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Work-Life Balance</span>
                {isSimulating ? (
                  <select
                    name="workLifeBalance"
                    value={simData.workLifeBalance || ''}
                    onChange={handleSimulateChange}
                    className="w-28 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="1">1 (Poor)</option>
                    <option value="2">2 (Fair)</option>
                    <option value="3">3 (Good)</option>
                    <option value="4">4 (Excellent)</option>
                  </select>
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {employee.workLifeBalance} / 4
                  </span>
                )}
              </div>

              {/* Tenure */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Years At Company</span>
                {isSimulating ? (
                  <input
                    type="number"
                    name="yearsAtCompany"
                    value={simData.yearsAtCompany || ''}
                    onChange={handleSimulateChange}
                    className="w-20 rounded border border-slate-200 bg-slate-50 p-1 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900"
                  />
                ) : (
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {employee.yearsAtCompany} years
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Prediction results, Recommendations, and SHAP */}
        <div className="space-y-6 lg:col-span-2">
          {/* Prediction card & Risk Score */}
          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Activity size={18} className="text-indigo-500" />
                  <span>Attrition Risk Prediction</span>
                </h3>
                <p className="text-xs text-slate-400">
                  Forecasting calculated using model logic from employee statistics.
                </p>
              </div>

              {/* Predicted state */}
              {prediction && (
                <span
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 ${
                    RISK_COLORS[prediction.riskLevel]
                  }`}
                >
                  {prediction.prediction === 'Leave' ? (
                    <AlertTriangle size={14} />
                  ) : (
                    <CheckCircle size={14} />
                  )}
                  <span>Predict: {prediction.prediction}</span>
                </span>
              )}
            </div>

            {/* Score display */}
            {prediction && (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 items-center border-t border-slate-100 pt-6 dark:border-slate-800">
                <div className="flex flex-col text-center sm:text-left">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Risk Probability</span>
                  <span className="mt-2 text-4xl font-extrabold text-slate-900 dark:text-white">
                    {prediction.riskScore}%
                  </span>
                  <span className="mt-1 text-xs text-slate-400 uppercase font-bold tracking-wider">
                    {prediction.riskLevel} Attrition Risk
                  </span>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="h-4 w-full rounded-full bg-slate-100 dark:bg-slate-800 relative">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${prediction.riskScore}%`,
                        backgroundColor:
                          prediction.riskLevel === 'High'
                            ? '#ef4444'
                            : prediction.riskLevel === 'Medium'
                            ? '#f59e0b'
                            : '#10b981',
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Low Attrition (0-30)</span>
                    <span>Medium (30-70)</span>
                    <span>High Risk (70-100)</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* SHAP Chart Display */}
          {prediction && prediction.shapValues && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Brain size={16} className="text-indigo-500" />
                <span>Explainable AI (SHAP Analysis)</span>
              </h3>
              <p className="text-xs text-slate-400">
                Local feature attribution: how much each factor pushes the risk score up (+) or down (-).
              </p>

              <div className="mt-6 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={prediction.shapValues}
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
                    <Tooltip formatter={(value) => [`${value}%`, 'Probability Impact']} />
                    <ReferenceLine x={0} stroke="#cbd5e1" strokeWidth={1} />
                    <Bar dataKey="value" name="Risk Impact">
                      {prediction.shapValues.map((entry, idx) => (
                        <Cell key={`cell-${idx}`} fill={entry.value >= 0 ? '#ef4444' : '#10b981'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Retention Recommendations Block */}
          {prediction && prediction.recommendations && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <FileText size={16} className="text-indigo-500" />
                <span>Actionable Retention Recommendations</span>
              </h3>
              <p className="text-xs text-slate-400">
                Tailored intervention strategies generated from key positive risk coefficients.
              </p>

              <div className="mt-5 space-y-3">
                {prediction.recommendations.map((rec, idx) => (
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
          )}
        </div>
      </div>
    </div>
  );
}
