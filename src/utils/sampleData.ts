/**
 * Sample dataset generator for Auto-EDA
 * Creates realistic student performance data with numeric, text, outliers, and missing values
 */

export interface SampleStudentRow {
  student_id: string;
  student_name: string;
  study_hours_week: string;
  sleep_hours_day: string;
  attendance_percent: string;
  midterm_score: string;
  final_score: string;
  gpa_target: string;
  grade_expected: string;
}

export const SAMPLE_DATA_ROWS: SampleStudentRow[] = [
  {
    student_id: 'SCI-001',
    student_name: 'กิตติศักดิ์ พัฒนกิจ',
    study_hours_week: '14.5',
    sleep_hours_day: '7.0',
    attendance_percent: '92',
    midterm_score: '38.5',
    final_score: '78.0',
    gpa_target: '3.45',
    grade_expected: 'B+',
  },
  {
    student_id: 'SCI-002',
    student_name: 'วรัญญา บุญประเสริฐ',
    study_hours_week: '22.0',
    sleep_hours_day: '6.5',
    attendance_percent: '98',
    midterm_score: '46.0',
    final_score: '91.5',
    gpa_target: '3.85',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-003',
    student_name: 'ธนากร ศรีเจริญ',
    study_hours_week: '8.0',
    sleep_hours_day: '8.0',
    attendance_percent: '75',
    midterm_score: '26.0',
    final_score: '58.0',
    gpa_target: '2.60',
    grade_expected: 'C+',
  },
  {
    student_id: 'SCI-004',
    student_name: 'ณัชชา เลิศรัตนกุล',
    study_hours_week: '26.5',
    sleep_hours_day: '6.0',
    attendance_percent: '100',
    midterm_score: '48.5',
    final_score: '96.0',
    gpa_target: '3.95',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-005',
    student_name: 'ภูวดล มหัทธนะ',
    study_hours_week: '11.0',
    sleep_hours_day: '7.5',
    attendance_percent: '84',
    midterm_score: '32.0',
    final_score: '69.0',
    gpa_target: '3.00',
    grade_expected: 'B',
  },
  {
    student_id: 'SCI-006',
    student_name: 'ปภัสสร อินทรานุรักษ์',
    study_hours_week: '18.0',
    sleep_hours_day: '7.0',
    attendance_percent: '95',
    midterm_score: '42.0',
    final_score: '85.5',
    gpa_target: '3.65',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-007',
    student_name: 'อภิสิทธิ์ เจริญพานิช',
    study_hours_week: '5.0',
    sleep_hours_day: '5.0',
    attendance_percent: '62',
    midterm_score: '19.0',
    final_score: '42.0',
    gpa_target: '2.10',
    grade_expected: 'D+',
  },
  {
    student_id: 'SCI-008',
    student_name: 'ชลธิชา เกียรติไพบูลย์',
    study_hours_week: '16.5',
    sleep_hours_day: '6.5',
    attendance_percent: '90',
    midterm_score: '', // Simulated missing value
    final_score: '81.0',
    gpa_target: '3.50',
    grade_expected: 'B+',
  },
  {
    student_id: 'SCI-009',
    student_name: 'ธีรเดช รัตนศิลป์',
    study_hours_week: '48.0', // Simulated outlier (extreme study hours)
    sleep_hours_day: '4.0',
    attendance_percent: '96',
    midterm_score: '47.0',
    final_score: '94.0',
    gpa_target: '3.90',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-010',
    student_name: 'มินทรา พิพัฒน์วรกุล',
    study_hours_week: '12.0',
    sleep_hours_day: '13.5', // Simulated outlier (extreme sleep hours)
    attendance_percent: '78',
    midterm_score: '30.5',
    final_score: '64.0',
    gpa_target: '2.80',
    grade_expected: 'C+',
  },
  {
    student_id: 'SCI-011',
    student_name: 'ภานุพงศ์ วงศ์สวัสดิ์',
    study_hours_week: '15.0',
    sleep_hours_day: '7.0',
    attendance_percent: '88',
    midterm_score: '36.0',
    final_score: '74.5',
    gpa_target: '3.20',
    grade_expected: 'B',
  },
  {
    student_id: 'SCI-012',
    student_name: 'กานดา สุวรรณโชติ',
    study_hours_week: '20.5',
    sleep_hours_day: '6.0',
    attendance_percent: '94',
    midterm_score: '44.0',
    final_score: '88.0',
    gpa_target: '3.75',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-013',
    student_name: 'ศิริชัย แสงประทีป',
    study_hours_week: '9.5',
    sleep_hours_day: '7.5',
    attendance_percent: '', // Simulated missing value
    midterm_score: '28.0',
    final_score: '61.5',
    gpa_target: '2.70',
    grade_expected: 'C+',
  },
  {
    student_id: 'SCI-014',
    student_name: 'พิมพ์ลภัส ธรรมรักษา',
    study_hours_week: '17.0',
    sleep_hours_day: '7.0',
    attendance_percent: '91',
    midterm_score: '40.0',
    final_score: '82.0',
    gpa_target: '3.55',
    grade_expected: 'B+',
  },
  {
    student_id: 'SCI-015',
    student_name: 'จิรายุ สมบัติเจริญ',
    study_hours_week: '13.0',
    sleep_hours_day: '8.0',
    attendance_percent: '86',
    midterm_score: '34.5',
    final_score: '72.0',
    gpa_target: '3.10',
    grade_expected: 'B',
  },
  {
    student_id: 'SCI-016',
    student_name: 'อรทัย วิจิตรตระกูล',
    study_hours_week: '24.0',
    sleep_hours_day: '6.5',
    attendance_percent: '97',
    midterm_score: '47.5',
    final_score: '93.5',
    gpa_target: '3.90',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-017',
    student_name: 'พงศกร เด่นดวง',
    study_hours_week: '3.0', // Simulated outlier (very low)
    sleep_hours_day: '8.5',
    attendance_percent: '55',
    midterm_score: '15.0',
    final_score: '35.0',
    gpa_target: '1.80',
    grade_expected: 'F',
  },
  {
    student_id: 'SCI-018',
    student_name: 'กัญญารัตน์ ธนโชติ',
    study_hours_week: '15.5',
    sleep_hours_day: '7.0',
    attendance_percent: '89',
    midterm_score: '37.0',
    final_score: '', // Simulated missing value
    gpa_target: '3.30',
    grade_expected: 'B',
  },
  {
    student_id: 'SCI-019',
    student_name: 'วรพจน์ ธนะสมบูรณ์',
    study_hours_week: '19.0',
    sleep_hours_day: '6.5',
    attendance_percent: '93',
    midterm_score: '43.0',
    final_score: '86.0',
    gpa_target: '3.70',
    grade_expected: 'A',
  },
  {
    student_id: 'SCI-020',
    student_name: 'เบญจมาศ ปิติมานะ',
    study_hours_week: '10.5',
    sleep_hours_day: '7.5',
    attendance_percent: '80',
    midterm_score: '29.5',
    final_score: '65.0',
    gpa_target: '2.85',
    grade_expected: 'C+',
  },
];

/**
 * Builds standard CSV string formatted with UTF-8 BOM for Thai language compatibility
 */
export function buildSampleCSVString(): string {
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

  const headerLine = headers.join(',');
  const rowLines = SAMPLE_DATA_ROWS.map((row) => {
    return [
      row.student_id,
      `"${row.student_name}"`,
      row.study_hours_week,
      row.sleep_hours_day,
      row.attendance_percent,
      row.midterm_score,
      row.final_score,
      row.gpa_target,
      row.grade_expected,
    ].join(',');
  });

  // Prepend UTF-8 BOM (\uFEFF) so Excel on Windows handles Thai encoding properly
  return '\uFEFF' + [headerLine, ...rowLines].join('\r\n');
}

/**
 * Initiates browser download of the sample CSV file
 */
export function triggerSampleCSVDownload(): void {
  const csvContent = buildSampleCSVString();
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'auto_eda_sample_students.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
