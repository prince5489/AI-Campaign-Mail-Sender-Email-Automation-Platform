import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Settings as SettingsIcon,
  Key,
  Mail,
  Clock,
  Globe,
  Sparkles,
  CheckCircle,
  Save,
  Loader2,
} from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('smtp');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings State
  const [saved,setSaved] = useState({});
  const [geminiApiKey, setGeminiApiKey] = useState('');
  const [provider, setProvider] = useState('SMTP');
  const [host, setHost] = useState('smtp.gmail.com');
  const [port, setPort] = useState(587);
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [fromName, setFromName] = useState('EmailPro AI Team');
  const [fromEmail, setFromEmail] = useState('');

  const [defaultSignature, setDefaultSignature] = useState('Best regards,\nEmailPro AI Outreach Team');
  const [defaultSubject, setDefaultSubject] = useState('Quick question regarding your business goals');
  const [dailyLimit, setDailyLimit] = useState(500);
  const [sendDelay, setSendDelay] = useState(30);
  const [timezone, setTimezone] = useState('America/New_York');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/settings');
      if (data) {
        setSaved(data);
        setGeminiApiKey(data.geminiApiKey || '');
        if (data.smtpSettings) {
          setProvider(data.smtpSettings.provider || 'SMTP');
          setHost(data.smtpSettings.host || 'smtp.gmail.com');
          setPort(data.smtpSettings.port || 587);
          setUser(data.smtpSettings.user === 'demo@emailpro.ai' ? '' : data.smtpSettings.user || '');
          setPass(data.smtpSettings.pass || '');
          setFromName(data.smtpSettings.fromName || 'EmailPro AI Team');
          setFromEmail(data.smtpSettings.fromEmail || '');
        }
        setDefaultSignature(data.defaultSignature || '');
        setDefaultSubject(data.defaultSubject || '');
        setDailyLimit(data.dailyLimit || 500);
        setSendDelay(data.sendDelay ?? 30);
        setTimezone(data.timezone || 'America/New_York');
      }
    } catch (err) {
      toast.error('Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const {data} = await api.put('/settings', {
        geminiApiKey,
        smtpSettings: {
          provider,
          host,
          port: Number(port),
          user,
          pass,
          fromName,
          fromEmail,
        },
        defaultSignature,
        defaultSubject,
        dailyLimit: Number(dailyLimit),
        sendDelay: Number(sendDelay),
        timezone,
      });

      setSaved(data);
      setPass('');
      setGeminiApiKey('');
      toast.success('Settings updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'smtp', label: 'SMTP & Mail Transports', icon: Mail },
    { id: 'gemini', label: 'Gemini AI API Key', icon: Key },
    { id: 'defaults', label: 'Defaults & Signature', icon: SettingsIcon },
    { id: 'limits', label: 'Limits & Timezone', icon: Clock },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
            System & Infrastructure Configuration
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Settings & Integrations
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Configure SMTP servers (SendGrid, SES, Outlook), Gemini AI Keys, and default signatures.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-xs transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-6 text-white">
        {/* Tab 1: SMTP Settings */}
        {activeTab === 'smtp' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-white mb-2">Mail settings</h2>
            <p>Saved account · {saved.hasMailCredentials ? 'Credentials saved, delivery unverified' : 'Sender credentials missing'}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Select Provider</label>
                <select
                  value={provider}
                  onChange={(e) => {setProvider(e.target.value);setPass('');}}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >

                  <option value="Resend">Resend (HTTPS)</option>
                  <option value="SMTP">Custom SMTP</option>
                  <option value="SendGrid">SendGrid SMTP</option>
                  <option value="Amazon SES">Amazon SES</option>
                  <option value="Outlook SMTP">Outlook SMTP</option>
                </select>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">From Display Name</label>
                <input
                  type="text"
                  value={fromName}
                  onChange={(e) => setFromName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Sender email</label>
                <input type="email" value={fromEmail} onChange={e => setFromEmail(e.target.value)}
                  placeholder={provider==='Resend'?'Verified sender address':'Defaults to your SMTP email'} className="w-full p-3 rounded-xl bg-slate-800" />
              </div>
              {provider !== 'Resend' && <><div>
                <label className="text-slate-300 font-semibold block mb-1">SMTP Host</label>
                <input
                  type="text"
                  value={host}
                  onChange={(e) => setHost(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">SMTP Port</label>
                <input
                  type="number"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">SMTP Username / Email</label>
                <input
                  type="text"
                  value={user}
                  onChange={(e) => setUser(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div></>}
              <div>
                <label className="text-slate-300 font-semibold block mb-1">{provider==='Resend'?'Resend API key':'SMTP Password / App Key'}</label>
                <input
                  type="password"
                  placeholder="Leave blank to keep saved credential"
                  value={pass}
                  onChange={(e) => setPass(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Gemini API Key */}
        {activeTab === 'gemini' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-white mb-2 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Google Gemini AI API Integration
            </h2>
            <p className="text-slate-400">
              {saved.hasGeminiKey ? 'Key configured. Generate a draft to verify access.' : 'No key configured. Add a Gemini API key to enable generation.'}
            </p>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Gemini API Key</label>
              <input
                type="password"
                placeholder="Leave blank to keep saved key"
                value={geminiApiKey}
                onChange={(e) => setGeminiApiKey(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white font-mono"
              />
            </div>
          </div>
        )}

        {/* Tab 3: Defaults & Signature */}
        {activeTab === 'defaults' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-white mb-2">Default Email Signature & Subject</h2>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Default Email Subject Line</label>
              <input
                type="text"
                value={defaultSubject}
                onChange={(e) => setDefaultSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>

            <div>
              <label className="text-slate-300 font-semibold block mb-1">Default Signature Body</label>
              <textarea
                rows={4}
                value={defaultSignature}
                onChange={(e) => setDefaultSignature(e.target.value)}
                className="w-full p-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
              />
            </div>
          </div>
        )}

        {/* Tab 4: Limits & Timezone */}
        {activeTab === 'limits' && (
          <div className="space-y-4 text-xs">
            <h2 className="text-base font-bold text-white mb-2">Sending Limits & Timezone</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Daily Email Limit</label>
                <input
                  type="number"
                  min="1" value={dailyLimit}
                  onChange={(e) => setDailyLimit(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Send Delay between emails (seconds)</label>
                <input
                  type="number"
                  min="0" value={sendDelay}
                  onChange={(e) => setSendDelay(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Default Timezone</label>
                <select
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-800 border border-slate-700 text-white"
                >
                  <option value="America/New_York">America/New_York (EST)</option>
                  <option value="America/Los_Angeles">America/Los_Angeles (PST)</option>
                  <option value="Europe/London">Europe/London (GMT)</option>
                  <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 flex items-center gap-2"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
