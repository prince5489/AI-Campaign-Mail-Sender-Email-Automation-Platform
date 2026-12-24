import React, { useState, useEffect } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Cpu,
  Sparkles,
  CheckCircle,
  Loader2,
  PieChart as PieChartIcon,
  Tag,
} from 'lucide-react';

const AIClassification = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [classifying, setClassifying] = useState(false);

  useEffect(() => {
    fetchContacts();
  }, []);

  const fetchContacts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/contacts?limit=50');
      setContacts(data.contacts || []);
    } catch (err) {
      toast.error('Failed to load contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleClassifyBatch = async () => {
    if (contacts.length === 0) return;
    setClassifying(true);
    try {
      const ids = contacts.map((c) => c._id);
      const { data } = await api.post('/contacts/batch-classify', { contactIds: ids });
      toast.success(`Successfully classified ${data.updatedCount} contacts using Gemini AI!`);
      fetchContacts();
    } catch (err) {
      toast.error('AI Classification failed');
    } finally {
      setClassifying(false);
    }
  };

  const categories = ['Business', 'Individual', 'Supplier', 'Manufacturer', 'Wholesaler', 'Retailer', 'Distributor', 'Corporate'];

  const categoryCounts = categories.map((cat) => ({
    name: cat,
    count: contacts.filter((c) => c.category === cat).length,
  }));

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold text-amber-300 uppercase tracking-widest">
              Gemini AI Contact Classification Engine
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            AI Contact Classification
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm">
            Categorize contacts into Business, Individual, Supplier, Manufacturer, Wholesaler, Retailer, Distributor & Corporate.
          </p>
        </div>

        <button
          onClick={handleClassifyBatch}
          disabled={classifying || contacts.length === 0}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-600/30 flex items-center gap-2 transition-all"
        >
          {classifying ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Analyzing Contact Metadata with Gemini...</span>
            </>
          ) : (
            <>
              <Cpu className="w-4 h-4 text-amber-300" />
              <span>Run Gemini AI Classification</span>
            </>
          )}
        </button>
      </div>

      {/* Category Breakdown Badges */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {categoryCounts.map((cat, idx) => (
          <div key={idx} className="bg-slate-900 border border-slate-800 p-4 rounded-2xl space-y-1">
            <span className="text-xs font-semibold text-slate-400 block">{cat.name}</span>
            <span className="text-xl font-extrabold text-white">{cat.count}</span>
            <span className="text-[10px] text-indigo-400 block">Classified Category</span>
          </div>
        ))}
      </div>

      {/* Contacts Table preview */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            Classified Prospects List ({contacts.length})
          </h2>
          <span className="text-xs text-slate-400">Gemini AI Model: gemini-1.5-flash</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="p-3">Company</th>
                <th className="p-3">Contact Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Category Tag</th>
                <th className="p-3">Email Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {contacts.map((c) => (
                <tr key={c._id} className="hover:bg-slate-800/40">
                  <td className="p-3 font-bold text-white">{c.company || '—'}</td>
                  <td className="p-3">{c.name}</td>
                  <td className="p-3 text-indigo-400 font-mono">{c.email}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {c.category}
                    </span>
                  </td>
                  <td className="p-3">{c.emailType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AIClassification;
