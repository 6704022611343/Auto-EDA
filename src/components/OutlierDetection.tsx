import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, SlidersHorizontal, Info } from 'lucide-react';
import { NumericStatistics } from '../types';

interface OutlierDetectionProps {
  stats: Record<string, NumericStatistics>;
}

export const OutlierDetection: React.FC<OutlierDetectionProps> = ({ stats }) => {
  const [showFormulaDetails, setShowFormulaDetails] = useState(false);

  const statsList = Object.values(stats);
  const columnsWithOutliers = statsList.filter((s) => s.outlierCount > 0);
  const totalOutliers = statsList.reduce((acc, curr) => acc + curr.outlierCount, 0);

  const formatNum = (n: number) => {
    if (Number.isInteger(n)) return String(n);
    return n.toLocaleString('th-TH', { maximumFractionDigits: 2 });
  };

  if (statsList.length === 0) {
    return null;
  }

  return (
    <section id="outliers" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>การตรวจจับค่าผิดปกติด้วยวิธี IQR (Outlier Detection)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ตรวจหาข้อมูลที่มีค่าต่ำหรือสูงกว่าปกติอย่างมีนัยสำคัญด้วยวิธี Interquartile Range (IQR)
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowFormulaDetails(!showFormulaDetails)}
          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium inline-flex items-center gap-1 self-start sm:self-center cursor-pointer"
        >
          <Info className="w-3.5 h-3.5" />
          <span>{showFormulaDetails ? 'ซ่อนสูตรคำนวณ' : 'ดูสูตรและวิธีคำนวณ IQR'}</span>
        </button>
      </div>

      {/* Formula explanation box */}
      {showFormulaDetails && (
        <div className="p-4 bg-indigo-50/60 border border-indigo-100 rounded-xl text-xs text-indigo-950 space-y-2">
          <div className="font-semibold flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
            <span>หลักการคำนวณ IQR (Interquartile Range Rule):</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 font-mono text-[11px] pt-1">
            <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
              <span className="text-slate-500 block mb-0.5">1. คำนวณ Q1 และ Q3</span>
              <span className="font-bold text-slate-800">Pandas Linear Interpolation</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
              <span className="text-slate-500 block mb-0.5">2. พิสัยระหว่างควอร์ไทล์</span>
              <span className="font-bold text-indigo-700">IQR = Q3 - Q1</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
              <span className="text-slate-500 block mb-0.5">3. ขอบเขตล่าง (Lower)</span>
              <span className="font-bold text-rose-600">Q1 - (1.5 × IQR)</span>
            </div>
            <div className="p-2.5 bg-white rounded-lg border border-indigo-100">
              <span className="text-slate-500 block mb-0.5">4. ขอบเขตบน (Upper)</span>
              <span className="font-bold text-rose-600">Q3 + (1.5 × IQR)</span>
            </div>
          </div>
          <p className="text-[11px] text-indigo-800 pt-1">
            * ข้อมูลใดที่มีค่าน้อยกว่าขอบเขตล่าง หรือมากกว่าขอบเขตบน จะถูกนับเป็น <strong>Outlier</strong>
          </p>
        </div>
      )}

      {/* Outlier Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th scope="col" className="px-4 py-3">คอลัมน์ (Column)</th>
                <th scope="col" className="px-4 py-3 text-right">Q1 (25%)</th>
                <th scope="col" className="px-4 py-3 text-right">Q3 (75%)</th>
                <th scope="col" className="px-4 py-3 text-right">IQR</th>
                <th scope="col" className="px-4 py-3 text-right">ขอบเขตล่าง (Lower)</th>
                <th scope="col" className="px-4 py-3 text-right">ขอบเขตบน (Upper)</th>
                <th scope="col" className="px-4 py-3 text-right">จำนวน Outlier</th>
                <th scope="col" className="px-4 py-3 min-w-[180px]">ค่า Outlier ที่พบ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {statsList.map((stat) => {
                const hasOutlier = stat.outlierCount > 0;
                return (
                  <tr key={stat.column} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      <div className="flex items-center gap-1.5">
                        <span>{stat.column}</span>
                        {stat.isConstant && (
                          <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1 rounded">
                            ค่าคงที่
                          </span>
                        )}
                        {stat.insufficientData && (
                          <span className="text-[10px] text-rose-700 bg-rose-50 border border-rose-200 px-1 rounded">
                            N &lt; 2
                          </span>
                        )}
                      </div>
                    </td>

                    {stat.insufficientData ? (
                      <>
                        <td colSpan={5} className="px-4 py-3 text-center text-slate-400 italic text-[11px]">
                          ข้อมูลไม่เพียงพอสำหรับการคำนวณควอร์ไทล์ (ต้องการอย่างน้อย 2 แถว)
                        </td>
                        <td className="px-4 py-3 text-right text-slate-400 font-mono text-[11px]">
                          -
                        </td>
                        <td className="px-4 py-3 text-slate-400 text-[11px]">
                          -
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                          {formatNum(stat.q1)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                          {formatNum(stat.q3)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700 font-medium">
                          {formatNum(stat.iqr)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                          {formatNum(stat.lowerBound)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                          {formatNum(stat.upperBound)}
                        </td>
                        <td className="px-4 py-3 text-right font-mono tabular-nums">
                          {hasOutlier ? (
                            <span className="font-bold text-rose-600">
                              {stat.outlierCount.toLocaleString()} ({stat.outlierPercentage.toFixed(1)}%)
                            </span>
                          ) : (
                            <span className="text-emerald-600 font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 inline" /> 0 (0%)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {hasOutlier ? (
                            <div className="flex flex-wrap gap-1">
                              {stat.outliers.slice(0, 5).map((val, idx) => (
                                <span
                                  key={idx}
                                  className="font-mono text-[11px] text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded"
                                  title={`ค่า ${val} หลุดช่วง [${formatNum(stat.lowerBound)}, ${formatNum(stat.upperBound)}]`}
                                >
                                  {val}
                                </span>
                              ))}
                              {stat.outliers.length > 5 && (
                                <span className="text-[11px] text-slate-400 self-center">
                                  +{stat.outliers.length - 5} ค่า
                                </span>
                              )}
                            </div>
                          ) : stat.isConstant ? (
                            <span className="text-slate-400 text-[11px]">- ค่าคงที่ทุกแถว -</span>
                          ) : (
                            <span className="text-slate-400 text-[11px]">- ไม่พบค่าผิดปกติ -</span>
                          )}
                        </td>
                      </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span>
            {columnsWithOutliers.length > 0 ? (
              <span className="text-rose-700 font-medium">
                พบ Outlier รวม {totalOutliers.toLocaleString()} ค่า ใน {columnsWithOutliers.length} จาก {statsList.length} คอลัมน์ตัวเลข
              </span>
            ) : (
              <span className="text-emerald-700 font-medium">
                ทุกคอลัมน์ตัวเลขอยู่ในเกณฑ์ปกติ ไม่พบค่าสุดโต่ง (Outlier)
              </span>
            )}
          </span>
          <span className="text-[11px] text-slate-500">
            * เกณฑ์ตรวจจับ: Q1 - 1.5×IQR ถึง Q3 + 1.5×IQR (คำนวณ Q1/Q3 ด้วย Linear Interpolation แบบเดียวกับ pandas)
          </span>
        </div>
      </div>
    </section>
  );
};
