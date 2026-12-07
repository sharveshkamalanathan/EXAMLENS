import React from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Hairline-bordered twilight card with cursor-tracking radial spotlight glow,
 * illuminated border ring, and gentle Apple/Framer 3D tilt response.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  onMouseMove,
  onMouseLeave,
  ...props
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mouse-x', `${x}px`);
    el.style.setProperty('--mouse-y', `${y}px`);

    // Subtle 3D tilt clamped to +-2.2 deg for tactile depth
    const rx = ((y / rect.height) - 0.5) * -4.4;
    const ry = ((x / rect.width) - 0.5) * 4.4;
    el.style.setProperty('--tilt-x', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--tilt-y', `${ry.toFixed(2)}deg`);

    if (onMouseMove) {
      onMouseMove(e);
    }
  };

  const handleMouseLeave = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--tilt-x', '0deg');
    el.style.setProperty('--tilt-y', '0deg');
    if (onMouseLeave) {
      onMouseLeave(e);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`spotlight-card spotlight-tilt rounded-2xl border border-slate-200/90 dark:border-indigo-300/[0.12] bg-white/90 dark:bg-[#131c31]/80 backdrop-blur-md transition-all duration-300 hover:border-indigo-300 dark:hover:border-cyan-300/35 shadow-sm dark:shadow-lg dark:shadow-indigo-950/30 ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
