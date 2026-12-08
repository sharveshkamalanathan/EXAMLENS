import React from 'react';
import {
  Check,
  ShieldCheck,
  Download,
  Building2,
  Sparkles,
  FileSpreadsheet,
  Lock
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface TrustPricingSectionProps {
  onOpenTrial?: () => void;
  onOpenContact?: () => void;
}

const SECURITY_WHITEPAPER_CONTENT = `# ExamLenses AI — Institutional Data Privacy, Security & NAAC/NBA Audit Brief

Platform URL: https://examlenses-ai.netlify.app/
Repository: https://github.com/sharveshkamalanathan/EXAMLENS

## 1. Human-in-the-Loop Governance
- AI assists faculty evaluation; scores are never published automatically to students.
- Mandatory teacher review queue supports 1-click approval or mark override with reason tracking.
- Original AI score, explanation, verbatim evidence quote, and faculty overrides are preserved in an immutable audit trail.

## 2. Zero-Hallucination Policy
- Blank, faint, or off-topic answer regions are explicitly flagged for human verification rather than fabricated.
- Question segmentation supports diverse numbering formats (q.1), Q1), 1., Ans 1) without dropping answers.

## 3. Data Isolation & On-Premise Option
- Role-Based Access Control (Admin, Faculty, Student) isolates answer scripts and grade books by role.
- RapidOCR can run completely on-premise inside institutional infrastructure with zero third-party data egress.
- Official student scorecards include deterministic audit IDs, checksum signatures, and scannable verification QR codes.

## 4. Academic & LMS Interoperability
- Structured CSV and JSON result exports ready for university ERPs, Moodle, Canvas, and Google Classroom gradebook imports.
`;

const PRICING_TIERS = [
  {
    name: 'Campus Pilot',
    price: 'Free',
    cadence: '30 days · instant OTP setup',
    desc: 'Evaluate real handwritten scripts with your faculty team before committing.',
    highlighted: false,
    ctaLabel: 'Start 30-Day Free Trial',
    features: [
      'Full Faculty, Student & Admin portals',
      'Handwriting OCR + rubric partial-credit AI',
      'Teacher override audit history',
      'QR-verified student transcripts & PNG export'
    ]
  },
  {
    name: 'Department Pro',
    price: '₹2,999',
    cadence: 'per department / month ($39)',
    desc: 'Built for engineering, science, and arts departments running mid-terms & finals.',
    highlighted: true,
    ctaLabel: 'Request Department Setup',
    features: [
      'Up to 3,000 scanned answer pages / month',
      'STEM formula & structured rubric templates',
      'Moodle / Canvas / ERP-ready CSV & JSON export',
      'Cohort analytics & difficulty heatmaps'
    ]
  },
  {
    name: 'University On-Premise',
    price: 'Custom',
    cadence: 'annual institutional license',
    desc: 'Private campus server deployment with strict academic data sovereignty.',
    highlighted: false,
    ctaLabel: 'Contact Architecture Team',
    features: [
      'Local on-premise RapidOCR execution',
      'Zero external student paper data sharing',
      'NAAC / NBA accreditation audit archive',
      'Custom ERP / SSO integration support'
    ]
  }
];

export const TrustPricingSection: React.FC<TrustPricingSectionProps> = ({
  onOpenTrial,
  onOpenContact
}) => {
  const handleDownloadBrief = () => {
    const blob = new Blob([SECURITY_WHITEPAPER_CONTENT], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ExamLenses_Security_NAAC_Brief.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section
      id="pricing"
      className="py-24 bg-slate-50 dark:bg-gradient-to-b dark:from-[#0f172a] dark:to-[#0b1120] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Institutional Pricing Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-white/[0.04] border border-indigo-200 dark:border-white/[0.1] text-indigo-700 dark:text-indigo-400 text-xs font-mono font-semibold mb-3">
            <Building2 className="w-3.5 h-3.5" />
            <span>TRANSPARENT INSTITUTIONAL PLANS</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Built for departments, scaled for universities
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-3 leading-relaxed">
            Start with a 30-day free pilot and upgrade only when your department is ready for semester-wide grading.
          </p>
        </div>

        {/* 3-Column Pricing Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PRICING_TIERS.map((tier) => (
            <SpotlightCard
              key={tier.name}
              className={`p-7 flex flex-col justify-between ${
                tier.highlighted
                  ? 'border-indigo-400 dark:border-cyan-400/50 ring-1 ring-indigo-500/20'
                  : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    {tier.name}
                  </h3>
                  {tier.highlighted && (
                    <span className="font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-600 text-white">
                      MOST POPULAR
                    </span>
                  )}
                </div>

                <div className="mb-3">
                  <span className="font-display text-3xl font-extrabold text-slate-900 dark:text-white">
                    {tier.price}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400 block mt-0.5 font-mono">
                    {tier.cadence}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed mb-6">
                  {tier.desc}
                </p>

                <ul className="space-y-2.5 pt-4 border-t border-slate-200/70 dark:border-white/[0.07] text-xs text-slate-700 dark:text-zinc-300 mb-6">
                  {tier.features.map((feat) => (
                    <li key={feat} className="flex items-start space-x-2">
                      <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (tier.name === 'Campus Pilot' && onOpenTrial) {
                    onOpenTrial();
                  } else if (onOpenContact) {
                    onOpenContact();
                  } else {
                    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  tier.highlighted
                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25'
                    : 'bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] text-slate-900 dark:text-white border border-slate-200 dark:border-white/[0.1]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{tier.ctaLabel}</span>
              </button>
            </SpotlightCard>
          ))}
        </div>

        {/* Security, LMS Export & Whitepaper Download Card */}
        <SpotlightCard className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 space-y-3">
              <div className="inline-flex items-center space-x-2 font-mono text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="w-4 h-4" />
                <span>SECURITY, LMS EXPORTS &amp; NAAC / NBA COMPLIANCE</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Need management approval? Download the Security &amp; Audit Brief
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Covers Role-Based Access Control, local RapidOCR on-premise deployment, immutable AI-vs-teacher override audit trails, and CSV/JSON grade exports compatible with Moodle, Canvas, Google Classroom, and university ERPs.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-indigo-500" /> RBAC Isolated
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300 flex items-center gap-1.5">
                  <FileSpreadsheet className="w-3 h-3 text-emerald-500" /> Moodle / Canvas / ERP CSV
                </span>
                <span className="px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.05] border border-slate-200 dark:border-white/[0.08] text-slate-700 dark:text-zinc-300">
                  Zero Auto-Publish Without Teacher Sign-Off
                </span>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <button
                type="button"
                onClick={handleDownloadBrief}
                className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Security &amp; Audit Brief</span>
              </button>
              <a
                href="#contact"
                className="w-full py-2.5 px-4 rounded-xl bg-white dark:bg-white/[0.05] hover:bg-slate-100 dark:hover:bg-white/[0.1] border border-slate-200 dark:border-white/[0.1] text-slate-800 dark:text-zinc-200 text-xs font-semibold text-center transition-all"
              >
                Schedule Institutional Walkthrough
              </a>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};
