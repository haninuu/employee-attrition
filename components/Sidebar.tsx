'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  BrainCircuit,
  UploadCloud,
  LineChart,
  FileText,
  LogOut,
  Menu,
  X,
  Sun,
  Moon,
  Briefcase,
} from 'lucide-react';

interface SidebarProps {
  user: {
    fullName: string;
    email: string;
    role: string;
  } | null;
}

export default function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    // Check local storage or document class for dark mode
    const isDarkTheme = document.documentElement.classList.contains('dark') || 
      localStorage.getItem('theme') === 'dark';
    setIsDark(isDarkTheme);
    if (isDarkTheme) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newDark = !isDark;
    setIsDark(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const handleLogout = async () => {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (response.ok) {
        router.push('/login');
        router.refresh();
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'HR_MANAGER', 'VIEWER'] },
    { name: 'Employees', href: '/employees', icon: Users, roles: ['ADMIN', 'HR_MANAGER', 'VIEWER'] },
    { name: 'Prediction', href: '/prediction', icon: BrainCircuit, roles: ['ADMIN', 'HR_MANAGER'] },
    { name: 'Bulk Predict', href: '/bulk-prediction', icon: UploadCloud, roles: ['ADMIN', 'HR_MANAGER'] },
    { name: 'Analytics', href: '/analytics', icon: LineChart, roles: ['ADMIN', 'HR_MANAGER', 'VIEWER'] },
    { name: 'Reports', href: '/reports', icon: FileText, roles: ['ADMIN', 'HR_MANAGER', 'VIEWER'] },
  ];

  // Filter items by user role
  const userRole = user?.role || 'VIEWER';
  const filteredNavItems = navItems.filter((item) => item.roles.includes(userRole));

  const isActive = (href: string) => {
    if (href === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* Mobile Nav Header */}
      <div className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-slate-800 dark:bg-[#151f32] lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:shadow-none">
            <Briefcase size={20} className="animate-pulse" />
          </div>
          <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-white">PredictHR</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Sidebar */}
      <aside
        className={`fixed bottom-0 top-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 dark:border-slate-800 dark:bg-[#151f32] lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } ${isOpen ? 'top-16 lg:top-0' : 'top-0'}`}
      >
        {/* Header (Desktop) */}
        <div className="hidden h-20 items-center gap-3 px-6 lg:flex">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none">
            <Briefcase size={20} />
          </div>
          <div className="flex flex-col">
            <span className="text-lg font-bold leading-tight tracking-tight text-slate-800 dark:text-white">PredictHR</span>
            <span className="text-xs font-semibold text-indigo-500">SaaS Analytics</span>
          </div>
        </div>

        {/* Navigation links */}
        <nav className="flex-1 space-y-1.5 px-4 py-4">
          {filteredNavItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                  active
                    ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
                }`}
              >
                <item.icon size={18} className={active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Card & Footer options */}
        <div className="border-t border-slate-100 p-4 dark:border-slate-800">
          {/* User profile */}
          {user && (
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/40">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 font-bold dark:bg-indigo-900/60 dark:text-indigo-400 text-sm">
                {user.fullName.substring(0, 2).toUpperCase()}
              </div>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="truncate text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {user.fullName}
                </span>
                <span className="truncate text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                  {user.role.replace('_', ' ')}
                </span>
              </div>
            </div>
          )}

          {/* Theme & Logout Buttons */}
          <div className="flex items-center justify-between gap-2">
            <button
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800"
              title="Toggle Theme"
            >
              {isDark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            
            <button
              onClick={handleLogout}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-100 dark:border-red-950/60 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40"
            >
              <LogOut size={14} />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Overlay for Mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/40 backdrop-blur-sm lg:hidden"
        />
      )}
    </>
  );
}
