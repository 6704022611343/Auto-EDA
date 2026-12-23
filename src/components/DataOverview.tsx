import React, { useState } from 'react';
import {
  Binary,
  Type,
  Rows3,
  Columns3,
  AlertTriangle,
  Table as TableIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { ParsedDataset } from '../types';

interface DataOverviewProps {
  dataset: ParsedDataset;
}

export const DataOverview: React.FC<DataOverviewProps> = ({ dataset }) => {
  const [showRawTable, setShowRawTable] = useState(true);

  // Total missing values across all cells in dataset
  const totalMissingCells = dataset.columnSummaries.reduce(
    (sum, col) => sum + col.missingCount,
    0
  );
  const totalCells = dataset.totalRows * dataset.totalColumns;
  const overallMissingPct =
    totalCells > 0 ? ((totalMissingCells / totalCells) * 100).toFixed(1) : '0';

  return (
    <section id="overview" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>ภาพรวมของข้อมูล (Dataset Overview)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            สรุปขนาดโครงสร้าง มิติข้อมูล และชนิดตัวแปรของแต่ละคอลัมน์
          </p>
        </div>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">จำนวนแถว (Rows)</span>
            <Rows3 className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {dataset.totalRows.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">รายการข้อมูลทั้งหมด</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">จำนวนคอลัมน์ (Cols)</span>
            <Columns3 className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {dataset.totalColumns.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">ตัวแปรในชุดข้อมูล</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">คอลัมน์ตัวเลข</span>
            <Binary className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {dataset.numericColumns.length}
          </div>
          <p className="text-[11px] text-emerald-700 mt-1">คำนวณสถิติและกราฟได้</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">คอลัมน์ข้อความ</span>
            <Type className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {dataset.textColumns.length}
          </div>
          <p className="text-[11px] text-amber-700 mt-1">หมวดหมู่และข้อความ</p>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-xl col-span-2 sm:col-span-1">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-medium">เซลล์ว่างทั้งหมด</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {totalMissingCells.toLocaleString()}
          </div>
          <p className="text-[11px] text-slate-500 mt-1">
            คิดเป็น {overallMissingPct}% ของข้อมูล
          </p>
        </div>
      </div>

      {/* Column Types & Summary Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              รายละเอียดและชนิดข้อมูลของแต่ละคอลัมน์
            </h3>
            <p className="text-[11px] text-slate-500">
              จำแนกชนิดตัวเลข (Numeric) และข้อความ (Text) โดยอัตโนมัติ
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {dataset.columnSummaries.length} คอลัมน์
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 uppercase border-b border-slate-200">
              <tr>
                <th scope="col" className="px-4 py-3">#</th>
                <th scope="col" className="px-4 py-3">ชื่อคอลัมน์</th>
                <th scope="col" className="px-4 py-3">ชนิดข้อมูล</th>
                <th scope="col" className="px-4 py-3 text-right">ข้อมูลที่มี (Valid)</th>
                <th scope="col" className="px-4 py-3 text-right">ค่าว่าง (Missing)</th>
                <th scope="col" className="px-4 py-3 text-right">ค่าที่ไม่ซ้ำ (Unique)</th>
                <th scope="col" className="px-4 py-3">ตัวอย่างข้อมูล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {dataset.columnSummaries.map((col, index) => {
                const isNumeric = col.type === 'numeric';
                return (
                  <tr key={col.name} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-mono text-slate-400">
                      {index + 1}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {col.name}
                    </td>
                    <td className="px-4 py-3">
                      {isNumeric ? (
                        <span className="inline-flex items-center gap-1 font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px]">
                          <Binary className="w-3 h-3" />
                          <span>ตัวเลข (Numeric)</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded text-[11px]">
                          <Type className="w-3 h-3" />
                          <span>ข้อความ (Text)</span>
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {col.validCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {col.missingCount > 0 ? (
                        <span className="text-rose-600 font-medium">
                          {col.missingCount} ({col.missingPercentage.toFixed(1)}%)
                        </span>
                      ) : (
                        <span className="text-slate-400">0 (0%)</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {col.uniqueCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-slate-500 font-mono text-[11px] truncate max-w-xs">
                      {col.sampleValues.join(', ') || '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Raw Data Preview Accordion */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowRawTable(!showRawTable)}
          className="w-full px-5 py-3.5 bg-slate-50/50 hover:bg-slate-100/50 flex items-center justify-between text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <TableIcon className="w-4 h-4 text-slate-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              ตัวอย่างตารางข้อมูล (แสดง {Math.min(8, dataset.totalRows)} แถวแรก)
            </h3>
          </div>
          {showRawTable ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>

        {showRawTable && (
          <div className="overflow-x-auto custom-scrollbar border-t border-slate-200">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="px-3.5 py-2.5 font-mono text-slate-400">#</th>
                  {dataset.headers.map((h) => (
                    <th key={h} className="px-3.5 py-2.5 whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dataset.rawRows.slice(0, 8).map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/70">
                    <td className="px-3.5 py-2 font-mono text-slate-400 text-[11px]">
                      {rIdx + 1}
                    </td>
                    {dataset.headers.map((h) => {
                      const val = row[h];
                      const isEmpty =
                        val === null || val === undefined || String(val).trim() === '';
                      return (
                        <td
                          key={h}
                          className={`px-3.5 py-2 whitespace-nowrap font-mono text-[11px] ${
                            isEmpty
                              ? 'text-rose-400 italic bg-rose-50/30'
                              : 'text-slate-800'
                          }`}
                        >
                          {isEmpty ? '(ว่าง)' : String(val)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};
