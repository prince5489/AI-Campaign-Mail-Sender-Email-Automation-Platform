import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Send, Clock, Sparkles, Eye, Trash2 } from 'lucide-react';

const EmailComposerModal = ({ isOpen, onClose, targetLeads = [], templates = [], onOpenAIGenerator }) => {
  const [campaignMode, setCampaignMode] = useState('single'); // 'single' | 'sequence'
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [scheduleDate, setScheduleDate] = useState('');
  const [isScheduling, setIsScheduling] = useState(false);
  const [isPreview, setIsPreview] = useState(false);
  const [previewContent, setPreviewContent] = useState({ renderedSubject: '', renderedBody: '' });
  const [loading, setLoading] = useState(false);

  // Multi-step sequence campaign state
  const [steps, setSteps] = useState([
    { subject: '', body: '', delayDays: 0, id: 1 }
  ]);
  const [activeStepIndex, setActiveStepIndex] = useState(0);

  useEffect(() => {
    if (templates.length > 0 && !selectedTemplateId) {
      const first = templates[0];
      setSelectedTemplateId(first._id);
      setSubject(first.subject);
      setBody(first.body);

      // Initialize the first step of sequence campaign too
      setSteps([
        { subject: first.subject, body: first.body, delayDays: 0, id: Date.now() }
      ]);
    }
  }, [templates]);

  const handleTemplateChange = (e) => {
    const id = e.target.value;
    setSelectedTemplateId(id);
    const tmpl = templates.find((t) => t._id === id);
    if (tmpl) {
      if (campaignMode === 'single') {
        setSubject(tmpl.subject);
        setBody(tmpl.body);
      } else {
        const updatedSteps = [...steps];
        updatedSteps[activeStepIndex] = {
          ...updatedSteps[activeStepIndex],
          subject: tmpl.subject,
          body: tmpl.body,
        };
        setSteps(updatedSteps);
      }
    }
  };

  const getActiveSubject = () => {
    return campaignMode === 'single' ? subject : (steps[activeStepIndex]?.subject || '');
  };

  const getActiveBody = () => {
    return campaignMode === 'single' ? body : (steps[activeStepIndex]?.body || '');
  };

  const handleSubjectChange = (val) => {
    if (campaignMode === 'single') {
      setSubject(val);
    } else {
      const updatedSteps = [...steps];
      updatedSteps[activeStepIndex] = {
        ...updatedSteps[activeStepIndex],
        subject: val,
      };
      setSteps(updatedSteps);
    }
  };

  const handleBodyChange = (val) => {
    if (campaignMode === 'single') {
      setBody(val);
    } else {
      const updatedSteps = [...steps];
      updatedSteps[activeStepIndex] = {
        ...updatedSteps[activeStepIndex],
        body: val,
      };
      setSteps(updatedSteps);
    }
  };

  const handleDelayChange = (val) => {
    const updatedSteps = [...steps];
    updatedSteps[activeStepIndex] = {
      ...updatedSteps[activeStepIndex],
      delayDays: val,
    };
    setSteps(updatedSteps);
  };

  const addFollowUpStep = () => {
    setSteps([
      ...steps,
      { subject: '', body: '', delayDays: 3, id: Date.now() } // default to 3 days delay
    ]);
    setActiveStepIndex(steps.length);
  };

  const removeStep = (index, e) => {
    e.stopPropagation();
    if (steps.length <= 1) return;
    const updatedSteps = steps.filter((_, idx) => idx !== index);
    setSteps(updatedSteps);
    setActiveStepIndex(Math.max(0, index - 1));
  };

  const handlePreview = async () => {
    const sample = targetLeads[0] || {
      contactName: 'Alex Rivera',
      companyName: 'TechScale Inc',
      website: 'https://techscale.io',
    };

    const subj = getActiveSubject();
    const bdy = getActiveBody();

    if (!subj || !bdy) {
      toast.error('Please add subject and body to preview');
      return;
    }

    try {
      const { data } = await api.post('/templates/preview', {
        subject: subj,
        body: bdy,
        sampleLead: sample,
      });
      setPreviewContent({
        renderedSubject: data.renderedSubject || data.subject,
        renderedBody: data.renderedBody || data.body
      });
      setIsPreview(true);
    } catch (err) {
      toast.error('Failed to generate template preview');
    }
  };

  const handleSend = async () => {
    if (campaignMode === 'single') {
      if (!subject || !body) {
        toast.error('Subject and email body are required');
        return;
      }

      try {
        setLoading(true);
        if (targetLeads.length === 1) {
          if (isScheduling && scheduleDate) {
            await api.post('/emails/schedule', {
              leadId: targetLeads[0]._id,
              templateId: selectedTemplateId,
              subject,
              body,
              scheduledFor: scheduleDate,
            });
            toast.success('Email outreach scheduled successfully');
          } else {
            const { data } = await api.post('/emails/send', {
              leadId: targetLeads[0]._id,
              templateId: selectedTemplateId,
              subject,
              body,
            });
            toast.success(data.message);
          }
        } else {
          const leadIds = targetLeads.map((l) => l._id);
          const { data } = await api.post('/emails/send-bulk', {
            leadIds,
            templateId: selectedTemplateId,
            subject,
            body,
          });
          toast.success(data.message);
        }
        onClose();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to dispatch email campaign');
      } finally {
        setLoading(false);
      }
    } else {
      // Sequence Campaign
      if (targetLeads.length === 0) {
        toast.error('No target leads selected for the campaign');
        return;
      }
      for (let i = 0; i < steps.length; i++) {
        if (!steps[i].subject || !steps[i].body) {
          toast.error(`Subject and body are required for Step ${i + 1}`);
          return;
        }
        if (i > 0) {
          const delay = parseFloat(steps[i].delayDays);
          if (isNaN(delay) || delay <= 0) {
            toast.error(`Step ${i + 1} must have a delay greater than 0 days`);
            return;
          }
        }
      }

      try {
        setLoading(true);
        const leadIds = targetLeads.map((l) => l._id);
        const { data } = await api.post('/emails/send-sequence', {
          leadIds,
          steps: steps.map((s, idx) => ({
            subject: s.subject,
            body: s.body,
            delayDays: idx === 0 ? 0 : parseFloat(s.delayDays),
          })),
        });
        toast.success(data.message);
        onClose();
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to dispatch campaign');
      } finally {
        setLoading(false);
      }
    }
  };

  // Helper function to inject generated AI content into composer
  const handleAIFeedback = (copy) => {
    if (campaignMode === 'single') {
      setSubject(copy.subject);
      setBody(copy.body);
    } else {
      const updatedSteps = [...steps];
      updatedSteps[activeStepIndex] = {
        ...updatedSteps[activeStepIndex],
        subject: copy.subject,
        body: copy.body,
      };
      setSteps(updatedSteps);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        targetLeads.length === 1
          ? `Cold Outreach to ${targetLeads[0].contactName} (${targetLeads[0].companyName})`
          : `Campaign Composer (${targetLeads.length} Selected Prospects)`
      }
      maxWidth="max-w-3xl"
    >
      <div className="space-y-4">
        {/* Campaign Mode Switcher */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200/40 dark:border-slate-700/40">
          <button
            type="button"
            onClick={() => {
              setCampaignMode('single');
              setIsPreview(false);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              campaignMode === 'single'
                ? 'bg-white dark:bg-slate-900 text-brand-500 shadow-sm border border-slate-200/10 dark:border-slate-800'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Single Outreach
          </button>
          <button
            type="button"
            onClick={() => {
              setCampaignMode('sequence');
              setIsPreview(false);
            }}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all ${
              campaignMode === 'sequence'
                ? 'bg-white dark:bg-slate-900 text-brand-500 shadow-sm border border-slate-200/10 dark:border-slate-800'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Multi-Step Sequence Campaign
          </button>
        </div>

        {/* Sequence Steps Navigation */}
        {campaignMode === 'sequence' && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1.5 border-b border-slate-100 dark:border-slate-800/80 scrollbar-thin">
            {steps.map((step, idx) => (
              <button
                key={step.id || idx}
                type="button"
                onClick={() => {
                  setActiveStepIndex(idx);
                  setIsPreview(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap ${
                  activeStepIndex === idx
                    ? 'bg-brand-500/10 border-brand-500/30 text-brand-500'
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{idx === 0 ? 'Step 1 (Immediate)' : `Step ${idx + 1} (+${step.delayDays}d)`}</span>
                {idx > 0 && (
                  <span
                    onClick={(e) => removeStep(idx, e)}
                    className="p-0.5 rounded-md hover:bg-rose-500/20 hover:text-rose-500 transition-colors ml-0.5"
                  >
                    ✕
                  </span>
                )}
              </button>
            ))}
            <button
              type="button"
              onClick={addFollowUpStep}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-500 text-white hover:bg-brand-600 transition-all whitespace-nowrap flex items-center gap-1"
            >
              + Add Follow-up
            </button>
          </div>
        )}

        {/* Delay configuration widget for sub-steps */}
        {campaignMode === 'sequence' && activeStepIndex > 0 && (
          <div className="p-3.5 rounded-xl bg-slate-100/50 dark:bg-slate-800/30 border border-slate-200/60 dark:border-slate-800 flex items-center gap-3">
            <Clock className="w-4 h-4 text-brand-500" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">Wait</span>
              <input
                type="number"
                min="1"
                step="1"
                value={steps[activeStepIndex]?.delayDays || ''}
                onChange={(e) => handleDelayChange(e.target.value)}
                className="w-16 px-2 py-1 text-center rounded-lg bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-white"
              />
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">days after the previous step before dispatching this follow-up.</span>
            </div>
          </div>
        )}

        {/* Template Selector & AI Copilot Button */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Select Saved Template
            </label>
            <select
              value={selectedTemplateId}
              onChange={handleTemplateChange}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              <option value="">-- Choose template (Optional) --</option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.title} ({t.category})
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                if (onOpenAIGenerator) onOpenAIGenerator();
              }}
              className="w-full py-2 px-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold text-xs transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              AI Outreach Copilot
            </button>
          </div>
        </div>

        {/* Variables Pills */}
        <div className="p-3 rounded-xl bg-slate-100/70 dark:bg-slate-800/50 border border-slate-200/50 dark:border-slate-800 text-xs flex items-center gap-2 flex-wrap">
          <span className="text-slate-400 font-medium">Variables:</span>
          <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 font-mono">
            {"{{name}}"}
          </span>
          <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 font-mono">
            {"{{company}}"}
          </span>
          <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-500 font-mono">
            {"{{website}}"}
          </span>
        </div>

        {/* Subject input */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Email Subject Line *
          </label>
          <input
            type="text"
            value={getActiveSubject()}
            onChange={(e) => handleSubjectChange(e.target.value)}
            placeholder="e.g. Quick question regarding {{company}}'s growth"
            className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none font-medium"
          />
        </div>

        {/* Body textarea */}
        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Email Body Content *
          </label>
          <textarea
            rows={8}
            value={getActiveBody()}
            onChange={(e) => handleBodyChange(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none font-sans leading-relaxed"
          />
        </div>

        {/* Toggle Schedule Option (Only for Single Outreach mode) */}
        {campaignMode === 'single' && (
          <div className="flex items-center gap-3 pt-1">
            <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={isScheduling}
                onChange={(e) => setIsScheduling(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500"
              />
              <Clock className="w-3.5 h-3.5 text-brand-500" />
              Schedule for later dispatch
            </label>

            {isScheduling && (
              <input
                type="datetime-local"
                value={scheduleDate}
                onChange={(e) => setScheduleDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white"
              />
            )}
          </div>
        )}

        {/* Live Preview Pane */}
        {isPreview && (
          <div className="p-4 rounded-2xl bg-slate-100/90 dark:bg-slate-800/90 border border-brand-500/30 text-xs space-y-2 animate-fade-in">
            <span className="font-bold text-brand-500 block uppercase tracking-wider text-[10px]">
              Live Prospect Preview ({campaignMode === 'single' ? 'Single Outreach' : `Step ${activeStepIndex + 1}`})
            </span>
            <div className="font-bold text-slate-900 dark:text-white">
              Subject: {previewContent.renderedSubject}
            </div>
            <div className="whitespace-pre-wrap text-slate-700 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-700">
              {previewContent.renderedBody}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-4 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={handlePreview}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <Eye className="w-4 h-4 text-brand-500" />
            Preview Substituted Email
          </button>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={loading}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 disabled:opacity-50 shadow-glow flex items-center gap-2"
            >
              <Send className="w-4 h-4" />
              {loading
                ? 'Dispatching...'
                : campaignMode === 'single'
                ? isScheduling
                  ? 'Schedule Email'
                  : 'Send Campaign'
                : 'Launch Campaign Sequence'}
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default EmailComposerModal;
