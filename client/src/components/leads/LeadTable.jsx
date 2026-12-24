import React from 'react';
import Badge from '../common/Badge';
import { Mail, Phone, ExternalLink, Linkedin, Trash2, Edit2, Eye, Award } from 'lucide-react';

const LeadTable = ({
  leads,
  selectedIds,
  setSelectedIds,
  onViewDetails,
  onEdit,
  onDelete,
  onSendEmail,
}) => {
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(leads.map((l) => l._id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  return (
    <div className="w-full overflow-x-auto rounded-2xl glass-card border border-slate-200 dark:border-slate-800">
      <table className="w-full text-left text-xs sm:text-sm">
        <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
          <tr>
            <th className="p-4 w-10">
              <input
                type="checkbox"
                checked={leads.length > 0 && selectedIds.length === leads.length}
                onChange={handleSelectAll}
                className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500"
              />
            </th>
            <th className="p-4">Contact & Company</th>
            <th className="p-4">Industry & Country</th>
            <th className="p-4">Source</th>
            <th className="p-4">Status</th>
            <th className="p-4">Score</th>
            <th className="p-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
          {leads.length === 0 ? (
            <tr>
              <td colSpan={7} className="p-8 text-center text-slate-400">
                No leads match your filter criteria.
              </td>
            </tr>
          ) : (
            leads.map((lead) => {
              const isSelected = selectedIds.includes(lead._id);
              return (
                <tr
                  key={lead._id}
                  className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors ${
                    isSelected ? 'bg-brand-500/5 dark:bg-brand-500/10' : ''
                  }`}
                >
                  <td className="p-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleSelectOne(lead._id)}
                      className="rounded border-slate-300 dark:border-slate-700 text-brand-600 focus:ring-brand-500"
                    />
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-brand-600 dark:text-brand-400">
                        {lead.contactName.charAt(0)}
                      </div>
                      <div>
                        <button
                          onClick={() => onViewDetails(lead)}
                          className="font-semibold text-slate-900 dark:text-white hover:text-brand-500 dark:hover:text-brand-400 text-left transition-colors"
                        >
                          {lead.contactName}
                        </button>
                        <div className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                          <span>{lead.companyName}</span>
                          {lead.website && (
                            <a
                              href={lead.website}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-brand-400"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {lead.linkedinUrl && (
                            <a
                              href={lead.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="hover:text-blue-400"
                            >
                              <Linkedin className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className="block font-medium text-slate-800 dark:text-slate-200">
                      {lead.industry}
                    </span>
                    <span className="text-xs text-slate-400">{lead.country}</span>
                  </td>

                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
                      {lead.source}
                    </span>
                  </td>

                  <td className="p-4">
                    <Badge status={lead.status} />
                  </td>

                  <td className="p-4">
                    <div className="flex items-center gap-1.5 font-bold text-xs">
                      <Award className="w-4 h-4 text-amber-500" />
                      <span className={lead.score > 80 ? 'text-emerald-500' : 'text-slate-400'}>
                        {lead.score || 50}/100
                      </span>
                    </div>
                  </td>

                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => onSendEmail(lead)}
                        title="Send Cold Email"
                        className="p-1.5 rounded-lg text-brand-600 dark:text-brand-400 hover:bg-brand-500/10 transition-colors"
                      >
                        <Mail className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onViewDetails(lead)}
                        title="View Details"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEdit(lead)}
                        title="Edit Lead"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete(lead._id)}
                        title="Delete Lead"
                        className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default LeadTable;
