import React, { useEffect, useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Send,
  Sparkles,
  Paperclip,
  Loader2,
  Mail,
  User,
  Building,
  CheckCircle,
  Copy,
} from 'lucide-react';

const SendEmail = ({ onOpenAIGenerator }) => {
  const [settings,setSettings] = useState(null);
  const [to, setTo] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/settings').then(({ data }) => {
      setSettings(data);
      setSubject(current => current || data.defaultSubject || '');
      setBody(current => current || (data.defaultSignature ? '\n\n' + data.defaultSignature : ''));
    }).catch(() => toast.error('Could not load email defaults'));
  }, []);

  // AI Assistant Parameters
  const [contactName, setContactName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industry, setIndustry] = useState('');
  const [promptType, setPromptType] = useState('Cold Email');
  const [aiLoading, setAiLoading] = useState(false);

  const handleAIGenerate = async () => {
    setAiLoading(true);
    try {
      const { data } = await api.post('/ai/generate-email', {
        promptType,
        contactName,
        companyName,
        industry,
      });

      if (data.data) {
        setSubject(data.data.subject || '');
        setBody([data.data.personalizedIntro, data.data.body, data.data.callToAction].filter(Boolean).join('\n\n'));
        if (data.data.fallback) toast.error('Template only. '+data.data.notice,{duration:7000});
        else toast.success('Gemini draft ready');
      }
    } catch (err) {
      toast.error('Failed to generate AI email');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSendEmail = async (e) => {
    e.preventDefault();
    if (!to || !subject || !body) {
      toast.error('Please enter recipient email, subject, and body');
      return;
    }

    setLoading(true);
    try {
      await api.post('/emails/send-quick', { to, subject, body });
      toast.success(`Email successfully sent to ${to}!`);
      setTo('');
      setSubject('');
      setBody('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-semibold text-amber-300 uppercase tracking-widest">
            AI Email Writer & Direct Dispatcher
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Send Email & AI Writer
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Draft with Gemini and send through your mail provider.
          {settings && (!settings.hasMailCredentials || !settings.hasGeminiKey) && <span className="block text-amber-300 mt-2">
            {!settings.hasMailCredentials && 'Sender credentials missing. '}
            {!settings.hasGeminiKey && 'Only template drafts are available without a Gemini key. '}
            <a href="/settings" className="underline">Open Settings</a>
          </span>}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gemini AI Generator Widget Panel */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
            <h2 className="text-base font-bold">AI Email Generator</h2>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">Target Name</label>
              <input
                type="text"
                placeholder="e.g. Sarah Connor"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Company Name</label>
              <input
                type="text"
                placeholder="e.g. Apex Traders LLC"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Industry</label>
              <input
                type="text"
                placeholder="e.g. B2B SaaS / Wholesale Imports"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Email Type</label>
              <select
                value={promptType}
                onChange={(e) => setPromptType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white"
              >
                <option value="Cold Email">Cold Email</option>
                <option value="Follow-up Email">Follow-up Email</option>
                <option value="Personalized Introduction">Personalized Introduction</option>
                <option value="Call to Action Pitch">Call to Action Pitch</option>
              </select>
            </div>

            <button
              onClick={handleAIGenerate}
              disabled={aiLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-extrabold text-xs shadow-md flex items-center justify-center gap-2 transition-all mt-2"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Drafting Content...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Email Copy</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Email Editor & Composer Panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4 text-white">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h2 className="text-base font-bold flex items-center gap-2">
              <Mail className="w-4 h-4 text-indigo-400" />
              Compose & Send Email
            </h2>
            <span className="text-xs text-slate-400">{settings?.smtpSettings?.provider || 'Mail provider'}</span>
          </div>

          <form onSubmit={handleSendEmail} className="space-y-4 text-xs">
            <div>
              <label className="text-slate-300 font-semibold block mb-1">To (Recipient Email)</label>
              <input
                type="email"
                required
                placeholder="prospect@company.com"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Subject</label>
              <input
                type="text"
                required
                placeholder="Subject line..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Body Text</label>
              <textarea
                rows={10}
                required
                placeholder="Email content..."
                value={body}
                onChange={(e) => setBody(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Send Email Now</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SendEmail;
