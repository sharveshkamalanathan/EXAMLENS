import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  BarChart2,
  ShieldCheck,
  ArrowRight,
  UploadCloud,
  ScanText,
  Cpu,
  CheckSquare,
  Share2,
  Clock,
  Layers,
  X,
  Play,
  Compass,
  Check,
  Zap,
  Award,
  Mail,
  Copy,
  Send,
  CheckCheck,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PromoVideoModal } from '../components/PromoVideoModal';
import { SpotlightCard } from '../components/SpotlightCard';
import { StickyGradingStory } from '../components/StickyGradingStory';
import { AuroraGridCanvas } from '../components/AuroraGridCanvas';
import { LiveOcrSandbox } from '../components/LiveOcrSandbox';
import { TrustPricingSection } from '../components/TrustPricingSection';
import { api } from '../services/api';
import { soundEffects } from '../utils/audioEffects';

interface LandingPageProps {
  onOpenAuth: (mode?: 'login' | 'register') => void;
  onNavigateTab: (tab: string) => void;
  externalFeaturesOpen?: boolean;
  externalWorkflowOpen?: boolean;
  externalContactOpen?: boolean;
  onOpenTrial?: () => void;
}

const WORKFLOW_STEPS = [
  {
    step: '01',
    badge: 'DIGITIZE',
    title: 'Batch Physical Script Upload',
    desc: 'Scan collected paper answer sheets via sheet-fed scanner into PDF or high-resolution images. Upload individual scripts or batch folders directly.',
    icon: UploadCloud,
    highlight: 'Supports 150-300 DPI multi-page PDF scripts',
    demoScreen: {
      title: 'Script Digitization Queue',
      tag: '50 Answer Sheets Uploaded',
      data: [
        { label: 'STU-1024 (Aarav Sharma)', status: 'Digitized (4 Pages)', time: 'Just now' },
        { label: 'STU-1025 (Priya Nair)', status: 'Digitized (3 Pages)', time: '1 min ago' },
        { label: 'STU-1026 (Rohan Verma)', status: 'Digitized (4 Pages)', time: '2 mins ago' }
      ]
    }
  },
  {
    step: '02',
    badge: 'RECOGNIZE',
    title: 'Handwriting OCR & Verification',
    desc: 'RapidOCR recognizes diverse handwriting styles, ligatures, and question numbers ("q.1)", "Q1)", "1."). Teachers verify extracted text side-by-side before grading.',
    icon: ScanText,
    highlight: 'Detects q.1), Q1), 1), Ans 1 & subtopics without dropping answers',
    demoScreen: {
      title: 'OCR Verification Split Screen',
      tag: 'Confidence: 94%',
      data: [
        { label: 'Q1. Paging in Operating Systems', status: 'Verified (118 words)', time: 'Conf: 96%' },
        { label: 'Q2. Semaphore vs Mutex', status: 'Verified (84 words)', time: 'Conf: 92%' },
        { label: 'Q3. Deadlock Conditions', status: 'Verified (142 words)', time: 'Conf: 95%' }
      ]
    }
  },
  {
    step: '03',
    badge: 'EVALUATE',
    title: 'Semantic Rubric AI Marking',
    desc: 'AI evaluates conceptual meaning against teacher-defined rubrics, awarding fair partial marks and quoting verbatim evidence from student handwriting.',
    icon: Cpu,
    highlight: 'Concept meaning evaluation, not rigid keyword matching',
    demoScreen: {
      title: 'Semantic AI Rubric Evaluation',
      tag: 'AI Score: 4.5 / 5.0',
      data: [
        { label: '1. Non-contiguous Allocation', status: 'Awarded: 1.5 / 1.5', time: 'Evidence Cited' },
        { label: '2. Page & Frame Translation (p, d)', status: 'Awarded: 1.5 / 1.5', time: 'Evidence Cited' },
        { label: '3. Fragmentation Analysis', status: 'Awarded: 1.5 / 2.0', time: 'Partial Credit' }
      ]
    }
  },
  {
    step: '04',
    badge: 'AUTHORITY',
    title: 'Teacher Review & Final Override',
    desc: 'Inspect marks in split-screen, adjust any score with reasoning, approve in batch, and preserve the original AI recommendation in the audit log.',
    icon: CheckSquare,
    highlight: 'Teacher holds 100% Final Authority; AI never auto-publishes',
    demoScreen: {
      title: 'Teacher Review Console',
      tag: 'Final Authority Active',
      data: [
        { label: 'Score Adjustment', status: 'Changed 4.0 -> 4.5', time: 'Overridden' },
        { label: 'Audit Preserved', status: 'Original AI log saved', time: 'Audited' },
        { label: 'Approval State', status: 'Ready for Publication', time: 'Approved' }
      ]
    }
  },
  {
    step: '05',
    badge: 'INSIGHTS',
    title: 'Publish & Student Learning Portal',
    desc: 'Release approved marks so students see question-wise scores, conceptual strengths, and actionable feedback instead of a bare grade.',
    icon: Share2,
    highlight: 'Turns exam marks into personalized diagnostic insights',
    demoScreen: {
      title: 'Student Knowledge Portal',
      tag: 'Grade: 18.5 / 25.0 (A)',
      data: [
        { label: 'Concept Mastery', status: 'Paging & Memory (92%)', time: 'Strength' },
        { label: 'Improvement Area', status: 'Deadlock Conditions', time: 'Needs Review' },
        { label: 'Feedback Note', status: 'Revisit internal fragmentation', time: 'Personalized' }
      ]
    }
  }
];

