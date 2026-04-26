import React, { useState, useCallback } from 'react';
import { Upload, Database, ChevronRight, AlertCircle, Loader2, FileText, FileSpreadsheet, Braces } from 'lucide-react';
import { motion } from 'motion/react';
import { parseCSV } from '../lib/utils';
import { DataRow } from '../types';
import * as XLSX from 'xlsx';

interface DataInputProps {
  onDataLoaded: (data: DataRow[], fileName?: string) => void;
}

// ── Parsers ────────────────────────────────────────────────────────────────

function coerceValue(val: any): any {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val;
  const str = String(val).trim();
  if (/^[\s$€£₨]*[+-]?[\d,]+(\.\d+)?%?[\s]*$/.test(str)) {
    const clean = str.replace(/[^0-9.\-]/g, '');
    const n = Number(clean);
    if (!isNaN(n) && clean !== '') return n;
  }
  return str;
}

function parseJSON(text: string): DataRow[] {
  const parsed = JSON.parse(text);
  const arr = Array.isArray(parsed)
    ? parsed
    : parsed[Object.keys(parsed).find((k) => Array.isArray(parsed[k])) ?? ''];
  if (!Array.isArray(arr)) throw new Error('JSON must contain an array of objects.');
  return arr.map((row: any) => {
    const entry: DataRow = {};
    Object.keys(row).forEach((k) => { entry[k] = coerceValue(row[k]); });
    return entry;
  });
}

