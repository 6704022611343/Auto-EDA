import React, { useRef, useState } from 'react';
import Papa from 'papaparse';
import {
  UploadCloud,
  FileSpreadsheet,
  Play,
  RotateCcw,
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { analyzeDataset } from '../utils/statistics';
import { ParsedDataset } from '../types';
import { SAMPLE_DATA_ROWS } from '../utils/sampleData';

interface FileUploadProps {
  dataset: ParsedDataset | null;
  onDatasetLoaded: (dataset: ParsedDataset) => void;
  onReset: () => void;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  dataset,
  onDatasetLoaded,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<string>('');

  const processFile = (file: File) => {
    setErrorMessage(null);
    setWarningMessage(null);

    // 1. Check if file is completely empty (0 bytes)
    if (!file || file.size === 0) {
      setErrorMessage(
        'ไฟล์ที่เลือกเป็นไฟล์ว่างเปล่า (ขนาด 0 ไบต์) กรุณาเลือกไฟล์ CSV ที่มีข้อมูล'
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // 2. Validate .csv extension or MIME
    const fileNameLower = file.name.toLowerCase();
    const isCsvExtension = fileNameLower.endsWith('.csv');
    const isCsvMime =
      file.type === 'text/csv' ||
      file.type === 'application/vnd.ms-excel' ||
      file.type === 'text/plain';

    if (!isCsvExtension && !isCsvMime) {
      setErrorMessage(
        `ไฟล์ "${file.name}" ไม่ใช่ไฟล์ประเภท .csv กรุณาเลือกไฟล์ที่มีนามสกุล .csv เท่านั้น`
      );
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setIsProcessing(true);
    setProcessingStatus('กำลังอ่านไฟล์ CSV...');

    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: 'greedy',
      dynamicTyping: false,
      complete: (results) => {
        // Handle read / parse failure
        if (results.errors && results.errors.length > 0 && results.data.length === 0) {
          setIsProcessing(false);
          setErrorMessage(
            `ไม่สามารถอ่านไฟล์ CSV ได้: ${results.errors[0]?.message || 'โครงสร้างไฟล์ไม่ถูกต้อง'}`
          );
          return;
        }

        const headers = results.meta.fields || [];
        const rows = results.data || [];

        // Check if headers exist
        if (headers.length === 0) {
          setIsProcessing(false);
          setErrorMessage(
            'ไม่พบแถวหัวคอลัมน์ (Header row) ในไฟล์ CSV กรุณาตรวจสอบว่าแถวแรกเป็นชื่อคอลัมน์'
          );
          return;
        }

        // Check if data rows exist
        if (rows.length === 0) {
          setIsProcessing(false);
          setErrorMessage(
            'ไฟล์ CSV มีเฉพาะแถวหัวคอลัมน์ แต่ไม่มีแถวข้อมูล (0 แถว) กรุณาใช้ไฟล์ที่มีข้อมูลอย่างน้อย 1 แถวขึ้นไป'
          );
          return;
        }

        // Check large file threshold (> 50,000 rows)
        const isLargeFile = rows.length > 50000;
        if (isLargeFile) {
          setWarningMessage(
            `ไฟล์มีขนาดใหญ่ (${rows.length.toLocaleString()} แถว) กำลังประมวลผลสถิติและเตรียมข้อมูล อาจใช้เวลาสักครู่...`
          );
          setProcessingStatus(
            `กำลังวิเคราะห์ข้อมูลขนาดใหญ่ (${rows.length.toLocaleString()} แถว)...`
          );
        } else {
          setProcessingStatus('กำลังคำนวณข้อมูลสถิติเบื้องต้น...');
        }

        // Use setTimeout to yield to browser main thread so loading spinner & warning render smoothly
        setTimeout(() => {
          try {
            const parsed = analyzeDataset(
              headers,
              rows,
              file.name,
              file.size
            );
            onDatasetLoaded(parsed);
          } catch (err) {
            setErrorMessage(
              `เกิดข้อผิดพลาดในการประมวลผลข้อมูล: ${err instanceof Error ? err.message : 'โครงสร้างข้อมูลไม่สมบูรณ์'}`
            );
          } finally {
            setIsProcessing(false);
            setProcessingStatus('');
          }
        }, isLargeFile ? 80 : 20);
      },
      error: (error) => {
        setIsProcessing(false);
        setErrorMessage(
          `เกิดข้อผิดพลาดขณะเปิดไฟล์: ${error.message || 'ไม่สามารถเข้าถึงไฟล์ได้'}`
        );
      },
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  // Quick load built-in sample data
  const handleLoadSample = () => {
    setErrorMessage(null);
    setWarningMessage(null);
    setIsProcessing(true);
    setProcessingStatus('กำลังโหลดชุดข้อมูลตัวอย่าง...');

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

    setTimeout(() => {
      try {
        const parsed = analyzeDataset(
          headers,
          rawRows,
          'sample_students_eda.csv',
          1840
        );
        onDatasetLoaded(parsed);
      } catch (err) {
        setErrorMessage('ไม่สามารถโหลดข้อมูลตัวอย่างได้');
      } finally {
        setIsProcessing(false);
        setProcessingStatus('');
      }
    }, 150);
  };

  return (
    <div className="w-full space-y-3">
      {/* Error Banner */}
      {errorMessage && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-rose-800 animate-fade-in shadow-2xs">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold block text-slate-900">
                พบปัญหาในการนำเข้าไฟล์:
              </span>
              <span className="text-rose-700">{errorMessage}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                fileInputRef.current?.click();
              }}
              className="px-3 py-1.5 bg-white text-rose-700 border border-rose-200 rounded-lg hover:bg-rose-50 font-medium transition-colors cursor-pointer"
            >
              เลือกไฟล์ใหม่
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="px-3 py-1.5 bg-rose-600 text-white rounded-lg hover:bg-rose-700 font-medium transition-colors cursor-pointer"
            >
              ใช้ไฟล์ตัวอย่าง
            </button>
          </div>
        </div>
      )}

      {/* Large File Warning Banner */}
      {warningMessage && (
        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center gap-2.5 text-xs text-amber-900 animate-fade-in">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{warningMessage}</span>
        </div>
      )}

      {/* Upload Zone / Loaded Status */}
      {!dataset ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !isProcessing && fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 sm:p-12 text-center transition-all cursor-pointer ${
            isProcessing
              ? 'border-indigo-400 bg-indigo-50/30 cursor-wait'
              : isDragging
              ? 'border-indigo-600 bg-indigo-50/50 scale-[1.005]'
              : 'border-slate-300 hover:border-indigo-400 bg-white hover:bg-slate-50/50'
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".csv,text/csv"
            disabled={isProcessing}
            className="hidden"
          />

          <div className="max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center">
              {isProcessing ? (
                <Loader2 className="w-7 h-7 animate-spin text-indigo-600" />
              ) : (
                <UploadCloud className="w-7 h-7" />
              )}
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-slate-900">
                {isProcessing
                  ? processingStatus || 'กำลังประมวลผลข้อมูล...'
                  : 'อัปโหลดไฟล์ CSV เพื่อเริ่มวิเคราะห์'}
              </h3>
              <p className="text-xs text-slate-500">
                {isProcessing
                  ? 'ระบบกำลังคำนวณสถิติและตรวจจับข้อมูลที่ผิดปกติ กรุณารอสักครู่'
                  : 'ลากไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์จากคอมพิวเตอร์ของคุณ'}
              </p>
            </div>

            {!isProcessing && (
              <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    fileInputRef.current?.click();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm cursor-pointer"
                >
                  เลือกไฟล์ CSV
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoadSample();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>ทดลองใช้ข้อมูลตัวอย่าง</span>
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-center gap-2 text-[11px] text-slate-600">
              <span>รองรับเฉพาะไฟล์ .CSV</span>
              <span aria-hidden="true">·</span>
              <span>ประมวลผลบนเบราว์เซอร์ 100%</span>
              <span aria-hidden="true">·</span>
              <span>ปลอดภัย ไม่ส่งไฟล์ออกภายนอก</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 truncate max-w-xs">
                  {dataset.fileName}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium bg-emerald-50 px-2 py-0.5 rounded">
                  <CheckCircle2 className="w-3 h-3" /> โหลดแล้ว
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span className="font-mono tabular-nums">
                  {dataset.totalRows.toLocaleString()} แถว
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {dataset.totalColumns} คอลัมน์
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {(dataset.fileSizeBytes / 1024).toFixed(1)} KB
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors border border-slate-200 cursor-pointer"
            >
              เปลี่ยนไฟล์
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv,text/csv"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => {
                setWarningMessage(null);
                setErrorMessage(null);
                onReset();
              }}
              className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>ล้างข้อมูล</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
