import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AD_CONFIG, AdPlacementKey } from '../config/adConfig';

interface AdSlotProps {
  placement: AdPlacementKey;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

/**
 * Isolated 3rd-party display ad slot supporting Adsterra (sandboxed iframe srcDoc),
 * Google AdSense, and custom ad network scripts. Hidden automatically in print view.
 */
export const AdSlot: React.FC<AdSlotProps> = ({ placement, className = '' }) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  const isPreviewMode = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('adpreview') === '1';
  }, []);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const cfg = AD_CONFIG.placements[placement];
  const activeAdsterraKey = isMobile
    ? cfg.adsterraMobileKey || cfg.adsterraBannerKey
    : cfg.adsterraBannerKey;

  const hasAdsterra = Boolean(activeAdsterraKey);
  const hasAdSense = Boolean(AD_CONFIG.adsenseClient && cfg.adsenseSlotId);
  const hasCustomHtml = Boolean(cfg.customHtml);
  const isConfigured = AD_CONFIG.enabled && (hasAdsterra || hasAdSense || hasCustomHtml);

  // Load Google AdSense script once when configured
  useEffect(() => {
    if (!hasAdSense || !AD_CONFIG.enabled) return;

    const existing = document.querySelector('script[data-examlens-adsense="true"]');
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        AD_CONFIG.adsenseClient
      )}`;
      script.crossOrigin = 'anonymous';
      script.setAttribute('data-examlens-adsense', 'true');
      document.head.appendChild(script);
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // AdSense script still initializing
    }
  }, [hasAdSense, placement]);

  // Execute custom HTML/script tags cleanly when provided
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !hasCustomHtml || !cfg.customHtml || !AD_CONFIG.enabled) return;

    el.innerHTML = '';
    const fragment = document.createRange().createContextualFragment(cfg.customHtml);
    el.appendChild(fragment);

    return () => {
      el.innerHTML = '';
    };
  }, [hasCustomHtml, cfg.customHtml]);

  if (!isConfigured && !isPreviewMode) {
    return null;
  }

  const width = isMobile ? 320 : 728;
  const height = isMobile ? 50 : 90;

  // Render Adsterra safely inside an isolated srcDoc iframe so document.write never affects React DOM
  const adsterraSrcDoc = hasAdsterra
    ? `<!doctype html>
<html>
  <body style="margin:0;padding:0;display:flex;justify-content:center;align-items:center;background:transparent;overflow:hidden;">
    <script type="text/javascript">
      atOptions = {
        'key' : '${activeAdsterraKey}',
        'format' : 'iframe',
        'height' : ${height},
        'width' : ${width},
        'params' : {}
      };
    </script>
    <script type="text/javascript" src="https://${AD_CONFIG.adsterraHost}/${activeAdsterraKey}/invoke.js"></script>
  </body>
</html>`
    : '';

  return (
    <div className={`no-print w-full flex flex-col items-center justify-center my-4 ${className}`}>
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200/80 dark:border-indigo-200/[0.1] bg-slate-100/70 dark:bg-[#111931]/70 px-4 py-3 flex flex-col items-center">
        <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
          Advertisement
        </span>

        {hasAdsterra && (
          <iframe
            title={`ExamLens Ad (${placement})`}
            srcDoc={adsterraSrcDoc}
            width={width}
            height={height}
            scrolling="no"
            frameBorder={0}
            className="max-w-full overflow-hidden rounded-lg"
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-same-origin"
          />
        )}

        {!hasAdsterra && hasAdSense && (
          <div className="w-full flex justify-center overflow-hidden">
            <ins
              className="adsbygoogle"
              style={{ display: 'block', minWidth: '300px', width: '100%', minHeight: '90px' }}
              data-ad-client={AD_CONFIG.adsenseClient}
              data-ad-slot={cfg.adsenseSlotId}
              data-ad-format="auto"
              data-full-width-responsive="true"
            />
          </div>
        )}

        {!hasAdsterra && !hasAdSense && hasCustomHtml && (
          <div ref={containerRef} className="w-full flex justify-center overflow-hidden" />
        )}

        {!isConfigured && isPreviewMode && (
          <div
            style={{ width: `${width}px`, height: `${height}px` }}
            className="max-w-full rounded-xl border border-dashed border-indigo-400/50 bg-indigo-500/5 flex flex-col items-center justify-center text-center px-4"
          >
            <span className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-300">
              Ad Slot Ready: "{placement}" ({width}x{height})
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
              Set VITE_ADSTERRA_* or VITE_ADSENSE_* env var on Netlify to show live ads
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
