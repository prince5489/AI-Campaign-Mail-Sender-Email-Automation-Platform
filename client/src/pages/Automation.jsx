import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Sliders,
  Clock,
  RotateCcw,
  ShieldCheck,
  CheckCircle,
  Play,
  Pause,
  Sparkles,
} from 'lucide-react';

const Automation = () => {
  const [automations, setAutomations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [name, setName] = useState('Smart Follow-up & Rate Limiter');
  const [recurringRule, setRecurringRule] = useState('Daily');
  const [followUpDelayDays, setFollowUpDelayDays] = useState(3);
  const [autoRetryEnabled, setAutoRetryEnabled] = useState(true);
  const [minDelay, setMinDelay] = useState(15);
  const [maxDelay, setMaxDelay] = useState(45);

  useEffect(() => {
    fetchAutomations();
  }, []);

  const fetchAutomations = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/automation');
      setAutomations(data || []);
    } catch (err) {
      toast.error('Failed to load automation rules');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAutomation = async (e) => {
    e.preventDefault();
    try {
      if (Number(minDelay) > Number(maxDelay)) return toast.error("Minimum delay exceeds maximum delay");
      await api.post('/automation', {
        name,
        recurringRule,
        followUpDelayDays,
        autoRetryEnabled,
        smartDelayRange: { min: Number(minDelay), max: Number(maxDelay) },
      });
      toast.success('Automation rule created successfully');
      fetchAutomations();
    } catch (err) {
      toast.error('Failed to save automation rule');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
            Automation Workflows & Smart Scheduling
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Automation & Smart Rules
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Save rule settings here. Automatic dispatch and retries are not running on this deployment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Create Rule Form */}
        <form onSubmit={handleSaveAutomation} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
          <h2 className="text-base font-bold flex items-center gap-2 border-b border-slate-800 pb-3">
            <Clock className="w-4 h-4 text-indigo-400" />
            Create Automation Rule
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Rule Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Recurring Interval</label>
              <select
                value={recurringRule}
                onChange={(e) => setRecurringRule(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              >
                <option value="Once">Once</option>
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Follow-up Sequence Delay (Days)</label>
              <input
                type="number"
                value={followUpDelayDays}
                onChange={(e) => setFollowUpDelayDays(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Min Delay (sec)</label>
                <input
                  type="number"
                  value={minDelay}
                  onChange={(e) => setMinDelay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Max Delay (sec)</label>
                <input
                  type="number"
                  value={maxDelay}
                  onChange={(e) => setMaxDelay(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={autoRetryEnabled}
                onChange={(e) => setAutoRetryEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700"
              />
              <span className="text-slate-300 font-semibold">Enable Auto Retry for Bounced/Failed Emails</span>
            </label>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all mt-3"
            >
              Save Automation Rule
            </button>
          </div>
        </form>

        {/* Existing Automation Rules List */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
          <h2 className="text-base font-bold flex items-center gap-2 border-b border-slate-800 pb-3">
            <CheckCircle className="w-4 h-4 text-emerald-400" />
            Saved automation rules
          </h2>

          <div className="space-y-4">
            {!loading && !automations.length && <p className="text-sm text-slate-400">No saved rules yet.</p>}
            {automations.map((a) => (
              <div key={a._id} className="p-4 rounded-xl bg-slate-800/60 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-white">{a.name}</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Saved rule
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-400 pt-1">
                  <div>Recurring: <span className="text-white font-semibold">{a.recurringRule}</span></div>
                  <div>Follow-up: <span className="text-white font-semibold">{a.followUpDelayDays} days</span></div>
                  <div>Smart Delay: <span className="text-white font-semibold">{a.smartDelayRange?.min || 15}-{a.smartDelayRange?.max || 45}s</span></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Automation;
