import React, { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShieldCheck,
  Award,
  Download,
  Printer,
  CheckCircle2,
  XCircle,
  Clock,
  Building,
  Sparkles,
  QrCode
} from 'lucide-react';
import { StudentExamResult, User } from '../types';
import {
  buildTranscriptVerifyUrl,
  computeAuditId,
  computeIntegritySignature,
  parseTranscriptVerifyUrl,
  TranscriptVerifyPayload
} from '../utils/transcriptVerification';
import { TranscriptVerifyModal } from './TranscriptVerifyModal';

interface VerifiedTranscriptCardProps {
  detail: StudentExamResult;
  user: User | null;
}

function getLetterGrade(percentage: number, passed: boolean): string {
  if (!passed) return 'R';
  if (percentage >= 90) return 'O';
  if (percentage >= 80) return 'A+';
  if (percentage >= 70) return 'A';
  if (percentage >= 60) return 'B+';
  if (percentage >= 50) return 'B';
  return 'C';
}

export const VerifiedTranscriptCard: React.FC<VerifiedTranscriptCardProps> = ({ detail, user }) => {
  const qrContainerRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [verifyPreview, setVerifyPreview] = useState<TranscriptVerifyPayload | null>(null);

  const studentName = user?.full_name || 'Candidate';
  const rollNumber = user?.roll_number || 'STU-VERIFIED';
  const institution = user?.institution || 'National Institute of Technology';
  const timestamp = detail.published_at || detail.exam_date || new Date().toISOString();

  const auditId = computeAuditId(detail.exam_id, rollNumber, detail.student_score);
  const scoreStr = String(detail.student_score);
  const maxStr = String(detail.total_marks);
  const pctStr = String(detail.percentage);
  const statusStr = detail.passed ? 'PASSED' : 'REMEDIAL';

  const verifyUrl = buildTranscriptVerifyUrl({
    auditId,
    studentName,
    rollNumber,
    institution,
    examTitle: detail.exam_title,
    subject: detail.subject || 'Examination',
    score: scoreStr,
    maxMarks: maxStr,
    percentage: pctStr,
    status: statusStr,
    timestamp
  });

  const sig = computeIntegritySignature({
    auditId,
    studentName,
    rollNumber,
    examTitle: detail.exam_title,
    score: scoreStr,
    maxMarks: maxStr,
    timestamp
  });

  const letterGrade = getLetterGrade(detail.percentage, detail.passed);
  const formattedTime = (() => {
    try {
      return new Date(timestamp).toLocaleString();
    } catch {
      return timestamp;
    }
  })();

  const handleOpenVerifyPreview = () => {
    const queryIdx = verifyUrl.indexOf('?');
    const parsed = queryIdx >= 0 ? parseTranscriptVerifyUrl(verifyUrl.slice(queryIdx)) : null;
    if (parsed) {
      setVerifyPreview(parsed);
    }
  };

  const handleDownloadPng = async () => {
    setDownloading(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 720;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Rich institutional background
      const grad = ctx.createLinearGradient(0, 0, 1200, 720);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(0.55, '#131d38');
      grad.addColorStop(1, '#0b1120');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 1200, 720);

      // Subtle double border
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.45)';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, 1152, 672);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(34, 34, 1132, 652);

      // Top Header Banner
      ctx.fillStyle = '#818cf8';
      ctx.font = 'bold 16px monospace';
      ctx.fillText('EXAMLENS VERIFIED ACADEMIC TRANSCRIPT', 64, 82);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(institution, 64, 126);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px sans-serif';
      ctx.fillText('Handwritten Physical Examination Assessment • Faculty Approved Record', 64, 158);

      // Seal badge top right
      ctx.fillStyle = detail.passed ? 'rgba(16, 185, 129, 0.16)' : 'rgba(244, 63, 94, 0.16)';
      ctx.fillRect(880, 62, 256, 48);
      ctx.strokeStyle = detail.passed ? '#10b981' : '#f43f5e';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(880, 62, 256, 48);
      ctx.fillStyle = detail.passed ? '#34d399' : '#fb7185';
      ctx.font = 'bold 15px monospace';
      ctx.fillText(detail.passed ? 'SEALED · PASSED' : 'SEALED · REMEDIAL', 918, 92);

      // Divider
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.beginPath();
      ctx.moveTo(64, 186);
      ctx.lineTo(1136, 186);
      ctx.stroke();

      // Candidate Details
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('CANDIDATE NAME', 64, 232);
      ctx.fillText('ROLL / ID', 480, 232);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(studentName, 64, 268);
      ctx.fillText(rollNumber, 480, 268);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('EXAMINATION & SUBJECT', 64, 326);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(`${detail.exam_title} (${detail.subject})`, 64, 360);

      // Score Card Box
      ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.fillRect(64, 405, 760, 155);
      ctx.strokeStyle = 'rgba(129, 140, 248, 0.25)';
      ctx.strokeRect(64, 405, 760, 155);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('SECURED SCORE', 94, 444);
      ctx.fillText('PERCENTAGE', 340, 444);
      ctx.fillText('GRADE', 550, 444);
      ctx.fillText('RANK', 690, 444);

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 46px sans-serif';
      ctx.fillText(`${detail.student_score} / ${detail.total_marks}`, 94, 508);

      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${detail.percentage}%`, 340, 508);

      ctx.fillStyle = '#34d399';
      ctx.fillText(letterGrade, 550, 508);

      ctx.fillStyle = '#fbbf24';
      ctx.fillText(detail.rank ? `#${detail.rank}` : '—', 690, 508);

      // Footer Audit Metadata
      ctx.fillStyle = '#94a3b8';
      ctx.font = '15px monospace';
      ctx.fillText(`Audit ID: ${auditId}   |   Checksum SIG: ${sig}`, 64, 616);
      ctx.fillText(`Published / Audited Timestamp: ${formattedTime}`, 64, 646);

      // Render embedded QR SVG onto Canvas
      const svgEl = qrContainerRef.current?.querySelector('svg');
      if (svgEl) {
        const svgData = new XMLSerializer().serializeToString(svgEl);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        await new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(906, 376, 224, 250);
            ctx.drawImage(img, 924, 392, 188, 188);
            ctx.fillStyle = '#0f172a';
            ctx.font = 'bold 13px monospace';
            ctx.fillText('SCAN TO VERIFY', 955, 608);
            URL.revokeObjectURL(url);
            resolve();
          };
          img.onerror = () => {
            URL.revokeObjectURL(url);
            resolve();
          };
          img.src = url;
        });
      }

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ExamLens_Transcript_${rollNumber}_${auditId}.png`;
      link.href = dataUrl;
      link.click();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 dark:border-indigo-300/20 bg-white dark:bg-gradient-to-br dark:from-[#131c31] dark:via-[#16223e] dark:to-[#0f172a] shadow-xl p-6 sm:p-8 print:bg-white print:text-black print:border-slate-400 print:shadow-none">
        {/* Subtle Decorative Watermark Crest */}
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-indigo-500/10 blur-3xl print:hidden" />

        {/* Top Institution Strip + Official Seal */}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-indigo-200/[0.1]">
          <div className="flex items-start space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-600/10 dark:bg-indigo-500/20 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-300 shrink-0">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 block">
                Official Verified Examination Transcript
              </span>
              <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white print:text-black">
                {institution}
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 flex items-center space-x-1.5 text-xs font-mono font-bold">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>FACULTY APPROVED · SEALED</span>
            </div>
          </div>
        </div>

        {/* Main Transcript Grid: Candidate Info + QR Verification Stamp */}
        <div className="relative z-10 mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left 8 Cols: Candidate + Marks Summary */}
          <div className="lg:col-span-8 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                  Candidate Name & Roll ID
                </span>
                <p className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white print:text-black mt-0.5">
                  {studentName} <span className="font-mono text-xs text-indigo-600 dark:text-indigo-400">({rollNumber})</span>
                </p>
              </div>

              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block">
                  Examination & Module
                </span>
                <p className="text-sm sm:text-base font-bold text-slate-900 dark:text-white print:text-black mt-0.5">
                  {detail.exam_title}{' '}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    · {detail.subject}
                  </span>
                </p>
              </div>
            </div>

            {/* 4-Metric Official Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-[#0e1528]/80 border border-slate-200 dark:border-indigo-200/[0.1] print:bg-slate-50">
              <div>
                <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                  Marks Secured
                </span>
                <p className="font-mono text-xl font-extrabold text-indigo-600 dark:text-cyan-400 mt-0.5">
                  {detail.student_score} <span className="text-xs text-slate-400">/ {detail.total_marks}</span>
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                  Percentage
                </span>
                <p className="font-mono text-xl font-extrabold text-slate-900 dark:text-white print:text-black mt-0.5">
                  {detail.percentage}%
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                  Grade & Status
                </span>
                <p
                  className={`font-mono text-sm font-bold mt-1.5 flex items-center gap-1 ${
                    detail.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {detail.passed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  <span>
                    {letterGrade} ({statusStr})
                  </span>
                </p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase text-slate-500 dark:text-slate-400 block">
                  Cohort Rank
                </span>
                <p className="font-mono text-sm font-bold text-amber-600 dark:text-amber-400 mt-1.5 flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  <span>{detail.rank ? `#${detail.rank} / ${detail.total_students}` : 'Published'}</span>
                </p>
              </div>
            </div>

            {/* Audit Trail Metadata Row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono text-slate-500 dark:text-slate-400">
              <span>
                Audit ID: <strong className="text-slate-800 dark:text-slate-200">{auditId}</strong>
              </span>
              <span>
                Checksum: <strong className="text-indigo-600 dark:text-indigo-300">{sig}</strong>
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-indigo-500" /> {formattedTime}
              </span>
            </div>
          </div>

          {/* Right 4 Cols: Scannable QR Verification Stamp */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-4 rounded-2xl bg-slate-50 dark:bg-[#0c1326] border border-slate-200 dark:border-indigo-200/[0.12]">
            <div
              ref={qrContainerRef}
              className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm"
              title="Scan QR code to verify official ExamLens transcript"
            >
              <QRCodeSVG
                value={verifyUrl}
                size={112}
                level="M"
                bgColor="#ffffff"
                fgColor="#0f172a"
              />
            </div>
            <div className="mt-2.5 text-center space-y-1">
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1">
                <QrCode className="w-3 h-3 text-indigo-500" /> Scan to Verify Seal
              </p>
              <button
                type="button"
                onClick={handleOpenVerifyPreview}
                className="no-print text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center justify-center gap-1 mx-auto cursor-pointer"
              >
                <Sparkles className="w-3 h-3" /> Inspect Live Verification
              </button>
            </div>
          </div>
        </div>

        {/* Certificate Action Strip */}
        <div className="no-print relative z-10 mt-6 pt-5 border-t border-slate-200 dark:border-indigo-200/[0.1] flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tamper-evident transcript backed by faculty approval & immutable rubric log.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-md shadow-indigo-600/20 transition cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{downloading ? 'Generating PNG...' : 'Download Transcript PNG'}</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-white dark:bg-white/[0.06] border border-slate-200 dark:border-indigo-200/[0.15] hover:bg-slate-50 dark:hover:bg-white/[0.12] text-slate-700 dark:text-slate-200 text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Official PDF</span>
            </button>
          </div>
        </div>
      </div>

      <TranscriptVerifyModal payload={verifyPreview} onClose={() => setVerifyPreview(null)} />
    </>
  );
};
