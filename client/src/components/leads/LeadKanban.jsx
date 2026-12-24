import React from 'react';
import Badge from '../common/Badge';
import { Mail, Eye, Building2, Globe, Award } from 'lucide-react';

const LeadKanban = ({ kanbanData, onViewDetails, onSendEmail, onUpdateStatus }) => {
  const columns = ['New', 'Pending', 'Sent', 'Replied', 'Converted'];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4">
      {columns.map((column) => {
        const columnLeads = kanbanData[column] || [];
        return (
          <div
            key={column}
            className="glass-panel p-4 rounded-2xl flex flex-col min-h-[500px] bg-slate-100/50 dark:bg-slate-900/50"
          >
            {/* Column Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-3">
              <span className="font-bold text-xs uppercase tracking-wider text-slate-700 dark:text-slate-300">
                {column}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {columnLeads.length}
              </span>
            </div>

            {/* Kanban Cards Container */}
            <div className="space-y-3 flex-1 overflow-y-auto custom-scrollbar">
              {columnLeads.map((lead) => (
                <div
                  key={lead._id}
                  className="glass-card p-4 rounded-xl space-y-3 cursor-pointer group hover:border-brand-500/50"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4
                        onClick={() => onViewDetails(lead)}
                        className="font-semibold text-sm text-slate-900 dark:text-white hover:text-brand-500"
                      >
                        {lead.contactName}
                      </h4>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Building2 className="w-3 h-3" />
                        {lead.companyName}
                      </p>
                    </div>
                    <Badge status={lead.status} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="truncate max-w-[120px]">{lead.industry}</span>
                    <span className="flex items-center gap-1 font-semibold text-amber-500">
                      <Award className="w-3 h-3" />
                      {lead.score || 50}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs">
                    <span className="text-[10px] text-slate-400">{lead.source}</span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => onSendEmail(lead)}
                        title="Send Email"
                        className="p-1 rounded-lg hover:bg-brand-500/10 text-brand-500"
                      >
                        <Mail className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onViewDetails(lead)}
                        title="View Details"
                        className="p-1 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default LeadKanban;
