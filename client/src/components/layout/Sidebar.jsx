import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Search,
  Upload,
  Users,
  Cpu,
  Send,
  FileText,
  Mail,
  PieChart,
  BarChart3,
  Sliders,
  Settings,
  ShieldCheck,
  User,
  Sparkles,
  Zap,
} from 'lucide-react';

const Sidebar = ({ isMobileOpen, setIsMobileOpen, onOpenAIGenerator }) => {
  const location = useLocation();
  const { user } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Lead Discovery', path: '/lead-discovery', icon: Search },
    { name: 'Upload CSV', path: '/upload-csv', icon: Upload },
    { name: 'Contacts', path: '/contacts', icon: Users },
    { name: 'AI Classification', path: '/ai-classification', icon: Cpu },
    { name: 'Campaigns', path: '/campaigns', icon: Send },
    { name: 'Templates', path: '/templates', icon: FileText },
    { name: 'Send Email', path: '/send-email', icon: Mail },
    { name: 'Reports', path: '/reports', icon: PieChart },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Automation', path: '/automation', icon: Sliders },
    { name: 'Settings', path: '/settings', icon: Settings },
    ...(user?.role === 'Admin' ? [{ name: 'Admin Panel', path: '/admin', icon: ShieldCheck }] : []),
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 border-r border-slate-800 text-slate-100 transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between`}
      >
        {/* Brand Logo Header */}
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
            <NavLink to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
                <Zap className="w-5 h-5 fill-current" />
              </div>
              <div>
                <span className="text-lg font-extrabold bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent tracking-tight">
                  EmailPro AI
                </span>
                <span className="block text-[10px] font-semibold text-indigo-400 uppercase tracking-widest">
                  HubSpot & Apollo Grade
                </span>
              </div>
            </NavLink>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)] scrollbar-thin">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl font-medium text-sm transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-md shadow-indigo-600/30'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* AI Writer Quick Launcher */}
        <div className="p-3 m-3 rounded-2xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-indigo-500/30 text-white relative overflow-hidden">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="font-bold text-xs text-indigo-200 uppercase tracking-wider">Gemini AI Writer</span>
          </div>
          <p className="text-[11px] text-slate-400 mb-2.5 leading-snug">
            Draft cold emails, subject lines & follow-ups instantly.
          </p>
          <button
            onClick={() => {
              setIsMobileOpen(false);
              if (onOpenAIGenerator) onOpenAIGenerator();
            }}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs transition-all shadow-md flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Open AI Writer
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
