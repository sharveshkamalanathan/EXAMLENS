import React, { useRef, useState } from 'react';
import { createWorker } from 'tesseract.js';
import {
  UploadCloud,
  ScanText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  FileImage,
  Cpu,
  RotateCcw
} from 'lucide-react';
import { SpotlightCard } from './SpotlightCard';

interface OcrSandboxResult {
  text: string;
  confidence: number;
  wordCount: number;
  detectedMarkers: string[];
  matchedConcepts: string[];
  rubricScore: string;
}

const SAMPLE_SCRIPTS = [
  {
    id: 'os-paging',
    label: 'CS · Paging in OS',
    expectedKeywords: ['paging', 'memory', 'contiguous', 'page', 'frame', 'table', 'fragmentation'],
    lines: [
      'Q.1) Definition of Paging',
      'Paging is a memory management scheme',
      'that eliminates contiguous allocation.',
      'Logical space is split into pages',
      'and physical memory into frames.',
      'Page table maps pages to frames.'
    ]
  },
  {
    id: 'stem-calc',
    label: 'STEM · Calculus Derivative',
    expectedKeywords: ['derivative', 'power', 'rule', '3x', 'constant', 'rate', 'slope'],
    lines: [
      'Q.2) Find derivative of f(x) = x^3 + 5x',
      'Using Power Rule: d/dx(x^n) = n*x^(n-1)',
      'Step 1: d/dx(x^3) = 3x^2',
      'Step 2: d/dx(5x) = 5',
      'Final Answer: f\'(x) = 3x^2 + 5'
    ]
  }
];

function renderSamplePaperDataUrl(lines: string[]): string {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 420;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Paper surface
  ctx.fillStyle = '#fcfaf4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle horizontal notebook rules
  ctx.strokeStyle = '#dbeafe';
  ctx.lineWidth = 1;
  for (let y = 78; y < canvas.height - 24; y += 52) {
    ctx.beginPath();
    ctx.moveTo(24, y);
    ctx.lineTo(canvas.width - 24, y);
    ctx.stroke();
  }

  // Left red margin line
  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 20);
  ctx.lineTo(72, canvas.height - 20);
  ctx.stroke();

  // Clear handwritten-style ink lines
  ctx.fillStyle = '#1e293b';
  lines.forEach((line, idx) => {
    const y = 70 + idx * 52;
    ctx.font = idx === 0 ? 'bold 24px Georgia, serif' : '22px Georgia, serif';
    ctx.fillText(line, 92, y);
  });

  return canvas.toDataURL('image/png');
}

async function preprocessUploadedImage(file: File): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Could not read uploaded file'));
    reader.readAsDataURL(file);
  });

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1280;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }

      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const px = imgData.data;

      // Grayscale + contrast boost to improve ink separation for OCR
      for (let i = 0; i < px.length; i += 4) {
        const gray = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const boosted = Math.max(0, Math.min(255, (gray - 128) * 1.45 + 132));
        px[i] = boosted;
        px[i + 1] = boosted;
        px[i + 2] = boosted;
      }
      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function analyzeExtractedText(text: string, confidence: number, customKeywords?: string[]): OcrSandboxResult {
  const clean = text.trim();
  const words = clean ? clean.split(/\s+/).filter(Boolean) : [];
  const markerMatches = clean.match(/(?:^|\n|\s)((?:Q\.?\s*\d+\)?|\d+\)|Ans\.?\s*\d+))/gi) || [];
  const detectedMarkers = Array.from(new Set(markerMatches.map((m) => m.trim()))).slice(0, 5);

  const keywordPool =
    customKeywords || [
      'definition',
      'memory',
      'algorithm',
      'paging',
      'frame',
      'derivative',
      'rule',
      'process',
      'formula',
      'example',
      'step',
      'result'
    ];

  const lower = clean.toLowerCase();
  const matchedConcepts = keywordPool.filter((kw) => lower.includes(kw));

  const scoreRatio = Math.min(
    1,
    words.length >= 8 ? 0.45 + Math.min(0.55, matchedConcepts.length * 0.14) : words.length * 0.05
  );
  const rubricScore = `${(scoreRatio * 5).toFixed(1)} / 5.0`;

  return {
    text: clean,
    confidence: Math.round(confidence),
    wordCount: words.length,
    detectedMarkers,
    matchedConcepts,
    rubricScore
  };
}

/**
 * Public zero-login OCR sandbox allowing visitors to upload any answer sheet image
 * or run real in-browser OCR on STEM/CS sample scripts via tesseract.js.
 */
