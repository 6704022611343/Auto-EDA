/**
 * Auto-EDA - Automatic Exploratory Data Analysis Web Application
 * Client-side browser only, powered by Papa Parse and Chart.js
 */

import React, { useState } from 'react';
import {
  FileSpreadsheet,
  BookOpen,
  Download,
  Play,
  Sparkles,
  BarChart3,
  TrendingUp,
  HelpCircle,
} from 'lucide-react';
import { ParsedDataset } from './types';
import { Header } from './components/Header';
import { UserGuideModal } from './components/UserGuideModal';
import { AccuracyTestModal } from './components/AccuracyTestModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FileUpload } from './components/FileUpload';
import { DataOverview } from './components/DataOverview';
import { NumericStatsTable } from './components/NumericStatsTable';
import { MissingValuesTable } from './components/MissingValuesTable';
import { OutlierDetection } from './components/OutlierDetection';
import { HistogramChart } from './components/HistogramChart';
import { ScatterPlotChart } from './components/ScatterPlotChart';
import { CorrelationHeatmap } from './components/CorrelationHeatmap';
import { SAMPLE_DATA_ROWS, triggerSampleCSVDownload } from './utils/sampleData';
import { analyzeDataset } from './utils/statistics';

export default function App() {
  const [dataset, setDataset] = useState<ParsedDataset | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isAccuracyModalOpen, setIsAccuracyModalOpen] = useState(false);

  // Quick helper to load the built-in sample dataset
  const handleLoadSample = () => {
    const headers = [
      'student_id',
      'student_name',
      'study_hours_week',
      'sleep_hours_day',
      'attendance_percent',
      'midterm_score',
      'final_score',
      'gpa_target',
      'grade_expected',
    ];

    const rawRows = SAMPLE_DATA_ROWS.map((r) => ({
      student_id: r.student_id,
      student_name: r.student_name,
      study_hours_week: r.study_hours_week,
      sleep_hours_day: r.sleep_hours_day,
      attendance_percent: r.attendance_percent,
      midterm_score: r.midterm_score,
      final_score: r.final_score,
      gpa_target: r.gpa_target,
      grade_expected: r.grade_expected,
    }));

    const parsed = analyzeDataset(
      headers,
      rawRows,
      'sample_students_eda.csv',
      1840
    );
    setDataset(parsed);
  };

  const handleReset = () => {
    setDataset(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Top Bar Contract (1 Row, 3 Zones) */}
      <Header
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenAccuracyTest={() => setIsAccuracyModalOpen(true)}
        hasDataset={Boolean(dataset)}
        onLoadSample={handleLoadSample}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {/* Hero Banner when no dataset loaded */}
        {!dataset && (
          <section className="text-center py-6 sm:py-10 max-w-3xl mx-auto space-y-4">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
              วิเคราะห์ข้อมูลสถิติเบื้องต้นอัตโนมัติ
              <span className="text-indigo-600 block mt-1">Exploratory Data Analysis (EDA)</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
              เพียงอัปโหลดไฟล์ CSV ระบบจะสรุปสถิติพื้นฐาน, ตรวจจับ Outliers ด้วยวิธี IQR,
              สร้างกราฟฮิสโตแกรมแจกแจงความถี่ และคำนวณ Heatmap สหสัมพันธ์เพียร์สันให้อัตโนมัติในเบราว์เซอร์
            </p>
            <div className="pt-1 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setIsAccuracyModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-300 transition-colors shadow-2xs cursor-pointer"
              >
                <span>🛡️ ตรวจสอบผลทดสอบความถูกต้อง (ชุด A & B)</span>
              </button>
            </div>
          </section>
        )}

        {/* Upload & Dataset Status Section */}
        <section>
          <FileUpload
            dataset={dataset}
            onDatasetLoaded={setDataset}
            onReset={handleReset}
          />
        </section>

        {/* EDA Results Sections */}
        {dataset && (
          <ErrorBoundary onReset={handleReset}>
            <div className="space-y-10 animate-fade-in">
              {/* 1. Overview */}
              <DataOverview dataset={dataset} />

              {/* 2. Basic Statistics Table */}
              <NumericStatsTable stats={dataset.numericStats} />

              {/* 3. Missing Values Table */}
              <MissingValuesTable
                columnSummaries={dataset.columnSummaries}
                totalRows={dataset.totalRows}
              />

              {/* 4. Outlier Detection (IQR) */}
              <OutlierDetection stats={dataset.numericStats} />

              {/* 5. Histogram Chart */}
              <HistogramChart
                numericColumns={dataset.numericColumns}
                rawRows={dataset.rawRows}
                stats={dataset.numericStats}
              />

              {/* 6. Scatter Plot (X-Y) */}
              <ScatterPlotChart
                numericColumns={dataset.numericColumns}
                rawRows={dataset.rawRows}
                correlationMatrix={dataset.correlationMatrix}
              />

              {/* 7. Pearson Correlation Heatmap */}
              <CorrelationHeatmap
                columns={dataset.correlationMatrix.columns}
                matrix={dataset.correlationMatrix.matrix}
                notes={dataset.correlationMatrix.notes}
              />
            </div>
          </ErrorBoundary>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-800">Auto-EDA</span>
            <span aria-hidden="true">·</span>
            <span>โครงงานวิชา Prompt Engineering คณะวิทยาศาสตร์ประยุกต์</span>
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsAccuracyModalOpen(true)}
              className="text-emerald-700 hover:text-emerald-800 font-medium transition-colors cursor-pointer"
            >
              ทดสอบความถูกต้อง
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={triggerSampleCSVDownload}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              ดาวน์โหลดไฟล์ตัวอย่าง
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setIsGuideOpen(true)}
              className="hover:text-indigo-600 transition-colors cursor-pointer"
            >
              คู่มือการใช้งาน
            </button>
          </div>
        </div>
      </footer>

      {/* Accuracy Verification Modal Popup */}
      <AccuracyTestModal
        isOpen={isAccuracyModalOpen}
        onClose={() => setIsAccuracyModalOpen(false)}
        onLoadDataset={setDataset}
      />

      {/* User Guide Modal Popup */}
      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
        onLoadSample={handleLoadSample}
      />
    </div>
  );
}
