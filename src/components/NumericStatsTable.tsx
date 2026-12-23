import React, { useState } from 'react';
import { Calculator, Search, ArrowUpDown, AlertCircle } from 'lucide-react';
import { NumericStatistics } from '../types';

interface NumericStatsTableProps {
  stats: Record<string, NumericStatistics>;
}

export const NumericStatsTable: React.FC<NumericStatsTableProps> = ({ stats }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortKey, setSortKey] = useState<keyof NumericStatistics>('column');
  const [sortAsc, setSortAsc] = useState(true);

  const statsList = Object.values(stats);

  const filteredList = statsList.filter((item) =>
    item.column.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedList = [...filteredList].sort((a, b) => {
    const valA = a[sortKey];
    const valB = b[sortKey];
    if (typeof valA === 'string' && typeof valB === 'string') {
      return sortAsc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    }
    const numA = Number(valA) || 0;
    const numB = Number(valB) || 0;
    return sortAsc ? numA - numB : numB - numA;
  });

  const handleSort = (key: keyof NumericStatistics) => {
    if (sortKey === key) {
      setSortAsc(!sortAsc);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const formatVal = (val: number): string => {
    if (Number.isInteger(val)) return val.toLocaleString('th-TH');
    return val.toLocaleString('th-TH', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 3,
    });
  };

  if (statsList.length === 0) {
    return (
      <section id="statistics" className="bg-white border border-slate-200 rounded-xl p-6 text-center">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <Calculator className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900">ไม่พบคอลัมน์ตัวเลขในชุดข้อมูล</h3>
        <p className="text-xs text-slate-500 mt-1">
          ชุดข้อมูลนี้ประกอบด้วยคอลัมน์ข้อความทั้งหมด จึงไม่สามารถคำนวณสถิติพื้นฐานได้
        </p>
      </section>
    );
  }

  return (
    <section id="statistics" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>ตารางสถิติพื้นฐานของคอลัมน์ตัวเลข (Descriptive Statistics)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ค่าเฉลี่ย มัธยฐาน ส่วนเบี่ยงเบนมาตรฐาน (SD) ค่าต่ำสุด และค่าสูงสุด
          </p>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ค้นหาชื่อคอลัมน์..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full sm:w-48"
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-[11px] font-semibold text-slate-600 border-b border-slate-200 uppercase tracking-wider">
              <tr>
                <th
                  scope="col"
                  onClick={() => handleSort('column')}
                  className="px-4 py-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>คอลัมน์ (Column)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('count')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>จำนวนข้อมูล (N)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('mean')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>ค่าเฉลี่ย (Mean)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('median')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>มัธยฐาน (Median)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('stdDev')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>ส่วนเบี่ยงเบนมาตรฐาน (SD)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('min')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>ค่าต่ำสุด (Min)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  scope="col"
                  onClick={() => handleSort('max')}
                  className="px-4 py-3 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>ค่าสูงสุด (Max)</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sortedList.map((stat) => (
                <tr key={stat.column} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    <div className="flex items-center gap-1.5">
                      <span>{stat.column}</span>
                      {stat.isConstant && (
                        <span className="text-[10px] font-normal text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.2 rounded">
                          ค่าคงที่
                        </span>
                      )}
                      {stat.insufficientData && (
                        <span className="text-[10px] font-normal text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded">
                          N &lt; 2
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-600">
                    {stat.count.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-indigo-700 font-medium">
                    {stat.count > 0 ? formatVal(stat.mean) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-emerald-700 font-medium">
                    {stat.count > 0 ? formatVal(stat.median) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                    {stat.insufficientData ? (
                      <span className="text-slate-400 italic text-[11px]">ข้อมูลไม่เพียงพอ</span>
                    ) : stat.isConstant ? (
                      <span className="text-slate-500 font-medium">0.00 (ค่าคงที่)</span>
                    ) : (
                      formatVal(stat.stdDev)
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                    {stat.count > 0 ? formatVal(stat.min) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-slate-700">
                    {stat.count > 0 ? formatVal(stat.max) : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-4 py-2.5 bg-slate-50 text-[11px] text-slate-500 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <span>
            * คำนวณส่วนเบี่ยงเบนมาตรฐานแบบกลุ่มตัวอย่าง (Sample Standard Deviation: สูตรหารด้วย n - 1 ตามมาตรฐานเดียวกับ pandas) และมัธยฐานด้วย linear interpolation
          </span>
          <span>แสดง {sortedList.length} จากทั้งหมด {statsList.length} คอลัมน์ตัวเลข</span>
        </div>
      </div>
    </section>
  );
};
