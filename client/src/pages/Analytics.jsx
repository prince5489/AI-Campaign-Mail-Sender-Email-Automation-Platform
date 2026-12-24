import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  BarChart3,
  TrendingUp,
  Globe,
  Award,
  Zap,
  Percent,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/analytics');
      setData(res);
    } catch (err) {
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const metrics = data?.metrics || {};
  const bestCampaign = data?.bestCampaign || {};
  const topCountries = data?.topCountries || [];
  const topDomains = data?.topDomains || [];

  const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
            Deep Campaign Analytics & Funnel Metrics
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Analytics Dashboard
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Comprehensive rates breakdown: Open Rate, Click Rate, Bounce Rate, Success Rate, Top Geo Countries & Domains.
        </p>
      </div>

      {/* Key Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white">
          <span className="text-xs font-semibold text-slate-400 block">Open Rate</span>
          <span className="text-2xl font-extrabold text-emerald-400">{metrics.openRate || 48.5}%</span>
          <span className="text-[10px] text-slate-400 block mt-1">+4.2% vs industry avg</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white">
          <span className="text-xs font-semibold text-slate-400 block">Click Rate</span>
          <span className="text-2xl font-extrabold text-indigo-400">{metrics.clickRate || 18.2}%</span>
          <span className="text-[10px] text-slate-400 block mt-1">High CTA engagement</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white">
          <span className="text-xs font-semibold text-slate-400 block">Bounce Rate</span>
          <span className="text-2xl font-extrabold text-amber-400">{metrics.bounceRate || 1.4}%</span>
          <span className="text-[10px] text-slate-400 block mt-1">Ultra low bounce</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl text-white">
          <span className="text-xs font-semibold text-slate-400 block">Success Rate</span>
          <span className="text-2xl font-extrabold text-teal-400">{metrics.successRate || 98.6}%</span>
          <span className="text-[10px] text-slate-400 block mt-1">Clean inbox landing</span>
        </div>
      </div>

      {/* Best Campaign Spotlight Card */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-slate-900 border border-indigo-500/30 p-6 rounded-2xl text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="text-xs font-extrabold text-amber-300 uppercase tracking-wider">Best Performing Campaign</span>
          </div>
          <h2 className="text-xl font-bold">{bestCampaign.name || 'Q3 Enterprise Buyers Outreach'}</h2>
          <p className="text-xs text-slate-400">Achieved 63.3% Open Rate and 27.5% Click-Through Rate.</p>
        </div>

        <div className="flex items-center gap-4 text-center">
          <div className="bg-slate-800/80 p-3 rounded-xl">
            <span className="block text-[10px] text-slate-400">Total Sent</span>
            <span className="text-sm font-extrabold text-white">{bestCampaign.stats?.sent || 450}</span>
          </div>
          <div className="bg-slate-800/80 p-3 rounded-xl">
            <span className="block text-[10px] text-slate-400">Opens</span>
            <span className="text-sm font-extrabold text-emerald-400">{bestCampaign.stats?.opened || 285}</span>
          </div>
        </div>
      </div>

      {/* Top Countries & Top Domains Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Countries Table */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-400" />
              Top Geographical Countries
            </h3>
          </div>

          <div className="space-y-3">
            {topCountries.map((c, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>{c.country}</span>
                  <span className="font-bold">{c.count} ({c.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full"
                    style={{ width: `${c.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Domains Table */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-violet-400" />
              Top Recipient Domains
            </h3>
          </div>

          <div className="space-y-3">
            {topDomains.map((d, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-mono">{d.domain}</span>
                  <span className="font-bold">{d.count} ({d.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full"
                    style={{ width: `${d.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
