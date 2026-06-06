'use client';

import { useState, useEffect } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  AlertTriangle,
  ChevronRight,
  TrendingUp,
  Award,
  Users,
} from 'lucide-react';

interface HighRiskEmployee {
  employeeId: string;
  name: string;
  department: string;
  jobRole: string;
  riskScore: number;
  topRiskFactors: string[];
}

interface DepartmentSummary {
  department: string;
  headcount: number;
  predictedAttritionCount: number;
  attritionRate: number;
  avgRiskScore: number;
}

interface ExecutiveRecommendation {
  recommendation: string;
  affectedEmployeesCount: number;
  priority: 'High' | 'Medium' | 'Low';
}

interface ReportData {
  reportDate: string;
  summary: {
    totalEmployees: number;
    overallRiskRate: number;
    highRiskCount: number;
    averageJobSatisfaction: number;
  };
  highRiskList: HighRiskEmployee[];
  departmentSummary: DepartmentSummary[];
  recommendations: ExecutiveRecommendation[];
}

export default function ReportsPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/reports');
      if (!response.ok) {
        throw new Error('Failed to retrieve report compilation');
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
    fetchReportData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!data) return;

    // Build multi-section CSV Report
    let csvContent = 'EXECUTIVE ATTRITION SUMMARY REPORT\n';
    csvContent += `Report Date,${data.reportDate}\n\n`;
    
    csvContent += 'KEY METRICS\n';
    csvContent += `Metric,Value\n`;
    csvContent += `Total Headcount,${data.summary.totalEmployees}\n`;
    csvContent += `Overall Predicted Attrition Rate,${data.summary.overallRiskRate}%\n`;
    csvContent += `High Risk Employees,${data.summary.highRiskCount}\n`;
    csvContent += `Average Job Satisfaction,${data.summary.averageJobSatisfaction}\n\n`;

    csvContent += 'DEPARTMENT STATISTICS\n';
    csvContent += `Department,Headcount,Predicted Attrition Cases,Attrition Rate (%),Avg Risk Score (%)\n`;
    data.departmentSummary.forEach((d) => {
      csvContent += `"${d.department}",${d.headcount},${d.predictedAttritionCount},${d.attritionRate},${d.avgRiskScore}\n`;
    });
    csvContent += '\n';

    csvContent += 'HIGH RISK EMPLOYEES LIST\n';
    csvContent += `Employee ID,Name,Department,Job Role,Risk Score (%),Top Risk Factors\n`;
    data.highRiskList.forEach((e) => {
      csvContent += `"${e.employeeId}","${e.name}","${e.department}","${e.jobRole}",${e.riskScore},"${e.topRiskFactors.join(' | ')}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `PredictHR_Executive_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Action buttons / top bar */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Executive Risk Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Generate and export printer-friendly executive reports summarizing workforce health.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            disabled={loading || !data}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4.5 py-3 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151f32] dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Printer size={14} />
            <span>Print / Save PDF</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={loading || !data}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-650 px-4.5 py-3 text-xs font-bold text-white shadow-md transition-opacity hover:opacity-95"
          >
            <Download size={14} />
            <span>Export CSV Sheet</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-96 items-center justify-center print:hidden">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : !data ? (
        <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-center print:hidden">
          <p className="text-sm font-semibold text-red-600">Failed to compile reports.</p>
        </div>
      ) : (
        /* Printable Report Container */
        <div className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-[#151f32] space-y-8 print:border-none print:shadow-none print:p-0">
          
          {/* Print specific header */}
          <div className="hidden print:flex items-center justify-between border-b border-slate-200 pb-5 mb-8">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">PredictHR Executive Report</h1>
              <span className="text-xs text-slate-400">Forecasting Attrition Risk Factors</span>
            </div>
            <span className="text-xs font-bold text-slate-500">Confidential HR Intelligence</span>
          </div>

          {/* Date bar */}
          <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-500 uppercase tracking-wider">
            <Calendar size={14} />
            <span>Report Compiled: {data.reportDate}</span>
          </div>

          {/* Key aggregated stats grid */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Total Headcount</span>
              <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Users size={18} className="text-slate-450" />
                <span>{data.summary.totalEmployees}</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Overall Attrition Risk</span>
              <div className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp size={18} className="text-slate-450" />
                <span>{data.summary.overallRiskRate}%</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">High Risk Cases</span>
              <div className="mt-1.5 text-2xl font-extrabold text-red-500 flex items-center gap-2">
                <AlertTriangle size={18} />
                <span>{data.summary.highRiskCount}</span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-5 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-850">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Avg Satisfaction</span>
              <div className="mt-1.5 text-2xl font-extrabold text-emerald-500 flex items-center gap-2">
                <Award size={18} />
                <span>{data.summary.averageJobSatisfaction}</span>
              </div>
            </div>
          </div>

          {/* Department Breakdown Section */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-800">
              Department Performance Summary
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/40 dark:text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Department</th>
                    <th className="px-5 py-3">Active Headcount</th>
                    <th className="px-5 py-3 text-center">Predicted Resignations</th>
                    <th className="px-5 py-3 text-center">Predicted Attrition Rate</th>
                    <th className="px-5 py-3 text-center">Avg Risk Score</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-855">
                  {data.departmentSummary.map((d) => (
                    <tr key={d.department}>
                      <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{d.department}</td>
                      <td className="px-5 py-3 font-medium text-slate-700 dark:text-slate-350">{d.headcount}</td>
                      <td className="px-5 py-3 text-center">{d.predictedAttritionCount}</td>
                      <td className="px-5 py-3 text-center font-bold text-slate-800 dark:text-white">
                        {d.attritionRate}%
                      </td>
                      <td className="px-5 py-3 text-center font-bold text-slate-850 dark:text-slate-300">
                        {d.avgRiskScore}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* High-priority recommendations */}
          <div className="space-y-4 break-inside-avoid">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-800">
              Executive Intervention Strategy (Prioritized)
            </h3>
            <div className="space-y-3">
              {data.recommendations.length === 0 ? (
                <p className="text-xs text-slate-400 font-medium">No critical recommendations generated.</p>
              ) : (
                data.recommendations.map((rec, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-4 rounded-xl border border-slate-100 p-4 dark:border-slate-850 bg-slate-50/30 dark:bg-slate-900/10"
                  >
                    <span
                      className={`rounded px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-wide shrink-0 ${
                        rec.priority === 'High'
                          ? 'bg-red-50 text-red-650 border border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-950/30'
                          : rec.priority === 'Medium'
                          ? 'bg-amber-50 text-amber-650 border border-amber-100 dark:bg-amber-950/20 dark:text-amber-400'
                          : 'bg-indigo-50 text-indigo-650 border border-indigo-100 dark:bg-indigo-950/20 dark:text-indigo-400'
                      }`}
                    >
                      {rec.priority}
                    </span>
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                        {rec.recommendation}
                      </p>
                      <span className="block text-[10px] text-slate-400">
                        Recommendation impacts {rec.affectedEmployeesCount} employees marked with matching positive risk attributions.
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* High-risk list details */}
          <div className="space-y-4 break-inside-avoid">
            <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 pb-2 dark:border-slate-800">
              High Attrition Risk Staff Register
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400">
                <thead className="bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/40 dark:text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Employee ID</th>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Department</th>
                    <th className="px-5 py-3">Job Role</th>
                    <th className="px-5 py-3 text-center">Risk Score</th>
                    <th className="px-5 py-3">Key Risk Attribution Factors</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-855">
                  {data.highRiskList.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        No employees currently categorized as high risk (&ge;70%).
                      </td>
                    </tr>
                  ) : (
                    data.highRiskList.map((e) => (
                      <tr key={e.employeeId}>
                        <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">{e.employeeId}</td>
                        <td className="px-5 py-3 font-medium text-slate-700 dark:text-slate-350">{e.name}</td>
                        <td className="px-5 py-3">{e.department}</td>
                        <td className="px-5 py-3">{e.jobRole}</td>
                        <td className="px-5 py-3 text-center font-bold text-red-500">{e.riskScore}%</td>
                        <td className="px-5 py-3 font-semibold text-slate-800 dark:text-slate-300">
                          {e.topRiskFactors.join(', ')}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
