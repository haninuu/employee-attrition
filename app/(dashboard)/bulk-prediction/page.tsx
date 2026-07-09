'use client';

import { useState, useRef } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  FileDown,
  Info,
} from 'lucide-react';

interface PredictionResult {
  employeeId: string;
  name: string;
  age: number;
  department: string;
  jobRole: string;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  prediction: 'Stay' | 'Leave';
  probability: number;
  topRiskFactors: string[];
}

interface Summary {
  totalRows: number;
  processedCount: number;
  failedCount: number;
}

export default function BulkPredictionPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [results, setResults] = useState<PredictionResult[]>([]);
  const [errors, setErrors] = useState<{ row: number; error: string }[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);
    setErrorMsg('');
    setSummary(null);
    setResults([]);
    setErrors([]);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/predict/bulk', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process bulk predictions');
      }

      setSummary(data.summary);
      setResults(data.results);
      setErrors(data.errors);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Error uploading file.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadSample = () => {
    const headers = 'Employee ID,Name,Age,Department,Job Role,Monthly Income,Job Satisfaction,Overtime,Distance From Home,Years At Company,Work Life Balance';
    const sampleRows = [
      'EMP801,Budi Wibowo,26,Sales,Sales Representative,2800,2,Yes,18,1,2',
      'EMP802,Clara Shinta,35,Research & Development,Manufacturing Director,12500,4,No,3,8,3',
      'EMP803,Dian Sastro,30,Sales,Sales Executive,6500,1,Yes,11,4,1',
    ];
    const csvContent = `${headers}\n${sampleRows.join('\n')}`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'employee_attrition_sample.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCSV = () => {
    if (results.length === 0) return;

    const headers = 'Employee ID,Name,Age,Department,Job Role,Risk Score,Risk Level,Prediction';
    const rows = results.map(
      (r) =>
        `"${r.employeeId}","${r.name}",${r.age},"${r.department}","${r.jobRole}",${r.riskScore},"${r.riskLevel}","${r.prediction}"`
    );
    const csvContent = `${headers}\n${rows.join('\n')}`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'attrition_predictions.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bulk Attrition Forecasting
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Upload CSV spreadsheets to perform batch employee forecasts and export predictions.
          </p>
        </div>
        <button
          onClick={handleDownloadSample}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4.5 py-3 text-xs font-bold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-[#151f32] dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Download size={14} />
          <span>Download Sample CSV</span>
        </button>
      </div>

      {/* Drag & Drop Zone */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upload panel */}
        <div className="lg:col-span-1 space-y-4">
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-8 text-center transition-all hover:border-indigo-500 dark:border-slate-800 dark:bg-[#151f32]"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40">
              <UploadCloud size={24} />
            </div>
            <h4 className="mt-4 font-bold text-slate-800 dark:text-slate-300 text-sm">Upload Spreadsheet</h4>
            <p className="mt-1 text-[10px] text-slate-400">Drag and drop file here, or click to browse</p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
            <button
              type="button"
              onClick={triggerFileSelect}
              className="mt-5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400"
            >
              Choose File
            </button>

            {file && (
              <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 p-2.5 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800">
                <FileSpreadsheet size={16} className="text-emerald-500" />
                <span className="max-w-[150px] truncate text-[10px] font-bold text-slate-600 dark:text-slate-400">
                  {file.name}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="w-full rounded-xl bg-indigo-600 py-3 text-xs font-semibold text-white shadow-md shadow-indigo-100 transition-opacity hover:opacity-95 disabled:opacity-40 disabled:hover:bg-indigo-600 dark:shadow-none"
          >
            {loading ? 'Evaluating predictions...' : 'Run Batch Analysis'}
          </button>
          
          {/* Validation Help Box */}
          <div className="rounded-2xl bg-indigo-50/20 border border-indigo-100/30 p-4 text-xs dark:bg-indigo-950/10 dark:border-indigo-950/20 space-y-2">
            <h5 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1">
              <Info size={14} className="text-indigo-500" />
              <span>CSV Format Guidelines</span>
            </h5>
            <p className="text-slate-400 leading-relaxed text-[10px]">
              Upload a comma-separated value (.csv) file with column headers matching the following attributes:
            </p>
            <ul className="list-disc pl-4 space-y-0.5 text-[10px] font-medium text-slate-400">
              <li>Employee ID (unique identifier)</li>
              <li>Name (full name string)</li>
              <li>Age (numeric between 18-65)</li>
              <li>Department (&quot;Sales&quot;, &quot;Research &amp; Development&quot;, &quot;Human Resources&quot;)</li>
              <li>Job Role</li>
              <li>Monthly Income</li>
              <li>Job Satisfaction (1-4)</li>
              <li>Overtime (&quot;Yes&quot; or &quot;No&quot;)</li>
              <li>Distance From Home (miles)</li>
              <li>Years At Company</li>
              <li>Work Life Balance (1-4)</li>
            </ul>
          </div>
        </div>

        {/* Right Side: Results */}
        <div className="lg:col-span-2 space-y-6">
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-red-50 p-4 text-xs font-semibold text-red-600 dark:bg-red-950/20 dark:text-red-400 border border-red-100 dark:border-red-950/40">
              <AlertCircle size={16} />
              <span>{errorMsg}</span>
            </div>
          )}

          {!summary && !loading && (
            <div className="flex h-full min-h-[350px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-[#151f32]">
              <FileSpreadsheet size={32} className="text-slate-300 dark:text-slate-600" />
              <h4 className="mt-4 font-bold text-slate-700 dark:text-slate-300">Awaiting File Submission</h4>
              <p className="mt-1 max-w-xs text-xs text-slate-400 leading-relaxed">
                Provide a valid CSV employee database file and run batch forecasting to render charts and export statistics.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex h-full min-h-[350px] flex-col items-center justify-center rounded-2xl bg-white dark:bg-[#151f32] p-8 text-center border border-slate-100 dark:border-slate-800">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
              <p className="mt-4 text-xs font-semibold text-slate-500">Forecasting attrition risk factors for bulk batch...</p>
            </div>
          )}

          {summary && (
            <div className="space-y-6">
              {/* Batch Summary Panel */}
              <div className="grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Evaluated</span>
                  <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">{summary.totalRows}</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                  <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-wider">Successful</span>
                  <div className="mt-1 text-2xl font-extrabold text-emerald-500">{summary.processedCount}</div>
                </div>
                <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                  <span className="text-[10px] font-bold text-red-500 uppercase tracking-wider">Errors/Skipped</span>
                  <div className="mt-1 text-2xl font-extrabold text-red-500">{summary.failedCount}</div>
                </div>
              </div>

              {/* Errors Panel */}
              {errors.length > 0 && (
                <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4 text-xs dark:border-amber-950/30 dark:bg-amber-950/10">
                  <h5 className="font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1 mb-2">
                    <AlertCircle size={14} />
                    <span>Errors Encountered ({errors.length})</span>
                  </h5>
                  <div className="max-h-24 overflow-y-auto space-y-1 text-[10px] text-amber-700 dark:text-amber-300 font-medium">
                    {errors.map((err, idx) => (
                      <div key={idx}>
                        Row {err.row}: {err.error}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Results Table */}
              {results.length > 0 && (
                <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
                  <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">Batch Forecasting Output</h4>
                    <button
                      onClick={handleExportCSV}
                      className="inline-flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600"
                    >
                      <FileDown size={14} />
                      <span>Export as CSV</span>
                    </button>
                  </div>
                  <div className="overflow-x-auto max-h-[350px]">
                    <table className="w-full text-left text-xs text-slate-500 dark:text-slate-400">
                      <thead className="bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/40 dark:text-slate-500 sticky top-0 bg-white z-10">
                        <tr>
                          <th className="px-5 py-3">Employee ID</th>
                          <th className="px-5 py-3">Name</th>
                          <th className="px-5 py-3">Department</th>
                          <th className="px-5 py-3">Job Role</th>
                          <th className="px-5 py-3 text-center">Risk Score</th>
                          <th className="px-5 py-3 text-center">Prediction</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {results.map((r, idx) => (
                          <tr key={idx} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/10">
                            <td className="px-5 py-3 font-semibold text-slate-900 dark:text-white">
                              {r.employeeId}
                            </td>
                            <td className="px-5 py-3 font-medium text-slate-700 dark:text-slate-300">{r.name}</td>
                            <td className="px-5 py-3">{r.department}</td>
                            <td className="px-5 py-3">{r.jobRole}</td>
                            <td className="px-5 py-3 text-center font-bold text-slate-800 dark:text-white">
                              {r.riskScore}%
                            </td>
                            <td className="px-5 py-3 text-center">
                              <span
                                className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide border ${
                                  r.prediction === 'Leave'
                                    ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-950/20 dark:text-red-400'
                                    : 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400'
                                }`}
                              >
                                {r.prediction}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
