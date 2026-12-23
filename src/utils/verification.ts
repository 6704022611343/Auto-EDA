import {
  calculateMean,
  calculateMedian,
  calculatePercentile,
  calculateStdDev,
  calculateIQRAndOutliers,
  calculatePearsonCorrelation,
  calculateHistogramBins,
  analyzeDataset,
} from './statistics';
import { ParsedDataset } from '../types';

export interface TestResultItem {
  name: string;
  formula: string;
  expected: string;
  actual: string;
  passed: boolean;
  details?: string;
}

export interface VerificationReport {
  timestamp: string;
  allPassed: boolean;
  suiteA: {
    passed: boolean;
    items: TestResultItem[];
  };
  suiteB: {
    passed: boolean;
    items: TestResultItem[];
  };
}

export function runAccuracyVerification(): VerificationReport {
  // === Test Set A ===
  // Input: 2, 4, 4, 4, 5, 5, 7, 9 (n = 8)
  const A = [2, 4, 4, 4, 5, 5, 7, 9];
  const meanA = calculateMean(A);
  const medianA = calculateMedian(A);
  const stdDevA = calculateStdDev(A, meanA);
  const q1A = calculatePercentile(A, 0.25);
  const q3A = calculatePercentile(A, 0.75);
  const iqrA = calculateIQRAndOutliers(A);
  const binsA = calculateHistogramBins(A);
  const binsSumA = binsA.reduce((sum, b) => sum + b.count, 0);

  const itemsA: TestResultItem[] = [
    {
      name: 'ค่าเฉลี่ย (Mean)',
      formula: 'Σx / n',
      expected: '5',
      actual: String(meanA),
      passed: meanA === 5,
    },
    {
      name: 'มัธยฐาน (Median)',
      formula: 'linear interpolation ที่ p = 0.5: (8-1)*0.5 = 3.5 -> 4.5',
      expected: '4.5',
      actual: String(medianA),
      passed: medianA === 4.5,
    },
    {
      name: 'ส่วนเบี่ยงเบนมาตรฐาน (Sample SD)',
      formula: 'สูตรตัวอย่าง: sqrt(Σ(x - mean)² / (n - 1))',
      expected: '2.138',
      actual: stdDevA.toFixed(3),
      passed: stdDevA.toFixed(3) === '2.138',
      details: `ค่าจริง: ${stdDevA.toFixed(6)}`,
    },
    {
      name: 'ควอร์ไทล์ที่ 1 (Q1)',
      formula: 'linear interpolation ที่ p = 0.25: (8-1)*0.25 = 1.75 -> 4',
      expected: '4',
      actual: String(q1A),
      passed: q1A === 4,
    },
    {
      name: 'ควอร์ไทล์ที่ 3 (Q3)',
      formula: 'linear interpolation ที่ p = 0.75: (8-1)*0.75 = 5.25 -> 5.5',
      expected: '5.5',
      actual: String(q3A),
      passed: q3A === 5.5,
    },
    {
      name: 'พิสัยระหว่างควอร์ไทล์ (IQR)',
      formula: 'Q3 - Q1 = 5.5 - 4',
      expected: '1.5',
      actual: String(iqrA.iqr),
      passed: iqrA.iqr === 1.5,
    },
    {
      name: 'ขอบเขตล่าง (Lower Bound)',
      formula: 'Q1 - 1.5 * IQR = 4 - 2.25',
      expected: '1.75',
      actual: String(iqrA.lowerBound),
      passed: iqrA.lowerBound === 1.75,
    },
    {
      name: 'ขอบเขตบน (Upper Bound)',
      formula: 'Q3 + 1.5 * IQR = 5.5 + 2.25',
      expected: '7.75',
      actual: String(iqrA.upperBound),
      passed: iqrA.upperBound === 7.75,
    },
    {
      name: 'จำนวน Outlier (IQR)',
      formula: 'ค่านอกช่วง [1.75, 7.75] คือค่า 9',
      expected: '1 ค่า (ค่า 9)',
      actual: `${iqrA.outliers.length} ค่า (${iqrA.outliers.join(', ')})`,
      passed:
        iqrA.outliers.length === 1 &&
        iqrA.outliers[0] === 9,
    },
    {
      name: 'Histogram: จำนวนช่วง (Sturges Bins)',
      formula: 'ceil(log2(8)) + 1 = 3 + 1 = 4 ช่วง',
      expected: '4 ช่วง',
      actual: `${binsA.length} ช่วง`,
      passed: binsA.length === 4,
    },
    {
      name: 'Histogram: ผลรวมความถี่ทุกช่วง',
      formula: 'ผลรวมความถี่ทุก bin ต้องเท่ากับ n (8)',
      expected: '8 ค่า',
      actual: `${binsSumA} ค่า`,
      passed: binsSumA === A.length,
      details: 'ตรงกับจำนวนค่าที่ไม่ว่าง 100%',
    },
  ];

  // === Test Set B ===
  // x = 1,2,3,4,5 / y = 2,4,6,8,10 / z = 5,4,3,2,1
  const x = [1, 2, 3, 4, 5];
  const y = [2, 4, 6, 8, 10];
  const z = [5, 4, 3, 2, 1];

  const rawRowsB = [
    { x: '1', y: '2', z: '5' },
    { x: '2', y: '4', z: '4' },
    { x: '3', y: '6', z: '3' },
    { x: '4', y: '8', z: '2' },
    { x: '5', y: '10', z: '1' },
  ];
  const parsedB = analyzeDataset(['x', 'y', 'z'], rawRowsB, 'test_b.csv', 100);
  const matrixB = parsedB.correlationMatrix.matrix;

  const rXY = matrixB[0]?.[1] ?? calculatePearsonCorrelation(x, y).r;
  const rXZ = matrixB[0]?.[2] ?? calculatePearsonCorrelation(x, z).r;
  const rXX = matrixB[0]?.[0] ?? calculatePearsonCorrelation(x, x).r;
  const rYY = matrixB[1]?.[1] ?? calculatePearsonCorrelation(y, y).r;
  const rZZ = matrixB[2]?.[2] ?? calculatePearsonCorrelation(z, z).r;

  // Matrix symmetry check
  const isSymmetric =
    matrixB[0][1] === matrixB[1][0] &&
    matrixB[0][2] === matrixB[2][0] &&
    matrixB[1][2] === matrixB[2][1];

  const itemsB: TestResultItem[] = [
    {
      name: 'Correlation: x กับ y (คู่ตัวแปรเชิงบวกสมบูรณ์)',
      formula: 'Pearson Correlation (Complete cases)',
      expected: '1',
      actual: String(rXY),
      passed: rXY === 1,
    },
    {
      name: 'Correlation: x กับ z (คู่ตัวแปรเชิงลบสมบูรณ์)',
      formula: 'Pearson Correlation (Complete cases)',
      expected: '-1',
      actual: String(rXZ),
      passed: rXZ === -1,
    },
    {
      name: 'Correlation: เส้นทแยงมุม x กับตัวเอง (x vs x)',
      formula: 'Diagonal Matrix Cell [0][0]',
      expected: '1',
      actual: String(rXX),
      passed: rXX === 1,
    },
    {
      name: 'Correlation: เส้นทแยงมุม y กับตัวเอง (y vs y)',
      formula: 'Diagonal Matrix Cell [1][1]',
      expected: '1',
      actual: String(rYY),
      passed: rYY === 1,
    },
    {
      name: 'Correlation: เส้นทแยงมุม z กับตัวเอง (z vs z)',
      formula: 'Diagonal Matrix Cell [2][2]',
      expected: '1',
      actual: String(rZZ),
      passed: rZZ === 1,
    },
    {
      name: 'Heatmap Matrix: ความสมมาตร (Symmetric Property)',
      formula: 'matrix[i][j] === matrix[j][i] ทุกคู่',
      expected: 'สมมาตร 100%',
      actual: isSymmetric ? 'สมมาตร 100%' : 'ไม่สมมาตร',
      passed: isSymmetric,
      details: 'r(y,x)=r(x,y)=1, r(z,x)=r(x,z)=-1, r(z,y)=r(y,z)=-1',
    },
  ];

  const passedA = itemsA.every((item) => item.passed);
  const passedB = itemsB.every((item) => item.passed);

  return {
    timestamp: new Date().toLocaleTimeString('th-TH'),
    allPassed: passedA && passedB,
    suiteA: {
      passed: passedA,
      items: itemsA,
    },
    suiteB: {
      passed: passedB,
      items: itemsB,
    },
  };
}

/**
 * Creates parsed dataset for Test Set A to view directly in UI
 */
export function getTestSetADataset(): ParsedDataset {
  const rows = [
    { value: '2' },
    { value: '4' },
    { value: '4' },
    { value: '4' },
    { value: '5' },
    { value: '5' },
    { value: '7' },
    { value: '9' },
  ];
  return analyzeDataset(['value'], rows, 'test_set_a.csv', 120);
}

/**
 * Creates parsed dataset for Test Set B to view directly in UI
 */
export function getTestSetBDataset(): ParsedDataset {
  const rows = [
    { x: '1', y: '2', z: '5' },
    { x: '2', y: '4', z: '4' },
    { x: '3', y: '6', z: '3' },
    { x: '4', y: '8', z: '2' },
    { x: '5', y: '10', z: '1' },
  ];
  return analyzeDataset(['x', 'y', 'z'], rows, 'test_set_b.csv', 180);
}
