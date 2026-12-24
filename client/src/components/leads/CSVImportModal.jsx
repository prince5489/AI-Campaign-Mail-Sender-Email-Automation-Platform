import React, { useState } from 'react';
import Modal from '../common/Modal';
import { UploadCloud, FileSpreadsheet, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CSVImportModal = ({ isOpen, onClose, onSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a CSV or Excel file first');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append('file', file);

      const { data } = await api.post('/leads/import', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success(data.message);
      onSuccess();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to import CSV file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Import Leads via CSV or Excel">
      <div className="space-y-6">
        <div className="p-6 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-2xl text-center bg-slate-50/50 dark:bg-slate-900/50 hover:border-brand-500 transition-colors">
          <UploadCloud className="w-12 h-12 text-brand-500 mx-auto mb-3 animate-bounce" />
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Drag & drop your CSV or Excel (.xlsx) file here
          </p>
          <p className="text-xs text-slate-400 mt-1 mb-4">
            Supports columns: companyName, contactName, email, phone, website, linkedinUrl, industry, country
          </p>
          <label className="px-4 py-2 rounded-xl bg-brand-500 text-white font-semibold text-xs cursor-pointer hover:bg-brand-600 shadow-sm inline-block">
            Browse File
            <input
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {file && (
            <div className="mt-4 p-3 rounded-xl bg-brand-500/10 text-brand-600 dark:text-brand-400 font-medium text-xs flex items-center justify-center gap-2">
              <FileSpreadsheet className="w-4 h-4" />
              Selected: {file.name} ({(file.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-600 dark:text-amber-400 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            Duplicate lead emails will automatically be detected and skipped during the import process to keep your pipeline clean.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-brand-500 hover:bg-brand-600 disabled:opacity-50 shadow-glow"
          >
            {loading ? 'Processing Import...' : 'Start Import'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CSVImportModal;
