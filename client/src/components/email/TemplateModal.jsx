import React, { useState, useEffect } from 'react';
import Modal from '../common/Modal';

const TemplateModal = ({ isOpen, onClose, onSubmit, initialData }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Initial Cold Outreach');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setCategory(initialData.category || 'Initial Cold Outreach');
      setSubject(initialData.subject || '');
      setBody(initialData.body || '');
    } else {
      setTitle('');
      setCategory('Initial Cold Outreach');
      setSubject('');
      setBody('');
    }
  }, [initialData, isOpen]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ title, category, subject, body });
  };

  const insertVariable = (varName) => {
    setBody((prev) => prev + ` ${varName} `);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Email Template' : 'Create New Email Template'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Template Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Initial Soft Pitch (Pain Angle)"
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
            >
              <option value="Initial Cold Outreach">Initial Cold Outreach</option>
              <option value="Follow-up">Follow-up</option>
              <option value="Product Demo">Product Demo</option>
              <option value="Partnership">Partnership</option>
              <option value="Re-engagement">Re-engagement</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase mb-1">
            Default Subject Line *
          </label>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Quick question regarding {{company}}'s growth"
            className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase">
              Email Body *
            </label>

            <div className="flex items-center gap-1">
              <span className="text-[10px] text-slate-400 mr-1">Insert Tag:</span>
              <button
                type="button"
                onClick={() => insertVariable('{{name}}')}
                className="px-2 py-0.5 rounded bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 text-[10px] font-mono"
              >
                {"{{name}}"}
              </button>
              <button
                type="button"
                onClick={() => insertVariable('{{company}}')}
                className="px-2 py-0.5 rounded bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 text-[10px] font-mono"
              >
                {"{{company}}"}
              </button>
              <button
                type="button"
                onClick={() => insertVariable('{{website}}')}
                className="px-2 py-0.5 rounded bg-brand-500/10 hover:bg-brand-500/20 text-brand-500 text-[10px] font-mono"
              >
                {"{{website}}"}
              </button>
            </div>
          </div>

          <textarea
            rows={7}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-brand-500 focus:outline-none font-sans leading-relaxed"
          />
        </div>

        <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 shadow-glow"
          >
            {initialData ? 'Update Template' : 'Save Template'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default TemplateModal;
