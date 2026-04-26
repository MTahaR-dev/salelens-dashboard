import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

function splitCSVLine(line: string, delimiter: string = ','): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { current += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseCSV(csvText: string) {
  // Handle UTF-8 BOM
  const cleanCsvText = csvText.replace(/^\uFEFF/, '').trim();
  const lines = cleanCsvText.split(/\r?\n/);
  if (lines.length < 2) throw new Error('Input must have at least a header and one data row.');

  // Delimiter detection heuristic
  const firstLine = lines[0];
  const candidates = [',', '\t', ';', '|'];
  const delimiter = candidates.reduce((a, b) => {
    const aCount = firstLine.split(a).length;
    const bCount = firstLine.split(b).length;
    return (aCount >= bCount) ? a : b;
  }, ',');

  const headers = splitCSVLine(firstLine, delimiter).map(h => h.replace(/^["']|["']$/g, '').trim());

  const data = lines.slice(1)
    .filter(line => line.trim() !== '')
    .map(line => {
      const values = splitCSVLine(line, delimiter).map(v => v.replace(/^["']|["']$/g, '').trim());
      const entry: Record<string, any> = {};

      headers.forEach((header, index) => {
        let value: any = values[index] ?? null;

        if (value === null || value === '') {
          entry[header] = null;
          return;
        }

        // Try number: strip currency symbols and commas first
        const isNumericCandidate = /^[\s$€£]*[+-]?[\d,.]+%?[\s]*$/.test(value);
        if (isNumericCandidate) {
          const cleanValue = value.replace(/[^0-9.\-]/g, '');
          if (cleanValue !== '' && cleanValue !== '-' && !isNaN(Number(cleanValue))) {
            entry[header] = Number(cleanValue);
            return;
          }
        }

        entry[header] = value;
      });

      return entry;
    })
    .filter(row => Object.values(row).some(v => v !== null));

  return data;
}

function isValidDate(dateStr: string) {
  if (typeof dateStr !== 'string') return false;
  const date = new Date(dateStr);
  return !isNaN(date.getTime()) && (dateStr.includes('-') || dateStr.includes('/'));
}

export function formatValue(value: any, isCurrency: boolean = false): string {
  if (value === null || value === undefined) return '—';
  if (typeof value === 'number') {
    const abs = Math.abs(value);
    if (abs >= 1000000) return (isCurrency ? '$' : '') + (value / 1000000).toFixed(1) + 'M';
    if (abs >= 1000) return (isCurrency ? '$' : '') + (value / 1000).toFixed(1) + 'K';
    return isCurrency 
      ? new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)
      : value.toLocaleString();
  }
  return String(value);
}
