import React, { useState } from 'react';
import {
  X,
  BookOpen,
  FileCheck,
  HelpCircle,
  BarChart3,
  Download,
  Play,
  ArrowRight,
  Info,
  CheckCircle2,
  AlertTriangle,
  Calculator,
  ScatterChart,
} from 'lucide-react';
import { triggerSampleCSVDownload } from '../utils/sampleData';

interface UserGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadSample: () => void;
}

export const UserGuideModal: React.FC<UserGuideModalProps> = ({
  isOpen,
  onClose,
  onLoadSample,
}) => {
  const [activeTab, setActiveTab] = useState<'steps' | 'csv' | 'stats' | 'faq'>('steps');

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                คู่มือการใช้งาน Auto-EDA
              </h2>
              <p className="text-xs text-slate-500">
                ระบบวิเคราะห์ข้อมูลสถิติเบื้องต้นอัตโนมัติบนเว็บเบราว์เซอร์
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
            title="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-slate-200 bg-white overflow-x-auto custom-scrollbar">
          <button
            type="button"
            onClick={() => setActiveTab('steps')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'steps'
                ? 'border-indigo-600 text-indigo-600 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            1. ขั้นตอนการใช้งาน
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('csv')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'csv'
                ? 'border-indigo-600 text-indigo-600 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            2. ข้อกำหนดไฟล์ CSV & การจัดการข้อมูลจริง
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'stats'
                ? 'border-indigo-600 text-indigo-600 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            3. คำอธิบายสูตรสถิติ & Outliers
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('faq')}
            className={`px-3.5 py-2 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'faq'
                ? 'border-indigo-600 text-indigo-600 font-semibold'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            4. คำถามที่พบบ่อย (FAQ)
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar text-sm text-slate-700 space-y-6 flex-1">
          {/* Section 1: ขั้นตอนการใช้งาน */}
          {activeTab === 'steps' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                คุณสามารถวิเคราะห์ชุดข้อมูลได้ภายใน 4 ขั้นตอนง่าย ๆ โดยไม่ต้องเขียนโค้ดภาษา Python หรือ R:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                      1
                    </span>
                    <h3 className="font-semibold text-slate-900 text-sm">
                      เตรียมไฟล์ CSV
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    บันทึกข้อมูลตารางของคุณในรูปแบบไฟล์ .csv ที่มีแถวแรกสุดเป็นชื่อหัวคอลัมน์และเข้ารหัส UTF-8
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                      2
                    </span>
                    <h3 className="font-semibold text-slate-900 text-sm">
                      อัปโหลดไฟล์เข้าสู่ระบบ
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ลากไฟล์มาวางในกล่องอัปโหลด หรือกดคลิกเพื่อเลือกไฟล์ (หากไฟล์ใหญ่เกิน 50,000 แถว ระบบจะแสดงตัวโหลดระหว่างคำนวณ)
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                      3
                    </span>
                    <h3 className="font-semibold text-slate-900 text-sm">
                      ตรวจสอบภาพรวมข้อมูล
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ระบบจะคำนวณจำนวนแถว คอลัมน์ และแยกชนิดข้อมูลตัวเลข/ข้อความให้อัตโนมัติ (คอลัมน์ที่มีตัวเลขเกิน 80% จะจัดเป็นตัวเลข)
                  </p>
                </div>

                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50/60">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                      4
                    </span>
                    <h3 className="font-semibold text-slate-900 text-sm">
                      อ่านผลและกราฟวิเคราะห์
                    </h3>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    ตรวจสอบค่าสถิติพื้นฐาน, ค่าสูญหาย, ค่าผิดปกติ (IQR Outliers), กราฟฮิสโตแกรม, กราฟการกระจาย Scatter Plot (X-Y) และ Heatmap สหสัมพันธ์
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-indigo-50/70 border border-indigo-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Info className="w-5 h-5 text-indigo-600 shrink-0" />
                  <span className="text-xs text-indigo-900">
                    ยังไม่มีไฟล์ CSV? คุณสามารถทดลองใช้งานด้วยชุดข้อมูลตัวอย่างที่เตรียมไว้ได้ทันที
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onLoadSample();
                      onClose();
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-md transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>โหลดข้อมูลตัวอย่าง</span>
                  </button>
                  <button
                    type="button"
                    onClick={triggerSampleCSVDownload}
                    className="px-3 py-1.5 text-xs font-medium text-indigo-700 bg-white hover:bg-indigo-50 border border-indigo-200 rounded-md transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>ดาวน์โหลด</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Section 2: ข้อกำหนดของไฟล์ CSV & การรับมือข้อมูลจริง */}
          {activeTab === 'csv' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                ระบบถูกออกแบบให้รองรับข้อมูลจริงที่ไม่สมบูรณ์และป้องกันการเกิดข้อผิดพลาดได้อย่างรัดกุม:
              </p>

              <div className="space-y-3">
                <div className="p-3.5 rounded-lg border border-slate-200 bg-white flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      1. ข้อกำหนดพื้นฐานของไฟล์ CSV
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      • มีแถวหัวคอลัมน์ (Header row) ในบรรทัดแรกสุด<br />
                      • เข้ารหัสแบบ UTF-8 เพื่อรองรับภาษาไทย<br />
                      • ใช้เครื่องหมายจุลภาค (Comma: ,) คั่นข้อมูล
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-white flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      2. การจำแนกชนิดคอลัมน์อัตโนมัติ (เกณฑ์ 80%)
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      หากคอลัมน์มีค่าตัวเลขมากกว่า <strong>80% ของค่าที่ไม่ว่าง</strong> ระบบจะจัดประเภทเป็นคอลัมน์ตัวเลข (Numeric) ทันที
                      และค่าข้อความที่แปลงเป็นตัวเลขไม่ได้ (เช่น &quot;N/A&quot;, &quot;-&quot;, &quot;null&quot;) จะ<strong>ไม่ถูกนำไปคำนวณ</strong> แต่จะถูกนับรวมเป็นค่าสูญหาย (Missing Value) ให้โดยอัตโนมัติ
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-white flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      3. การป้องกันกรณีไฟล์ผิดปกติ (Malformed Files)
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      หากไฟล์ว่างเปล่า (0 ไบต์), ไม่มีแถวข้อมูล, ไม่ใช่นามสกุล .csv หรืออ่านไฟล์ไม่ได้ ระบบจะแจ้งเตือนด้วยภาษาไทยที่เข้าใจง่าย พร้อมปุ่มเลือกไฟล์ใหม่หรือโหลดข้อมูลตัวอย่าง โดยไม่เกิดอาการค้างหรือหน้าจอขาว
                    </p>
                  </div>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-white flex items-start gap-3">
                  <div className="w-6 h-6 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900 text-sm">
                      4. การรองรับไฟล์ขนาดใหญ่ (&gt; 50,000 แถว)
                    </h4>
                    <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                      สำหรับชุดข้อมูลที่มีมากกว่า 50,000 แถว ระบบจะแสดงคำเตือนว่าอาจประมวลผลช้า พร้อมแสดงสัญลักษณ์โหลด (Loading Spinner) ชัดเจนระหว่างการคำนวณสถิติ
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 3: คำอธิบายผลลัพธ์สถิติ & Outliers */}
          {activeTab === 'stats' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                สรุปหลักการคำนวณและสูตรทางสถิติที่ระบบใช้ตามมาตรฐานไลบรารีสถิติสากล:
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-indigo-600" />
                    <span>ส่วนเบี่ยงเบนมาตรฐาน (Sample SD: n - 1)</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    ระบบใช้สูตรกลุ่มตัวอย่าง (Sample Standard Deviation) โดยหารด้วย <strong>n - 1</strong>:
                    <br />
                    <code className="block my-1.5 p-2 bg-white rounded border border-slate-200 font-mono text-[11px] text-indigo-800">
                      s = √[ Σ(xi - x̄)² / (n - 1) ]
                    </code>
                    * หากมีข้อมูลน้อยกว่า 2 ค่า จะแสดงว่า &quot;ข้อมูลไม่เพียงพอ&quot;
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <Calculator className="w-4 h-4 text-emerald-600" />
                    <span>มัธยฐาน & ควอร์ไทล์ (Pandas Linear Interpolation)</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    ใช้วิธีเดียวกับ pandas (method=&apos;linear&apos;) ในการหา Q1, Median (Q2) และ Q3:
                    <br />
                    <code className="block my-1.5 p-2 bg-white rounded border border-slate-200 font-mono text-[11px] text-emerald-800">
                      index = (n - 1) × p<br />
                      value = x[i] + fraction × (x[i+1] - x[i])
                    </code>
                    ทำให้ค่ามัธยฐานและควอร์ไทล์ตรงกับการรันด้วย Python pandas 100%
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>การตรวจจับ Outlier ด้วยวิธี IQR</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    <strong>IQR (Interquartile Range) = Q3 - Q1</strong>
                    <br />
                    • ขอบเขตล่าง (Lower Bound) = Q1 - 1.5 × IQR
                    <br />
                    • ขอบเขตบน (Upper Bound) = Q3 + 1.5 × IQR
                    <br />
                    ตาราง Outlier จะแสดงค่า Q1, Q3, IQR, ขอบเขตล่าง-บน, จำนวน Outlier และเปอร์เซ็นต์อย่างครบถ้วน
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    <span>เมทริกซ์สหสัมพันธ์ & ฮิสโตแกรม</span>
                  </h4>
                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    • <strong>Pearson Correlation:</strong> วัดความสัมพันธ์เชิงเส้น (-1 ถึง +1) โดยใช้เฉพาะแถวที่มีค่าครบทั้งสองคอลัมน์ และข้ามการคำนวณกรณี SD = 0
                    <br />
                    • <strong>Histogram Bins (Sturges&apos; Rule):</strong> คำนวณจำนวนช่วงอัตโนมัติตามกฎของ Sturges: <code className="font-mono text-indigo-700 bg-white px-1.5 py-0.5 rounded border border-slate-200">k = ceil(log₂ n) + 1</code> โดยตัดค่า missing ออกก่อนนับ และผลรวมความถี่ทุกช่วงตรงกับจำนวนค่าที่ไม่ว่าง 100%
                  </p>
                </div>

                <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 md:col-span-2">
                  <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-1.5">
                    <ScatterChart className="w-4 h-4 text-indigo-600" />
                    <span>กราฟการกระจายความสัมพันธ์ (Scatter Plot X-Y) & วิธีอ่านรูปแบบจุด</span>
                  </h4>
                  <div className="text-xs text-slate-600 mt-2 space-y-2 leading-relaxed">
                    <p>
                      <strong>Scatter Plot ใช้ดูอะไร:</strong> เป็นกราฟที่นำข้อมูลตัวเลข 2 คอลัมน์มาจับคู่กัน โดยจุด 1 จุดบนกราฟแทนข้อมูล 1 แถว (เช่น นักเรียน 1 คน มีชั่วโมงอ่านหนังสือเป็นแกน X และคะแนนสอบเป็นแกน Y) ช่วยให้เห็นความสัมพันธ์ระหว่าง 2 สิ่งได้ด้วยตาเปล่า ไม่ต้องมีความรู้สถิติขั้นสูงก็มองเห็นภาพรวมได้ทันที
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                      <div className="bg-white p-2.5 rounded border border-slate-200">
                        <span className="font-semibold text-indigo-700 block mb-1">↗ แนวโน้มขึ้น (Positive Trend)</span>
                        จุดเรียงตัวเฉียงขึ้นจากซ้ายล่างไปขวาบน หมายถึง <em>เมื่อตัวหนึ่งเพิ่ม อีกตัวจะเพิ่มตามด้วย</em> เช่น อ่านหนังสือเยอะ คะแนนสอบก็สูงตาม (ค่า r เป็นบวก)
                      </div>
                      <div className="bg-white p-2.5 rounded border border-slate-200">
                        <span className="font-semibold text-rose-700 block mb-1">↘ แนวโน้มลง (Negative Trend)</span>
                        จุดเรียงตัวเฉียงลงจากซ้ายบนไปขวาล่าง หมายถึง <em>เมื่อตัวหนึ่งเพิ่ม อีกตัวกลับลดลง</em> เช่น ชั่วโมงเล่นเกมเยอะ เกรดเฉลี่ยกลับลดลง (ค่า r เป็นลบ)
                      </div>
                      <div className="bg-white p-2.5 rounded border border-slate-200">
                        <span className="font-semibold text-slate-700 block mb-1">☁ ไม่มีความสัมพันธ์ (No Trend)</span>
                        จุดกระจายตัวฟุ้งไปทั่วกราฟคล้ายกลุ่มเมฆ ไม่มีทิศทางชัดเจน หมายถึง <em>ตัวแปรทั้งสองไม่มีผลเกี่ยวข้องกัน</em> เช่น ส่วนสูงกับคะแนนสอบ (ค่า r ใกล้ 0)
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 pt-0.5">
                      • <strong>จุดหลุดกลุ่ม (Outliers ใน 2 มิติ):</strong> สังเกตจุดที่ลอยโดดเดี่ยวห่างไกลจากกลุ่มจุดส่วนใหญ่ ช่วยให้ตรวจจับข้อมูลที่มีความผิดปกติหรือกรณีพิเศษได้อย่างรวดเร็ว
                      <br />
                      • <strong>การจัดการค่าว่าง:</strong> หากแถวใดมีค่าว่างในแกน X หรือ Y ระบบจะไม่นำแถวนั้นมาพล็อตจุด เพื่อให้สอดคล้องกับการคำนวณสหสัมพันธ์เพียร์สัน
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Section 4: คำถามที่พบบ่อย (FAQs) */}
          {activeTab === 'faq' && (
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>ทำไมคอลัมน์ตัวเลขที่มีคำว่า &quot;N/A&quot; หรือ &quot;-&quot; ปนอยู่ ถึงยังวิเคราะห์สถิติได้?</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                  Auto-EDA มีระบบตรวจสอบชนิดข้อมูลอัตโนมัติ หากคอลัมน์ใดมีตัวเลขเกิน 80% ระบบจะมองเป็นคอลัมน์ตัวเลข และจะคัดแยกค่าข้อความอย่าง &quot;N/A&quot; หรือ &quot;-&quot; ออกไปนับเป็น Missing Values แทน โดยไม่นำมารบกวนการคำนวณค่าเฉลี่ยหรือ SD
                </p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>ทำไมบางช่องใน Heatmap ถึงแสดงว่า &quot;ข้าม&quot; หรือไม่แสดงค่า r?</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                  หากคอลัมน์ใดมีค่าเท่ากันทุกแถว (เช่น ทุกคนได้คะแนน 100 เต็ม) ส่วนเบี่ยงเบนมาตรฐาน (SD) จะเป็น 0 ทำให้ไม่มีความแปรปรวนสำหรับคำนวณสหสัมพันธ์ ระบบจึงข้ามการคำนวณและแสดงข้อความกำกับแทนการแสดง NaN ที่ไม่ถูกต้อง
                </p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>ทำไมค่ามัธยฐานและควอร์ไทล์ถึงตรงกับไลบรารี pandas ใน Python?</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                  เนื่องจากเราเขียนอัลกอริทึมคำนวณควอร์ไทล์แบบ Linear Interpolation ตามสูตรมาตรฐานของ pandas และ R ทำให้ผลลัพธ์ที่ได้จากการกดบนเว็บตรงกับโค้ด Python ที่นักวิเคราะห์ข้อมูลใช้จริง
                </p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Scatter Plot ต่างจากตาราง Correlation Heatmap อย่างไร?</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                  Correlation Heatmap สรุปตัวเลขค่าความสัมพันธ์ (-1 ถึง +1) ของทุกคู่คอลัมน์พร้อมกันในตารางเดียว เหมาะสำหรับสแกนหาคู่ที่มีความสัมพันธ์เด่นชัดได้อย่างรวดเร็ว ส่วน Scatter Plot จะนำคู่นั้นมาวาดจุดพิกัดจริงบนกราฟ 2 มิติ ทำให้เรามองเห็นรูปร่างความสัมพันธ์จริง ความหนาแน่นของกลุ่มจุด และตรวจหา Outlier หลุดกลุ่มที่ตัวเลขสรุปเพียงตัวเดียวบอกไม่ได้
                </p>
              </div>

              <div className="p-3.5 rounded-lg border border-slate-200 bg-white">
                <h4 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>ข้อมูลที่อัปโหลดมีความปลอดภัยหรือไม่ จะหลุดไปไหนไหม?</span>
                </h4>
                <p className="text-xs text-slate-600 mt-1.5 pl-6 leading-relaxed">
                  ปลอดภัย 100% เพราะระบบประมวลผลในเบราว์เซอร์ของเครื่องคุณทั้งหมด (Client-side Only) ไม่มีการส่งข้อมูลหรือไฟล์ออกไปนอกเครื่อง และไม่มีการเก็บลงฐานข้อมูลใด ๆ
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={triggerSampleCSVDownload}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-indigo-600 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>ดาวน์โหลดตัวอย่างไฟล์ CSV (20 แถว)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
};
