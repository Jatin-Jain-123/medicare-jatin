import PDFDocument from 'pdfkit';
import { fromDbDate } from '../../utils/date.js';

/**
 * Simulated lab report (real lab integration is out of scope).
 * Values are illustrative; the PDF is generated on demand from DB data.
 */
const PARAMETERS = {
  'Complete Blood Count': [
    ['Haemoglobin', '13.4', 'g/dL', '12.0 – 15.5'],
    ['Total WBC count', '7,200', '/µL', '4,000 – 11,000'],
    ['Platelet count', '2.6', 'lakh/µL', '1.5 – 4.5'],
    ['RBC count', '4.7', 'million/µL', '4.2 – 5.4'],
  ],
  'Lipid Profile': [
    ['Total cholesterol', '212', 'mg/dL', '< 200'],
    ['LDL cholesterol', '142', 'mg/dL', '< 100'],
    ['HDL cholesterol', '46', 'mg/dL', '> 40'],
    ['Triglycerides', '148', 'mg/dL', '< 150'],
  ],
  HbA1c: [
    ['HbA1c', '5.4', '%', '< 5.7'],
    ['Estimated average glucose', '108', 'mg/dL', '—'],
  ],
  'Liver Function Test': [
    ['Total bilirubin', '0.8', 'mg/dL', '0.3 – 1.2'],
    ['SGOT (AST)', '28', 'U/L', '< 40'],
    ['SGPT (ALT)', '31', 'U/L', '< 41'],
    ['Alkaline phosphatase', '96', 'U/L', '44 – 147'],
  ],
  'Thyroid Profile': [
    ['T3', '1.2', 'ng/mL', '0.8 – 2.0'],
    ['T4', '8.1', 'µg/dL', '5.1 – 14.1'],
    ['TSH', '2.4', 'µIU/mL', '0.27 – 4.2'],
  ],
  'Vitamin D': [['25-OH Vitamin D', '18', 'ng/mL', '30 – 100']],
  'Kidney Function Test': [
    ['Urea', '28', 'mg/dL', '15 – 40'],
    ['Creatinine', '0.9', 'mg/dL', '0.6 – 1.2'],
    ['Uric acid', '5.2', 'mg/dL', '3.5 – 7.2'],
  ],
};

const paramsFor = (testName) =>
  Object.entries(PARAMETERS).find(([key]) => testName.startsWith(key))?.[1] ?? [['Result', 'Within normal limits', '', '']];

/** Streams a PDF report for a lab booking into the response. */
export function writeLabReportPdf(res, booking) {
  const doc = new PDFDocument({ size: 'A4', margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="medicare-lab-report-${booking.id}.pdf"`);
  doc.pipe(res);

  const teal = '#0f766e';
  doc.rect(0, 0, doc.page.width, 80).fill(teal);
  doc.fillColor('#ffffff').fontSize(22).text('+ MediCare Diagnostics', 50, 24);
  doc.fontSize(10).text('Smart Hospital & Pharmacy · Laboratory Report', 50, 52);

  doc.fillColor('#0f172a').fontSize(16).text(booking.labTest.name, 50, 110);
  doc.moveDown(0.5).fontSize(10).fillColor('#334155');
  const p = booking.patient;
  doc.text(`Patient: ${p.user.name}   ·   Age/Sex: ${p.age ?? '—'} / ${p.gender ?? '—'}   ·   Blood group: ${p.bloodGroup ?? '—'}`);
  doc.text(`Report ID: LAB-${String(booking.id).padStart(5, '0')}   ·   Sample date: ${fromDbDate(booking.bookingDate)}`);
  doc.text(`Referred by: ${booking.orderedByDoctor?.user?.name ?? 'Self'}   ·   Generated: ${new Date().toLocaleString('en-IN')}`);

  let y = doc.y + 20;
  const cols = [50, 230, 330, 400];
  doc.rect(50, y - 6, 495, 22).fill('#f1f5f9');
  doc.fillColor('#0f172a').fontSize(10);
  ['Parameter', 'Result', 'Unit', 'Reference range'].forEach((h, i) => doc.text(h, cols[i] + 4, y, { continued: false }));
  y += 24;
  for (const [name, value, unit, range] of paramsFor(booking.labTest.name)) {
    doc.fillColor('#334155');
    [name, value, unit, range].forEach((v, i) => doc.text(v, cols[i] + 4, y));
    y += 20;
    doc.moveTo(50, y - 6).lineTo(545, y - 6).strokeColor('#e2e8f0').stroke();
  }

  doc.fillColor('#0f172a').fontSize(11).text('Summary', 50, y + 16);
  doc.fillColor('#334155').fontSize(10).text(booking.resultSummary || 'All parameters within reference range.', 50, y + 34, { width: 495 });

  doc
    .fontSize(8)
    .fillColor('#94a3b8')
    .text('This is a system-generated demo report for evaluation purposes. Values are simulated.', 50, 770, { align: 'center', width: 495 });
  doc.end();
}
