import React from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
}

/**
 * Hairline-bordered obsidian card with cursor-tracking radial spotlight glow.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className = '',
  onMouseMove,
  ...props
}) => {
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
    if (onMouseMove) {
      onMouseMove(e);
    }
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className={`spotlight-card rounded-2xl border border-slate-200/90 dark:border-indigo-300/[0.12] bg-white/90 dark:bg-[#131c31]/80 backdrop-blur-md transition-all duration-300 hover:border-indigo-300 dark:hover:border-indigo-400/35 shadow-sm dark:shadow-lg dark:shadow-indigo-950/30 ${className}`}
      {...props}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
