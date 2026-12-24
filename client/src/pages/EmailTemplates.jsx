import React, { useState, useEffect } from 'react';
import api from '../services/api';
import TemplateModal from '../components/email/TemplateModal';
import LoadingSkeleton from '../components/common/LoadingSkeleton';
import toast from 'react-hot-toast';
import { FileText, Plus, Edit2, Trash2, Eye, Sparkles } from 'lucide-react';

const EmailTemplates = ({ onOpenAIGenerator }) => {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/templates');
      setTemplates(data);
    } catch (err) {
      toast.error('Failed to load email templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTemplates();
  }, []);

  const handleSaveTemplate = async (formData) => {
    try {
      if (editingTemplate) {
        await api.put(`/templates/${editingTemplate._id}`, formData);
        toast.success('Template updated successfully');
      } else {
        await api.post('/templates', formData);
        toast.success('New template saved');
      }
      setIsModalOpen(false);
      setEditingTemplate(null);
      fetchTemplates();
    } catch (err) {
      toast.error('Error saving email template');
    }
  };

  const handleDeleteTemplate = async (id) => {
    if (!window.confirm('Delete this email template?')) return;
    try {
      await api.delete(`/templates/${id}`);
      toast.success('Template removed');
      fetchTemplates();
    } catch (err) {
      toast.error('Failed to delete template');
    }
  };

  return (
    <div className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Email Outreach Templates
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Create, manage, and test outbound sequence templates with dynamic variable tags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAIGenerator}
            className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200 glass-card hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            AI Template Copilot
          </button>
          <button
            onClick={() => {
              setEditingTemplate(null);
              setIsModalOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-brand-500 hover:bg-brand-600 shadow-glow flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Template
          </button>
        </div>
      </div>

      {/* Templates Grid */}
      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {templates.map((tmpl) => (
            <div
              key={tmpl._id}
              className="glass-card p-6 rounded-2xl space-y-4 flex flex-col justify-between hover:border-brand-500/50"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                    {tmpl.title}
                  </h3>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-500 border border-brand-500/20 shrink-0">
                    {tmpl.category}
                  </span>
                </div>

                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Subject: <span className="text-slate-900 dark:text-white font-normal">{tmpl.subject}</span>
                </div>

                <p className="text-xs text-slate-400 line-clamp-4 whitespace-pre-wrap font-sans leading-relaxed">
                  {tmpl.body}
                </p>
              </div>

              {/* Footer Variable Badges & Action Buttons */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {(tmpl.variables || ['{{name}}', '{{company}}']).map((v, i) => (
                    <span key={i} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-brand-500">
                      {v}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPreviewTemplate(tmpl)}
                    title="Live Preview"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setEditingTemplate(tmpl);
                      setIsModalOpen(true);
                    }}
                    title="Edit Template"
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteTemplate(tmpl._id)}
                    title="Delete Template"
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal for Edit / Add */}
      <TemplateModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTemplate(null);
        }}
        onSubmit={handleSaveTemplate}
        initialData={editingTemplate}
      />

      {/* Preview Modal */}
      {previewTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-xl p-6 rounded-2xl space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Template Preview: {previewTemplate.title}
            </h3>
            <div className="text-xs font-bold text-brand-500">
              Subject: {previewTemplate.subject.replace('{{company}}', 'Stripe Scaling').replace('{{name}}', 'Alex Rivera')}
            </div>
            <div className="p-4 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-200">
              {previewTemplate.body
                .replace(/\{\{name\}\}/g, 'Alex Rivera')
                .replace(/\{\{company\}\}/g, 'Stripe Scaling')
                .replace(/\{\{website\}\}/g, 'https://stripescaling.com')}
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setPreviewTemplate(null)}
                className="px-4 py-2 rounded-xl bg-brand-500 text-white font-semibold text-xs"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmailTemplates;
