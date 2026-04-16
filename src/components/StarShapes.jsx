import React from 'react';

/**
 * Vibrant category color palette — designed for dark backgrounds.
 * Each category gets a primary color and a glow color.
 */
export const STAR_COLORS = {
  Tech:        { primary: '#60a5fa', glow: '#3b82f6', accent: '#93c5fd' },
  Knowledge:   { primary: '#a78bfa', glow: '#7c3aed', accent: '#c4b5fd' },
  Fitness:     { primary: '#34d399', glow: '#10b981', accent: '#6ee7b7' },
  Social:      { primary: '#f472b6', glow: '#ec4899', accent: '#f9a8d4' },
  Work:        { primary: '#fbbf24', glow: '#f59e0b', accent: '#fcd34d' },
  Mindfulness: { primary: '#2dd4bf', glow: '#14b8a6', accent: '#5eead4' },
  Creative:    { primary: '#fb7185', glow: '#f43f5e', accent: '#fda4af' },
  Goals:       { primary: '#22d3ee', glow: '#06b6d4', accent: '#67e8f9' },
  Other:       { primary: '#4ade80', glow: '#22c55e', accent: '#86efac' },
};

/**
 * Returns the star shape type for a given category.
 */
export function getStarShape(category) {
  switch (category) {
    case 'Tech':
    case 'Goals':
      return 'fourPoint';    // 4-point star
    case 'Knowledge':
    case 'Mindfulness':
      return 'diamond';       // rotated diamond
    case 'Fitness':
    case 'Work':
      return 'burst';         // 6-point burst
    case 'Social':
    case 'Creative':
      return 'circle';        // circle with cross-halo
    default:
      return 'circle';
  }
}

/**
 * 4-point star path centered at (0,0)
 */
function fourPointPath(outerR, innerR) {
  const points = [];
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI / 4) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    points.push(`${r * Math.cos(angle)},${r * Math.sin(angle)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

/**
 * Diamond path centered at (0,0)
 */
function diamondPath(size) {
  return `M 0,${-size} L ${size * 0.6},0 L 0,${size} L ${-size * 0.6},0 Z`;
}

/**
 * 6-point burst path centered at (0,0)
 */
function burstPath(outerR, innerR) {
  const points = [];
  for (let i = 0; i < 12; i++) {
    const angle = (Math.PI / 6) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    points.push(`${r * Math.cos(angle)},${r * Math.sin(angle)}`);
  }
  return `M ${points.join(' L ')} Z`;
}

/**
 * Renders a single star with layered glow, shape variety, and animation.
 *
 * Props:
 * - x, y: position
 * - category: determines shape and color
 * - size: base radius (default 6)
 * - hasReflection: adds purple halo
 * - reflectionStatus: 'open' | 'in_progress' | 'complete'
 * - isHovered: enlarges and intensifies glow
 * - isActive: even brighter
 * - onClick, onMouseEnter, onMouseLeave: event handlers
 * - label: tooltip text
 * - animDelay: stagger animation timing
 */
export function StarNode({
  x, y,
  category = 'Other',
  size = 6,
  hasReflection = false,
  reflectionStatus = null,
  isHovered = false,
  isActive = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  label = '',
  animDelay = 0,
}) {
  const colors = STAR_COLORS[category] || STAR_COLORS.Other;
  const shape = getStarShape(category);
  const displaySize = isHovered ? size * 1.4 : size;
  const glowIntensity = isActive ? 12 : isHovered ? 8 : 4;
  const shouldPulse = hasReflection && (reflectionStatus === 'open' || reflectionStatus === 'in_progress');

  return (
    <g
      transform={`translate(${x}, ${y})`}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: 'pointer' }}
    >
      {/* Layer 1: Outer ambient glow */}
      <circle
        r={displaySize * 3}
        fill={colors.glow}
        opacity={isHovered ? 0.15 : 0.06}
        className={shouldPulse ? 'stellar-breathe' : ''}
        style={{ animationDelay: `${animDelay}s` }}
      />

      {/* Layer 2: Reflection halo (purple ring) */}
      {hasReflection && (
        <>
          <circle
            r={displaySize * 2}
            fill="none"
            stroke="#a855f6"
            strokeWidth={1.5}
            opacity={isHovered ? 0.7 : 0.35}
            className="stellar-breathe"
            style={{ animationDelay: `${animDelay + 0.3}s` }}
          />
          {reflectionStatus === 'complete' && (
            <circle
              r={displaySize * 1.6}
              fill="none"
              stroke="#facc15"
              strokeWidth={1}
              opacity={0.3}
              strokeDasharray="3,3"
            />
          )}
        </>
      )}

      {/* Layer 3: Inner glow bloom */}
      <circle
        r={displaySize * 1.5}
        fill={colors.primary}
        opacity={isActive ? 0.3 : isHovered ? 0.2 : 0.1}
      />

      {/* Layer 4: The star shape itself */}
      {shape === 'fourPoint' && (
        <path
          d={fourPointPath(displaySize, displaySize * 0.4)}
          fill={colors.primary}
          stroke={colors.accent}
          strokeWidth={0.5}
          filter={`drop-shadow(0 0 ${glowIntensity}px ${colors.glow})`}
          className="stellar-twinkle"
          style={{ animationDelay: `${animDelay}s` }}
        />
      )}
      {shape === 'diamond' && (
        <path
          d={diamondPath(displaySize)}
          fill={colors.primary}
          stroke={colors.accent}
          strokeWidth={0.5}
          filter={`drop-shadow(0 0 ${glowIntensity}px ${colors.glow})`}
          className="stellar-twinkle"
          style={{ animationDelay: `${animDelay}s` }}
        />
      )}
      {shape === 'burst' && (
        <path
          d={burstPath(displaySize, displaySize * 0.5)}
          fill={colors.primary}
          stroke={colors.accent}
          strokeWidth={0.5}
          filter={`drop-shadow(0 0 ${glowIntensity}px ${colors.glow})`}
          className="stellar-twinkle"
          style={{ animationDelay: `${animDelay}s` }}
        />
      )}
      {shape === 'circle' && (
        <>
          <circle
            r={displaySize}
            fill={colors.primary}
            filter={`drop-shadow(0 0 ${glowIntensity}px ${colors.glow})`}
            className="stellar-twinkle"
            style={{ animationDelay: `${animDelay}s` }}
          />
          {/* Cross-halo spikes */}
          <line x1={-displaySize * 1.8} y1={0} x2={displaySize * 1.8} y2={0}
            stroke={colors.accent} strokeWidth={0.8} opacity={0.5} />
          <line x1={0} y1={-displaySize * 1.8} x2={0} y2={displaySize * 1.8}
            stroke={colors.accent} strokeWidth={0.8} opacity={0.5} />
        </>
      )}

      {/* Layer 5: Bright center core */}
      <circle
        r={displaySize * 0.35}
        fill="white"
        opacity={isHovered ? 0.9 : 0.7}
      />

      {label && <title>{label}</title>}
    </g>
  );
}
