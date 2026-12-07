import React, { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

interface AuroraGridCanvasProps {
  /** Mouse coordinates relative to parent hero container; optional global tracking if omitted */
  className?: string;
}

/**
 * Interactive Apple/Framer-style ambient canvas combining:
 * 1) Drifting multi-stop aurora gradient clouds
 * 2) Spatial precision grid whose intersection nodes & filaments light up near the cursor
 * 3) Soft drifting parallax starlight motes
 */
export const AuroraGridCanvas: React.FC<AuroraGridCanvasProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isDark } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let animId = 0;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const mouse = { x: -9999, y: -9999, active: false };
    const smoothMouse = { x: 0, y: 0 };

    const motes = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.9 + (i % 3) * 0.65,
      vx: ((i % 2 === 0 ? 1 : -1) * (0.00012 + (i % 5) * 0.00004)),
      vy: -0.00015 - (i % 4) * 0.00005,
      phase: i * 0.7
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!mouse.active) {
        smoothMouse.x = width * 0.5;
        smoothMouse.y = height * 0.35;
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active =
        mouse.x >= -80 && mouse.x <= width + 80 && mouse.y >= -80 && mouse.y <= height + 80;
    };

    const handlePointerLeave = () => {
      mouse.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvas.addEventListener('pointerleave', handlePointerLeave);

    let start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Ease cursor target smoothly for liquid Framer-style lag
      const targetX = mouse.active ? mouse.x : width * 0.5 + Math.sin(t * 0.4) * (width * 0.14);
      const targetY = mouse.active ? mouse.y : height * 0.36 + Math.cos(t * 0.32) * (height * 0.08);
      smoothMouse.x += (targetX - smoothMouse.x) * 0.085;
      smoothMouse.y += (targetY - smoothMouse.y) * 0.085;

      // 1. Drifting Aurora Ribbon Clouds
      const auroraBlobs = [
        {
          cx: width * 0.28 + Math.sin(t * 0.35) * 90,
          cy: height * 0.24 + Math.cos(t * 0.28) * 50,
          r: Math.max(width, height) * 0.42,
          color: isDark ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.12)'
        },
        {
          cx: width * 0.72 + Math.cos(t * 0.31) * 85,
          cy: height * 0.3 + Math.sin(t * 0.39) * 55,
          r: Math.max(width, height) * 0.38,
          color: isDark ? 'rgba(34, 211, 238, 0.16)' : 'rgba(14, 165, 233, 0.10)'
        },
        {
          cx: width * 0.5 + Math.sin(t * 0.23 + 1.5) * 110,
          cy: height * 0.58 + Math.cos(t * 0.26) * 45,
          r: Math.max(width, height) * 0.36,
          color: isDark ? 'rgba(139, 92, 246, 0.18)' : 'rgba(139, 92, 246, 0.09)'
        }
      ];

      for (const blob of auroraBlobs) {
        const g = ctx.createRadialGradient(blob.cx, blob.cy, 0, blob.cx, blob.cy, blob.r);
        g.addColorStop(0, blob.color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }

      // 2. Cursor-Following Aurora Spotlight Aura
      const cursorGrad = ctx.createRadialGradient(
        smoothMouse.x,
        smoothMouse.y,
        0,
        smoothMouse.x,
        smoothMouse.y,
        280
      );
      cursorGrad.addColorStop(
        0,
        isDark ? 'rgba(56, 189, 248, 0.18)' : 'rgba(99, 102, 241, 0.13)'
      );
      cursorGrad.addColorStop(
        0.45,
        isDark ? 'rgba(129, 140, 248, 0.09)' : 'rgba(56, 189, 248, 0.05)'
      );
      cursorGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cursorGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. Interactive Precision Grid + Illuminated Intersection Nodes
      const step = 48;
      const influenceRadius = 210;

      ctx.lineWidth = 1;
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.055)' : 'rgba(99, 102, 241, 0.06)';
      ctx.beginPath();
      for (let x = (width % step) / 2; x <= width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = (height % step) / 2; y <= height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Highlight nearby grid nodes + cursor filament lines
      for (let x = (width % step) / 2; x <= width; x += step) {
        for (let y = (height % step) / 2; y <= height; y += step) {
          const dx = x - smoothMouse.x;
          const dy = y - smoothMouse.y;
          const dist = Math.hypot(dx, dy);

          if (dist < influenceRadius) {
            const strength = 1 - dist / influenceRadius;
            const eased = strength * strength;

            // Lit node dot
            ctx.fillStyle = isDark
              ? `rgba(125, 211, 252, ${0.18 + eased * 0.65})`
              : `rgba(79, 70, 229, ${0.14 + eased * 0.5})`;
            ctx.beginPath();
            ctx.arc(x, y, 1.2 + eased * 2.1, 0, Math.PI * 2);
            ctx.fill();

            // Subtle cross/filament near closest cursor nodes
            if (eased > 0.35) {
              ctx.strokeStyle = isDark
                ? `rgba(129, 140, 248, ${eased * 0.22})`
                : `rgba(79, 70, 229, ${eased * 0.16})`;
              ctx.beginPath();
              ctx.moveTo(x - 6, y);
              ctx.lineTo(x + 6, y);
              ctx.moveTo(x, y - 6);
              ctx.lineTo(x, y + 6);
              ctx.stroke();
            }
          }
        }
      }

      // 4. Soft Drifting Parallax Starlight Motes
      for (const m of motes) {
        if (!prefersReduced) {
          m.x = (m.x + m.vx + 1) % 1;
          m.y = (m.y + m.vy + 1) % 1;
        }
        const px = m.x * width + (smoothMouse.x - width * 0.5) * 0.025 * m.r;
        const py = m.y * height + (smoothMouse.y - height * 0.5) * 0.025 * m.r;
        const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * 1.8 + m.phase));

        ctx.fillStyle = isDark
          ? `rgba(199, 210, 254, ${0.22 * twinkle})`
          : `rgba(99, 102, 241, ${0.18 * twinkle})`;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) {
        animId = requestAnimationFrame(draw);
      }
    };

    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
};