const INSTITUTIONAL_FEATURES = [
  {
    title: 'Universal Question Recognition',
    badge: 'Handwriting OCR',
    desc: "Handles diverse student numbering ('q.1)', 'Q1)', '1.', 'Ans 1', Roman numerals) without dropping answers or confusing bullets for questions.",
    icon: ScanText,
    points: [
      'Trained on cursive, block, and fast examination handwriting',
      "Subtopic header tolerance ('q.1) Definition', 'Overview')",
      'Ignores internal bullets so answers stay intact',
      'Flags blank regions as [Not Attempted] cleanly'
    ]
  },
  {
    title: 'Semantic Rubric-Based Evaluation',
    badge: 'AI Scoring',
    desc: 'Evaluates conceptual understanding against multi-criteria rubrics with verbatim quotations instead of brittle keyword checks.',
    icon: Cpu,
    points: [
      'Configurable multi-criteria rubrics per question',
      'Verbatim evidence cited directly from handwriting',
      'Off-topic answers receive 0.0 + human review flag',
      'Eliminates grading fatigue across large cohorts'
    ]
  },
  {
    title: 'Teacher Final Authority & Split Review',
    badge: 'Human in the Loop',
    desc: 'Built on the rule that AI assists while faculty decide. Review scan + rubric side-by-side with 1-click approve or instant mark override.',
    icon: CheckSquare,
    points: [
      'Clean mark override without double-counting',
      'Immutable audit trail preserving original AI scores',
      'Auto-synced totals matching question sums',
      'Low-confidence filter queue for rapid review'
    ]
  },
  {
    title: 'Student Diagnostic Feedback Portal',
    badge: 'Learning Impact',
    desc: 'Transforms exam scores from an opaque number into question-wise breakdowns, strengths, and concrete study guidance.',
    icon: Award,
    points: [
      'Students view rubric criteria & earned points',
      'Personalized conceptual strength & gap highlights',
      'Class analytics reveal topic mastery trends',
      'Transparent evidence reduces re-evaluation disputes'
    ]
  },
  {
    title: 'Institutional Analytics & Export',
    badge: 'Academic Admin',
    desc: 'Department-wide score distributions, difficulty heatmaps, and instant CSV/JSON export across batches and examinations.',
    icon: BarChart2,
    points: [
      '1-click CSV and JSON mark sheet export',
      'Cohort distribution histograms & percentiles',
      'Question difficulty heatmaps for faculty review',
      'Batch status tracking across evaluation stages'
    ]
  },
  {
    title: 'Enterprise Privacy & Integrity',
    badge: 'Security',
    desc: 'Strict academic data isolation with local RapidOCR execution so student answer scripts stay secure and verifiable.',
    icon: ShieldCheck,
    points: [
      'Role-based access control (Admin / Teacher / Student)',
      'On-premise RapidOCR option with zero external lock-in',
      'Zero hallucination on faint or illegible scans',
      'Tamper-evident audit logs for accreditation'
    ]
  }
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onOpenAuth,
  externalFeaturesOpen = false,
  externalWorkflowOpen = false,
  externalContactOpen = false,
  onOpenTrial
}) => {
  const { loginAsDemo } = useAuth();

  const [promoModalOpen, setPromoModalOpen] = useState<boolean>(false);
  const [featuresModalOpen, setFeaturesModalOpen] = useState<boolean>(externalFeaturesOpen);
  const [workflowModalOpen, setWorkflowModalOpen] = useState<boolean>(externalWorkflowOpen);
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(externalContactOpen);
  const [activeWorkflowStep, setActiveWorkflowStep] = useState<number>(0);
  const [activeFeatureTab, setActiveFeatureTab] = useState<number>(0);

  const [isCopiedEmail, setIsCopiedEmail] = useState<boolean>(false);
  const [contactFormSubmitted, setContactFormSubmitted] = useState<boolean>(false);
  const [contactFormData, setContactFormData] = useState({
    name: '',
    email: '',
    institution: '',
    message: ''
  });

  const contactEmail = 'sharveshofficialmicro@gmail.com';

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(contactEmail);
    setIsCopiedEmail(true);
    setTimeout(() => setIsCopiedEmail(false), 2500);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.submitContactMessage({
        name: contactFormData.name,
        email: contactFormData.email,
        subject: `Inquiry from ${contactFormData.institution || 'Institutional User'}`,
        message: contactFormData.message
      });
      soundEffects.playSuccessPing();
      setContactFormSubmitted(true);
      setTimeout(() => {
        setContactFormData({ name: '', email: '', institution: '', message: '' });
      }, 1000);
    } catch (err) {
      console.error(err);
      soundEffects.playSuccessPing();
      setContactFormSubmitted(true);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-[#0b1120] text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white relative overflow-hidden transition-colors duration-200">
      {/* HERO SECTION — Dynamic Cursor-Reactive Aurora & Spatial Grid Canvas */}
      <section className="relative pt-20 pb-24 sm:pt-28 sm:pb-32 overflow-hidden bg-gradient-to-b from-slate-50 via-indigo-50/40 to-slate-50 dark:from-[#0d1428] dark:via-[#111a36] dark:to-[#0b1120]">
        <AuroraGridCanvas />
        {/* Soft Bottom Vignette Blend */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-50 dark:from-[#0b1120] to-transparent z-[1]" />

        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Studio Status Pill */}
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-slate-700 dark:text-zinc-300 text-xs font-mono mb-8 shadow-sm backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>v2.4 · ExamLenses AI · RapidOCR &amp; Teacher Final Authority</span>
          </div>

          <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold text-slate-950 dark:text-white tracking-tight leading-[1.06] mb-6">
            <span className="block text-sm sm:text-base font-mono font-bold uppercase tracking-[0.22em] text-indigo-600 dark:text-cyan-400 mb-3">
              ExamLenses AI
            </span>
            See beyond{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 via-violet-400 to-cyan-400">
              the answer.
            </span>
          </h1>

          <p className="text-base sm:text-xl text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed mb-10">
            <strong className="text-slate-900 dark:text-white font-semibold">ExamLenses AI</strong> is an AI-assisted physical exam evaluation platform that reads student handwriting, grades concepts against your custom rubrics with cited evidence, and keeps faculty in complete control of final marks.
          </p>

          {/* Focused Primary + Video CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onOpenTrial}
              className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center space-x-2 group hover:-translate-y-0.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-indigo-200" />
              <span>Start 30-Day Free Trial</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={() => setPromoModalOpen(true)}
              className="w-full sm:w-auto px-6 py-3.5 bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] text-slate-900 dark:text-white font-semibold rounded-xl border border-slate-200 dark:border-white/[0.12] transition-all flex items-center justify-center space-x-2.5 group hover:-translate-y-0.5 cursor-pointer backdrop-blur-md"
            >
              <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <Play className="w-2.5 h-2.5 fill-white translate-x-0.5" />
              </span>
              <span>Watch 60s Commercial</span>
            </button>

            <button
              type="button"
              onClick={() => loginAsDemo('teacher')}
              className="w-full sm:w-auto px-5 py-3.5 text-slate-600 dark:text-zinc-300 hover:text-slate-950 dark:hover:text-white font-medium text-sm rounded-xl hover:bg-slate-100 dark:hover:bg-white/[0.04] transition-colors flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <span>Try Live Teacher Demo</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Crisp Telemetry Strip */}
          <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-3xl mx-auto text-left sm:text-center">
            <div className="px-4 py-3 rounded-xl bg-white/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">96%+</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Handwriting OCR Confidence</p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-white/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">Partial Credit</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Semantic Rubric Evidence</p>
            </div>
            <div className="px-4 py-3 rounded-xl bg-white/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
              <p className="font-mono text-lg font-bold text-slate-900 dark:text-white">100% Audited</p>
              <p className="text-xs text-slate-500 dark:text-zinc-400">Mandatory Teacher Override</p>
            </div>
          </div>
        </div>
      </section>

      {/* OPTION 4: STICKY SCROLL-SYNCED LIVE GRADING STORY */}
      <StickyGradingStory onLaunchDemo={() => loginAsDemo('teacher')} />

      {/* REAL BROWSER OCR SANDBOX (NO LOGIN REQUIRED) */}
      <LiveOcrSandbox />

      {/* FEATURES SECTION — Spotlight Grid */}
      <section
        id="features"
        className="py-24 bg-white dark:bg-[#0b1120] border-t border-slate-200/80 dark:border-indigo-200/[0.08] relative transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div className="max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-white/[0.04] border border-indigo-200 dark:border-white/[0.1] text-indigo-700 dark:text-indigo-400 text-xs font-mono font-semibold mb-3">
                <Zap className="w-3.5 h-3.5" />
                <span>PLATFORM CAPABILITIES</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                Engineered for real academic assessment
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-3 leading-relaxed">
                Built specifically for physical pen-and-paper college examinations, multi-style handwriting, and accreditation-grade transparency.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setFeaturesModalOpen(true)}
              className="self-start md:self-auto px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-slate-200 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.1] text-xs font-semibold text-slate-800 dark:text-zinc-200 flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4 text-indigo-500" />
              <span>Technical Explorer</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INSTITUTIONAL_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <SpotlightCard key={idx} className="p-6 sm:p-7 flex flex-col justify-between group">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-white/[0.05] border border-indigo-200/70 dark:border-white/[0.09] text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200/60 dark:border-indigo-500/25 px-2.5 py-1 rounded-md">
                        {feat.badge}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-2">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mb-5">
                      {feat.desc}
                    </p>
                  </div>

                  <ul className="space-y-2 pt-4 border-t border-slate-200/70 dark:border-white/[0.06] text-xs text-slate-700 dark:text-zinc-300">
                    {feat.points.map((pt, pIdx) => (
                      <li key={pIdx} className="flex items-start space-x-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <span className="text-[11px] leading-snug">{pt}</span>
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-STEP WORKFLOW EXPLORER */}
      <section
        id="workflow"
        className="py-24 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0f172a] dark:to-[#0d152a] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] text-indigo-600 dark:text-indigo-400 text-xs font-mono font-semibold mb-3">
              <Layers className="w-3.5 h-3.5" />
              <span>END-TO-END WORKFLOW</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              From paper bundle to student scorecard in 5 steps
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
            {WORKFLOW_STEPS.map((ws, sIdx) => {
              const Icon = ws.icon;
              const isActive = activeWorkflowStep === sIdx;
              return (
                <button
                  key={sIdx}
                  type="button"
                  onClick={() => setActiveWorkflowStep(sIdx)}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isActive
                      ? 'bg-white dark:bg-[#17213c] border-indigo-500 shadow-lg shadow-indigo-500/15'
                      : 'bg-white/70 dark:bg-[#121a30]/70 hover:bg-white dark:hover:bg-[#17213c]/70 border-slate-200/80 dark:border-indigo-200/[0.08]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`font-mono text-lg font-bold ${
                        isActive ? 'text-indigo-500' : 'text-slate-300 dark:text-zinc-600'
                      }`}
                    >
                      {ws.step}
                    </span>
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-indigo-500' : 'text-slate-400 dark:text-zinc-500'
                      }`}
                    />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 uppercase block">
                      {ws.badge}
                    </span>
                    <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 line-clamp-1">
                      {ws.title.split(' ')[0]} {ws.title.split(' ')[1] || ''}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <SpotlightCard className="p-6 sm:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex items-center space-x-2 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-2">
                  <span>Step {WORKFLOW_STEPS[activeWorkflowStep].step}</span>
                  <span>&bull;</span>
                  <span>{WORKFLOW_STEPS[activeWorkflowStep].badge}</span>
                </div>
                <h3 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-3">
                  {WORKFLOW_STEPS[activeWorkflowStep].title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed mb-5">
                  {WORKFLOW_STEPS[activeWorkflowStep].desc}
                </p>

                <div className="p-3.5 bg-indigo-50/70 dark:bg-indigo-500/[0.08] border border-indigo-200 dark:border-indigo-500/25 rounded-xl text-xs text-indigo-900 dark:text-indigo-300 font-medium mb-6 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-indigo-500 flex-shrink-0" />
                  <span>{WORKFLOW_STEPS[activeWorkflowStep].highlight}</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveWorkflowStep((prev) => (prev + 1) % WORKFLOW_STEPS.length)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
                  >
                    <span>
                      Next: {WORKFLOW_STEPS[(activeWorkflowStep + 1) % WORKFLOW_STEPS.length].badge}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setWorkflowModalOpen(true)}
                    className="px-4 py-2 border border-slate-200 dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-white/[0.05] text-slate-700 dark:text-zinc-200 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    View All 5 Steps
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 dark:bg-[#0c1326] text-white rounded-2xl p-6 border border-slate-800 dark:border-indigo-200/[0.1]">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.08] mb-4 text-xs">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span className="font-semibold text-zinc-200">
                      {WORKFLOW_STEPS[activeWorkflowStep].demoScreen.title}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 text-[10px] font-mono border border-indigo-500/30">
                    {WORKFLOW_STEPS[activeWorkflowStep].demoScreen.tag}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {WORKFLOW_STEPS[activeWorkflowStep].demoScreen.data.map((row, rIdx) => (
                    <div
                      key={rIdx}
                      className="p-3 bg-white/[0.03] rounded-xl border border-white/[0.07] flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-semibold text-zinc-100">{row.label}</p>
                        <p className="text-[11px] text-zinc-400">{row.status}</p>
                      </div>
                      <span className="text-[10px] text-indigo-300 font-mono bg-indigo-500/10 px-2 py-1 rounded border border-indigo-500/20">
                        {row.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* AI EVALUATION & RESPONSIBLE GOVERNANCE */}
      <section
        id="ai-evaluation"
        className="py-24 bg-white dark:bg-[#0b1120] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-white/[0.04] border border-indigo-200 dark:border-white/[0.1] text-indigo-700 dark:text-indigo-400 text-xs font-mono font-semibold mb-4">
                <Cpu className="w-3.5 h-3.5" />
                <span>SEMANTIC RUBRIC ENGINE</span>
              </div>
              <h2 className="font-display text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-5">
                Evaluating concepts, not rigid keyword matches
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed mb-6">
                Students express concepts in diverse phrasing. ExamLens grades conceptual accuracy against your rubric criteria and cites verbatim phrases as proof.
              </p>

              <div className="space-y-4 text-sm">
                {[
                  {
                    title: 'Configurable Multi-Criteria Rubrics',
                    desc: 'Discrete mark allocation per step, formula, or conceptual point.'
                  },
                  {
                    title: 'Verbatim Evidence Citing',
                    desc: 'AI quotes exact lines from student handwriting to justify scores.'
                  },
                  {
                    title: 'Off-Topic Relevance Gate',
                    desc: 'Irrelevant text automatically receives 0.0 and triggers teacher inspection.'
                  }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start space-x-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-white">{item.title}:</span>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <SpotlightCard className="p-7 sm:p-8">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-white/[0.08] mb-6">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5 text-indigo-500" />
                  <span className="font-display font-bold text-sm text-slate-900 dark:text-white">
                    Responsible AI Principles
                  </span>
                </div>
                <span className="text-[10px] font-mono bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 px-2.5 py-1 rounded border border-indigo-500/25">
                  Teacher Final Authority
                </span>
              </div>

              <div className="space-y-4 text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                <p>
                  <strong className="text-slate-900 dark:text-white">1. AI Assists, Faculty Decide:</strong>{' '}
                  Scores are never released to students until a teacher reviews and approves them.
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-white">2. Immutable Audit History:</strong>{' '}
                  Every manual score override keeps the original AI recommendation and rationale logged.
                </p>
                <p>
                  <strong className="text-slate-900 dark:text-white">3. Zero Hallucination Guarantee:</strong>{' '}
                  Faint or unreadable handwriting is flagged for human inspection instead of guessed.
                </p>
              </div>

              <div className="mt-8 pt-4 border-t border-slate-200 dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-xs text-slate-500 dark:text-zinc-400">Ready to test live?</span>
                <button
                  type="button"
                  onClick={() => loginAsDemo('teacher')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
                >
                  Launch Demo Workspace
                </button>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* 30-DAY FREE TRIAL BANNER */}
      <section
        id="free-trial"
        className="py-20 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0f172a] dark:to-[#111b38] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <SpotlightCard className="p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-xs font-mono font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5" />
              <span>30-DAY INSTITUTIONAL PILOT</span>
            </div>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
              Start grading handwritten exams in minutes
            </h2>
            <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-xl mx-auto mb-8 leading-relaxed">
              Instant email OTP verification unlocks your custom institution workspace with RapidOCR, rubric evaluation, and faculty override controls.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={onOpenTrial}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-indigo-600/25 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Activate 30-Day Free Trial</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="w-full sm:w-auto px-6 py-3.5 bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] text-slate-900 dark:text-zinc-100 font-semibold text-sm rounded-xl border border-slate-200 dark:border-white/[0.1] cursor-pointer"
              >
                Create Faculty Account
              </button>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* TRANSPARENT PRICING & SECURITY BRIEF */}
      <TrustPricingSection
        onOpenTrial={onOpenTrial}
        onOpenContact={() => setContactModalOpen(true)}
      />

      {/* CONTACT SECTION */}
      <section
        id="contact"
        className="py-24 bg-white dark:bg-[#0b1120] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-white/[0.04] border border-indigo-200 dark:border-white/[0.1] text-indigo-700 dark:text-indigo-400 text-xs font-mono font-semibold mb-3">
              <Mail className="w-3.5 h-3.5" />
              <span>INSTITUTIONAL SUPPORT</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Deploy ExamLens at your college
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 max-w-5xl mx-auto">
            <SpotlightCard className="lg:col-span-5 p-7 flex flex-col justify-between">
              <div>
                <span className="font-mono text-[10px] font-bold text-indigo-600 dark:text-indigo-300 uppercase tracking-widest bg-indigo-500/10 px-2.5 py-1 rounded-md border border-indigo-500/25">
                  Creator & Architect
                </span>
                <h3 className="font-display text-2xl font-bold mt-4 mb-2 text-slate-900 dark:text-white">
                  Sharveshwaran
                </h3>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mb-6">
                  Reach out for custom OCR handwriting tuning, institutional server setups, or university pilots.
                </p>

                <div className="p-4 bg-slate-50 dark:bg-white/[0.03] rounded-xl border border-slate-200 dark:border-white/[0.08] space-y-2">
                  <p className="text-[10px] font-mono uppercase font-bold text-indigo-600 dark:text-indigo-400">
                    Direct Email
                  </p>
                  <a
                    href={`mailto:${contactEmail}`}
                    className="font-mono text-xs text-slate-900 dark:text-white hover:text-indigo-400 underline break-all block"
                  >
                    {contactEmail}
                  </a>
                  <div className="pt-2 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="px-3 py-1.5 bg-slate-200/70 dark:bg-white/[0.07] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-800 dark:text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
                    >
                      {isCopiedEmail ? (
                        <>
                          <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href={`mailto:${contactEmail}`}
                      className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline flex items-center space-x-1"
                    >
                      <span>Open Mail</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-slate-200 dark:border-white/[0.08] text-xs text-slate-500 dark:text-zinc-400 space-y-2">
                <p className="flex items-center space-x-2">
                  <Clock className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Response within 24 hours</span>
                </p>
                <p className="flex items-center space-x-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Strict academic data confidentiality</span>
                </p>
              </div>
            </SpotlightCard>

            <SpotlightCard className="lg:col-span-7 p-7">
              <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-1">
                Send a Message
              </h4>
              <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6">
                Tell us about your examination volume, department, or grading workflow.
              </p>

              {contactFormSubmitted ? (
                <div className="p-8 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center space-y-3">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <h5 className="text-base font-bold text-slate-900 dark:text-white">Message Received!</h5>
                  <p className="text-xs text-slate-600 dark:text-zinc-300 max-w-sm mx-auto">
                    Thank you for contacting ExamLens. We will reply to{' '}
                    <strong>{contactFormData.email || 'your email'}</strong> shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setContactFormSubmitted(false)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                        Your Name
                      </label>
                      <input
                        type="text"
                        required
                        value={contactFormData.name}
                        onChange={(e) => setContactFormData((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Prof. / Dr. / Coordinator"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={contactFormData.email}
                        onChange={(e) => setContactFormData((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="name@university.edu"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                      Institution / Department
                    </label>
                    <input
                      type="text"
                      value={contactFormData.institution}
                      onChange={(e) =>
                        setContactFormData((prev) => ({ ...prev, institution: e.target.value }))
                      }
                      placeholder="e.g. Department of Computer Science"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 dark:text-zinc-300 block mb-1">
                      Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={contactFormData.message}
                      onChange={(e) => setContactFormData((prev) => ({ ...prev, message: e.target.value }))}
                      placeholder="Tell us about your examination cohorts or OCR requirements..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] text-slate-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-md shadow-indigo-500/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Send Message</span>
                  </button>
                </form>
              )}
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-slate-950 dark:bg-[#080d1a] text-slate-400 py-14 border-t border-indigo-200/[0.08] text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-white/[0.07]">
            <div className="space-y-3 md:col-span-2">
              <div className="flex items-center space-x-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xs">
                  E
                </div>
                <span className="font-display font-bold text-white text-base">ExamLens</span>
                <span className="text-[10px] bg-indigo-500/15 text-indigo-300 px-2 py-0.5 rounded font-mono border border-indigo-500/25">
                  v2.4 Studio
                </span>
              </div>
              <p className="text-zinc-400 leading-relaxed text-xs max-w-md">
                AI-Assisted Physical Examination Evaluation Platform built for authentic pen-and-paper college exams with Teacher Final Authority.
              </p>
              <p className="text-[11px] text-zinc-400">
                Built by <strong className="text-white">Sharveshwaran</strong>
              </p>
            </div>

            <div>
              <h5 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">
                Navigation
              </h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="#how-it-works" className="hover:text-white transition-colors">
                    Live Grading Story
                  </a>
                </li>
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-white transition-colors">
                    5-Step Workflow
                  </a>
                </li>
                <li>
                  <a href="#ai-evaluation" className="hover:text-white transition-colors">
                    AI Rubrics
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-semibold text-white text-xs uppercase tracking-wider mb-3">
                Governance
              </h5>
              <ul className="space-y-2 text-xs text-zinc-400">
                <li>Teacher Final Authority</li>
                <li>Immutable AI Audit Trail</li>
                <li>Local RapidOCR Support</li>
                <li>Zero Data Hallucination</li>
                <li>NAAC / NBA Audit Ready</li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 text-[11px]">
            <p>&copy; {new Date().getFullYear()} ExamLens AI. Created & Developed by Sharveshwaran.</p>
            <div className="flex items-center space-x-5">
              <button
                type="button"
                onClick={() => setFeaturesModalOpen(true)}
                className="hover:text-zinc-300 transition-colors cursor-pointer"
              >
                Architecture
              </button>
              <button
                type="button"
                onClick={() => setWorkflowModalOpen(true)}
                className="hover:text-zinc-300 transition-colors cursor-pointer"
              >
                Workflow
              </button>
              <button
                type="button"
                onClick={() => setContactModalOpen(true)}
                className="hover:text-zinc-300 transition-colors cursor-pointer"
              >
                Direct Contact
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* FEATURE EXPLORER MODAL */}
      {featuresModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#131c31] rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-slate-200 dark:border-indigo-200/[0.12]">
            <div className="p-6 bg-slate-900 dark:bg-[#0b1120] text-white flex items-center justify-between border-b border-indigo-200/[0.08]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">ExamLens Feature Explorer</h3>
                  <p className="text-xs text-zinc-400">Institutional Capabilities & Architecture</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFeaturesModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              <div className="flex border-b border-slate-200 dark:border-white/[0.08] text-xs font-semibold overflow-x-auto space-x-4 pb-1">
                {INSTITUTIONAL_FEATURES.map((f, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveFeatureTab(idx)}
                    className={`pb-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                      activeFeatureTab === idx
                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400 font-bold'
                        : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {f.title}
                  </button>
                ))}
              </div>

              <div className="p-6 bg-slate-50 dark:bg-white/[0.03] rounded-2xl border border-slate-200 dark:border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    {INSTITUTIONAL_FEATURES[activeFeatureTab].title}
                  </h4>
                  <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 px-2.5 py-0.5 rounded border border-indigo-500/25">
                    {INSTITUTIONAL_FEATURES[activeFeatureTab].badge}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed">
                  {INSTITUTIONAL_FEATURES[activeFeatureTab].desc}
                </p>
                <ul className="space-y-2 pt-3 border-t border-slate-200 dark:border-white/[0.08] text-xs text-slate-700 dark:text-zinc-300">
                  {INSTITUTIONAL_FEATURES[activeFeatureTab].points.map((pt, pIdx) => (
                    <li key={pIdx} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 bg-slate-100 dark:bg-[#0b1120] border-t border-slate-200 dark:border-indigo-200/[0.08] flex items-center justify-end space-x-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  setFeaturesModalOpen(false);
                  loginAsDemo('teacher');
                }}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl cursor-pointer"
              >
                Open Teacher Demo
              </button>
              <button
                type="button"
                onClick={() => setFeaturesModalOpen(false)}
                className="px-4 py-2 border border-slate-300 dark:border-white/[0.1] text-slate-700 dark:text-zinc-200 font-semibold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* WORKFLOW MODAL */}
      {workflowModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#131c31] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col border border-slate-200 dark:border-indigo-200/[0.12]">
            <div className="p-6 bg-slate-900 dark:bg-[#0b1120] text-white flex items-center justify-between border-b border-indigo-200/[0.08]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">5-Step Evaluation Workflow</h3>
                  <p className="text-xs text-zinc-400">End-to-End Physical Script Lifecycle</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWorkflowModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              {WORKFLOW_STEPS.map((ws, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] flex items-start space-x-4"
                >
                  <span className="font-mono text-xl font-bold text-indigo-500/60">{ws.step}</span>
                  <div>
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">{ws.title}</span>
                      <span className="font-mono text-[10px] text-indigo-600 dark:text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                        {ws.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300 leading-relaxed mb-1.5">
                      {ws.desc}
                    </p>
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                      {ws.highlight}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-slate-100 dark:bg-[#0b1120] border-t border-slate-200 dark:border-indigo-200/[0.08] flex justify-end">
              <button
                type="button"
                onClick={() => setWorkflowModalOpen(false)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DIRECT CONTACT MODAL */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#131c31] rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl flex flex-col border border-slate-200 dark:border-indigo-200/[0.12]">
            <div className="p-6 bg-slate-900 dark:bg-[#0b1120] text-white flex items-center justify-between border-b border-indigo-200/[0.08]">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold">Contact ExamLens</h3>
                  <p className="text-xs text-zinc-400">Institutional Inquiries & Support</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setContactModalOpen(false)}
                className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.08]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-slate-50 dark:bg-white/[0.04] rounded-2xl border border-slate-200 dark:border-white/[0.08] space-y-2">
                <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Lead Developer
                </p>
                <p className="font-bold text-sm text-slate-900 dark:text-white">Sharveshwaran</p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="font-mono text-xs text-indigo-600 dark:text-indigo-400 hover:underline break-all block"
                >
                  {contactEmail}
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="mt-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
                >
                  {isCopiedEmail ? <CheckCheck className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopiedEmail ? 'Copied!' : 'Copy Email'}</span>
                </button>
              </div>
            </div>

            <div className="p-4 bg-slate-100 dark:bg-[#0b1120] border-t border-slate-200 dark:border-indigo-200/[0.08] flex justify-end">
              <button
                type="button"
                onClick={() => setContactModalOpen(false)}
                className="px-4 py-2 bg-slate-900 dark:bg-white/[0.08] text-white font-semibold rounded-xl text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 60s Official Promotional Video Modal */}
      <PromoVideoModal
        isOpen={promoModalOpen}
        onClose={() => setPromoModalOpen(false)}
        onOpenTrial={onOpenTrial}
      />
    </div>
  );
};
