import React from 'react';
import { ColumnMetadata, DataRow } from '../types';
import { formatValue, cn } from '../lib/utils';

interface UniversalDataTableProps {
  data: DataRow[];
  columns: ColumnMetadata[];
  highlightMetric?: string;
}

export const UniversalDataTable: React.FC<UniversalDataTableProps> = ({ data, columns, highlightMetric }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-slate-800">
            {columns.map((col) => (
              <th key={col.key} className="py-4 px-4 text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] min-w-[120px]">
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/10">
          {data.slice(0, 50).map((row, idx) => (
            <tr key={idx} className="group hover:bg-slate-800/20 transition-colors">
              {columns.map((col) => (
                <td key={col.key} className="py-4 px-4">
                  <div className="flex flex-col">
                    <span className={cn(
                      "text-sm font-medium transition-colors",
                      col.key === highlightMetric ? "text-indigo-400" : "text-slate-400 group-hover:text-slate-200"
                    )}>
                      {formatValue(row[col.key], /revenue|profit|price|cost|amount/i.test(col.key))}
                    </span>
                    {col.key === highlightMetric && typeof row[col.key] === 'number' && (
                      <div className="mt-1.5 h-1 w-full bg-slate-800 rounded-full overflow-hidden max-w-[100px]">
                        <div 
                          className="h-full bg-indigo-500/50" 
                          style={{ width: `${Math.min((row[col.key] / 50000) * 100, 100)}%` }} 
                        />
                      </div>
                    )}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {data.length > 20 && (
        <div className="py-6 text-center">
          <p className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em]">
            Showing first 20 records of {data.length}
          </p>
        </div>
      )}
    </div>
  );
};
