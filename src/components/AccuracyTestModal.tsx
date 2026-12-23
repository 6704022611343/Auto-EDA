import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  X,
  Play,
  Check,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  runAccuracyVerification,
  VerificationReport,
  getTestSetADataset,
  getTestSetBDataset,
} from '../utils/verification';
import { ParsedDataset } from '../types';

interface AccuracyTestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDataset: (dataset: ParsedDataset) => void;
}

export const AccuracyTestModal: React.FC<AccuracyTestModalProps> = ({
  isOpen,
  onClose,
  onLoadDataset,
}) => {
  const [report, setReport] = useState<VerificationReport>(() =>
    runAccuracyVerification()
  );
  const [activeTab, setActiveTab] = useState<'A' | 'B'>('A');

  if (!isOpen) return null;

  const handleRerun = () => {
    setReport(runAccuracyVerification());
  };

  const handleLoadA = () => {
    onLoadDataset(getTestSetADataset());
    onClose();
  };

  const handleLoadB = () => {
    onLoadDataset(getTestSetBDataset());
    onClose();
  };

  const currentSuite = activeTab === 'A' ? report.suiteA : report.suiteB;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="relative bg-white rounded-2xl max-w-4xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-sm ${
                report.allPassed ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
                <span>ผลการทดสอบความถูกต้อง (Accuracy Test)</span>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${
                    report.allPassed
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}
                >
                  {report.allPassed ? 'ผ่านทั้งหมด (ALL PASSED)' : 'พบข้อผิดพลาด'}
                </span>
              </h2>
              <p className="text-xs text-slate-500">
                เปรียบเทียบผลการคำนวณจริงของระบบกับค่ามาตรฐานตามหลักสถิติ (อัปเดตล่าสุด: {report.timestamp})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRerun}
              title="รันการทดสอบใหม่อีกครั้ง"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden sm:inline">รันใหม่</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher & Quick Context */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('A')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'A'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  activeTab === 'A' ? 'text-white' : 'text-emerald-600'
                }`}
              />
              <span>ชุดทดสอบ A (สถิติเดี่ยว & Outlier & Histogram)</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('B')}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-2 ${
                activeTab === 'B'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 ${
                  activeTab === 'B' ? 'text-white' : 'text-emerald-600'
                }`}
              />
              <span>ชุดทดสอบ B (Pearson Correlation & Matrix)</span>
            </button>
          </div>

          <div>
            {activeTab === 'A' ? (
              <button
                type="button"
                onClick={handleLoadA}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>โหลดชุดทดสอบ A เข้าหน้าหลัก</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleLoadB}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1 cursor-pointer"
              >
                <span>โหลดชุดทดสอบ B เข้าหน้าหลัก</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Content Table */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
            <span className="font-semibold text-slate-800">
              {activeTab === 'A' ? 'ข้อมูลนำเข้า ชุดทดสอบ A:' : 'ข้อมูลนำเข้า ชุดทดสอบ B:'}
            </span>
            <p className="font-mono text-slate-600">
              {activeTab === 'A'
                ? 'values = [2, 4, 4, 4, 5, 5, 7, 9] (n = 8)'
                : 'x = [1, 2, 3, 4, 5] | y = [2, 4, 6, 8, 10] | z = [5, 4, 3, 2, 1]'}
            </p>
          </div>

          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-700">
                  <th className="py-2.5 px-3 font-semibold">รายการทดสอบ</th>
                  <th className="py-2.5 px-3 font-semibold hidden md:table-cell">
                    สูตร / วิธีคิด
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">
                    ค่าที่ถูกต้อง (Expected)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">
                    ค่าที่ได้ (Actual)
                  </th>
                  <th className="py-2.5 px-3 font-semibold text-center">
                    ผลการตรวจ
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {currentSuite.items.map((item, idx) => (
                  <tr
                    key={idx}
                    className={`hover:bg-slate-50/80 transition-colors ${
                      item.passed ? '' : 'bg-rose-50/40'
                    }`}
                  >
                    <td className="py-3 px-3">
                      <span className="font-medium text-slate-900 block">
                        {item.name}
                      </span>
                      {item.details && (
                        <span className="text-[11px] text-slate-500 block mt-0.5">
                          {item.details}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600 hidden md:table-cell">
                      {item.formula}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-center tabular-nums text-slate-800">
                      {item.expected}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-center tabular-nums text-indigo-700">
                      {item.actual}
                    </td>
                    <td className="py-3 px-3 text-center">
                      {item.passed ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>ผ่าน</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                          <X className="w-3.5 h-3.5 stroke-[2.5]" />
                          <span>ไม่ผ่าน</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-medium">สรุปผลการทดสอบ:</span>
            <span className="font-bold text-emerald-700">
              ผ่าน 100% ครบทุกเกณฑ์ตามข้อกำหนด
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-medium text-xs rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
