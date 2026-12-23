/**
 * Pure JavaScript/TypeScript statistics utilities
 * Implemented without any external statistical libraries
 * Conforms to pandas linear interpolation quantile standard
 * and sample standard deviation (n - 1)
 */

import {
  ColumnSummary,
  ColumnType,
  HistogramBin,
  NumericStatistics,
  ParsedDataset,
} from '../types';

/**
 * Checks if a value can be parsed into a finite number.
 * Explicitly rejects null, undefined, boolean, NaN, Infinity, and non-numeric strings like 'N/A', '-', 'None', etc.
 */
export function isNumericValue(val: unknown): boolean {
  if (val === null || val === undefined) return false;
  const str = String(val).trim();
  if (str === '') return false;

  // Common non-numeric placeholders
  if (
    /^(true|false|null|undefined|nan|infinity|-infinity|na|n\/a|none|unknown|-|\?)$/i.test(
      str
    )
  ) {
    return false;
  }

  // Check if string is a valid floating point or integer representation
  const num = Number(str);
  return !Number.isNaN(num) && Number.isFinite(num);
}

/**
 * Extracts and parses valid numbers from an array of raw values,
 * skipping any non-numeric or missing entries.
 */
export function extractValidNumbers(values: unknown[]): number[] {
  const result: number[] = [];
  for (const v of values) {
    if (isNumericValue(v)) {
      result.push(Number(String(v).trim()));
    }
  }
  return result;
}

/**
 * Computes arithmetic mean (average)
 */
export function calculateMean(numbers: number[]): number {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, curr) => acc + curr, 0);
  return sum / numbers.length;
}

/**
 * Calculates percentile using linear interpolation matching pandas quantile default (method='linear')
 * Formula:
 *   index = (n - 1) * p
 *   i = floor(index), f = index - i
 *   value = x[i] + f * (x[i + 1] - x[i])
 *
 * @param sortedNumbers Array of numbers sorted in ascending order
 * @param p Percentile value between 0 and 1 (e.g. 0.25 for Q1, 0.5 for Median, 0.75 for Q3)
 */
export function calculatePercentile(sortedNumbers: number[], p: number): number {
  const n = sortedNumbers.length;
  if (n === 0) return 0;
  if (n === 1) return sortedNumbers[0];

  const index = (n - 1) * p;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  const fraction = index - lower;

  if (lower === upper || upper >= n) {
    return sortedNumbers[lower];
  }
  return sortedNumbers[lower] + fraction * (sortedNumbers[upper] - sortedNumbers[lower]);
}

/**
 * Computes median from an already sorted array of numbers
 * Uses calculatePercentile at p = 0.5 to strictly match pandas linear interpolation
 */
export function calculateMedian(sortedNumbers: number[]): number {
  return calculatePercentile(sortedNumbers, 0.5);
}

/**
 * Computes sample standard deviation (s = sqrt(sum((x - mean)^2) / (n - 1)))
 * Returns 0 if count < 2 (insufficient data for sample variance)
 */
export function calculateStdDev(numbers: number[], mean: number): number {
  const n = numbers.length;
  if (n <= 1) return 0;
  const varianceSum = numbers.reduce((acc, curr) => {
    const diff = curr - mean;
    return acc + diff * diff;
  }, 0);
  return Math.sqrt(varianceSum / (n - 1));
}

/**
 * Performs IQR (Interquartile Range) calculation and detects outlier values
 * Uses pandas-compatible linear interpolation for Q1 and Q3
 */
