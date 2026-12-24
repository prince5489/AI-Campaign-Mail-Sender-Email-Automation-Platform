import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LeadTable from '../components/leads/LeadTable';
import LeadKanban from '../components/leads/LeadKanban';
import LeadFormModal from '../components/leads/LeadFormModal';
import LeadDetailDrawer from '../components/leads/LeadDetailDrawer';
import CSVImportModal from '../components/leads/CSVImportModal';
import EmailComposerModal from '../components/email/EmailComposerModal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import {
  Plus,
  Search,
  Filter,
  UploadCloud,
  Download,
  Trash2,
  Mail,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

const Leads = ({ onOpenAIGenerator }) => {
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'kanban'
  const [leads, setLeads] = useState([]);
  const [kanbanData, setKanbanData] = useState({ New: [], Pending: [], Sent: [], Replied: [], Converted: [] });
  const [totalLeads, setTotalLeads] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [sortOption, setSortOption] = useState('newest');

  // Multi Selection state
  const [selectedIds, setSelectedIds] = useState([]);

  // Modals & Drawers state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);

  const [activeDrawerLead, setActiveDrawerLead] = useState(null);
  const [isImportOpen, setIsImportOpen] = useState(false);

  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [composerTargetLeads, setComposerTargetLeads] = useState([]);
  const [templates, setTemplates] = useState([]);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      if (viewMode === 'kanban') {
        const { data } = await api.get('/leads', {
          params: {
            kanban: 'true',
            search,
            status: statusFilter,
            source: sourceFilter,
            sort: sortOption,
          },
        });
        setKanbanData(data.kanban);
        setTotalLeads(data.totalLeads);
      } else {
        const { data } = await api.get('/leads', {
          params: {
            page,
            limit: 20,
            search,
            status: statusFilter,
            source: sourceFilter,
            sort: sortOption,
          },
        });
        setLeads(data.leads);
        setTotalLeads(data.totalLeads);
        setTotalPages(data.totalPages);
      }
    } catch (err) {
      toast.error('Failed to fetch leads list');
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const { data } = await api.get('/templates');
      setTemplates(data);
    } catch (err) {
      console.error('Failed to load templates:', err);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, [viewMode, page, statusFilter, sourceFilter, sortOption]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchLeads();
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleCreateOrUpdateLead = async (formData) => {
    try {
      if (editingLead) {
        await api.put(`/leads/${editingLead._id}`, formData);
        toast.success('Lead updated successfully');
      } else {
        await api.post('/leads', formData);
        toast.success('Lead created successfully');
      }
      setIsFormOpen(false);
      setEditingLead(null);
      fetchLeads();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving lead');
    }
  };

  const handleDeleteLead = async (id) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await api.delete(`/leads/${id}`);
      toast.success('Lead removed');
      fetchLeads();
    } catch (err) {
      toast.error('Failed to delete lead');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected leads?`)) return;
    try {
      await api.post('/leads/bulk-delete', { ids: selectedIds });
      toast.success(`Deleted ${selectedIds.length} leads`);
      setSelectedIds([]);
      fetchLeads();
    } catch (err) {
      toast.error('Bulk delete failed');
    }
  };

  const handleOpenComposerForSelected = () => {
    if (selectedIds.length === 0) return;
    const selectedLeads = leads.filter((l) => selectedIds.includes(l._id));
    setComposerTargetLeads(selectedLeads);
    setIsComposerOpen(true);
  };

  const handleOpenComposerForSingle = (lead) => {
    setComposerTargetLeads([lead]);
    setIsComposerOpen(true);
  };

  const handleExportCSV = () => {
    const idsParam = selectedIds.length > 0 ? `?ids=${selectedIds.join(',')}` : '';
    window.open(`/api/leads/export${idsParam}`, '_blank');
  };

  const handleExportExcel = () => {
    const idsParam = selectedIds.length > 0 ? `&ids=${selectedIds.join(',')}` : '';
    window.open(`/api/leads/export?format=excel${idsParam}`, '_blank');
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header & Main Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Lead Management & Prospect Directory
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize, score, filter, and execute cold email campaigns across your target pipeline ({totalLeads} total).
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="flex items-center bg-slate-200 dark:bg-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'table' ? 'bg-white dark:bg-slate-900 text-brand-500 shadow-sm' : 'text-slate-500'
              }`}
            >
              <List className="w-4 h-4" />
              Table
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`p-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                viewMode === 'kanban' ? 'bg-white dark:bg-slate-900 text-brand-500 shadow-sm' : 'text-slate-500'
              }`}
            >
              <Grid className="w-4 h-4" />
              Kanban
            </button>
          </div>

          <button
            onClick={() => setIsImportOpen(true)}
            className="px-3.5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 glass-card hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5"
          >
            <UploadCloud className="w-4 h-4 text-brand-500" />
            Import CSV
          </button>

          <button
            onClick={() => {
              setEditingLead(null);
              setIsFormOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-brand-500 hover:bg-brand-600 shadow-glow flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            New Lead
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search prospect by company, contact name, email, or industry..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="New">New</option>
            <option value="Pending">Pending</option>
            <option value="Sent">Sent</option>
            <option value="Replied">Replied</option>
            <option value="Converted">Converted</option>
          </select>

          {/* Source Filter */}
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="All">All Sources</option>
            <option value="Google">Google</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Manual">Manual</option>
            <option value="CSV Import">CSV Import</option>
          </select>

          {/* Sort Option */}
          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-white focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="score_desc">Highest Lead Score</option>
            <option value="company_asc">Company (A-Z)</option>
          </select>
        </div>
      </div>

      {/* Bulk Operations Toolbar */}
      {selectedIds.length > 0 && (
        <div className="p-3 rounded-2xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-between flex-wrap gap-3 animate-fade-in">
          <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
            {selectedIds.length} leads selected
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenComposerForSelected}
              className="px-3 py-1.5 rounded-xl bg-brand-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Mail className="w-3.5 h-3.5" />
              Bulk Email
            </button>
            <button
              onClick={handleExportCSV}
              className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 font-semibold text-xs flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Export Selected
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-3 py-1.5 rounded-xl bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5 shadow-sm"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {/* Main View Area */}
      {loading ? (
        <LoadingSkeleton count={6} />
      ) : viewMode === 'table' ? (
        <>
          <LeadTable
            leads={leads}
            selectedIds={selectedIds}
            setSelectedIds={setSelectedIds}
            onViewDetails={(lead) => setActiveDrawerLead(lead)}
            onEdit={(lead) => {
              setEditingLead(lead);
              setIsFormOpen(true);
            }}
            onDelete={handleDeleteLead}
            onSendEmail={handleOpenComposerForSingle}
          />

          {/* Pagination Footer */}
          <div className="flex items-center justify-between pt-4">
            <span className="text-xs text-slate-400">
              Showing page {page} of {totalPages} ({totalLeads} leads)
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </>
      ) : (
        <LeadKanban
          kanbanData={kanbanData}
          onViewDetails={(lead) => setActiveDrawerLead(lead)}
          onSendEmail={handleOpenComposerForSingle}
        />
      )}

      {/* Modals & Drawers */}
      <LeadFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingLead(null);
        }}
        onSubmit={handleCreateOrUpdateLead}
        initialData={editingLead}
      />

      <LeadDetailDrawer
        lead={activeDrawerLead}
        onClose={() => setActiveDrawerLead(null)}
        onSendEmail={(lead) => {
          setActiveDrawerLead(null);
          handleOpenComposerForSingle(lead);
        }}
      />

      <CSVImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onSuccess={fetchLeads}
      />

      <EmailComposerModal
        isOpen={isComposerOpen}
        onClose={() => setIsComposerOpen(false)}
        targetLeads={composerTargetLeads}
        templates={templates}
        onOpenAIGenerator={onOpenAIGenerator}
      />
    </div>
  );
};

export default Leads;
