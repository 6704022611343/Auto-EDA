import React from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { ColumnSummary } from '../types';

interface MissingValuesTableProps {
  columnSummaries: ColumnSummary[];
  totalRows: number;
}

export const MissingValuesTable: React.FC<MissingValuesTableProps> = ({
  columnSummaries,
  totalRows,
}) => {
  // Sort columns with most missing values first
  const sortedColumns = [...columnSummaries].sort(
    (a, b) => b.missingPercentage - a.missingPercentage
  );

  const columnsWithMissing = sortedColumns.filter((c) => c.missingCount > 0);
  const totalMissingCount = columnSummaries.reduce(
    (acc, curr) => acc + curr.missingCount,
    0
  );

  return (
    <section id="missing" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>ตารางค่าที่สูญหาย (Missing Values Analysis)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ตรวจสอบจำนวนและสัดส่วนเปอร์เซ็นต์ของค่าว่างในแต่ละคอลัมน์
          </p>
        </div>
        <div className="text-xs">
          {columnsWithMissing.length > 0 ? (
            <span className="text-rose-600 font-medium">
              พบคอลัมน์ที่มีค่าว่าง {columnsWithMissing.length} คอลัมน์ (รวม {totalMissingCount} เซลล์)
            </span>
          ) : (
            <span className="text-emerald-600 font-medium inline-flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> ข้อมูลสมบูรณ์ครบ 100% ไม่มีค่าว่าง
            </span>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">ชื่อคอลัมน์ (Column)</th>
                <th scope="col" className="px-4 py-3">ชนิดข้อมูล</th>
                <th scope="col" className="px-4 py-3 text-right">จำนวนแถวทั้งหมด</th>
                <th scope="col" className="px-4 py-3 text-right">จำนวนที่มี (Valid)</th>
                <th scope="col" className="px-4 py-3 text-right">จำนวนที่สูญหาย (Missing)</th>
                <th scope="col" className="px-4 py-3 text-right">สัดส่วนสูญหาย (%)</th>
                <th scope="col" className="px-4 py-3 min-w-[140px]">ความสมบูรณ์ของข้อมูล</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedColumns.map((col) => {
                const completePct = 100 - col.missingPercentage;
                const hasMissing = col.missingCount > 0;

                return (
                  <tr key={col.name} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {col.name}
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-slate-500 font-mono text-[11px]">
                        {col.type === 'numeric' ? 'ตัวเลข (Numeric)' : 'ข้อความ (Text)'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                      {totalRows.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                      {col.validCount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {hasMissing ? (
                        <span className="text-rose-600 font-bold">
                          {col.missingCount.toLocaleString()}
                        </span>
                      ) : (
                        <span className="text-slate-400">0</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">
                      {hasMissing ? (
                        <span className="text-rose-600 font-bold">
                          {col.missingPercentage.toFixed(1)}%
                        </span>
                      ) : (
                        <span className="text-emerald-600">0.0%</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              completePct === 100
                                ? 'bg-emerald-500'
                                : completePct > 80
                                ? 'bg-indigo-500'
                                : 'bg-rose-500'
                            }`}
                            style={{ width: `${completePct}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-mono tabular-nums text-slate-500 w-10 text-right">
                          {completePct.toFixed(0)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {columnsWithMissing.length > 0 && (
          <div className="p-4 bg-amber-50/60 border-t border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">ข้อเสนอแนะในการจัดการ Missing Values:</span>
              <p className="text-[11px] text-amber-800 mt-0.5">
                หากมีคอลัมน์ที่สูญหายน้อยกว่า 5% สามารถลบแถวนั้นทิ้งได้ (Drop Rows) หรือแทนที่ด้วยค่ามัธยฐาน (Median Imputation) สำหรับคอลัมน์ตัวเลข หากสูญหายเกิน 40-50% ควรพิจารณาตัดคอลัมน์นั้นออกเพื่อไม่ให้กระทบต่อผลวิเคราะห์
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
