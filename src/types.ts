export type DataRow = Record<string, any>;

export type DataType = 'number' | 'date' | 'category' | 'text';

export interface ColumnMetadata {
  key: string;
  label: string;
  type: DataType;
  uniqueValues: number;
}

export interface DashboardMetadata {
  columns: ColumnMetadata[];
  rowCount: number;
  numericColumns: string[];
  dateColumns: string[];
  categoryColumns: string[];
}

export interface ChartData {
  name: string;
  value: number;
}
