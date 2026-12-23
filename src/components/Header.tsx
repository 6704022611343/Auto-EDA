import React from 'react';
import { BookOpen, Download, FileSpreadsheet, ShieldCheck } from 'lucide-react';
import { triggerSampleCSVDownload } from '../utils/sampleData';

interface HeaderProps {
  onOpenGuide: () => void;
  onOpenAccuracyTest: () => void;
  hasDataset: boolean;
  onLoadSample: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenGuide,
  onOpenAccuracyTest,
  hasDataset,
  onLoadSample,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Zone 1: Single text element wordmark */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <a href="/" className="text-xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              Auto-EDA
            </a>
            <p className="text-[11px] text-slate-500 hidden sm:block">
              วิเคราะห์ข้อมูลสถิติเบื้องต้นอัตโนมัติ
            </p>
          </div>
        </div>

        {/* Zone 2: Navigation Links (when dataset is loaded) */}
        {hasDataset ? (
          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium text-slate-600">
            <a href="#overview" className="hover:text-indigo-600 transition-colors">
              ภาพรวมข้อมูล
            </a>
            <a href="#statistics" className="hover:text-indigo-600 transition-colors">
              สถิติพื้นฐาน
            </a>
            <a href="#missing" className="hover:text-indigo-600 transition-colors">
              Missing Values
            </a>
            <a href="#outliers" className="hover:text-indigo-600 transition-colors">
              Outliers (IQR)
            </a>
            <a href="#histogram" className="hover:text-indigo-600 transition-colors">
              ฮิสโตแกรม
            </a>
            <a href="#scatter" className="hover:text-indigo-600 transition-colors">
              Scatter Plot
            </a>
            <a href="#correlation" className="hover:text-indigo-600 transition-colors">
              Correlation
            </a>
          </nav>
        ) : (
          <div className="hidden md:flex items-center gap-2 text-xs text-slate-500">
            <span>เครื่องมือวิเคราะห์ข้อมูลแบบเบราว์เซอร์ 100%</span>
            <span>·</span>
            <span>ไม่ต้องติดตั้งโปรแกรม</span>
          </div>
        )}

        {/* Zone 3: Primary Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenAccuracyTest}
            title="รันชุดทดสอบ A และ B เพื่อตรวจสอบความถูกต้องของสูตรสถิติและกราฟ"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-300 whitespace-nowrap cursor-pointer shadow-2xs"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>ทดสอบความถูกต้อง</span>
          </button>

          <button
            type="button"
            onClick={triggerSampleCSVDownload}
            title="ดาวน์โหลดไฟล์ตัวอย่างเพื่อทดสอบ"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-slate-600" />
            <span>ไฟล์ตัวอย่าง</span>
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm whitespace-nowrap cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">คู่มือการใช้งาน</span>
            <span className="sm:hidden">คู่มือ</span>
          </button>
        </div>
      </div>
    </header>
  );
};