function parseTXT(text: string): DataRow[] {
  const clean = text.replace(/^\uFEFF/, '').trim();
  const lines = clean.split(/\r?\n/).filter((l) => l.trim() !== '');
  if (lines.length < 2) throw new Error('File must have a header row and at least one data row.');
  const first = lines[0];
  const delimiters = ['\t', '|', ';', ','];
  const delimiter = delimiters.reduce((best, d) =>
    first.split(d).length > first.split(best).length ? d : best, '\t');
  const headers = first.split(delimiter).map((h) => h.trim().replace(/^["']|["']$/g, ''));
  return lines.slice(1).map((line) => {
    const values = line.split(delimiter).map((v) => v.trim().replace(/^["']|["']$/g, ''));
    const entry: DataRow = {};
    headers.forEach((h, i) => { entry[h] = coerceValue(values[i] ?? null); });
    return entry;
  }).filter((row) => Object.values(row).some((v) => v !== null));
}

function parseExcel(buffer: ArrayBuffer): DataRow[] {
  const wb = XLSX.read(buffer, { type: 'array', cellDates: true });
  const ws = wb.Sheets[wb.SheetNames[0]];
  const raw: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  if (raw.length < 2) throw new Error('Excel file must have at least a header row and one data row.');
  const headers: string[] = raw[0].map((h: any) => String(h ?? '').trim());
  return raw.slice(1)
    .filter((row) => row.some((v) => v !== null && v !== ''))
    .map((row) => {
      const entry: DataRow = {};
      headers.forEach((h, i) => {
        const v = row[i];
        if (v instanceof Date) {
          entry[h] = v.toISOString().split('T')[0];
        } else {
          entry[h] = coerceValue(v);
        }
      });
      return entry;
    });
}

// ── File type config ───────────────────────────────────────────────────────

const FILE_TYPES = [
  { ext: 'CSV', icon: FileText, color: 'text-emerald-400' },
  { ext: 'XLSX', icon: FileSpreadsheet, color: 'text-blue-400' },
  { ext: 'JSON', icon: Braces, color: 'text-amber-400' },
  { ext: 'TXT', icon: FileText, color: 'text-slate-400' },
];

export const DataInput: React.FC<DataInputProps> = ({ onDataLoaded }) => {
  const [csvText, setCsvText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const processFile = useCallback(async (file: File) => {
    setIsProcessing(true);
    setError(null);
    try {
      const name = file.name.toLowerCase();
      let parsed: DataRow[] = [];

      if (name.endsWith('.json')) {
        parsed = parseJSON(await file.text());
      } else if (name.endsWith('.txt') || name.endsWith('.tsv')) {
        parsed = parseTXT(await file.text());
      } else if (name.endsWith('.xlsx') || name.endsWith('.xls') || name.endsWith('.xlsm')) {
        parsed = parseExcel(await file.arrayBuffer());
      } else {
        // Default: CSV
        parsed = parseCSV(await file.text());
      }

      if (parsed.length === 0) {
        setError('The file appears to be empty or could not be parsed correctly.');
        return;
      }
      onDataLoaded(parsed, file.name);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Failed to process file. Please check the format.');
    } finally {
      setIsProcessing(false);
    }
  }, [onDataLoaded]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleManualSubmit = () => {
    if (!csvText.trim()) { setError('Please provide some CSV data.'); return; }
    try {
      const parsed = parseCSV(csvText);
      if (parsed.length === 0) { setError('Could not parse the data. Please check the format.'); return; }
      onDataLoaded(parsed, 'manual-entry.csv');
    } catch (err) {
      setError('Failed to parse data. Make sure it is valid CSV format.');
    }
  };

  return (
    <div className="min-h-screen bg-bento-bg flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full bg-bento-card border border-slate-800 rounded-[40px] p-10 shadow-2xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/10 rounded-full blur-[100px] -mr-32 -mt-32 pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Database className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-tight">DataLens Pro</h1>
              <p className="text-slate-500 text-sm font-medium uppercase tracking-[0.2em] mt-1">Universal Data Analytics</p>
            </div>
          </div>

          {/* Supported formats */}
          <div className="flex items-center gap-3 mb-8 flex-wrap">
            {FILE_TYPES.map(({ ext, icon: Icon, color }) => (
              <div key={ext} className="flex items-center gap-1.5 bg-slate-800/50 px-3 py-1.5 rounded-xl border border-slate-700">
                <Icon className={`w-3 h-3 ${color}`} />
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{ext}</span>
              </div>
            ))}
          </div>

          <div className="space-y-6">
            {/* Drag & Drop Zone */}
            <div
              className="relative group"
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                type="file"
                accept=".csv,.json,.txt,.tsv,.xlsx,.xls,.xlsm"
                onChange={handleFileInput}
                disabled={isProcessing}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20 disabled:cursor-not-allowed"
              />
              <div className={`p-10 border-2 border-dashed rounded-3xl transition-all flex flex-col items-center justify-center text-center ${
                dragOver ? 'border-indigo-500 bg-indigo-500/5' : 'border-slate-800 group-hover:border-indigo-500/50 bg-slate-900/20'
              }`}>
                {isProcessing ? (
                  <div className="flex flex-col items-center">
                    <Loader2 className="w-10 h-10 text-indigo-500 animate-spin mb-4" />
                    <p className="text-white font-semibold">Parsing your data...</p>
                    <p className="text-slate-500 text-sm mt-1">This only takes a second</p>
                  </div>
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-slate-500 group-hover:text-indigo-400 transition-colors mb-4" />
                    <p className="text-white font-semibold">Drop your file here or click to browse</p>
                    <p className="text-slate-500 text-sm mt-1">Supports CSV, Excel, JSON, TXT, TSV</p>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center gap-4 py-2">
              <div className="h-px bg-slate-800 flex-1" />
              <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">or paste CSV manually</span>
              <div className="h-px bg-slate-800 flex-1" />
            </div>

            <textarea
              value={csvText}
              onChange={(e) => { setCsvText(e.target.value); setError(null); }}
              placeholder="Name,Age,Score,Date&#10;Alice,25,95,2025-01-01&#10;Bob,30,88,2025-01-02"
              className="w-full h-36 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-slate-300 text-sm font-mono focus:outline-none focus:border-indigo-500 transition-all resize-none"
            />

            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-rose-400 text-sm"
              >
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                {error}
              </motion.div>
            )}

            <button
              onClick={handleManualSubmit}
              disabled={isProcessing}
              className="w-full bg-white text-slate-950 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:bg-slate-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isProcessing ? 'Processing...' : 'Analyze Dataset'}
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
