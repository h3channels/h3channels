'use client';

import { useEffect, useRef, useState } from 'react';

interface GlobeBandProps {
  y: number;
  radius: number;
  width: number;
  delay: number;
  prefersReducedMotion: boolean;
}

function GlobeBand({ y, radius, width, delay, prefersReducedMotion }: GlobeBandProps) {
  // Calculate the width of the band at this y position (sphere cross-section)
  const centerY = 50; // Center of the sphere in percentage
  const yOffset = (y - centerY) / 100; // Normalized offset from center (-0.5 to 0.5)
  
  // Calculate band width using circle equation: r^2 = x^2 + y^2
  // For a sphere, the visible width at y position is: 2 * sqrt(r^2 - (y_offset * 2r)^2)
  const normalizedYOffset = Math.abs(yOffset);
  const bandWidth = Math.sqrt(1 - normalizedYOffset * normalizedYOffset * 4);
  
  // Only render if band is visible (within sphere)
  if (bandWidth <= 0.05) return null;

  // Calculate curvature - bands at top/bottom curve more
  const curvature = 1 - normalizedYOffset * 0.6; // More curve at edges
  const curveAmount = 8 * curvature;

  return (
    <div
      className="absolute left-1/2"
      style={{
        top: `${y}%`,
        width: `${bandWidth * 60}%`,
        maxWidth: '500px',
        height: `${width}px`,
        transform: 'translateX(-50%)',
        opacity: 0.6,
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        style={{
          animation: prefersReducedMotion
            ? 'none'
            : `globe-rotate 12s linear infinite`,
          animationDelay: `${delay * 0.05}s`,
          transformOrigin: 'center center',
        }}
      >
        <defs>
          <linearGradient id={`band-gradient-${Math.round(y)}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
            <stop offset="25%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="75%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        <path
          d={`M 0 10 Q 50 ${10 - curveAmount}, 100 10 T 200 10`}
          fill="none"
          stroke={`url(#band-gradient-${Math.round(y)})`}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function AnimatedGlobe({ prefersReducedMotion }: { prefersReducedMotion: boolean }) {
  const bandSpacing = 2.2; // Percentage spacing between bands
  const bandWidth = 2.5; // Pixel width of each band
  
  // Generate bands from top to bottom
  const bands: number[] = [];
  for (let y = 15; y <= 85; y += bandSpacing) {
    bands.push(y);
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
      <div className="relative" style={{ width: '50%', maxWidth: '500px', aspectRatio: '1' }}>
        {bands.map((y, idx) => (
          <GlobeBand
            key={idx}
            y={y}
            radius={40}
            width={bandWidth}
            delay={idx * 0.08}
            prefersReducedMotion={prefersReducedMotion}
          />
        ))}
      </div>
    </div>
  );
}

export function HeroBackground() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    // Check for reduced motion preference
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);



  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {/* Dark base */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0a] via-[#111111] to-[#0a0a0a]" />

      {/* Animated Globe - logo style */}
      <div className="absolute inset-0 z-[1]">
        <AnimatedGlobe prefersReducedMotion={prefersReducedMotion} />
      </div>

      {/* Subtle accent overlay */}
      <div
        className="absolute inset-0 z-0"
        style={{
          background: 'radial-gradient(ellipse 60% 40% at 50% 50%, rgba(203, 56, 55, 0.03) 0%, transparent 70%)',
        }}
      />

      {/* Content overlay for readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/10 z-0" />
    </div>
  );
}

