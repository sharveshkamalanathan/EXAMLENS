import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Crop,
  ImagePlus,
  RefreshCw,
  RotateCw,
  SlidersHorizontal,
  Sparkles,
  Video,
  X
} from 'lucide-react';
import {
  CropBounds,
  ScanFilterMode,
  clampBounds,
  detectDocumentBounds,
  loadImageSource,
  processDocumentScan
} from '../utils/documentScanner';

interface MobileDocumentScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUseScan: (file: File, previewUrl: string) => void;
  initialFile?: File | null;
  confirmLabel?: string;
}

export const MobileDocumentScannerModal: React.FC<MobileDocumentScannerModalProps> = ({
  isOpen,
  onClose,
  onUseScan,
  initialFile = null,
  confirmLabel = 'Use Enhanced Scan'
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [sourceImg, setSourceImg] = useState<HTMLImageElement | null>(null);
  const [rawUrl, setRawUrl] = useState<string | null>(null);
  const [sourceName, setSourceName] = useState<string>('answer-sheet');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processedFile, setProcessedFile] = useState<File | null>(null);

  const [bounds, setBounds] = useState<CropBounds>({ left: 0, top: 0, right: 1, bottom: 1 });
  const [rotationDeg, setRotationDeg] = useState<0 | 90 | 180 | 270>(0);
  const [filterMode, setFilterMode] = useState<ScanFilterMode>('document');
  const [showRawGuide, setShowRawGuide] = useState<boolean>(false);
  const [showTrimControls, setShowTrimControls] = useState<boolean>(false);

  const [liveCameraOpen, setLiveCameraOpen] = useState<boolean>(false);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setLiveCameraOpen(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopLiveCamera();
      return;
    }
    if (initialFile) {
      loadIncomingFile(initialFile);
    }
    return () => {
      stopLiveCamera();
    };
  }, [isOpen, initialFile]);

  // Re-render enhanced scan whenever crop/rotation/filter changes
  useEffect(() => {
    if (!sourceImg) return;
    let cancelled = false;
    setProcessing(true);
    processDocumentScan(sourceImg, {
      bounds,
      rotationDeg,
      filterMode,
      fileName: sourceName
    })
      .then((res) => {
        if (!cancelled) {
          setPreviewUrl(res.dataUrl);
          setProcessedFile(res.file);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || 'Could not process image');
      })
      .finally(() => {
        if (!cancelled) setProcessing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [sourceImg, bounds, rotationDeg, filterMode, sourceName]);

  const loadIncomingFile = async (file: File) => {
    setError(null);
    stopLiveCamera();
    try {
      const { img, dataUrl } = await loadImageSource(file);
      const detected = detectDocumentBounds(img);
      setSourceImg(img);
      setRawUrl(dataUrl);
      setSourceName(file.name.replace(/\.[^.]+$/, '') || 'answer-sheet');
      setRotationDeg(0);
      setFilterMode('document');
      setBounds(detected);
      setShowRawGuide(false);
    } catch (err: any) {
      setError(err?.message || 'Unable to load image. Please select a JPG or PNG.');
    }
  };

  const startLiveCamera = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Live camera streaming is not supported on this browser. Use "Snap with Phone Camera" below.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false
      });
      streamRef.current = stream;
      setLiveCameraOpen(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setError('Camera permission was blocked or unavailable. Use "Snap with Phone Camera" or choose a photo.');
    }
  };

  const captureFromVideo = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `camera-capture-${Date.now()}.jpg`, { type: 'image/jpeg' });
        loadIncomingFile(file);
      },
      'image/jpeg',
      0.95
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div className="w-full max-w-2xl bg-white dark:bg-[#131c31] rounded-3xl border border-slate-200 dark:border-indigo-200/[0.14] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-indigo-200/[0.1] flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/25">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Mobile Document Scanner & Auto-Crop
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Auto-detects paper edges, removes desk shadows, and sharpens handwriting before OCR
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              stopLiveCamera();
              onClose();
            }}
            aria-label="Close scanner"
            className="p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1a2540] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-400/30 text-xs text-rose-700 dark:text-rose-200">
              {error}
            </div>
          )}

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadIncomingFile(f);
              e.target.value = '';
            }}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) loadIncomingFile(f);
              e.target.value = '';
            }}
          />

          {/* Capture Mode or Live Viewfinder */}
          {!sourceImg && !liveCameraOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-2">
              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="p-5 rounded-2xl border-2 border-indigo-500/40 dark:border-cyan-400/35 bg-indigo-50/70 dark:bg-indigo-500/10 hover:bg-indigo-100/70 dark:hover:bg-indigo-500/20 text-left space-y-2 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">Snap with Phone Camera</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  Opens rear autofocus camera for crisp answer sheet capture.
                </p>
              </button>

              <button
                type="button"
                onClick={startLiveCamera}
                className="p-5 rounded-2xl border border-slate-200 dark:border-indigo-200/[0.14] bg-slate-50 dark:bg-[#0e1528] hover:border-indigo-400 dark:hover:border-cyan-400/50 text-left space-y-2 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 flex items-center justify-center">
                  <Video className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">Live Camera Guide</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Framing overlay inside browser for tablets & webcams.
                </p>
              </button>

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="p-5 rounded-2xl border border-slate-200 dark:border-indigo-200/[0.14] bg-slate-50 dark:bg-[#0e1528] hover:border-indigo-400 dark:hover:border-cyan-400/50 text-left space-y-2 transition-all"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 flex items-center justify-center">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-white">Pick From Gallery</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                  Clean up & auto-crop an existing photo on this device.
                </p>
              </button>
            </div>
          )}

          {liveCameraOpen && (
            <div className="space-y-3">
              <div className="relative rounded-2xl overflow-hidden bg-black aspect-[4/3] border border-slate-700">
                <video ref={videoRef} playsInline muted className="w-full h-full object-cover" />
                {/* Document Alignment Guide */}
                <div className="absolute inset-6 border-2 border-dashed border-cyan-400/80 rounded-xl pointer-events-none flex items-end justify-center pb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-950/75 text-cyan-300 text-[10px] font-mono">
                    Align answer sheet inside frame
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={stopLiveCamera}
                  className="px-4 py-2 rounded-xl border border-slate-300 dark:border-indigo-200/20 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={captureFromVideo}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-500/25"
                >
                  <Camera className="w-4 h-4" />
                  <span>Capture Answer Sheet</span>
                </button>
              </div>
            </div>
          )}

          {/* Editor / Enhanced Preview */}
          {sourceImg && (
            <div className="space-y-4">
              {/* Filter Mode + Rotate + Crop Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'document', label: 'OCR Ink Boost' },
                      { id: 'color', label: 'Color Scan' },
                      { id: 'original', label: 'Original' }
                    ] as const
                  ).map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setFilterMode(mode.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        filterMode === mode.id
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-slate-100 dark:bg-[#0e1528] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-indigo-200/[0.12]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => setRotationDeg((r) => ((r + 90) % 360) as 0 | 90 | 180 | 270)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0e1528] border border-slate-200 dark:border-indigo-200/[0.12] text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Rotate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBounds(detectDocumentBounds(sourceImg))}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0e1528] border border-slate-200 dark:border-indigo-200/[0.12] text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-500" />
                    <span>Auto-Crop</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTrimControls((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center space-x-1 ${
                      showTrimControls
                        ? 'bg-cyan-500/15 border-cyan-400/40 text-cyan-700 dark:text-cyan-300'
                        : 'bg-slate-100 dark:bg-[#0e1528] border-slate-200 dark:border-indigo-200/[0.12] text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Edges</span>
                  </button>
                </div>
              </div>

              {/* Preview Box */}
              <div className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-[#0a0f1d] border border-slate-200 dark:border-indigo-200/[0.12] flex items-center justify-center min-h-[240px] max-h-[380px]">
                {showRawGuide && rawUrl ? (
                  <div className="relative inline-block">
                    <img src={rawUrl} alt="Original paper capture" className="max-h-[360px] object-contain" />
                    <div
                      className="absolute border-2 border-cyan-400 bg-cyan-400/10 pointer-events-none"
                      style={{
                        left: `${bounds.left * 100}%`,
                        top: `${bounds.top * 100}%`,
                        width: `${(bounds.right - bounds.left) * 100}%`,
                        height: `${(bounds.bottom - bounds.top) * 100}%`
                      }}
                    />
                  </div>
                ) : previewUrl ? (
                  <img src={previewUrl} alt="Enhanced answer scan" className="max-h-[360px] object-contain" />
                ) : null}

                <button
                  type="button"
                  onClick={() => setShowRawGuide((v) => !v)}
                  className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-medium backdrop-blur-sm"
                >
                  {showRawGuide ? 'Show Enhanced Scan' : 'Compare Original'}
                </button>
              </div>

              {/* Manual Edge Trim Sliders */}
              {showTrimControls && (
                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#0e1528] border border-slate-200 dark:border-indigo-200/[0.12] grid grid-cols-2 gap-3 text-[11px]">
                  {(
                    [
                      { key: 'left', label: 'Left Margin', min: 0, max: 0.45, value: bounds.left },
                      { key: 'right', label: 'Right Margin', min: 0.55, max: 1, value: bounds.right },
                      { key: 'top', label: 'Top Margin', min: 0, max: 0.45, value: bounds.top },
                      { key: 'bottom', label: 'Bottom Margin', min: 0.55, max: 1, value: bounds.bottom }
                    ] as const
                  ).map((edge) => (
                    <label key={edge.key} className="space-y-1">
                      <div className="flex justify-between text-slate-600 dark:text-slate-300 font-medium">
                        <span className="flex items-center space-x-1">
                          <Crop className="w-3 h-3 text-cyan-500" />
                          <span>{edge.label}</span>
                        </span>
                        <span className="font-mono">{Math.round(edge.value * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={edge.min}
                        max={edge.max}
                        step={0.01}
                        value={edge.value}
                        onChange={(e) =>
                          setBounds((prev) => clampBounds({ ...prev, [edge.key]: Number(e.target.value) }))
                        }
                        className="w-full accent-indigo-600"
                      />
                    </label>
                  ))}
                </div>
              )}

              {/* Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setSourceImg(null);
                    setPreviewUrl(null);
                    setProcessedFile(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#0e1528] border border-slate-200 dark:border-indigo-200/[0.14] text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center space-x-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Retake Photo</span>
                </button>

                <button
                  type="button"
                  disabled={!processedFile || !previewUrl || processing}
                  onClick={() => {
                    if (processedFile && previewUrl) {
                      onUseScan(processedFile, previewUrl);
                      onClose();
                    }
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-50 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-indigo-500/25"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{processing ? 'Enhancing Scan...' : confirmLabel}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
