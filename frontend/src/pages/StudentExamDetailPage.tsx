import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  UserCheck,
  BookOpen
} from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StudentExamResult } from '../types';
import { VerifiedTranscriptCard } from '../components/VerifiedTranscriptCard';

interface StudentExamDetailPageProps {
  examId: string;
  onBack: () => void;
}

export const StudentExamDetailPage: React.FC<StudentExamDetailPageProps> = ({
  examId,
  onBack
}) => {
  const { user } = useAuth();
  const [detail, setDetail] = useState<StudentExamResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDetail();
  }, [examId]);

  const loadDetail = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getStudentExamDetail(examId);
      setDetail(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load examination detail');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto py-16 text-center bg-white dark:bg-[#131c31] rounded-2xl border border-slate-200 dark:border-indigo-200/[0.12]">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <h3 className="font-semibold text-slate-800 dark:text-white">Loading Verified Scorecard...</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Retrieving transcript seal, question-by-question semantic feedback, and rubric evaluations.
        </p>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="max-w-5xl mx-auto space-y-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Examinations
        </button>
        <div className="bg-red-50 dark:bg-rose-500/10 border border-red-200 dark:border-rose-500/30 rounded-xl p-6 text-red-800 dark:text-rose-200">
          <p className="font-semibold">{error || 'Examination record could not be loaded.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Navigation Header */}
      <div className="no-print flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
      </div>

      {/* Official Verified Student Transcript Card + Scannable QR Stamp */}
      <VerifiedTranscriptCard detail={detail} user={user} />

      {/* Strengths & Revision Highlights */}
      {(detail.strengths?.length > 0 || detail.weaknesses?.length > 0) && (
        <div className="bg-white dark:bg-[#131c31] rounded-2xl border border-slate-200 dark:border-indigo-200/[0.12] p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-4 print:bg-white print:text-black">
          {detail.strengths?.length > 0 && (
            <div className="bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/25 rounded-xl p-4">
              <h4 className="text-xs font-bold text-emerald-900 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> Key Strengths
              </h4>
              <ul className="space-y-1 text-xs text-emerald-800 dark:text-emerald-200">
                {detail.strengths.map((str, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{str}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {detail.weaknesses?.length > 0 && (
            <div className="bg-amber-50/60 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 rounded-xl p-4">
              <h4 className="text-xs font-bold text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5 mb-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" /> Suggested Focus Areas
              </h4>
              <ul className="space-y-1 text-xs text-amber-800 dark:text-amber-200">
                {detail.weaknesses.map((weak, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-amber-500 font-bold">•</span>
                    <span>{weak}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Question-By-Question Detailed Evaluation */}
      <div className="space-y-4">
        <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white print:text-black flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Question-by-Question Diagnostic
        </h2>

        {detail.question_results.map((qr) => {
          const ratio = qr.max_marks > 0 ? qr.awarded_marks / qr.max_marks : 0;
          return (
            <div
              key={qr.question_id}
              className="bg-white dark:bg-[#131c31] rounded-2xl border border-slate-200 dark:border-indigo-200/[0.12] shadow-sm overflow-hidden print:bg-white print:text-black"
            >
              {/* Question Header Bar */}
              <div className="bg-slate-50/80 dark:bg-[#0e1528] p-4 border-b border-slate-200 dark:border-indigo-200/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                    {qr.question_number}
                  </span>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
                    Topic: {qr.topic}
                  </span>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold ${
                    ratio >= 0.8
                      ? 'bg-emerald-100 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                      : ratio >= 0.5
                      ? 'bg-indigo-100 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30'
                      : 'bg-rose-100 dark:bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
                  }`}
                >
                  {qr.awarded_marks} / {qr.max_marks} Marks
                </span>
              </div>

              {/* Question Content */}
              <div className="p-5 space-y-4">
                <div>
                  <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">
                    Question Prompt
                  </h4>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100 print:text-black">
                    {qr.question_text}
                  </p>
                </div>

                {qr.student_answer_snippet && (
                  <div className="bg-slate-50 dark:bg-[#0c1326] p-3.5 rounded-xl border border-slate-200 dark:border-indigo-200/[0.08]">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                      Your Handwritten Answer (OCR Digitized)
                    </span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 italic font-mono leading-relaxed">
                      "{qr.student_answer_snippet}"
                    </p>
                  </div>
                )}

                {qr.ai_feedback && (
                  <div className="bg-indigo-50/50 dark:bg-indigo-500/[0.08] border border-indigo-200 dark:border-indigo-500/25 rounded-xl p-4 space-y-2">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                      <span>AI Semantic Evaluation & Concept Mapping</span>
                    </div>
                    <p className="text-xs text-indigo-950 dark:text-slate-200 leading-relaxed">
                      {qr.ai_feedback}
                    </p>

                    {qr.missing_concepts && qr.missing_concepts.length > 0 && (
                      <div className="pt-2 border-t border-indigo-200/60 dark:border-indigo-500/20 mt-2">
                        <span className="text-[11px] font-semibold text-indigo-900 dark:text-indigo-300 block mb-1">
                          Missing or Incomplete Rubric Concepts:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {qr.missing_concepts.map((mc, mIdx) => (
                            <span
                              key={mIdx}
                              className="text-[11px] bg-white/80 dark:bg-[#0c1326] text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/30 px-2 py-0.5 rounded"
                            >
                              {mc}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {qr.teacher_comment && (
                  <div className="bg-emerald-50/50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 rounded-xl p-3.5 flex items-start gap-2.5">
                    <UserCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <span className="font-bold text-emerald-900 dark:text-emerald-300 block mb-0.5">
                        Faculty Evaluation Note
                      </span>
                      <p className="text-emerald-800 dark:text-emerald-200">{qr.teacher_comment}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
