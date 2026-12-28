import React, { useState } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  Upload,
  FileSpreadsheet,
  CheckCircle,
  AlertTriangle,
  Download,
  Trash2,
  Loader2,
  Sparkles,
} from 'lucide-react';
import * as XLSX from 'xlsx';

const UploadCSV = () => {
  const [parsedData, setParsedData] = useState([]);
  const [fileName, setFileName] = useState('');
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [loading, setLoading] = useState(false);
  const [imported, setImported] = useState(false);
  const [importStats, setImportStats] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setImported(false);
    setParsedData([]);
    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (evt) => {
      try {
        const bstr = evt.target.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws);

        if (data.length === 0) {
          toast.error('The uploaded CSV file is empty');
          return;
        }

        // Map column headers intelligently
        const normalized = data.map((row) => ({
          name: row.Name || row['Contact Name'] || row.name || row['Person Name'] || '',
          email: row.Email || row['Email Address'] || row.email || '',
          company: row.Company || row['Company Name'] || row.company || '',
          phone: row.Phone || row['Phone Number'] || row.phone || '',
          website: row.Website || row['Company Website'] || row.website || '',
          country: row.Country || row.country || 'United States',
          category: row.Category || row.category || 'Business',
        }));

        setParsedData(normalized);
        toast.success(`Successfully parsed ${normalized.length} rows from CSV`);
      } catch (err) {
        toast.error('Failed to parse CSV file. Ensure valid CSV/XLSX format.');
      }
    };

    reader.readAsBinaryString(file);
  };

  const handleImport = async () => {
    if (parsedData.length === 0) {
      toast.error('Please upload a CSV file first');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.post('/contacts/import-csv', {
        contacts: parsedData,
        removeDuplicates,
      });

      setImported(true);
      setImportStats(data);
      toast.success(`Successfully imported ${data.importedCount} contacts!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to import contacts');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (parsedData.length === 0) {
      toast.error('No data available to export');
      return;
    }
    const ws = XLSX.utils.json_to_sheet(parsedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Contacts');
    XLSX.writeFile(wb, 'EmailPro_Exported_Contacts.xlsx');
    toast.success('Contacts exported successfully');
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-white shadow-xl space-y-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300 uppercase tracking-widest">
            CSV & Lead List Batch Processor
          </span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          CSV Upload & Data Validation
        </h1>
        <p className="text-slate-400 text-xs sm:text-sm">
          Upload B2B prospect lists, validate formats, remove duplicates automatically, and import into MongoDB.
        </p>
      </div>

      {/* Upload Dropzone */}
      <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl space-y-6 text-center">
        <label className="border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer transition-all bg-slate-800/40 hover:bg-slate-800/80 group">
          <FileSpreadsheet className="w-12 h-12 text-indigo-400 group-hover:scale-110 transition-transform mb-3" />
          <span className="text-sm font-bold text-white mb-1">
            {fileName ? `Uploaded: ${fileName}` : 'Click or Drag CSV / Excel File to Upload'}
          </span>
          <span className="text-xs text-slate-400">Supports .csv, .xlsx, .xls file types</span>
          <input type="file" accept=".csv, .xlsx, .xls" onChange={handleFileUpload} className="hidden" />
        </label>

        {/* Options */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-xl bg-slate-800/60 border border-slate-800 text-left">
          <label className="flex items-center gap-3 cursor-pointer text-xs font-semibold text-slate-300">
            <input
              type="checkbox"
              checked={removeDuplicates}
              onChange={(e) => setRemoveDuplicates(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 bg-slate-900 border-slate-700 focus:ring-indigo-500"
            />
            <span>Automatically Remove Duplicate Email Addresses</span>
          </label>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportCSV}
              disabled={parsedData.length === 0}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 font-semibold text-xs transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              Export Excel
            </button>
            <button
              onClick={handleImport}
              disabled={parsedData.length === 0 || loading}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>Import to MongoDB</span>
            </button>
          </div>
        </div>
      </div>

      {/* Import Summary Badge */}
      {imported && importStats && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 flex items-center justify-between text-xs font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-emerald-400" />
            <span>
              Import Complete! {importStats.importedCount} new contacts saved. {importStats.skippedDuplicates} duplicate records skipped. {importStats.skippedInvalid} invalid rows skipped.
            </span>
          </div>
        </div>
      )}

      {/* Data Preview Table */}
      {parsedData.length > 0 && (
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-400" />
              CSV Data Preview ({parsedData.length} Records)
            </h2>
            <span className="text-xs text-slate-400">Verified & Cleaned Header Format</span>
          </div>

          <div className="overflow-x-auto max-h-96 scrollbar-thin">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-slate-950 text-slate-400 font-semibold uppercase tracking-wider">
                <tr className="border-b border-slate-800">
                  <th className="p-3">#</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Company</th>
                  <th className="p-3">Phone</th>
                  <th className="p-3">Country</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-slate-300">
                {parsedData.slice(0, 50).map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/40">
                    <td className="p-3 text-slate-500">{idx + 1}</td>
                    <td className="p-3 font-bold text-white">{row.name || 'N/A'}</td>
                    <td className="p-3 text-indigo-400 font-mono">{row.email || 'N/A'}</td>
                    <td className="p-3">{row.company || 'N/A'}</td>
                    <td className="p-3 text-slate-400">{row.phone || 'N/A'}</td>
                    <td className="p-3">{row.country}</td>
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

export default UploadCSV;
