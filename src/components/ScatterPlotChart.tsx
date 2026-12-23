import React, { useEffect, useId, useRef, useState, useMemo } from 'react';
import ChartJS, { ChartData } from 'chart.js/auto';
import {
  ScatterChart,
  ArrowLeftRight,
  TrendingUp,
  Info,
  Sliders,
  CheckCircle2,
} from 'lucide-react';
import { isNumericValue } from '../utils/statistics';

interface ScatterPlotChartProps {
  numericColumns: string[];
  rawRows: Record<string, string>[];
  correlationMatrix: {
    columns: string[];
    matrix: (number | null)[][];
    notes: Record<string, string>;
  };
}

export const ScatterPlotChart: React.FC<ScatterPlotChartProps> = ({
  numericColumns,
  rawRows,
  correlationMatrix,
}) => {
  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<ChartJS | null>(null);
  const selectXId = useId();
  const selectYId = useId();

  // Selected axes state
  const [selectedX, setSelectedX] = useState<string>(numericColumns[0] || '');
  const [selectedY, setSelectedY] = useState<string>(
    numericColumns[1] || numericColumns[0] || ''
  );
  const [showTrendLine, setShowTrendLine] = useState<boolean>(true);

  // Synchronize state when numeric columns list changes
  useEffect(() => {
    if (!numericColumns.includes(selectedX) && numericColumns.length > 0) {
      setSelectedX(numericColumns[0]);
    }
    if (!numericColumns.includes(selectedY) && numericColumns.length > 0) {
      setSelectedY(numericColumns[1] || numericColumns[0]);
    }
  }, [numericColumns, selectedX, selectedY]);

  // Derive active columns safely without waiting for useEffect to resolve stale state
  const activeX = numericColumns.includes(selectedX)
    ? selectedX
    : numericColumns[0] || '';
  const activeY = numericColumns.includes(selectedY)
    ? selectedY
    : numericColumns[1] || numericColumns[0] || '';

  // Swap X and Y axes
  const handleSwapAxes = () => {
    setSelectedX(activeY);
    setSelectedY(activeX);
  };

  // Pairwise filter: extract valid points where both X and Y are valid numbers
  const { validPoints, omittedCount } = useMemo(() => {
    if (numericColumns.length < 2 || !activeX || !activeY) {
      return { validPoints: [], omittedCount: 0 };
    }

    const points: { x: number; y: number }[] = [];
    let omitted = 0;

    for (const row of rawRows) {
      const vX = row[activeX];
      const vY = row[activeY];
      if (isNumericValue(vX) && isNumericValue(vY)) {
        points.push({
          x: Number(String(vX).trim()),
          y: Number(String(vY).trim()),
        });
      } else {
        omitted++;
      }
    }

    return { validPoints: points, omittedCount: omitted };
  }, [rawRows, activeX, activeY, numericColumns.length]);

  // Retrieve pre-calculated Pearson correlation coefficient from correlationMatrix without recalculating
  const { rValue, correlationNote } = useMemo(() => {
    if (numericColumns.length < 2 || !activeX || !activeY) {
      return { rValue: null, correlationNote: undefined };
    }

    const cols = correlationMatrix.columns;
    const idxX = cols.indexOf(activeX);
    const idxY = cols.indexOf(activeY);

    if (idxX === -1 || idxY === -1) {
      return { rValue: null, correlationNote: undefined };
    }

    const r = correlationMatrix.matrix[idxY]?.[idxX] ?? null;
    const key1 = `${activeX}_vs_${activeY}`;
    const key2 = `${activeY}_vs_${activeX}`;
    const key3 = `${activeX}-${activeY}`;
    const key4 = `${activeY}-${activeX}`;
    const note =
      correlationMatrix.notes[key1] ||
      correlationMatrix.notes[key2] ||
      correlationMatrix.notes[key3] ||
      correlationMatrix.notes[key4];

    return { rValue: r, correlationNote: note };
  }, [correlationMatrix, activeX, activeY, numericColumns.length]);

  // Linear trendline computation for best fit overlay
  const trendLinePoints = useMemo(() => {
    if (!showTrendLine || validPoints.length < 2) return [];

    let minX = validPoints[0].x;
    let maxX = validPoints[0].x;
    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumX2 = 0;

    for (const p of validPoints) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      sumX += p.x;
      sumY += p.y;
      sumXY += p.x * p.y;
      sumX2 += p.x * p.x;
    }

    const n = validPoints.length;
    const denom = n * sumX2 - sumX * sumX;
    if (denom === 0 || minX === maxX) return [];

    const slope = (n * sumXY - sumX * sumY) / denom;
    const intercept = (sumY - slope * sumX) / n;

    return [
      { x: minX, y: Number((slope * minX + intercept).toFixed(4)) },
      { x: maxX, y: Number((slope * maxX + intercept).toFixed(4)) },
    ];
  }, [showTrendLine, validPoints]);

  // Human-friendly interpretation text
  const interpretation = useMemo(() => {
    if (numericColumns.length < 2 || !activeX || !activeY) {
      return {
        level: '-',
        direction: '-',
        badgeClass: 'text-slate-600 bg-slate-100 border-slate-200',
        detail: '-',
      };
    }

    if (activeX === activeY) {
      return {
        level: 'ตัวแปรเดียวกัน',
        direction: 'สมบูรณ์ (Identical Variable)',
        badgeClass: 'text-indigo-700 bg-indigo-50 border-indigo-200',
        detail:
          'คุณกำลังเปรียบเทียบคอลัมน์เดียวกัน จุดทั้งหมดจึงเรียงตัวเป็นเส้นตรง 45 องศา (r = 1.0000)',
      };
    }

    if (rValue === null) {
      return {
        level: 'ไม่สามารถระบุได้',
        direction: 'ข้ามการคำนวณ',
        badgeClass: 'text-slate-700 bg-slate-100 border-slate-200',
        detail:
          correlationNote ||
          'คอลัมน์ใดคอลัมน์หนึ่งมีค่าคงที่ทุกแถว (SD = 0) หรือข้อมูลไม่เพียงพอสำหรับคำนวณ',
      };
    }

    const absR = Math.abs(rValue);
    let level = '';
    if (absR >= 0.8) level = 'ระดับสูงมาก (Very Strong)';
    else if (absR >= 0.6) level = 'ระดับสูง (Strong)';
    else if (absR >= 0.4) level = 'ระดับปานกลาง (Moderate)';
    else if (absR >= 0.2) level = 'ระดับต่ำ (Weak)';
    else level = 'แทบไม่มีความสัมพันธ์เชิงเส้น (Very Weak / None)';

    if (rValue > 0.05) {
      return {
        level,
        direction: 'สัมพันธ์เชิงบวก (Positive Trend ↗)',
        badgeClass: 'text-indigo-800 bg-indigo-50 border-indigo-200',
        detail: `เมื่อค่าของ "${activeX}" เพิ่มขึ้น ค่าของ "${activeY}" มีแนวโน้มเพิ่มขึ้นตามไปด้วย`,
      };
    } else if (rValue < -0.05) {
      return {
        level,
        direction: 'สัมพันธ์เชิงลบ (Negative Trend ↘)',
        badgeClass: 'text-rose-800 bg-rose-50 border-rose-200',
        detail: `เมื่อค่าของ "${activeX}" เพิ่มขึ้น ค่าของ "${activeY}" มีแนวโน้มลดลงในทิศทางตรงกันข้าม`,
      };
    } else {
      return {
        level,
        direction: 'ไม่มีความสัมพันธ์เชิงเส้น (No Correlation ☁)',
        badgeClass: 'text-slate-800 bg-slate-100 border-slate-200',
        detail: `การเปลี่ยนแปลงของ "${activeX}" ไม่ส่งผลต่อการเปลี่ยนแปลงของ "${activeY}" ข้อมูลกระจายตัวอิสระ`,
      };
    }
  }, [rValue, correlationNote, activeX, activeY, numericColumns.length]);

  // Render Chart.js
  useEffect(() => {
    if (numericColumns.length < 2 || !chartCanvasRef.current || !activeX || !activeY) {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      return;
    }

    // Clean up previous chart instance
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }
    const existing = ChartJS.getChart(chartCanvasRef.current);
    if (existing) {
      existing.destroy();
    }

    if (validPoints.length === 0) return;

    const ctx = chartCanvasRef.current.getContext('2d');
    if (!ctx) return;

    // Build datasets
    const datasets: ChartData<'scatter'>['datasets'] = [
      {
        type: 'scatter',
        label: `${activeX} เทียบกับ ${activeY}`,
        data: validPoints,
        backgroundColor: 'rgba(79, 70, 229, 0.65)', // Indigo-600 with soft transparency
        borderColor: 'rgb(67, 56, 202)', // Indigo-700
        borderWidth: 1.5,
        pointRadius: validPoints.length > 500 ? 3 : 5.5,
        pointHoverRadius: validPoints.length > 500 ? 5 : 8,
        pointHoverBackgroundColor: '#4338ca',
        pointHoverBorderColor: '#ffffff',
        pointHoverBorderWidth: 2,
      },
    ];

    if (showTrendLine && trendLinePoints.length === 2) {
      datasets.push({
        type: 'line' as const,
        label: 'เส้นแนวโน้ม (Linear Trendline)',
        data: trendLinePoints,
        borderColor: '#e11d48', // Rose-600
        borderWidth: 2,
        borderDash: [5, 5],
        pointRadius: 0,
        fill: false,
        tension: 0,
      } as unknown as ChartData<'scatter'>['datasets'][0]);
    }

    chartInstanceRef.current = new ChartJS(ctx, {
      type: 'scatter',
      data: {
        datasets,
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: showTrendLine && trendLinePoints.length === 2,
            position: 'top',
            align: 'end',
            labels: {
              boxWidth: 14,
              boxHeight: 2,
              font: {
                family: 'Prompt, sans-serif',
                size: 11,
              },
              color: '#475569',
            },
          },
          tooltip: {
            backgroundColor: '#0f172a',
            padding: 10,
            cornerRadius: 8,
            titleFont: {
              family: 'Prompt, sans-serif',
              size: 11,
            },
            bodyFont: {
              family: 'JetBrains Mono, monospace',
              size: 12,
            },
            callbacks: {
              label: (context: any) => {
                if (context.dataset.type === 'line') {
                  return `เส้นแนวโน้ม (Trend)`;
                }
                const p = context.raw as { x: number; y: number };
                return `X (${activeX}): ${p.x}, Y (${activeY}): ${p.y}`;
              },
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: `แกน X: ${activeX}`,
              color: '#334155',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Prompt, sans-serif',
              },
            },
            grid: {
              color: '#f1f5f9',
            },
            ticks: {
              color: '#64748b',
              font: {
                size: 10,
                family: 'JetBrains Mono, monospace',
              },
            },
          },
          y: {
            title: {
              display: true,
              text: `แกน Y: ${activeY}`,
              color: '#334155',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Prompt, sans-serif',
              },
            },
            grid: {
              color: '#f1f5f9',
            },
            ticks: {
              color: '#64748b',
              font: {
                size: 10,
                family: 'JetBrains Mono, monospace',
              },
            },
          },
        },
      },
    });

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
      if (chartCanvasRef.current) {
        const active = ChartJS.getChart(chartCanvasRef.current);
        if (active) {
          active.destroy();
        }
      }
    };
  }, [
    numericColumns.length,
    activeX,
    activeY,
    validPoints,
    showTrendLine,
    trendLinePoints,
  ]);

  // If less than 2 numeric columns, render the informative placeholder AFTER all hooks are evaluated
  if (numericColumns.length < 2) {
    return (
      <section
        id="scatter"
        className="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-2xs"
      >
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <ScatterChart className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900">
          ไม่สามารถสร้างกราฟการกระจาย (Scatter Plot) ได้
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto leading-relaxed">
          ชุดข้อมูลนี้มีคอลัมน์ตัวเลข{' '}
          {numericColumns.length === 0
            ? '0 คอลัมน์'
            : `เพียง 1 คอลัมน์ ("${numericColumns[0]}")`}
          {' '}การสร้างกราฟ Scatter Plot (X-Y) จำเป็นต้องมีคอลัมน์ตัวเลขอย่างน้อย 2 คอลัมน์ขึ้นไป เพื่อพล็อตจุดพิกัดเปรียบเทียบความสัมพันธ์ระหว่างสองตัวแปร
        </p>
      </section>
    );
  }

  return (
    <section id="scatter" className="space-y-4">
      {/* Section Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ScatterChart className="w-5 h-5 text-indigo-600" />
            <span>กราฟการกระจายความสัมพันธ์ (Scatter Plot X-Y)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            แสดงการกระจายตัวของจุดข้อมูลคู่ตัวแปร เพื่อสังเกตรูปแบบความสัมพันธ์ ทิศทาง และจุดผิดปกติ (Outliers)
          </p>
        </div>

        {/* Axis Selection Dropdowns */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Axis X */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <label htmlFor={selectXId} className="text-xs font-semibold text-slate-700">
              แกน X:
            </label>
            <select
              id={selectXId}
              value={activeX}
              onChange={(e) => setSelectedX(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded px-2 py-1 font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {numericColumns.map((col) => (
                <option key={`x-${col}`} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          {/* Swap Button */}
          <button
            type="button"
            onClick={handleSwapAxes}
            title="สลับแกน X และ Y"
            className="p-1.5 bg-white hover:bg-slate-100 text-slate-600 hover:text-indigo-600 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>

          {/* Axis Y */}
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <label htmlFor={selectYId} className="text-xs font-semibold text-slate-700">
              แกน Y:
            </label>
            <select
              id={selectYId}
              value={activeY}
              onChange={(e) => setSelectedY(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded px-2 py-1 font-medium text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {numericColumns.map((col) => (
                <option key={`y-${col}`} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          {/* Trendline Toggle */}
          <label className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer select-none bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:bg-slate-100 transition-colors">
            <input
              type="checkbox"
              checked={showTrendLine}
              onChange={(e) => setShowTrendLine(e.target.checked)}
              className="rounded text-indigo-600 focus:ring-indigo-500"
            />
            <span className="font-medium">เส้นแนวโน้ม</span>
          </label>
        </div>
      </div>

      {/* Main Chart Container */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        {/* Chart Canvas */}
        <div className="h-80 sm:h-96 w-full relative">
          {validPoints.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <Info className="w-8 h-8 mb-2 text-slate-300" />
              <p className="text-xs">ไม่มีจุดข้อมูลที่สมบูรณ์ทั้งสองแกนสำหรับแสดงกราฟ</p>
            </div>
          ) : (
            <canvas ref={chartCanvasRef} />
          )}
        </div>

        {/* Pearson Correlation & Summary Info Box below chart */}
        <div className="border-t border-slate-100 pt-4 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50/70 -mx-5 -mb-5 p-4 rounded-b-xl border-slate-200">
          {/* Left: Correlation Stats */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-semibold text-slate-600">
                สัมประสิทธิ์สหสัมพันธ์ (r):
              </span>
              <span className="font-mono text-base font-bold text-indigo-600">
                {rValue !== null ? (rValue > 0 ? `+${rValue.toFixed(4)}` : rValue.toFixed(4)) : 'ข้าม'}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500">ระดับ:</span>
              <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${interpretation.badgeClass}`}>
                {interpretation.level}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-slate-600">
              <span className="font-medium text-slate-800">{interpretation.direction}</span>
            </div>
          </div>

          {/* Right: Plotted Points vs Filtered Rows */}
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              จำนวนจุดที่พล็อต: <strong className="font-mono text-slate-700">{validPoints.length}</strong> จุด
            </span>
            {omittedCount > 0 && (
              <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-[11px]">
                (ข้าม {omittedCount} แถวที่มีค่าว่างในแกน X หรือ Y)
              </span>
            )}
          </div>
        </div>

        {/* Detailed interpretation text */}
        <div className="text-xs text-slate-600 bg-indigo-50/50 border border-indigo-100 rounded-lg p-3 flex items-start gap-2">
          <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <span className="font-semibold text-slate-900">สรุปความสัมพันธ์: </span>
            {interpretation.detail}
            {rValue !== null && Math.abs(rValue) > 0.1 && (
              <span className="text-slate-500 ml-1">
                (ค่าสัมประสิทธิ์สหสัมพันธ์เพียร์สันดึงจากเมทริกซ์สถิติเดิมที่มีอยู่แล้วในระบบ)
              </span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