export const LiveOcrSandbox: React.FC = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [running, setRunning] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [statusLabel, setStatusLabel] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<OcrSandboxResult | null>(null);

  const runBrowserOcr = async (imageDataUrl: string, customKeywords?: string[]) => {
    setPreviewUrl(imageDataUrl);
    setRunning(true);
    setProgress(5);
    setStatusLabel('Initializing browser OCR engine...');
    setError(null);
    setResult(null);

    try {
      const worker = await createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setStatusLabel('Extracting handwriting & question markers...');
            setProgress(Math.max(15, Math.round(m.progress * 100)));
          } else if (m.status) {
            setStatusLabel(m.status);
          }
        }
      });

      const { data } = await worker.recognize(imageDataUrl);
      await worker.terminate();

      const analyzed = analyzeExtractedText(data.text || '', data.confidence || 0, customKeywords);
      setResult(analyzed);
      setProgress(100);
      setStatusLabel('OCR & concept analysis complete');
    } catch (err: any) {
      setError(err?.message || 'Could not process this image in the browser. Try a clearer PNG or JPG.');
    } finally {
      setRunning(false);
    }
  };

  const handleFileSelected = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, or WEBP).');
      return;
    }
    const preprocessed = await preprocessUploadedImage(file);
    await runBrowserOcr(preprocessed);
  };

  return (
    <section
      id="sandbox"
      className="py-20 bg-white dark:bg-[#0b1120] border-t border-slate-200/80 dark:border-indigo-200/[0.08] transition-colors"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-700 dark:text-cyan-300 text-xs font-mono font-semibold mb-3">
            <ScanText className="w-3.5 h-3.5" />
            <span>NO LOGIN REQUIRED · REAL BROWSER OCR SANDBOX</span>
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Test OCR on your own exam paper right now
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 mt-3 leading-relaxed">
            Upload a photo of a handwritten answer (or click a CS / STEM sample below) to watch live contrast cleanup, question marker detection, and concept extraction directly in your browser.
          </p>
        </div>

        <SpotlightCard className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Upload Zone & Preset Samples */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const file = e.dataTransfer.files?.[0];
                  if (file) handleFileSelected(file);
                }}
                className="flex-1 min-h-[220px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-indigo-300/25 hover:border-indigo-500 dark:hover:border-cyan-400/60 bg-slate-50/80 dark:bg-[#0e1528]/80 p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileSelected(file);
                  }}
                />

                {previewUrl ? (
                  <div className="space-y-3 w-full">
                    <img
                      src={previewUrl}
                      alt="Uploaded exam script preview"
                      className="max-h-44 mx-auto rounded-xl border border-slate-200 dark:border-indigo-200/15 object-contain shadow-sm"
                    />
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      <RotateCcw className="w-3.5 h-3.5" /> Click or drop another image
                    </span>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="w-12 h-12 mx-auto rounded-2xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      Drop a handwritten answer image
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      PNG, JPG or phone camera photo · Processed locally in browser
                    </p>
                  </div>
                )}
              </div>

              {/* Instant Sample Buttons */}
              <div className="space-y-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                  Or test immediately with a sample sheet:
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {SAMPLE_SCRIPTS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      disabled={running}
                      onClick={() => {
                        const url = renderSamplePaperDataUrl(sample.lines);
                        runBrowserOcr(url, sample.expectedKeywords);
                      }}
                      className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.05] hover:bg-indigo-50 dark:hover:bg-indigo-500/15 border border-slate-200 dark:border-indigo-200/[0.1] text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                    >
                      <FileImage className="w-3.5 h-3.5 text-indigo-500" />
                      <span>{sample.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Live OCR Extraction & Rubric Preview */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-50 dark:bg-[#0d1426] border border-slate-200 dark:border-indigo-200/[0.1] p-5 sm:p-6 flex flex-col justify-between space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-indigo-200/[0.08]">
                <div className="flex items-center space-x-2">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                    Live Sandbox Output
                  </span>
                </div>
                {result && (
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                    Confidence: {result.confidence}%
                  </span>
                )}
              </div>

              {running && (
                <div className="py-12 space-y-3 text-center">
                  <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
                  <p className="text-xs font-mono text-indigo-600 dark:text-indigo-300">
                    {statusLabel} ({progress}%)
                  </p>
                  <div className="max-w-xs mx-auto h-2 bg-slate-200 dark:bg-white/[0.08] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              {!running && error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs text-rose-700 dark:text-rose-300 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {!running && !error && !result && (
                <div className="py-12 text-center space-y-2 text-slate-500 dark:text-slate-400">
                  <Sparkles className="w-7 h-7 text-indigo-400/70 mx-auto" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Waiting for an answer sheet image
                  </p>
                  <p className="text-xs max-w-md mx-auto">
                    Upload your own JPG/PNG or click either sample button on the left to inspect real OCR extraction and rubric scoring.
                  </p>
                </div>
              )}

              {!running && result && (
                <div className="space-y-4">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400 block mb-1.5">
                      Extracted Text ({result.wordCount} words)
                    </span>
                    <pre className="p-3.5 rounded-xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-indigo-200/[0.1] font-mono text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap max-h-44 overflow-y-auto leading-relaxed">
                      {result.text || '[No legible text detected — try a brighter photo]'}
                    </pre>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-indigo-200/[0.1]">
                      <span className="font-mono text-[10px] text-slate-400 block">Markers Found</span>
                      <span className="font-mono font-bold text-indigo-600 dark:text-cyan-400 mt-0.5 block truncate">
                        {result.detectedMarkers.length > 0 ? result.detectedMarkers.join(', ') : 'Auto-segmented'}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-indigo-200/[0.1]">
                      <span className="font-mono text-[10px] text-slate-400 block">Concepts Matched</span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5 block truncate">
                        {result.matchedConcepts.length > 0
                          ? result.matchedConcepts.slice(0, 3).join(', ')
                          : `${result.wordCount} tokens parsed`}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-white dark:bg-[#131c31] border border-slate-200 dark:border-indigo-200/[0.1]">
                      <span className="font-mono text-[10px] text-slate-400 block">Preview Rubric Score</span>
                      <span className="font-mono font-extrabold text-slate-900 dark:text-white mt-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        <span>{result.rubricScore}</span>
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 dark:border-indigo-200/[0.08] flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Production faculty portal uses RapidOCR + multi-criteria LLM rubrics.</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-300">STEM &amp; Text Ready</span>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  );
};
