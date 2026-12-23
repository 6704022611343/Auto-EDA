/**
 * Type definitions for Auto-EDA application
 */

export type ColumnType = 'numeric' | 'text';

export interface ColumnSummary {
  name: string;
  type: ColumnType;
  totalCount: number;
  validCount: number;
  missingCount: number;
  missingPercentage: number;
  uniqueCount: number;
  sampleValues: (string | number)[];
}

export interface NumericStatistics {
  column: string;
  count: number;
  mean: number;
  median: number;
  stdDev: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  iqr: number;
  lowerBound: number;
  upperBound: number;
  outlierCount: number;
  outlierPercentage: number;
  outliers: number[];
  insufficientData: boolean; // True when valid count < 2
  isConstant: boolean; // True when all valid values are identical (SD = 0)
}

export interface HistogramBin {
  binLabel: string;
  min: number;
  max: number;
  count: number;
}

export interface CorrelationCell {
  colX: string;
  colY: string;
  r: number | null;
  note?: string;
  pairCount: number;
}

export interface ParsedDataset {
  fileName: string;
  fileSizeBytes: number;
  headers: string[];
  rawRows: Record<string, string>[];
  totalRows: number;
  totalColumns: number;
  columnSummaries: ColumnSummary[];
  numericColumns: string[];
  textColumns: string[];
  numericStats: Record<string, NumericStatistics>;
  correlationMatrix: {
    columns: string[];
    matrix: (number | null)[][];
    notes: Record<string, string>; // e.g. "colX-colY": "ค่าคงที่ (SD = 0)"
  };
}
