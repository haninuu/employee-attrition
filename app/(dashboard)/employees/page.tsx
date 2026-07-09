'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  Plus,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Brain,
  Trash2,
  X,
  PlusCircle,
  FileCheck,
  Building,
} from 'lucide-react';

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
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High';
  prediction: 'Stay' | 'Leave';
}

const RISK_COLORS = {
  High: '#ef4444',
  Medium: '#f59e0b',
  Low: '#10b981',
};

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

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 10, totalPages: 1 });
  
  // Filters & Sorting state
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [riskLevel, setRiskLevel] = useState('');
  const [sortField, setSortField] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Add Employee Form State
  const [formData, setFormData] = useState({
    employeeId: '',
    name: '',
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

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search,
        department,
        riskLevel,
        sortField,
        sortOrder,
        page: page.toString(),
        limit: '10',
      });

      const response = await fetch(`/api/employees?${params.toString()}`);
      if (!response.ok) {
        throw new Error('Failed to fetch employees');
      }

      const data = await response.json();
      setEmployees(data.employees);
      setPagination(data.pagination);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [search, department, riskLevel, sortField, sortOrder, page]);

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
    setPage(1);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete employee ${name}?`)) return;

    try {
      const res = await fetch(`/api/employees/${id}`, { method: 'DELETE' });
      if (res.ok) {
        alert('Employee soft-deleted successfully');
        fetchEmployees();
      } else {
        alert('Failed to delete employee');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setFormLoading(true);

    try {
      const response = await fetch('/api/employees', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to register employee');
      }

      setFormSuccess('Employee created and attrition analytics completed!');
      // Reset form
      setFormData({
        employeeId: '',
        name: '',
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

      // Reload
      fetchEmployees();
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess('');
      }, 1500);
    } catch (err: any) {
      setFormError(err.message || 'Error occurred while saving.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Employee Directory
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            View details, trigger risk recalibrations, and manage employee datasets.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-200 transition-all hover:bg-indigo-700 hover:shadow-none dark:shadow-none"
        >
          <Plus size={16} />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Filters row */}
      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center">
          {/* Search */}
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 dark:text-slate-500">
              <Search size={16} />
            </div>
            <input
              type="text"
              placeholder="Search by name or Employee ID..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-800 outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200 dark:focus:border-indigo-500 dark:focus:bg-slate-900"
            />
          </div>

          {/* Department filter */}
          <div className="w-full md:w-56">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:focus:bg-slate-900"
            >
              <option value="">All Departments</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Risk Level filter */}
          <div className="w-full md:w-48">
            <select
              value={riskLevel}
              onChange={(e) => {
                setRiskLevel(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700 outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 dark:focus:bg-slate-900"
            >
              <option value="">All Risk Levels</option>
              <option value="High">High Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="Low">Low Risk</option>
            </select>
          </div>
        </div>
      </div>

      {/* Employees Table Container */}
      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-[#151f32]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-500 dark:text-slate-400">
            <thead className="bg-slate-50/50 text-xs font-bold uppercase tracking-wider text-slate-400 dark:bg-slate-900/40 dark:text-slate-500">
              <tr>
                <th
                  onClick={() => handleSort('employeeId')}
                  className="cursor-pointer px-6 py-4 transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  Employee ID {sortField === 'employeeId' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th
                  onClick={() => handleSort('name')}
                  className="cursor-pointer px-6 py-4 transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  Name {sortField === 'name' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th
                  onClick={() => handleSort('department')}
                  className="cursor-pointer px-6 py-4 transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  Department {sortField === 'department' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th
                  onClick={() => handleSort('jobRole')}
                  className="cursor-pointer px-6 py-4 transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  Job Role {sortField === 'jobRole' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th
                  onClick={() => handleSort('riskScore')}
                  className="cursor-pointer px-6 py-4 text-center transition-colors hover:text-slate-900 dark:hover:text-white"
                >
                  Risk Score {sortField === 'riskScore' ? (sortOrder === 'asc' ? '▲' : '▼') : ''}
                </th>
                <th className="px-6 py-4 text-center">Prediction</th>
                <th className="px-6 py-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-20 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center text-slate-400">
                    No employee records found.
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr
                    key={emp.id}
                    className="transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-900/10"
                  >
                    <td className="whitespace-nowrap px-6 py-4 font-semibold text-slate-900 dark:text-white">
                      {emp.employeeId}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 font-medium text-slate-700 dark:text-slate-300">
                      {emp.name}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">{emp.department}</td>
                    <td className="whitespace-nowrap px-6 py-4">{emp.jobRole}</td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center justify-center gap-3">
                        <span className="w-8 text-right font-semibold text-slate-900 dark:text-white">
                          {emp.riskScore}%
                        </span>
                        <div className="h-1.5 w-20 rounded-full bg-slate-100 dark:bg-slate-800">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${emp.riskScore}%`,
                              backgroundColor: RISK_COLORS[emp.riskLevel],
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide border ${
                          emp.prediction === 'Leave'
                            ? 'bg-red-50 text-red-600 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-950/30'
                            : 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-950/30'
                        }`}
                      >
                        {emp.prediction}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <div className="flex items-center gap-4">
                        <Link
                          href={`/employees/${emp.id}`}
                          className="inline-flex items-center gap-1 text-xs font-bold text-indigo-500 hover:text-indigo-600"
                        >
                          <Brain size={13} />
                          Analyze
                        </Link>
                        <button
                          onClick={() => handleDelete(emp.id, emp.name)}
                          className="text-slate-400 hover:text-red-500 dark:hover:text-red-400"
                          title="Delete Employee"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Row */}
        {!loading && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4 dark:border-slate-800">
            <span className="text-xs text-slate-400">
              Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} employees)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage(page + 1)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay */}
          <div
            onClick={() => setIsModalOpen(false)}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
          />

          {/* Dialog Container */}
          <div className="relative w-full max-w-2xl transform rounded-2xl border border-slate-100 bg-white shadow-2xl transition-all dark:border-slate-800 dark:bg-[#151f32] animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <PlusCircle className="text-indigo-500" size={20} />
                <span>Register Employee</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {formError && (
                <div className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs font-semibold text-red-600 dark:bg-red-950/20 dark:text-red-400 dark:border-red-950/30">
                  {formError}
                </div>
              )}
              {formSuccess && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-3 text-xs font-semibold text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-950/30">
                  {formSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {/* ID */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Employee ID</label>
                  <input
                    type="text"
                    name="employeeId"
                    required
                    value={formData.employeeId}
                    onChange={handleInputChange}
                    placeholder="e.g. EMP088"
                    className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                  />
                </div>

                {/* Name */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    required
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="e.g. Jane Doe"
                    className="mt-1.5 block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-500 focus:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Age</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Overtime Requirement</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Department</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Job Role</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Monthly Income ($)</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Distance From Home (miles)</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Job Satisfaction (1-4)</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Work Life Balance (1-4)</label>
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
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400">Years At Company</label>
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
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-100 hover:bg-indigo-700 hover:shadow-none dark:shadow-none"
                >
                  {formLoading ? (
                    <span>Registering...</span>
                  ) : (
                    <>
                      <FileCheck size={14} />
                      <span>Create and Analyze</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