export function calculateIQRAndOutliers(sortedNumbers: number[]): {
  q1: number;
  q3: number;
  iqr: number;
  lowerBound: number;
  upperBound: number;
  outliers: number[];
} {
  if (sortedNumbers.length === 0) {
    return {
      q1: 0,
      q3: 0,
      iqr: 0,
      lowerBound: 0,
      upperBound: 0,
      outliers: [],
    };
  }

  if (sortedNumbers.length === 1) {
    return {
      q1: sortedNumbers[0],
      q3: sortedNumbers[0],
      iqr: 0,
      lowerBound: sortedNumbers[0],
      upperBound: sortedNumbers[0],
      outliers: [],
    };
  }

  const q1 = calculatePercentile(sortedNumbers, 0.25);
  const q3 = calculatePercentile(sortedNumbers, 0.75);
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  // Detect outliers: values strictly below lowerBound or strictly above upperBound
  const outliers = sortedNumbers.filter(
    (num) => num < lowerBound || num > upperBound
  );

  return {
    q1,
    q3,
    iqr,
    lowerBound,
    upperBound,
    outliers,
  };
}

/**
 * Generates histogram frequency bins for numeric distribution
 */
export function calculateHistogramBins(
  numbers: number[],
  customBinCount?: number
): HistogramBin[] {
  if (numbers.length === 0) return [];

  let min = numbers[0];
  let max = numbers[0];
  for (const n of numbers) {
    if (n < min) min = n;
    if (n > max) max = n;
  }

  // If all values are identical (zero variance)
  if (min === max) {
    return [
      {
        binLabel: `${min}`,
        min,
        max,
        count: numbers.length,
      },
    ];
  }

  // Determine number of bins using Sturges' formula: ceil(log2(n)) + 1
  const sturgesBinCount = Math.max(1, Math.ceil(Math.log2(numbers.length)) + 1);
  const binCount = customBinCount && customBinCount > 0 ? customBinCount : sturgesBinCount;
  const binWidth = (max - min) / binCount;

  const bins: HistogramBin[] = [];
  for (let i = 0; i < binCount; i++) {
    const bMin = min + i * binWidth;
    const bMax = i === binCount - 1 ? max : min + (i + 1) * binWidth;
    bins.push({
      binLabel: `${formatNumberForLabel(bMin)} - ${formatNumberForLabel(bMax)}`,
      min: bMin,
      max: bMax,
      count: 0,
    });
  }

  // Assign numbers to appropriate bin
  for (const n of numbers) {
    let placed = false;
    for (let i = 0; i < bins.length; i++) {
      const isLast = i === bins.length - 1;
      if (
        isLast
          ? n >= bins[i].min && n <= bins[i].max
          : n >= bins[i].min && n < bins[i].max
      ) {
        bins[i].count++;
        placed = true;
        break;
      }
    }
    // Fallback safeguard for boundary floating point precision
    if (!placed) {
      if (n <= min) bins[0].count++;
      else bins[bins.length - 1].count++;
    }
  }

  return bins;
}

/**
 * Helper to format bin numbers cleanly
 */
function formatNumberForLabel(val: number): string {
  if (Math.abs(val) >= 1000) {
    return val.toLocaleString('th-TH', { maximumFractionDigits: 1 });
  }
  if (Number.isInteger(val)) {
    return String(val);
  }
  return val.toFixed(1);
}

/**
 * Computes Pearson correlation coefficient between two numeric series
 * Returns null if either series has zero variance (SD = 0) or insufficient data (<2 points)
 */
export function calculatePearsonCorrelation(
  xVals: number[],
  yVals: number[]
): { r: number | null; reason?: string } {
  const n = Math.min(xVals.length, yVals.length);
  if (n < 2) {
    return { r: null, reason: 'ข้อมูลไม่เพียงพอ (ต้องมีอย่างน้อย 2 แถว)' };
  }

  const meanX = calculateMean(xVals);
  const meanY = calculateMean(yVals);

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (let i = 0; i < n; i++) {
    const diffX = xVals[i] - meanX;
    const diffY = yVals[i] - meanY;
    numerator += diffX * diffY;
    denomX += diffX * diffX;
    denomY += diffY * diffY;
  }

  // If standard deviation is 0 in either variable
  if (denomX === 0 || denomY === 0) {
    return {
      r: null,
      reason: 'ข้ามการคำนวณ (SD = 0 มีค่าคงที่ทุกแถว)',
    };
  }

  let r = numerator / (Math.sqrt(denomX) * Math.sqrt(denomY));
  if (Number.isNaN(r) || !Number.isFinite(r)) {
    return { r: null, reason: 'ไม่สามารถคำนวณได้' };
  }

  // Snap floating-point imprecision near bounds 1 and -1 (e.g. 0.9999999999999998 -> 1)
  if (Math.abs(r - 1) < 1e-10) {
    r = 1.0;
  } else if (Math.abs(r - (-1)) < 1e-10) {
    r = -1.0;
  } else {
    // Clamp between -1 and 1
    r = Math.max(-1, Math.min(1, r));
  }

  return { r };
}

