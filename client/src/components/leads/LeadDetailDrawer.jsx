import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Badge from '../common/Badge';
import {
  X,
  Building2,
  Mail,
  Phone,
  Globe,
  Linkedin,
  Clock,
  Sparkles,
  Award,
  Send,
  Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';

const LeadDetailDrawer = ({ lead, onClose, onSendEmail }) => {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!lead?._id) return;
      try {
        setLoading(true);
        const { data } = await api.get(`/leads/${lead._id}`);
        setDetails(data);
      } catch (err) {
        toast.error('Failed to load lead activity details');
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [lead?._id]);

  if (!lead) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-950/60 backdrop-blur-sm animate-fade-in flex justify-end">
      <div className="w-full max-w-xl glass-panel h-full border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between overflow-hidden">
        {/* Drawer Header */}
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 font-bold text-lg flex items-center justify-center border border-brand-500/20">
              {lead.contactName.charAt(0)}
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {lead.contactName}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                {lead.companyName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar space-y-6 flex-1">
          {/* Status & Lead Score Banner */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-400">Current Status:</span>
              <Badge status={lead.status} />
            </div>

            <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1 rounded-xl text-xs font-bold border border-amber-500/20">
              <Award className="w-4 h-4" />
              Score: {lead.score || 50}/100
            </div>
          </div>

          {/* AI Lead Summary Widget */}
          {details?.aiSummary && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-900/30 via-indigo-900/20 to-purple-900/30 border border-brand-500/30 text-xs leading-relaxed space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-brand-400 uppercase tracking-wider">
                <Sparkles className="w-4 h-4 text-amber-400" />
                AI Lead Intelligence Summary
              </div>
              <p className="text-slate-300">{details.aiSummary}</p>
            </div>
          )}

          {/* Contact Details Grid */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Contact Information
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Email</span>
                <span className="font-medium text-slate-900 dark:text-white truncate block">
                  {lead.email}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Phone</span>
                <span className="font-medium text-slate-900 dark:text-white block">
                  {lead.phone || 'N/A'}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Industry</span>
                <span className="font-medium text-slate-900 dark:text-white block">
                  {lead.industry}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-100/60 dark:bg-slate-800/40 border border-slate-200/50 dark:border-slate-800">
                <span className="text-slate-400 block mb-1">Source</span>
                <span className="font-medium text-slate-900 dark:text-white block">
                  {lead.source}
                </span>
              </div>
            </div>
          </div>

          {/* Activity Timeline */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
              <span>Activity & Engagement Audit Trail</span>
              <Clock className="w-3.5 h-3.5" />
            </h4>

            <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
              {details?.activities?.map((act) => (
                <div key={act._id} className="relative group">
                  <div className="absolute -left-6 top-0.5 w-4 h-4 rounded-full bg-brand-500 ring-4 ring-white dark:ring-slate-900 flex items-center justify-center text-[10px] text-white">
                    •
                  </div>
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">{act.type}</span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(act.timestamp).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{act.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Drawer Footer CTA */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex items-center justify-end gap-3">
          <button
            onClick={() => onSendEmail(lead)}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-brand-500 to-indigo-600 hover:from-brand-600 hover:to-indigo-700 text-white font-semibold text-xs sm:text-sm shadow-glow flex items-center justify-center gap-2"
          >
            <Send className="w-4 h-4" />
            Send Outreach Email Now
          </button>
        </div>
      </div>
    </div>
  );
};

export default LeadDetailDrawer;
