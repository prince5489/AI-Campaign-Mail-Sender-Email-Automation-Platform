import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Send,
  Plus,
  Paperclip,
  Clock,
  Sparkles,
  CheckCircle,
  Eye,
  Trash2,
  Play,
  Pause,
  X,
  FileText,
  Loader2,
} from 'lucide-react';

const Campaigns = ({ onOpenAIGenerator }) => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [dailyLimit, setDailyLimit] = useState(200);
  const [sendDelay, setSendDelay] = useState(30);
  const [status, setStatus] = useState('Draft');
  const [files, setFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCampaigns();
    api.get('/settings').then(({ data }) => {
      setSendDelay(data.sendDelay ?? 30);
      setDailyLimit(Math.min(data.dailyLimit || 200, 200));
    }).catch(() => toast.error('Could not load campaign defaults'));
  }, []);

  useEffect(() => {
    if (!campaigns.some(c => c.status === 'Sending')) return;
    const timer = setTimeout(fetchCampaigns, 5000);
    return () => clearTimeout(timer);
  }, [campaigns]);

  const launchDraft = async campaign => {
    if (!window.confirm('Send ' + campaign.name + ' to matching valid contacts now?')) return;
    try {
      await api.put('/campaigns/' + campaign._id, { status: 'Sending' });
      fetchCampaigns();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not start campaign');
    }
  };

  const fetchCampaigns = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/campaigns');
      setCampaigns(data || []);
    } catch (err) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    if (!name || !subject || !body) {
      toast.error('Please fill in campaign name, subject, and body');
      return;
    }

    if (status === 'Sending' && !window.confirm('Send to matching valid contacts now?')) return;
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('subject', subject);
      formData.append('body', body);
      formData.append('status', status);
      formData.append('dailyLimit', dailyLimit);
      formData.append('sendDelay', sendDelay);
      formData.append('audienceFilter', JSON.stringify({ category: categoryFilter }));

      for (let i = 0; i < files.length; i++) {
        formData.append('attachments', files[i]);
      }

      await api.post('/campaigns', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(status === 'Sending' ? 'Campaign launched successfully!' : 'Campaign saved as draft!');
      setIsModalOpen(false);
      resetForm();
      fetchCampaigns();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create campaign');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setName('');
    setSubject('');
    setBody('');
    setStatus('Draft');
    setFiles([]);
  };

  const handleDeleteCampaign = async (id) => {
    if (!window.confirm('Delete this campaign?')) return;
    try {
      await api.delete(`/campaigns/${id}`);
      toast.success('Campaign deleted');
      fetchCampaigns();
    } catch (err) {
      toast.error('Failed to delete campaign');
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
              Multi-Stage Cold Outreach Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
            Campaign Module ({campaigns.length})
          </h1>
        </div>

        <button
          onClick={() => setIsModalOpen(true)}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          Create New Campaign
        </button>
      </div>

      {/* Campaign List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaigns.map((c) => (
          <div key={c._id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 shadow-md flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white truncate max-w-[200px]">
                  {c.name}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    c.status === 'Sending'
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                      : c.status === 'Completed'
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      : 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                  }`}
                >
                  {c.status}
                </span>
              </div>

              <p className="text-xs font-medium text-slate-300 mt-2 line-clamp-1">
                Subject: {c.subject}
              </p>
              <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                {c.body}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] bg-slate-800/60 p-2 rounded-xl">
                <div>
                  <span className="block text-slate-400">Sent</span>
                  <span className="font-extrabold text-white text-xs">{c.stats?.sent || 0}</span>
                </div>
                <div>
                  <span className="block text-slate-400">Opened</span>
                  <span className="font-extrabold text-emerald-400 text-xs">{c.stats?.opened || 0}</span>
                </div>
                <div>
                  <span className="block text-slate-400">Clicked</span>
                  <span className="font-extrabold text-indigo-400 text-xs">{c.stats?.clicked || 0}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                {c.status === 'Draft' && <button className="text-xs text-indigo-300" onClick={() => launchDraft(c)}>Launch draft</button>}
                {c.status === 'Paused' && <span className="text-xs text-amber-400">Check valid recipients and email history.</span>}
                <button
                  onClick={() => handleDeleteCampaign(c._id)}
                  className="p-2 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-900/40"
                  title="Delete"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Campaign Wizard Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl p-6 space-y-4 shadow-2xl text-white my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Send className="w-4 h-4 text-indigo-400" />
                Create Email Campaign Wizard
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300">Campaign Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Q3 Enterprise Buyers Outreach"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">Email Subject Line</label>
                  <button
                    type="button"
                    onClick={onOpenAIGenerator}
                    className="text-[11px] font-semibold text-amber-400 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3" />
                    AI Subject Generator
                  </button>
                </div>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quick question regarding {company}'s Q3 goals"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-300">Email Body (Supports variables: {"{name}"}, {"{company}"})</label>
                  <button
                    type="button"
                    onClick={onOpenAIGenerator}
                    className="text-[11px] font-semibold text-indigo-400 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    Generate with Gemini AI
                  </button>
                </div>
                <textarea
                  rows={5}
                  required
                  placeholder="Hi {name}, I noticed {company} has been expanding..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="w-full p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Attachments */}
              <div>
                <label className="text-xs font-semibold text-slate-300">Attachments (up to 5 files, 5 MB each, 12 MB total)</label>
                <input
                  type="file"
                  multiple
                  onChange={(e) => setFiles(Array.from(e.target.files))}
                  className="w-full text-xs text-slate-400 mt-1 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-300">Target Category</label>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  >
                    <option value="All">All Categories</option>
                    <option value="Business">Business</option>
                    <option value="Wholesaler">Wholesaler</option>
                    <option value="Distributor">Distributor</option>
                    {['Individual','Supplier','Manufacturer','Retailer','Corporate'].map(v => <option key={v}>{v}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Recipient limit</label>
                  <input
                    type="number"
                    min="1" value={dailyLimit}
                    onChange={(e) => setDailyLimit(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-300">Delay (seconds)</label>
                  <input
                    type="number"
                    min="0" value={sendDelay}
                    onChange={(e) => setSendDelay(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  onClick={() => setStatus('Draft')}
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white font-semibold text-xs border border-slate-700 hover:bg-slate-700"
                >
                  Save Draft
                </button>
                <button
                  type="submit"
                  onClick={() => setStatus('Sending')}
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2"
                >
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  Launch Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Campaigns;