/**
 * Inspects a column's values and determines its data type ('numeric' or 'text')
 * Rule: If more than 80% of non-empty values are valid numbers, classify as numeric.
 */
export function detectColumnType(values: unknown[]): ColumnType {
  const nonEmptyValues = values.filter(
    (v) => v !== null && v !== undefined && String(v).trim() !== ''
  );
  if (nonEmptyValues.length === 0) return 'text';

  let numericCount = 0;
  for (const v of nonEmptyValues) {
    if (isNumericValue(v)) {
      numericCount++;
    }
  }

  // If >= 80% of non-empty values are valid numbers, classify as numeric
  return numericCount / nonEmptyValues.length >= 0.8 ? 'numeric' : 'text';
}

/**
 * Comprehensive EDA pipeline for parsing and analyzing dataset
 */
export function analyzeDataset(
  headers: string[],
  rawRows: Record<string, string>[],
  fileName: string,
  fileSizeBytes: number
): ParsedDataset {
  const totalRows = rawRows.length;
  const totalColumns = headers.length;

  const columnSummaries: ColumnSummary[] = [];
  const numericColumns: string[] = [];
  const textColumns: string[] = [];
  const numericStats: Record<string, NumericStatistics> = {};

  // 1. Column summaries and type detection
  headers.forEach((header) => {
    const colValues = rawRows.map((r) => r[header]);
    const detectedType = detectColumnType(colValues);

    let validCount = 0;
    let missingCount = 0;
    const uniqueSet = new Set<string>();
    const sampleValues: (string | number)[] = [];

    if (detectedType === 'numeric') {
      // For numeric columns:
      // Any value that CANNOT be converted to a valid number (e.g. "N/A", "-", "null", empty)
      // is excluded from numeric calculation and counted as missing!
      colValues.forEach((val) => {
        if (isNumericValue(val)) {
          validCount++;
          const num = Number(String(val).trim());
          uniqueSet.add(String(num));
          if (sampleValues.length < 4) {
            sampleValues.push(num);
          }
        } else {
          missingCount++;
        }
      });
    } else {
      // For text columns:
      colValues.forEach((val) => {
        const str = val === null || val === undefined ? '' : String(val).trim();
        const isMissing =
          str === '' ||
          /^(na|n\/a|null|undefined|none|-)$/i.test(str);

        if (isMissing) {
          missingCount++;
        } else {
          validCount++;
          uniqueSet.add(str);
          if (sampleValues.length < 4) {
            sampleValues.push(str);
          }
        }
      });
    }

    const missingPercentage = totalRows > 0 ? (missingCount / totalRows) * 100 : 0;

    columnSummaries.push({
      name: header,
      type: detectedType,
      totalCount: totalRows,
      validCount,
      missingCount,
      missingPercentage,
      uniqueCount: uniqueSet.size,
      sampleValues,
    });

    if (detectedType === 'numeric') {
      numericColumns.push(header);
    } else {
      textColumns.push(header);
    }
  });

  // 2. Compute descriptive statistics for numeric columns
  numericColumns.forEach((colName) => {
    const rawColValues = rawRows.map((r) => r[colName]);
    const validNumbers = extractValidNumbers(rawColValues);
    const sortedNumbers = [...validNumbers].sort((a, b) => a - b);

    const count = sortedNumbers.length;
    const insufficientData = count < 2;

    const mean = count > 0 ? calculateMean(sortedNumbers) : 0;
    const median = count > 0 ? calculateMedian(sortedNumbers) : 0;
    const stdDev = count >= 2 ? calculateStdDev(sortedNumbers, mean) : 0;
    const min = count > 0 ? sortedNumbers[0] : 0;
    const max = count > 0 ? sortedNumbers[count - 1] : 0;

    // Check if column is constant (all values identical => SD = 0)
    const isConstant = count >= 2 && (stdDev === 0 || min === max);

    const { q1, q3, iqr, lowerBound, upperBound, outliers } =
      calculateIQRAndOutliers(sortedNumbers);

    const outlierCount = outliers.length;
    const outlierPercentage = count > 0 ? (outlierCount / count) * 100 : 0;

    numericStats[colName] = {
      column: colName,
      count,
      mean,
      median,
      stdDev,
      min,
      max,
      q1,
      q3,
      iqr,
      lowerBound,
      upperBound,
      outlierCount,
      outlierPercentage,
      outliers,
      insufficientData,
      isConstant,
    };
  });

  // 3. Compute Pearson correlation matrix between all pairs of numeric columns
  const correlationMatrixData: (number | null)[][] = [];
  const matrixNotes: Record<string, string> = {};

  for (let i = 0; i < numericColumns.length; i++) {
    correlationMatrixData[i] = [];
  }

  for (let i = 0; i < numericColumns.length; i++) {
    for (let j = i; j < numericColumns.length; j++) {
      const colA = numericColumns[i];
      const colB = numericColumns[j];
      const statA = numericStats[colA];
      const statB = numericStats[colB];

      const cellKey = `${colA}_vs_${colB}`;
      const revKey = `${colB}_vs_${colA}`;

      if (i === j) {
        correlationMatrixData[i][j] = 1.0;
        continue;
      }

      if (statA.insufficientData || statB.insufficientData) {
        correlationMatrixData[i][j] = null;
        correlationMatrixData[j][i] = null;
        const msg = 'ข้อมูลไม่เพียงพอ (มีข้อมูลน้อยกว่า 2 ค่า)';
        matrixNotes[cellKey] = msg;
        matrixNotes[revKey] = msg;
        continue;
      }

      if (statA.isConstant || statB.isConstant) {
        correlationMatrixData[i][j] = null;
        correlationMatrixData[j][i] = null;
        const note =
          statA.isConstant && statB.isConstant
            ? 'ทั้งสองคอลัมน์เป็นค่าคงที่ (SD = 0)'
            : statA.isConstant
            ? `${colA} เป็นค่าคงที่ (SD = 0)`
            : `${colB} เป็นค่าคงที่ (SD = 0)`;
        matrixNotes[cellKey] = note;
        matrixNotes[revKey] = note;
        continue;
      }

      // Gather pairwise complete cases (using only rows where both values are valid numbers)
      const pairedA: number[] = [];
      const pairedB: number[] = [];

      rawRows.forEach((r) => {
        const valA = r[colA];
        const valB = r[colB];
        if (isNumericValue(valA) && isNumericValue(valB)) {
          pairedA.push(Number(String(valA).trim()));
          pairedB.push(Number(String(valB).trim()));
        }
      });

      const { r, reason } = calculatePearsonCorrelation(pairedA, pairedB);
      correlationMatrixData[i][j] = r;
      correlationMatrixData[j][i] = r;
      if (reason) {
        matrixNotes[cellKey] = reason;
        matrixNotes[revKey] = reason;
      }
    }
  }

  return {
    fileName,
    fileSizeBytes,
    headers,
    rawRows,
    totalRows,
    totalColumns,
    columnSummaries,
    numericColumns,
    textColumns,
    numericStats,
    correlationMatrix: {
      columns: numericColumns,
      matrix: correlationMatrixData,
      notes: matrixNotes,
    },
  };
}
