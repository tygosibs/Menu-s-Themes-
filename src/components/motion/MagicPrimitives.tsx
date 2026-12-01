import React from 'react';
import { motion } from 'motion/react';

interface BlurFadeProps {
  children: React.ReactNode;
  delay?: number;
  isStatic?: boolean;
  className?: string;
}

/**
 * Magic UI-inspired BlurFade entrance animation using compositor-only transform/opacity/filter.
 */
export const BlurFade: React.FC<BlurFadeProps> = ({
  children,
  delay = 0,
  isStatic = false,
  className = '',
}) => {
  if (isStatic) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.28, delay: Math.min(delay, 0.25), ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface BorderBeamProps {
  isStatic?: boolean;
  colorFrom?: string;
  colorTo?: string;
}

/**
 * Magic UI-inspired animated border beam overlay for featured cards and floating banners.
 */
export const BorderBeam: React.FC<BorderBeamProps> = ({
  isStatic = false,
  colorFrom = 'var(--color-primary)',
  colorTo = 'var(--color-accent)',
}) => {
  if (isStatic) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] p-[1.5px] opacity-80"
      style={{
        background: `linear-gradient(120deg, transparent 20%, ${colorFrom} 50%, ${colorTo} 65%, transparent 85%)`,
        backgroundSize: '220% 220%',
        animation: 'borderBeamSweep 4.5s linear infinite',
        WebkitMask:
          'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMaskComposite: 'xor',
        maskComposite: 'exclude',
      }}
    />
  );
};

interface ShimmerHighlightProps {
  isStatic?: boolean;
}

/**
 * Magic UI-inspired subtle light shimmer sweep for promotional surfaces.
 */
export const ShimmerHighlight: React.FC<ShimmerHighlightProps> = ({ isStatic = false }) => {
  if (isStatic) return null;
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent"
      style={{
        animation: 'shimmerSlide 3.4s ease-in-out infinite',
      }}
    />
  );
};
