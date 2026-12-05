import React, { useEffect, useRef, useState } from 'react';
import {
  ScanText,
  Cpu,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  Plus,
  RotateCcw,
  Lock,
  Layers
} from 'lucide-react';

interface StickyGradingStoryProps {
  onLaunchDemo: () => void;
}

interface StorySamplePage {
  id: number;
  label: string;
  questionTag: string;
  ocrConfidence: string;
  baseScore: number;
  maxScore: number;
  lines: {
    text: string;
    isHeader?: boolean;
    concept?: string;
    mark?: string;
    bbox?: string;
  }[];
  rubrics: {
    title: string;
    note: string;
    evidence: string;
    score: string;
  }[];
}

const STORY_SAMPLES: StorySamplePage[] = [
  {
    id: 1,
    label: 'Q1 · Paging',
    questionTag: 'q.1) Definition & Architecture',
    ocrConfidence: '96.4%',
    baseScore: 4.5,
    maxScore: 5.0,
    lines: [
      { text: 'q.1) Definition & Architecture', isHeader: true, bbox: 'line_01 • 0.99' },
      {
        text: 'Paging is a memory management scheme that eliminates the need for contiguous physical memory.',
        concept: 'Non-contiguous Mapping',
        mark: '+1.5',
        bbox: 'line_02 • 0.96'
      },
      {
        text: 'Logical space is split into pages (p), and physical memory into equal-sized frames (f).',
        concept: 'Pages & Frames',
        mark: '+1.5',
        bbox: 'line_03 • 0.97'
      },
      {
        text: 'Address translation splits CPU address into page number (p) + offset (d) via Page Table.',
        concept: 'Address Translation',
        mark: '+1.5',
        bbox: 'line_04 • 0.95'
      }
    ],
    rubrics: [
      {
        title: '1. Non-contiguous Allocation',
        note: 'Accurately identifies elimination of contiguous memory constraint.',
        evidence: 'eliminates the need for contiguous physical memory',
        score: '1.5 / 1.5'
      },
      {
        title: '2. Page & Frame Partitioning',
        note: 'Defines logical pages (p) mapped to physical frames (f).',
        evidence: 'pages (p)... equal-sized frames (f)',
        score: '1.5 / 1.5'
      },
      {
        title: '3. Translation Mechanism (p + d)',
        note: 'Explains Page Table lookup with offset preservation.',
        evidence: 'page number (p) + offset (d) via Page Table',
        score: '1.5 / 2.0'
      }
    ]
  },
  {
    id: 2,
    label: 'Q2 · Deadlock',
    questionTag: '2) Four Coffman Conditions',
    ocrConfidence: '95.1%',
    baseScore: 4.0,
    maxScore: 5.0,
    lines: [
      { text: '2) Necessary Conditions for Deadlock', isHeader: true, bbox: 'line_01 • 0.98' },
      {
        text: '1. Mutual Exclusion: at least one resource held in non-shareable mode.',
        concept: 'Mutual Exclusion',
        mark: '+1.0',
        bbox: 'line_02 • 0.96'
      },
      {
        text: '2. Hold & Wait: process holds resource while waiting for another.',
        concept: 'Hold & Wait',
        mark: '+1.0',
        bbox: 'line_03 • 0.95'
      },
      {
        text: '3. No Preemption & 4. Circular Wait: closed dependency cycle of processes.',
        concept: 'Cycle & Preemption',
        mark: '+2.0',
        bbox: 'line_04 • 0.94'
      }
    ],
    rubrics: [
      {
        title: '1. Mutual Exclusion & Hold/Wait',
        note: 'Both core resource contention conditions clearly articulated.',
        evidence: 'non-shareable mode... waiting for another',
        score: '2.0 / 2.0'
      },
      {
        title: '2. No Preemption & Circular Wait',
        note: 'Identifies forced release restriction and dependency cycle.',
        evidence: 'No Preemption & 4. Circular Wait',
        score: '2.0 / 2.0'
      },
      {
        title: '3. Prevention Graph Example',
        note: 'Resource allocation graph illustration omitted.',
        evidence: '[Missing optional diagram]',
        score: '0.0 / 1.0'
      }
    ]
  }
];

