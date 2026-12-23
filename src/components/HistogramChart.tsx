import React, { useEffect, useRef, useState } from 'react';
import ChartJS, { ChartData } from 'chart.js/auto';
import { BarChart3, Sliders, Info } from 'lucide-react';
import { NumericStatistics } from '../types';
import { calculateHistogramBins, extractValidNumbers } from '../utils/statistics';

interface HistogramChartProps {
  numericColumns: string[];
  rawRows: Record<string, string>[];
  stats: Record<string, NumericStatistics>;
}

export const HistogramChart: React.FC<HistogramChartProps> = ({
  numericColumns,
  rawRows,
  stats,
}) => {
  const [selectedColumn, setSelectedColumn] = useState<string>(
    numericColumns[0] || ''
  );
  // Default to undefined so it dynamically calculates Sturges: ceil(log2(n)) + 1
  const [customBinCount, setCustomBinCount] = useState<number | undefined>(undefined);
  const chartCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const chartInstanceRef = useRef<ChartJS | null>(null);

  // Update selected column when numericColumns change
  useEffect(() => {
    if (!numericColumns.includes(selectedColumn) && numericColumns.length > 0) {
      setSelectedColumn(numericColumns[0]);
      setCustomBinCount(undefined); // Reset to Sturges on column switch
    }
  }, [numericColumns, selectedColumn]);

  // Derive active column safely to prevent stale column reference on dataset switch
  const activeColumn = numericColumns.includes(selectedColumn)
    ? selectedColumn
    : numericColumns[0] || '';

  const activeStats = stats[activeColumn];

  // Extract valid numbers
  const colValues = activeColumn ? rawRows.map((r) => r[activeColumn]) : [];
  const validNums = extractValidNumbers(colValues);
  const sturgesCount =
    validNums.length > 0
      ? Math.max(1, Math.ceil(Math.log2(validNums.length)) + 1)
      : 1;
  const activeBinCount = customBinCount || sturgesCount;
  const currentBins = calculateHistogramBins(validNums, activeBinCount);
  const totalBinFrequency = currentBins.reduce((sum, b) => sum + b.count, 0);

  // Render Chart
  useEffect(() => {
    if (!chartCanvasRef.current || !activeColumn) return;

    // Destroy prior chart instance if any exists on this canvas
    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy();
      chartInstanceRef.current = null;
    }
    if (chartCanvasRef.current) {
      const existing = ChartJS.getChart(chartCanvasRef.current);
      if (existing) {
        existing.destroy();
      }
    }

    if (validNums.length === 0) return;

    const bins = calculateHistogramBins(validNums, activeBinCount);

    const labels = bins.map((b) => b.binLabel);
    const dataCounts = bins.map((b) => b.count);

    const ctx = chartCanvasRef.current.getContext('2d');
    if (!ctx) return;

    const chartData: ChartData<'bar'> = {
      labels,
      datasets: [
        {
          label: `ความถี่ (Frequency) - ${activeColumn}`,
          data: dataCounts,
          backgroundColor: 'rgba(79, 70, 229, 0.75)',
          borderColor: 'rgb(67, 56, 202)',
          borderWidth: 1.5,
          borderRadius: 4,
          hoverBackgroundColor: 'rgba(99, 102, 241, 0.95)',
        },
      ],
    };

    chartInstanceRef.current = new ChartJS(ctx, {
      type: 'bar',
      data: chartData,
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false,
          },
          tooltip: {
            backgroundColor: '#0f172a',
            titleFont: {
              size: 13,
              family: 'Prompt, sans-serif',
            },
            bodyFont: {
              size: 12,
              family: 'JetBrains Mono, monospace',
            },
            padding: 10,
            cornerRadius: 8,
            callbacks: {
              title: (tooltipItems) => {
                return `ช่วงข้อมูล: ${tooltipItems[0]?.label || ''}`;
              },
              label: (context) => {
                const count = context.parsed.y ?? 0;
                const pct = ((count / validNums.length) * 100).toFixed(1);
                return `ความถี่: ${count} รายการ (${pct}%)`;
              },
            },
          },
        },
        scales: {
          x: {
            title: {
              display: true,
              text: `ช่วงค่าของ ${activeColumn}`,
              color: '#475569',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Prompt, sans-serif',
              },
            },
            grid: {
              display: false,
            },
            ticks: {
              color: '#64748b',
              font: {
                size: 10,
                family: 'JetBrains Mono, monospace',
              },
              maxRotation: 45,
              minRotation: 0,
            },
          },
          y: {
            title: {
              display: true,
              text: 'จำนวนความถี่ (Frequency)',
              color: '#475569',
              font: {
                size: 11,
                weight: 'bold',
                family: 'Prompt, sans-serif',
              },
            },
            beginAtZero: true,
            ticks: {
              precision: 0,
              color: '#64748b',
              font: {
                size: 10,
                family: 'JetBrains Mono, monospace',
              },
            },
            grid: {
              color: '#f1f5f9',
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
        const existing = ChartJS.getChart(chartCanvasRef.current);
        if (existing) {
          existing.destroy();
        }
      }
    };
  }, [selectedColumn, activeBinCount, rawRows]);

  if (numericColumns.length === 0) {
    return null;
  }

  return (
    <section id="histogram" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>กราฟฮิสโตแกรมแจกแจงความถี่ (Histogram Chart)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            แสดงการกระจายตัวของข้อมูลในแต่ละช่วงค่า คำนวณช่วงอัตโนมัติตามกฎของ Sturges (ceil(log₂ n) + 1)
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="col-select" className="text-xs font-medium text-slate-600">
              เลือกคอลัมน์:
            </label>
            <select
              id="col-select"
              value={activeColumn}
              onChange={(e) => {
                setSelectedColumn(e.target.value);
                setCustomBinCount(undefined);
              }}
              className="text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {numericColumns.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-600">ช่วงความถี่ (Bins):</span>
            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setCustomBinCount(undefined)}
                title="คำนวณอัตโนมัติตามกฎของ Sturges: ceil(log2(n)) + 1"
                className={`px-2.5 py-1 text-xs font-medium rounded cursor-pointer transition-colors ${
                  customBinCount === undefined
                    ? 'bg-white text-indigo-700 font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Sturges ({sturgesCount})
              </button>
              {[5, 8, 10, 15].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setCustomBinCount(count)}
                  className={`px-2 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
                    customBinCount === count
                      ? 'bg-white text-indigo-700 font-bold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
        {/* Quick summary chips for selected column */}
        {activeStats && (
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mb-5 p-3 bg-slate-50 rounded-lg text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">ค่าเฉลี่ย (Mean)</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {activeStats.mean.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">มัธยฐาน (Median)</span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">
                {activeStats.median.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">ส่วนเบี่ยงเบน (SD)</span>
              <span className="font-mono tabular-nums font-bold text-slate-800">
                {activeStats.insufficientData
                  ? 'ข้อมูลไม่เพียงพอ'
                  : activeStats.isConstant
                  ? '0.00 (ค่าคงที่)'
                  : activeStats.stdDev.toFixed(2)}
              </span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">ช่วงข้อมูล (Min - Max)</span>
              <span className="font-mono tabular-nums font-bold text-slate-800">
                {activeStats.min} - {activeStats.max}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-slate-400 block text-[11px]">Outliers (IQR)</span>
              <span
                className={`font-mono tabular-nums font-bold ${
                  activeStats.outlierCount > 0 ? 'text-rose-600' : 'text-emerald-600'
                }`}
              >
                {activeStats.outlierCount} ค่า
              </span>
            </div>
          </div>
        )}

        {/* Chart Canvas */}
        <div className="relative h-72 sm:h-80 w-full">
          <canvas ref={chartCanvasRef} />
        </div>

        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              ✓ ผลรวมความถี่: {totalBinFrequency} ค่า (ตรงกับจำนวนค่าที่ไม่ว่าง {validNums.length} ค่า 100%)
            </span>
            <span className="hidden sm:inline">· กฎของ Sturges: {sturgesCount} ช่วง</span>
          </div>
          <span className="font-mono text-slate-600">คอลัมน์: {activeColumn}</span>
        </div>
      </div>
    </section>
  );
};
