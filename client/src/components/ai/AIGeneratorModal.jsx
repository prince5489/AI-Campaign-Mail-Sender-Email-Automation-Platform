import React, { useState } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Sparkles, Copy, Check, Save, Send } from 'lucide-react';

const AIGeneratorModal = ({ isOpen, onClose, onSaveAsTemplate, onUseInComposer }) => {
  const [company, setCompany] = useState('');
  const [industry, setIndustry] = useState('Technology');
  const [website, setWebsite] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [tone, setTone] = useState('Professional & Direct');

  const [loading, setLoading] = useState(false);
  const [generatedResult, setGeneratedResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!company || !productDescription) {
      toast.error('Company name and product value proposition are required');
      return;
    }

    try {
      setLoading(true);
      const { data } = await api.post('/ai/generate-email', {
        companyName: company,
        industry,
        website,
        productDescription,
        tone,
      });

      const draft = data.data;
      setGeneratedResult({ ...draft, body: [draft.personalizedIntro, draft.body, draft.callToAction].filter(Boolean).join('\n\n') });
      if (data.data.fallback) toast.error('Template only. '+data.data.notice,{duration:7000});
        else toast.success('Gemini draft ready');
    } catch (err) {
      toast.error('Failed to generate AI email copy');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!generatedResult) return;
    const fullText = `Subject: ${generatedResult.subject}\n\n${generatedResult.body}`;
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="AI Outbound Copywriter (Gemini API Copilot)"
      maxWidth="max-w-3xl"
    >
      <div className="space-y-6">
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Target Company Name *
              </label>
              <input
                type="text"
                required
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="e.g. Stripe Scaling Corp"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Target Industry
              </label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                placeholder="e.g. FinTech / SaaS"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Website URL (Optional)
              </label>
              <input
                type="url"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                placeholder="https://stripescaling.com"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
                Tone of Voice
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
              >
                <option value="Professional & Direct">Professional & Direct</option>
                <option value="Casual & Friendly">Casual & Friendly</option>
                <option value="Aggressive SaaS Pitch">Aggressive SaaS Pitch</option>
                <option value="Storytelling & Social Proof">Storytelling & Social Proof</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Your Product Description & Key Value Proposition *
            </label>
            <textarea
              rows={3}
              required
              value={productDescription}
              onChange={(e) => setProductDescription(e.target.value)}
              placeholder="e.g. We provide AI-automated cold email SDR outreach that books 3x more demo calls without domain spam flags."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-brand-500 via-indigo-600 to-purple-600 hover:from-brand-600 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-glow flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
            {loading ? 'AI Crafting Copy...' : 'Generate High-Converting Cold Email'}
          </button>
        </form>

        {/* Output Result Card */}
        {generatedResult && (
          <div className="p-5 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-brand-500/30 space-y-3 animate-fade-in">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-2">
              <span className="font-bold text-xs uppercase tracking-wider text-brand-500 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                AI Generated Output
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-brand-500 flex items-center gap-1"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Subject Line:</span>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">
                {generatedResult.subject}
              </p>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-400 block mb-1">Body Copy:</span>
              <p className="text-xs sm:text-sm whitespace-pre-wrap text-slate-700 dark:text-slate-300 font-sans leading-relaxed">
                {generatedResult.body}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex items-center justify-end gap-3">
              {onSaveAsTemplate && (
                <button
                  onClick={() => onSaveAsTemplate(generatedResult)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save as Template
                </button>
              )}

              {onUseInComposer && (
                <button
                  onClick={() => onUseInComposer(generatedResult)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 shadow-glow flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  Use in Campaign Composer
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AIGeneratorModal;