const STAGES = [
  {
    step: '01',
    tag: 'SCAN & RECOGNIZE',
    title: 'Handwriting OCR locks onto every line',
    desc: 'Raw pen-and-paper scans are deskewed and parsed by RapidOCR. ExamLens detects custom student numbering ("q.1)", "2)", "Ans 3") and extracts clean structured text with line-level confidence scores.',
    icon: ScanText,
    accent: 'cyan',
    metricLabel: 'OCR Line Bounding',
    metricValue: '4 / 4 Lines Segmented'
  },
  {
    step: '02',
    tag: 'SEMANTIC RUBRIC AI',
    title: 'Concepts graded, verbatim evidence cited',
    desc: 'Instead of rigid keyword matching, ExamLens evaluates conceptual understanding against each rubric point, quotes the exact handwritten phrase as proof, and awards fair partial credit.',
    icon: Cpu,
    accent: 'indigo',
    metricLabel: 'Evidence Verification',
    metricValue: '3 Rubric Criteria Matched'
  },
  {
    step: '03',
    tag: 'TEACHER AUTHORITY',
    title: 'Human override & immutable audit seal',
    desc: 'AI never publishes scores on its own. Teachers inspect the split-screen scan, grant bonus credit or override marks with one click, and seal an immutable audit trail before students see results.',
    icon: ShieldCheck,
    accent: 'emerald',
    metricLabel: 'Publication Gate',
    metricValue: 'Teacher Sign-Off Required'
  }
];

/**
 * Scroll-synced split-screen demonstration showing how ExamLens transforms
 * raw handwritten scans into audited scores across 3 stages.
 */
