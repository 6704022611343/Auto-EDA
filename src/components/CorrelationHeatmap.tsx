import React, { useState } from 'react';
import { Network, Info } from 'lucide-react';

interface CorrelationHeatmapProps {
  columns: string[];
  matrix: (number | null)[][];
  notes?: Record<string, string>;
}

export const CorrelationHeatmap: React.FC<CorrelationHeatmapProps> = ({
  columns,
  matrix,
  notes = {},
}) => {
  const [hoveredCell, setHoveredCell] = useState<{
    colX: string;
    colY: string;
    r: number | null;
    note?: string;
    i: number;
    j: number;
  } | null>(null);

  // If less than 2 numeric columns, hide the heatmap and explain the reason
  if (columns.length < 2) {
    return (
      <section id="correlation" className="bg-white border border-slate-200 rounded-xl p-6 text-center shadow-2xs">
        <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
          <Network className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-semibold text-slate-900">
          ไม่สามารถสร้างเมทริกซ์สหสัมพันธ์ (Correlation Heatmap) ได้
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto leading-relaxed">
          ชุดข้อมูลนี้มีคอลัมน์ตัวเลข{' '}
          {columns.length === 0
            ? '0 คอลัมน์'
            : `เพียง 1 คอลัมน์ ("${columns[0]}")`}
          {' '}การคำนวณสหสัมพันธ์เพียร์สัน (Pearson Correlation) จำเป็นต้องมีคอลัมน์ตัวเลขอย่างน้อย 2 คอลัมน์ขึ้นไป เพื่อวิเคราะห์ทิศทางและความแข็งแกร่งของความสัมพันธ์ระหว่างคู่ตัวแปร
        </p>
      </section>
    );
  }

  // Get color for correlation value (-1 to +1)
  const getCellColor = (r: number | null, isDiagonal: boolean) => {
    if (r === null) {
      return {
        bg: '#f1f5f9',
        text: '#64748b',
      };
    }

    if (isDiagonal) {
      return {
        bg: '#4f46e5', // Deep indigo for r = 1.0 on diagonal
        text: '#ffffff',
      };
    }

    if (Number.isNaN(r)) {
      return { bg: '#f1f5f9', text: '#94a3b8' };
    }

    if (r > 0) {
      // Positive correlation: white to indigo/blue
      const intensity = Math.min(1, Math.max(0, r));
      const alpha = 0.12 + intensity * 0.85;
      return {
        bg: `rgba(79, 70, 229, ${alpha.toFixed(2)})`,
        text: intensity > 0.5 ? '#ffffff' : '#1e1b4b',
      };
    } else if (r < 0) {
      // Negative correlation: white to rose/crimson
      const intensity = Math.min(1, Math.max(0, Math.abs(r)));
      const alpha = 0.12 + intensity * 0.85;
      return {
        bg: `rgba(225, 29, 72, ${alpha.toFixed(2)})`,
        text: intensity > 0.5 ? '#ffffff' : '#4c0519',
      };
    } else {
      return {
        bg: '#f8fafc',
        text: '#475569',
      };
    }
  };

  const getInterpretation = (r: number | null, note?: string) => {
    if (r === null) {
      return note || 'ข้ามการคำนวณ (คอลัมน์มีค่าคงที่ทุกแถว SD = 0 หรือข้อมูลไม่เพียงพอ)';
    }

    const abs = Math.abs(r);
    let strength = '';
    if (abs >= 0.8) strength = 'ระดับสูงมาก (Very Strong)';
    else if (abs >= 0.6) strength = 'ระดับสูง (Strong)';
    else if (abs >= 0.4) strength = 'ระดับปานกลาง (Moderate)';
    else if (abs >= 0.2) strength = 'ระดับต่ำ (Weak)';
    else strength = 'แทบไม่มีความสัมพันธ์เชิงเส้น (Very Weak / None)';

    if (r === 1.0) return 'ตัวแปรเดียวกัน (สหสัมพันธ์สมบูรณ์ r = 1.00)';
    if (r > 0) return `สัมพันธ์เชิงบวก ${strength}: เมื่อตัวหนึ่งเพิ่ม อีกตัวมีแนวโน้มเพิ่มขึ้น`;
    if (r < 0) return `สัมพันธ์เชิงลบ ${strength}: เมื่อตัวหนึ่งเพิ่ม อีกตัวมีแนวโน้มลดลง`;
    return 'ไม่มีความสัมพันธ์เชิงเส้น (r = 0.00)';
  };

  return (
    <section id="correlation" className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <span>เมทริกซ์สหสัมพันธ์เพียร์สัน (Pearson Correlation Heatmap)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            วัดความสัมพันธ์เชิงเส้นระหว่างคู่ตัวแปรตัวเลข ค่าอยู่ระหว่าง -1.0 ถึง +1.0
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-4">
        {/* Heatmap Grid */}
        <div className="overflow-x-auto custom-scrollbar pb-2">
          <div className="inline-block min-w-full align-middle">
            <table className="border-collapse text-center text-xs">
              <thead>
                <tr>
                  <th className="p-2 text-left font-semibold text-slate-400 bg-slate-50/50"></th>
                  {columns.map((col) => (
                    <th
                      key={col}
                      className="p-2.5 font-semibold text-slate-800 text-[11px] whitespace-nowrap min-w-[75px] max-w-[120px] truncate"
                      title={col}
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {columns.map((rowCol, i) => (
                  <tr key={rowCol}>
                    <th
                      scope="row"
                      className="p-2.5 text-right font-semibold text-slate-800 text-[11px] whitespace-nowrap bg-slate-50/50 max-w-[130px] truncate"
                      title={rowCol}
                    >
                      {rowCol}
                    </th>
                    {columns.map((colCol, j) => {
                      const r = matrix[i]?.[j] ?? null;
                      const isDiagonal = i === j && r === 1.0;
                      const { bg, text } = getCellColor(r, isDiagonal);
                      const isHovered =
                        hoveredCell?.i === i && hoveredCell?.j === j;

                      const cellKeyA = `${rowCol}_vs_${colCol}`;
                      const cellKeyB = `${colCol}_vs_${rowCol}`;
                      const note = notes[cellKeyA] || notes[cellKeyB];

                      return (
                        <td
                          key={colCol}
                          onMouseEnter={() =>
                            setHoveredCell({
                              colX: colCol,
                              colY: rowCol,
                              r,
                              note,
                              i,
                              j,
                            })
                          }
                          onMouseLeave={() => setHoveredCell(null)}
                          className={`p-3 font-mono tabular-nums text-xs transition-all cursor-pointer border border-white ${
                            isHovered ? 'ring-2 ring-slate-900 z-10 scale-105' : ''
                          }`}
                          style={{
                            backgroundColor: bg,
                            color: text,
                          }}
                        >
                          {r === null ? (
                            <span className="text-[10px] font-sans font-medium text-slate-500">
                              ข้าม
                            </span>
                          ) : (
                            r.toFixed(2)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Dynamic Detail Card on Hover */}
        <div className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 text-xs min-h-[56px] flex items-center justify-between gap-4">
          {hoveredCell ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between w-full gap-2">
              <div>
                <span className="font-semibold text-slate-900">
                  {hoveredCell.colY} ↔ {hoveredCell.colX}:
                </span>{' '}
                <span className="text-slate-600">
                  {getInterpretation(hoveredCell.r, hoveredCell.note)}
                </span>
              </div>
              <div className="font-mono text-xs font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 shrink-0">
                {hoveredCell.r === null ? 'ข้ามการคำนวณ' : `r = ${hoveredCell.r.toFixed(3)}`}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-500">
              <Info className="w-4 h-4 text-slate-400" />
              <span>
                เลื่อนเมาส์หรือแตะที่ช่องตาราง เพื่อดูค่าสัมประสิทธิ์และคำแปลความหมายของคู่ตัวแปรนั้น (คอลัมน์ค่าคงที่หรือมีข้อมูลไม่พอจะแสดงหมายเหตุแทน)
              </span>
            </div>
          )}
        </div>

        {/* Heatmap Legend */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-600 border-t border-slate-100">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span>-1.0 (ลบมาก)</span>
            <div className="flex-1 sm:w-48 h-3 rounded bg-gradient-to-r from-rose-600 via-slate-100 to-indigo-600 border border-slate-200" />
            <span>+1.0 (บวกมาก)</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-indigo-600 inline-block" />
              <span>ความสัมพันธ์เชิงบวก</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-rose-600 inline-block" />
              <span>ความสัมพันธ์เชิงลบ</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-slate-200 inline-block" />
              <span>ข้าม (SD = 0 หรือ N &lt; 2)</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
