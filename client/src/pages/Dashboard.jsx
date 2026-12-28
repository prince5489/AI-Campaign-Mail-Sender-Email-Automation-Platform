import toast from 'react-hot-toast';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Users,
  Building,
  User,
  Send,
  MailCheck,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Plus,
  ArrowUpRight,
  RefreshCw,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const Dashboard = ({ onOpenAIGenerator }) => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartTimeframe, setChartTimeframe] = useState('weekly');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const { data: res } = await api.get('/analytics');
      setData(res);
    } catch (err) {
      toast.error('Could not refresh the dashboard');
    } finally {
      setLoading(false);
    }
  };

  const metrics = data?.metrics || {};

  const statCards = [
    {
      title: 'Total Contacts',
      value: metrics.totalContacts ?? 0,
      icon: Users,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Business Emails',
      value: metrics.businessEmails ?? 0,
      icon: Building,
      color: 'from-emerald-600 to-teal-600',
    },
    {
      title: 'Personal Emails',
      value: metrics.personalEmails ?? 0,
      icon: User,
      color: 'from-purple-600 to-violet-600',
    },
    {
      title: 'Total Campaigns',
      value: metrics.totalCampaigns ?? 0,
      icon: Send,
      color: 'from-indigo-600 to-violet-600',
    },
    {
      title: 'Emails Sent',
      value: metrics.emailsSent ?? 0,
      icon: MailCheck,
      color: 'from-cyan-600 to-blue-600',
    },
    {
      title: 'Success Rate',
      value: `${metrics.successRate ?? 0}%`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-green-600',
    },
    {
      title: 'Bounce Rate',
      value: `${metrics.bounceRate ?? 0}%`,
      icon: AlertTriangle,
      color: 'from-amber-500 to-orange-600',
    },
  ];

  const chartData = chartTimeframe === 'weekly' ? (data?.weeklyData || []) : (data?.monthlyData || []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Apollo & HubSpot Inspired
            </span>
            <span className="text-xs text-slate-400">Welcome back</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">
            EmailPro AI Dashboard
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Automated lead discovery, AI cold email writing, and multi-channel campaign analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchDashboardData}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={onOpenAIGenerator}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-xs sm:text-sm transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            AI Email Writer
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-slate-900 dark:bg-slate-900/90 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-all shadow-md group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-400">{card.title}</span>
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white shadow-md`}
                >
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div className="mt-3">
                <span className="text-2xl font-extrabold text-white tracking-tight">
                  {card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Chart & Recent Campaigns Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Performance Chart */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-400" />
                Outreach Performance & Engagement
              </h2>
              <p className="text-xs text-slate-400">Track sent emails vs opens & clicks over time</p>
            </div>
            <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl text-xs">
              <button
                onClick={() => setChartTimeframe('weekly')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  chartTimeframe === 'weekly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Weekly
              </button>
              <button
                onClick={() => setChartTimeframe('monthly')}
                className={`px-3 py-1 rounded-lg font-medium transition-all ${
                  chartTimeframe === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>

          <div className="h-72 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey={chartTimeframe === 'weekly' ? 'day' : 'month'} stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
                <Area type="monotone" dataKey="sent" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorSent)" name="Sent" />
                <Area type="monotone" dataKey="opened" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorOpened)" name="Opened" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Campaigns Table Card */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <Send className="w-4 h-4 text-violet-400" />
                Recent Campaigns
              </h2>
              <a href="/campaigns" className="text-xs text-indigo-400 font-semibold hover:underline">
                View All
              </a>
            </div>

            <div className="space-y-3">
              {!loading && !data?.recentCampaigns?.length && <p className="text-sm text-slate-400">No campaigns yet.</p>}
              {(data?.recentCampaigns || []).map((camp) => (
                <div
                  key={camp._id}
                  className="p-3 rounded-xl bg-slate-800/60 border border-slate-800 hover:border-slate-700 transition-all flex items-center justify-between"
                >
                  <div className="space-y-0.5">
                    <span className="block text-xs font-bold text-white truncate max-w-[170px]">
                      {camp.name}
                    </span>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <span>{camp.stats?.sent || 0} Sent</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">
                        {camp.stats?.sent ? Math.round((camp.stats.opened / camp.stats.sent) * 100) : 0}% Open
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      camp.status === 'Sending'
                        ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                        : camp.status === 'Completed'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                    }`}
                  >
                    {camp.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Send success rate</span>
              <span className="text-emerald-400 font-bold">{metrics.successRate ?? 0}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