export const StickyGradingStory: React.FC<StickyGradingStoryProps> = ({ onLaunchDemo }) => {
  const [activeStage, setActiveStage] = useState<number>(0);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState<number>(0);
  const [teacherBonus, setTeacherBonus] = useState<number>(0);
  const [isApproved, setIsApproved] = useState<boolean>(false);

  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-stage-index'));
            if (!Number.isNaN(idx)) {
              setActiveStage(idx);
            }
          }
        });
      },
      { rootMargin: '-38% 0px -38% 0px', threshold: 0.1 }
    );

    stageRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  // Automatically reflect approval visual when scrolling into Stage 3 unless manually reset
  useEffect(() => {
    if (activeStage === 2) {
      setIsApproved(true);
    } else if (activeStage === 0) {
      setIsApproved(false);
      setTeacherBonus(0);
    }
  }, [activeStage]);

  const sample = STORY_SAMPLES[selectedSampleIdx];
  const finalScore = Math.min(sample.maxScore, sample.baseScore + teacherBonus).toFixed(1);

  return (
    <section
      id="how-it-works"
      className="py-24 sm:py-32 relative border-t border-slate-200/80 dark:border-indigo-200/[0.08] bg-slate-50/70 dark:bg-gradient-to-b dark:from-[#0f172a] dark:via-[#111936] dark:to-[#0f172a] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="max-w-3xl mb-14 sm:mb-20">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-indigo-600 dark:text-indigo-400 text-xs font-mono font-semibold mb-4">
            <Layers className="w-3.5 h-3.5" />
            <span>LIVE GRADING STORY · SCROLL OR SELECT STAGE</span>
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
            Watch one handwritten script go from{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-indigo-400 to-violet-400">
              ink to audited score.
            </span>
          </h2>
          <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed">
            As you scroll through the three stages on the left, the pinned ExamLens console on the right updates in real time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: 3 Scroll-Synced Story Chapters */}
          <div className="lg:col-span-5 space-y-6 lg:space-y-12 lg:pb-12">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = activeStage === idx;
              return (
                <div
                  key={stage.step}
                  ref={(el) => {
                    stageRefs.current[idx] = el;
                  }}
                  data-stage-index={idx}
                  onClick={() => setActiveStage(idx)}
                  className={`cursor-pointer rounded-2xl p-6 sm:p-7 border transition-all duration-300 ${
                    isActive
                      ? 'bg-white dark:bg-[#16203a] border-indigo-400 dark:border-indigo-400/70 shadow-xl shadow-indigo-500/15 scale-[1.01]'
                      : 'bg-white/60 dark:bg-[#121a30]/60 border-slate-200/80 dark:border-indigo-200/[0.08] opacity-75 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2.5">
                      <span
                        className={`font-mono text-xs font-bold px-2.5 py-1 rounded-md border ${
                          isActive
                            ? 'bg-indigo-600 text-white border-indigo-500'
                            : 'bg-slate-100 dark:bg-white/[0.05] text-slate-500 dark:text-zinc-400 border-slate-200 dark:border-white/[0.08]'
                        }`}
                      >
                        {stage.step}
                      </span>
                      <span className="font-mono text-[11px] font-semibold tracking-wider text-indigo-600 dark:text-indigo-400">
                        {stage.tag}
                      </span>
                    </div>
                    <div
                      className={`p-2 rounded-xl border ${
                        isActive
                          ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-600 dark:text-indigo-300'
                          : 'bg-slate-100 dark:bg-white/[0.03] border-slate-200 dark:border-white/[0.06] text-slate-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2.5">
                    {stage.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-4">
                    {stage.desc}
                  </p>

                  <div className="pt-3.5 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-500 dark:text-zinc-500">{stage.metricLabel}</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                      {stage.metricValue}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* RIGHT COLUMN: Sticky 3D Exam Script + Live Grading Console */}
          <div className="lg:col-span-7 lg:sticky lg:top-24 studio-perspective">
            <div className="studio-tilt-card rounded-3xl border border-slate-200 dark:border-indigo-300/[0.14] bg-white dark:bg-[#141d35] shadow-2xl shadow-indigo-950/40 overflow-hidden">
              {/* Top Console Window Chrome */}
              <div className="px-5 py-3.5 bg-slate-900 dark:bg-[#0c1326] border-b border-slate-800 dark:border-indigo-200/[0.1] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center space-x-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                  <span className="ml-2 font-mono text-[11px] text-zinc-400">
                    console / STU-1024.pdf
                  </span>
                </div>

                {/* Sample Question Switcher */}
                <div className="flex items-center space-x-1.5 bg-white/[0.05] p-1 rounded-xl border border-white/[0.08]">
                  {STORY_SAMPLES.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedSampleIdx(idx);
                        setTeacherBonus(0);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-mono text-[11px] transition-all cursor-pointer ${
                        selectedSampleIdx === idx
                          ? 'bg-indigo-600 text-white font-semibold'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Stage Pill */}
                <div className="flex items-center space-x-2">
                  <span className="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    STAGE {STAGES[activeStage].step}: {STAGES[activeStage].tag}
                  </span>
                </div>
              </div>

              {/* Split Body: Ruled Handwritten Paper + Dynamic Stage Output */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-white/[0.07]">
                {/* Left: Ruled Exam Script with OCR Boxes + Marks */}
                <div className="p-5 sm:p-6 bg-amber-50/30 dark:bg-[#10182e] relative overflow-hidden">
                  {/* Stage 0: Active Laser Scanner */}
                  {activeStage === 0 && (
                    <div className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent shadow-[0_0_16px_#22d3ee] pointer-events-none z-20 animate-scan" />
                  )}

                  {/* Stage 2: Teacher Approved Stamp */}
                  {activeStage === 2 && isApproved && (
                    <div className="absolute top-12 right-5 z-20 rotate-[-10deg] px-3 py-1.5 rounded-lg border-2 border-emerald-500/80 bg-emerald-500/15 backdrop-blur-sm text-emerald-600 dark:text-emerald-300 font-mono text-[10px] font-extrabold tracking-widest shadow-lg">
                      APPROVED · AUDIT LOGGED
                    </div>
                  )}

                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-white/[0.08]">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                      Physical Scan · {sample.questionTag}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      OCR {sample.ocrConfidence}
                    </span>
                  </div>

                  {/* Ruled Handwritten Sheet */}
                  <div className="relative rounded-2xl p-4 bg-white dark:bg-[#18223d] border border-slate-200 dark:border-indigo-200/[0.1] space-y-3 shadow-inner">
                    <div className="absolute left-6 top-0 bottom-0 w-px bg-rose-400/30 pointer-events-none" />

                    {sample.lines.map((line, lIdx) => (
                      <div
                        key={lIdx}
                        className={`relative pl-5 pr-2 py-1.5 rounded-lg transition-all duration-500 ${
                          activeStage === 0
                            ? 'border border-cyan-500/40 bg-cyan-500/[0.06]'
                            : activeStage >= 1 && line.concept
                            ? 'border border-indigo-500/40 bg-indigo-500/[0.08]'
                            : 'border border-transparent'
                        }`}
                      >
                        <p
                          className={`font-handwriting text-lg sm:text-xl leading-snug ${
                            line.isHeader
                              ? 'font-bold text-indigo-700 dark:text-indigo-300'
                              : 'text-slate-800 dark:text-zinc-200'
                          }`}
                        >
                          {line.text}
                        </p>

                        {/* Stage 0: OCR Bounding Tag */}
                        {activeStage === 0 && line.bbox && (
                          <span className="inline-block mt-1 font-mono text-[9px] text-cyan-700 dark:text-cyan-300 bg-cyan-500/10 px-1.5 py-0.5 rounded border border-cyan-500/25">
                            [{line.bbox}]
                          </span>
                        )}

                        {/* Stage 1+: Concept & Mark Annotation */}
                        {activeStage >= 1 && line.mark && (
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <span className="font-mono text-[9px] text-indigo-700 dark:text-indigo-300 bg-indigo-500/10 px-1.5 py-0.5 rounded border border-indigo-500/25">
                              {line.concept}
                            </span>
                            <span className="font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                              {line.mark} ✓
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Dynamic Console Output (morphs per stage) */}
                <div className="p-5 sm:p-6 bg-white dark:bg-[#141d35] flex flex-col justify-between space-y-5">
                  <div>
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-200 dark:border-white/[0.08]">
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-zinc-400">
                        {activeStage === 0
                          ? 'Extracted OCR Tokens'
                          : activeStage === 1
                          ? 'Rubric Evidence Breakdown'
                          : 'Final Score & Override'}
                      </span>
                      <span className="font-mono text-sm font-bold text-slate-900 dark:text-white">
                        {finalScore}{' '}
                        <span className="text-slate-400 dark:text-zinc-500">
                          / {sample.maxScore.toFixed(1)}
                        </span>
                      </span>
                    </div>

                    {activeStage === 0 ? (
                      <div className="space-y-2.5">
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.07] font-mono text-[11px] text-slate-700 dark:text-zinc-300 space-y-1.5">
                          <p className="text-cyan-600 dark:text-cyan-400 font-semibold">
                            &gt; Marker Detected: "{sample.questionTag}"
                          </p>
                          <p className="text-slate-500 dark:text-zinc-400">
                            &gt; Deskew angle: -0.4° · Noise clean: OK
                          </p>
                          <p className="text-emerald-600 dark:text-emerald-400">
                            &gt; Status: Ready for Semantic Rubric Engine
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed pt-1">
                          Unreadable or blank answers are never hallucinated — low-confidence regions are flagged automatically for human verification.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {sample.rubrics.map((r, rIdx) => (
                          <div
                            key={rIdx}
                            className="p-3 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.07] hover:border-indigo-400/40 transition-colors"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white">
                                {r.title}
                              </p>
                              <span className="font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 whitespace-nowrap">
                                {r.score}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-1">
                              {r.note}
                            </p>
                            <p className="font-mono text-[10px] text-indigo-600 dark:text-indigo-300 mt-1.5 truncate">
                              Quote: "{r.evidence}"
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Interactive Teacher Authority Footer */}
                  <div className="p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/[0.08] border border-indigo-200 dark:border-indigo-500/25 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Lock className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          Teacher Final Authority
                        </span>
                      </div>
                      {teacherBonus > 0 && (
                        <span className="font-mono text-[10px] text-amber-600 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/25">
                          AI: {sample.baseScore.toFixed(1)} → Teacher: {finalScore}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveStage(2);
                          setTeacherBonus((prev) => (prev === 0 ? 0.5 : 0));
                          setIsApproved(true);
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-white/[0.07] hover:bg-slate-100 dark:hover:bg-white/[0.12] text-slate-800 dark:text-zinc-100 border border-slate-200 dark:border-white/[0.1] flex items-center space-x-1.5 transition-all cursor-pointer"
                      >
                        {teacherBonus === 0 ? (
                          <>
                            <Plus className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Test Override (+0.5)</span>
                          </>
                        ) : (
                          <>
                            <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
                            <span>Reset Override</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setActiveStage(2);
                          setIsApproved(true);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all cursor-pointer ${
                          isApproved
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/25'
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isApproved ? 'Marks Approved' : 'Approve Marks'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={onLaunchDemo}
                        className="ml-auto text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1 cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Open Full Workspace →</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
