import React from 'react';
import { ShieldCheck, ShieldAlert, X, Award, Clock, Building, Hash, CheckCircle2 } from 'lucide-react';
import { TranscriptVerifyPayload } from '../utils/transcriptVerification';

interface TranscriptVerifyModalProps {
  payload: TranscriptVerifyPayload | null;
  onClose: () => void;
}

/**
 * Displays verification outcome when a transcript QR code is scanned or inspected.
 */
export const TranscriptVerifyModal: React.FC<TranscriptVerifyModalProps> = ({ payload, onClose }) => {
  if (!payload) return null;

  const formattedDate = (() => {
    try {
      return new Date(payload.timestamp).toLocaleString();
    } catch {
      return payload.timestamp;
    }
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#131c31] rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-indigo-200/[0.15]">
        {/* Status Header */}
        <div
          className={`p-6 text-white flex items-center justify-between ${
            payload.isValid
              ? 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700'
              : 'bg-gradient-to-r from-rose-600 to-red-700'
          }`}
        >
          <div className="flex items-center space-x-3">
            <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/25">
              {payload.isValid ? (
                <ShieldCheck className="w-6 h-6 text-white" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-white" />
              )}
            </div>
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-white/85 block">
                ExamLens Verification Portal
              </span>
              <h3 className="font-display text-lg font-bold">
                {payload.isValid ? 'Official Transcript Verified' : 'Integrity Check Failed'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Certificate Body */}
        <div className="p-6 space-y-4 text-xs">
          {payload.isValid ? (
            <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 flex items-start space-x-2.5 text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Cryptographic transcript checksum matched. This examination scorecard was faculty-approved and has not been altered.
              </span>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 text-rose-800 dark:text-rose-300">
              The verification signature does not match the scorecard parameters. Do not accept this link as an unmodified record.
            </div>
          )}

          <div className="rounded-2xl bg-slate-50 dark:bg-[#0e1528] border border-slate-200 dark:border-indigo-200/[0.1] p-4 space-y-3">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-indigo-200/[0.08]">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5 text-indigo-500" /> Audit ID
              </span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">{payload.auditId}</span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Candidate</span>
              <span className="font-semibold text-slate-900 dark:text-white">
                {payload.studentName} ({payload.rollNumber})
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Building className="w-3.5 h-3.5 text-indigo-500" /> Institution
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-200 text-right max-w-[200px] truncate">
                {payload.institution}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400">Examination</span>
              <span className="font-medium text-slate-800 dark:text-slate-200 text-right max-w-[210px] truncate">
                {payload.examTitle} ({payload.subject})
              </span>
            </div>

            <div className="pt-2.5 border-t border-slate-200 dark:border-indigo-200/[0.08] flex items-center justify-between">
              <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-amber-500" /> Verified Score
              </span>
              <span className="font-mono text-sm font-extrabold text-indigo-600 dark:text-indigo-400">
                {payload.score} / {payload.maxMarks} ({payload.percentage}%) · {payload.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" /> Audit Timestamp
              </span>
              <span className="font-mono">{formattedDate}</span>
            </div>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-slate-400 px-1">
            <span>SIG: {payload.signature || 'MISSING'}</span>
            <span>SEAL: EXAMLENS_V1</span>
          </div>
        </div>

        <div className="p-4 bg-slate-100 dark:bg-[#0b1120] border-t border-slate-200 dark:border-indigo-200/[0.08] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
