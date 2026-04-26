import { useMemo } from 'react';
import { DataRow, DashboardMetadata, ColumnMetadata, DataType } from '../types';
import { format, parseISO, isValid } from 'date-fns';

export function useDashboardData(data: DataRow[]) {
  const metadata = useMemo((): DashboardMetadata => {
    if (data.length === 0) return { columns: [], rowCount: 0, numericColumns: [], dateColumns: [], categoryColumns: [] };
    const columns: ColumnMetadata[] = Object.keys(data[0]).map(key => {
      const sampleValue = data.find(row => row[key] !== null && row[key] !== undefined)?.[key];
      let type: DataType = 'text';
      if (typeof sampleValue === 'number') {
        type = 'number';
      } else if (typeof sampleValue === 'string') {
        const isDateString = /^\d{4}[-/]\d{1,2}[-/]\d{1,2}/.test(sampleValue) || 
                            /^\d{1,2}[-/]\d{1,2}[-/]\d{4}/.test(sampleValue) ||
                            /^[A-Z][a-z]{2}\s\d{1,2},?\s\d{4}/.test(sampleValue) ||
                            /date/i.test(key);
        
        const dateVal = new Date(sampleValue);
        if (isDateString && isValid(dateVal)) {
          type = 'date';
        } else {
          const uniqueCount = new Set(data.map(r => r[key])).size;
          if (uniqueCount > 1 && uniqueCount < data.length * 0.8) type = 'category';
        }
      }
      return {
        key,
        label: key.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').replace(/^\s/, '').replace(/\b\w/g, c => c.toUpperCase()).trim(),
        type,
        uniqueValues: new Set(data.map(r => r[key])).size
      };
    });
    const numericColumns = columns.filter(c => c.type === 'number').map(c => c.key);
    numericColumns.sort((a, b) => {
      const priority = /revenue|profit|amount|price|total|sales/i;
      return (priority.test(b) ? 1 : 0) - (priority.test(a) ? 1 : 0);
    });
    const dateColumns = columns.filter(c => c.type === 'date').map(c => c.key);
    dateColumns.sort((a, b) => (/date/i.test(b) ? 1 : 0) - (/date/i.test(a) ? 1 : 0));
    const categoryColumns = columns.filter(c => c.type === 'category').map(c => c.key);
    categoryColumns.sort((a, b) => {
      const priority = /category|product|region|type|status|method|name/i;
      return (priority.test(b) ? 1 : 0) - (priority.test(a) ? 1 : 0);
    });
    return { columns, rowCount: data.length, numericColumns, dateColumns, categoryColumns };
  }, [data]);

  const kpis = useMemo(() => {
    return metadata.numericColumns.map(col => {
      const values = data.map(r => r[col]).filter(v => typeof v === 'number') as number[];
      const sum = values.reduce((a, b) => a + b, 0);
      return {
        label: col,
        sum,
        avg: sum / (values.length || 1),
        max: Math.max(...values),
        min: Math.min(...values)
      };
    });
  }, [data, metadata]);

  const getAggregationByDate = (dateCol: string, numericCol: string) => {
    const grouped = data.reduce((acc, row) => {
      const rawDate = String(row[dateCol]);
      let label = rawDate;
      try {
        const parsed = new Date(rawDate);
        if (isValid(parsed)) label = format(parsed, 'MMM dd');
      } catch {}
      if (!acc[label]) acc[label] = 0;
      const val = Number(row[numericCol]);
      acc[label] += isNaN(val) ? 0 : val;
      return acc;
    }, {} as Record<string, number>);
    return Object.entries(grouped)
      .sort(([aLabel], [bLabel]) => {
        // Try to sort chronologically by finding original row date
        const dateA = data.find(row => {
          try {
            const parsed = new Date(String(row[dateCol]));
            return isValid(parsed) && format(parsed, 'MMM dd') === aLabel;
          } catch { return false; }
        });
        const dateB = data.find(row => {
          try {
            const parsed = new Date(String(row[dateCol]));
            return isValid(parsed) && format(parsed, 'MMM dd') === bLabel;
          } catch { return false; }
        });

        if (dateA && dateB) {
          return new Date(String(dateA[dateCol])).getTime() - new Date(String(dateB[dateCol])).getTime();
        }
        return aLabel.localeCompare(bLabel);
      })
      .map(([date, value]) => ({ date, value }));
  };

  const getDistribution = (categoryCol: string, numericCol?: string) => {
    const grouped = data.reduce((acc, row) => {
      const cat = String(row[categoryCol] ?? 'Unknown');
      if (!acc[cat]) acc[cat] = 0;
      if (numericCol) {
        const val = Number(row[numericCol]);
        acc[cat] += isNaN(val) ? 0 : val;
      } else {
        acc[cat] += 1;
      }
      return acc;
    }, {} as Record<string, number>);
    return (Object.entries(grouped) as [string, number][])
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  };

  return {
    data,
    metadata,
    kpis,
    getAggregationByDate,
    getDistribution,
    recentRows: [...data].slice(-10).reverse()
  };
}