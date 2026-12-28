import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Search,
  Globe,
  Linkedin,
  Facebook,
  Building,
  CheckCircle,
  Plus,
  Loader2,
  Mail,
  Phone,
  User,
  ExternalLink,
  Sparkles,
} from 'lucide-react';

const LeadDiscovery = () => {
  const [keyword, setKeyword] = useState('');
  const [source, setSource] = useState('All');
  const [country, setCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);

  const sources = [
    { name: 'All', icon: Search },
    { name: 'Manual', icon: User },
    { name: 'CSV Upload', icon: Mail },
    { name: 'Google', icon: Globe },
    { name: 'LinkedIn', icon: Linkedin },
    { name: 'Facebook', icon: Facebook },
    { name: 'Business Directories', icon: Building },
    { name: 'Company Websites', icon: Globe },
  ];

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!keyword) {
      toast.error('Please enter a target buyer search keyword');
      return;
    }

    setLoading(true);
    setSearched(true);

    try {
      const { data } = await api.post('/lead-discovery/discover', {
        keyword,
        source,
        country,
      });

      if (data.leads) {
        setResults(data.leads);
        toast.success(`Found ${data.leads.length} saved contacts.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to perform lead discovery');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
            Contact search
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Lead Discovery Module
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Find saved contacts by name, company, email or tag. Filter by original source and country.
        </p>
      </div>

      {/* Search Bar Form */}
      <form onSubmit={handleSearch} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">
              Search Target Buyer Keyword
            </label>
            <div className="relative">
              <Search className="w-5 h-5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder='e.g., "Singing Bowl Buyers USA", "Solar Panel Distributors"'
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300">Target Country</label>
            <input
              type="text"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="e.g., United States"
              className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* Source Selector */}
        <div className="space-y-2">
          <label className="text-xs font-semibold text-slate-300">Search Source Platform</label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {sources.map((src) => {
              const Icon = src.icon;
              const isSelected = source === src.name;
              return (
                <button
                  type="button"
                  key={src.name}
                  onClick={() => setSource(src.name)}
                  className={`flex items-center gap-2 p-3 rounded-xl text-xs font-semibold border transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/30'
                      : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{src.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold text-sm shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Searching contacts…</span>
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              <span>Search saved contacts</span>
            </>
          )}
        </button>
      </form>

      {/* Results Table */}
      {searched && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" />
              Matching contacts ({results.length})
            </h2>
            <span className="text-xs text-slate-400">Source: {source}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                  <th className="p-3">Company Name</th>
                  <th className="p-3">Person Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Website</th>
                  <th className="p-3">Country</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {results.map((lead, idx) => (
                  <tr key={lead._id || idx} className="hover:bg-slate-800/50 transition-colors">
                    <td className="p-3 font-bold text-white">{lead.company}</td>
                    <td className="p-3">{lead.name}</td>
                    <td className="p-3 text-indigo-400 font-mono">{lead.email}</td>
                    <td className="p-3 text-slate-400">{lead.phone}</td>
                    <td className="p-3">
                      <a
                        href={/^https?:\/\//i.test(lead.website) ? lead.website : undefined}
                        target="_blank"
                        rel="noreferrer"
                        className="text-slate-400 hover:text-white flex items-center gap-1"
                      >
                        {lead.website}
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </td>
                    <td className="p-3">{lead.country}</td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300">
                        {lead.source}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                        {lead.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDiscovery;
