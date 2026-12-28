import React, { useState, useEffect } from 'react';
import api from '../services/api';
import Badge from '../components/common/Badge';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { Mail, Clock, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';

const EmailHistory = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/emails/logs', {
        params: { status: statusFilter, limit: 100 },
      });
      setLogs(data.logs);
    } catch (err) {
      toast.error('Failed to load email delivery logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [statusFilter]);

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Outbound Email Sender & Delivery History
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Review the latest 100 matching messages and SMTP errors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Sent">Sent</option>
            <option value="Opened">Opened</option>
            <option value="Delivered">Delivered</option>
            <option value="Clicked">Clicked</option>
            <option value="Failed">Failed</option>
          </select>

          <button
            onClick={fetchLogs}
            className="p-2.5 rounded-xl glass-card hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton count={6} />
      ) : (
        <div className="w-full overflow-x-auto rounded-2xl glass-card border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-100/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="p-4">Recipient Contact</th>
                <th className="p-4">Subject Line</th>
                <th className="p-4">Status</th>
                <th className="p-4">Dispatched / Scheduled Date</th>
                <th className="p-4">Delivery Diagnostics</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No email logs recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="p-4">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {log.contactId?.name || log.campaignId?.name || 'Direct message'}
                      </div>
                      <div className="text-xs text-slate-400 font-mono">{log.recipientEmail}</div>
                    </td>

                    <td className="p-4 max-w-xs truncate">
                      <span className="font-medium text-slate-900 dark:text-slate-200">
                        {log.subject}
                      </span>
                    </td>

                    <td className="p-4">
                      <Badge status={log.status} />
                    </td>

                    <td className="p-4 text-xs text-slate-400">
                      {log.scheduledFor
                        ? `Scheduled: ${new Date(log.scheduledFor).toLocaleString()}`
                        : new Date(log.sentAt || log.createdAt).toLocaleString()}
                    </td>

                    <td className="p-4 text-xs">
                      {log.errorMessage ? (
                        <span className="text-amber-500 font-medium">{log.errorMessage}</span>
                      ) : (
                        <span className="text-emerald-500 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Accepted by SMTP
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default EmailHistory;
