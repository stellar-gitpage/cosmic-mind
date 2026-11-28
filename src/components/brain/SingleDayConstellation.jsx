import React from 'react';
import { getConstellationPattern } from '../../constants/constellations';

const SingleDayConstellation = React.memo(function SingleDayConstellation({ card, cardIdx, centerX, centerY, scale, categoryColors, animate, highlightedWinIds = [], onStarClick, onHoverStar }) {
  const now = Date.now();
  const baseStarSize = 6; // Tier 1 base size
  const pattern = getConstellationPattern(card.wins.length, cardIdx);
  const uid = 'sdc-' + String(card.id).replace(/[^a-zA-Z0-9_-]/g, '');
  const daysAgo = Math.floor((now - new Date(card.date).getTime()) / 86400000);
  const isRecent = daysAgo <= 7;

  const ORBIT_RX = scale * 0.45;
  const ORBIT_RY = scale * 0.26;
  const PLANET_R = 6;

  // Star positions (same math as the main view)
  const stars = card.wins.map((win, winIdx) => {
    let x, y;
    if (winIdx < pattern.stars.length) {
      x = centerX + (pattern.stars[winIdx][0] - 0.5) * scale * 2;
      y = centerY + (pattern.stars[winIdx][1] - 0.5) * scale * 2;
    } else {
      const a = (Math.PI * 2 * winIdx) / card.wins.length;
      x = centerX + Math.cos(a) * scale * 0.6;
      y = centerY + Math.sin(a) * scale * 0.6;
    }
    const reflectionStatus = win.reflection?.status || null;
    const isBlackHole = reflectionStatus === 'open' && win.reflection &&
      (now - new Date(win.reflection.createdDate).getTime()) / 86400000 >= 14;
    return { x, y, win, winIdx, category: win.category, hasReflection: !!win.reflection, reflectionStatus, isBlackHole };
  });

  const connections = pattern.connections.filter(([a, b]) => a < stars.length && b < stars.length);

  // Planets for wins with goals (binary = same-day same-goal -> midpoint)
  const goalGroups = {};
  stars.forEach((s) => { const g = s.win.goal && s.win.goal.trim(); if (g) (goalGroups[g] || (goalGroups[g] = [])).push(s); });
  const planets = Object.entries(goalGroups).map(([goal, gs], gi) => {
    const cx = gs.reduce((a, s) => a + s.x, 0) / gs.length;
    const cy = gs.reduce((a, s) => a + s.y, 0) / gs.length;
    const cat = gs[0].win.category;
    return { key: `${uid}-pl-${gi}`, cx, cy, color: categoryColors[cat]?.primary || '#4ade80', category: cat };
  });

  const isHighlighted = (winIdx) =>
    highlightedWinIds && (highlightedWinIds.includes(winIdx) || highlightedWinIds.includes(`${card.id}-${winIdx}`));

  const handleEnter = (e, star) => {
    if (!onHoverStar) return;
    const rect = e.currentTarget.getBoundingClientRect();
    onHoverStar({ win: star.win, winIdx: star.winIdx, screenX: rect.left + rect.width / 2, screenY: rect.top });
  };
  const handleLeave = () => { if (onHoverStar) onHoverStar(null); };
  const handleClick = (winIdx) => { if (onStarClick) onStarClick(card, winIdx); };

  return (
    <g>
      <defs>
        {Object.entries(categoryColors).map(([cat, colors]) => (
          <React.Fragment key={cat}>
            <radialGradient id={`${uid}-star-${cat}`}>
              <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
              <stop offset="30%" stopColor={colors.primary} stopOpacity="1" />
              <stop offset="100%" stopColor={colors.primary} stopOpacity="0.6" />
            </radialGradient>
            <filter id={`${uid}-glow-${cat}`}>
              <feGaussianBlur stdDeviation="2" result="b" />
              <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </React.Fragment>
        ))}
        <radialGradient id={`${uid}-bh`}>
          <stop offset="0%" stopColor="#000" stopOpacity="1" />
          <stop offset="40%" stopColor="#1e1b4b" stopOpacity="0.9" />
          <stop offset="70%" stopColor="#7c3aed" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Connections */}
      {connections.map(([a, b], idx) => {
        const s1 = stars[a], s2 = stars[b];
        const col = categoryColors[s1.category]?.primary || '#4ade80';
        return <line key={`conn-${idx}`} x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y}
          stroke={col} strokeWidth={s1.hasReflection || s2.hasReflection ? 1 : 0.7} opacity={0.4} />;
      })}

      {/* Stars */}
      {stars.map((star, idx) => {
        const colors = categoryColors[star.category] || categoryColors.Other;
        const sz = star.hasReflection ? baseStarSize + 1.5 : baseStarSize;
        const isComplete = star.reflectionStatus === 'complete';
        const isOpen = star.reflectionStatus === 'open' && !star.isBlackHole;
        const highlighted = isHighlighted(star.winIdx);
        return (
          <g key={idx}>
            {/* Highlight ring (TARS integration) */}
            {highlighted && (
              <circle cx={star.x} cy={star.y} r={sz + 9} fill="none" stroke="#fde68a" strokeWidth={2}
                className={animate ? 'pulse-ring' : undefined} opacity={animate ? 0.9 : 0.85} />
            )}
            {/* Black hole vortex */}
            {star.isBlackHole && (
              <g style={{ transformOrigin: `${star.x}px ${star.y}px` }} className={animate ? 'black-hole-spin' : undefined}>
                <circle cx={star.x} cy={star.y} r={sz + 8} fill={`url(#${uid}-bh)`} opacity="0.9" />
                <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke="#7c3aed" strokeWidth="0.5" opacity="0.4" strokeDasharray="2,3" />
              </g>
            )}
            {/* Golden ring (complete) */}
            {isComplete && (
              <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke="#fbbf24" strokeWidth="1.5" opacity="0.5" />
            )}
            {/* Pulsing ring (open) */}
            {isOpen && (
              <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke={colors.primary}
                className={animate ? 'pulse-ring' : undefined}
                strokeWidth={animate ? undefined : 1} opacity={animate ? undefined : 0.4} />
            )}
            {/* Outer glow */}
            <circle cx={star.x} cy={star.y} r={sz + 2} fill={colors.primary} opacity={isRecent ? 0.2 : 0.1} />
            {/* Main star shape */}
            {star.hasReflection && !star.isBlackHole ? (
              <g filter={`url(#${uid}-glow-${star.category})`}>
                <polygon
                  points={`${star.x},${star.y - sz - 2} ${star.x + sz * 0.4},${star.y - sz * 0.4} ${star.x + sz + 2},${star.y} ${star.x + sz * 0.4},${star.y + sz * 0.4} ${star.x},${star.y + sz + 2} ${star.x - sz * 0.4},${star.y + sz * 0.4} ${star.x - sz - 2},${star.y} ${star.x - sz * 0.4},${star.y - sz * 0.4}`}
                  fill={`url(#${uid}-star-${star.category})`}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={(e) => handleEnter(e, star)}
                  onMouseLeave={handleLeave}
                  onClick={() => handleClick(star.winIdx)}
                />
              </g>
            ) : (
              <circle cx={star.x} cy={star.y} r={sz}
                fill={star.isBlackHole ? '#1e1b4b' : `url(#${uid}-star-${star.category})`}
                filter={star.isBlackHole ? undefined : `url(#${uid}-glow-${star.category})`}
                style={{ cursor: 'pointer' }}
                onMouseEnter={(e) => handleEnter(e, star)}
                onMouseLeave={handleLeave}
                onClick={() => handleClick(star.winIdx)}
              />
            )}
          </g>
        );
      })}

      {/* Planets (orbiting goals) — on top */}
      {planets.map((p, idx) => {
        const orbitPath = `M ${p.cx + ORBIT_RX} ${p.cy} A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${p.cx - ORBIT_RX} ${p.cy} A ${ORBIT_RX} ${ORBIT_RY} 0 1 1 ${p.cx + ORBIT_RX} ${p.cy} Z`;
        return (
          <g key={p.key}>
            <ellipse cx={p.cx} cy={p.cy} rx={ORBIT_RX} ry={ORBIT_RY} fill="none" stroke={p.color} strokeWidth={0.5} opacity={0.15} />
            <circle r={PLANET_R} cx={animate ? 0 : p.cx + ORBIT_RX} cy={animate ? 0 : p.cy}
              fill={p.color} filter={`url(#${uid}-glow-${p.category})`} stroke="#fff" strokeWidth={0.4} opacity={0.95}>
              {animate && <animateMotion dur={`${6 + (idx % 5)}s`} repeatCount="indefinite" rotate="0" path={orbitPath} />}
            </circle>
          </g>
        );
      })}
    </g>
  );
}
);

export default SingleDayConstellation;
