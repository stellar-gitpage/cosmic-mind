import React, { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import { Orbit } from 'lucide-react';
import { useStellar } from '../context/StellarContext.jsx';
import { StarNode, STAR_COLORS } from './StarShapes.jsx';
import { formatDate } from '../utils/dateUtils.js';
import '../styles/animations.css';

/* ── Seeded PRNG ── */
function seededRandom(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

/**
 * GalaxyView — Time-Spiral Visualization
 *
 * Wins are placed along a logarithmic spiral that flows outward from
 * the center (oldest) to the rim (newest). Each arm of the spiral
 * represents a day/card, and individual wins fan out around the arm.
 *
 * Features:
 *   • Logarithmic spiral layout — time flows outward
 *   • Category-colored stars via StarNode
 *   • Spiral arm connections
 *   • Pan / zoom
 *   • Hover to highlight category across time
 *   • Click star for detail
 */
export const GalaxyView = () => {
  const { allCards, hoveredStar, setHoveredStar, selectedStar, setSelectedStar } = useStellar();

  /* ── Pan / Zoom ── */
  const [view, setView] = useState({ x: 0, y: 0, scale: 1 });
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const handlePointerDown = useCallback((e) => {
    if (e.target.closest('[data-interactive]')) return;
    isPanning.current = true;
    panStart.current = { x: e.clientX - view.x, y: e.clientY - view.y };
    containerRef.current?.setPointerCapture(e.pointerId);
  }, [view.x, view.y]);

  const handlePointerMove = useCallback((e) => {
    if (!isPanning.current) return;
    setView(p => ({ ...p, x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y }));
  }, []);

  const handlePointerUp = useCallback((e) => {
    isPanning.current = false;
    containerRef.current?.releasePointerCapture(e.pointerId);
  }, []);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const d = e.deltaY > 0 ? 0.9 : 1.1;
    setView(p => {
      const ns = Math.min(3, Math.max(0.4, p.scale * d));
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { ...p, scale: ns };
      const cx = e.clientX - rect.left, cy = e.clientY - rect.top;
      return { scale: ns, x: cx - (cx - p.x) * (ns / p.scale), y: cy - (cy - p.y) * (ns / p.scale) };
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  /* ── Empty state ── */
  if (allCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gradient-to-b from-slate-950 to-indigo-950 rounded-xl p-12">
        <Orbit className="w-20 h-20 text-slate-700 mb-4" />
        <p className="text-slate-400 text-lg font-bold">Your galaxy is empty</p>
        <p className="text-slate-500 text-sm">Start documenting wins to grow your spiral</p>
      </div>
    );
  }

  const SIZE = 900;
  const CX = SIZE / 2, CY = SIZE / 2;

  /* ──────────── Spiral layout ──────────── */
  const layout = useMemo(() => {
    // Sort cards by date (oldest first — center of spiral)
    const sorted = [...allCards].sort((a, b) => new Date(a.date) - new Date(b.date));
    const totalCards = sorted.length;

    // Spiral parameters
    const a = 30;          // starting radius
    const b = 0.18;        // growth rate
    const maxAngle = Math.PI * 2 * Math.max(2, totalCards * 0.6); // total winding
    const angleStep = maxAngle / Math.max(totalCards, 1);

    const arms = [];       // one per card
    const allStars = [];   // flat list
    const categoryMap = {};

    sorted.forEach((card, cardIdx) => {
      const baseAngle = angleStep * cardIdx;
      const baseR = a * Math.exp(b * baseAngle / (Math.PI * 2));
      const armX = CX + baseR * Math.cos(baseAngle);
      const armY = CY + baseR * Math.sin(baseAngle);

      const stars = card.wins.map((win, winIdx) => {
        // Fan wins around the arm point
        const fanAngle = baseAngle + (winIdx - (card.wins.length - 1) / 2) * 0.15;
        const fanR = baseR + (winIdx - (card.wins.length - 1) / 2) * 12;
        const sx = CX + fanR * Math.cos(fanAngle);
        const sy = CY + fanR * Math.sin(fanAngle);

        const star = {
          x: sx, y: sy, win, cardDate: card.date, cardId: card.id,
          cardIdx, winIdx, category: win.category,
          hasReflection: !!win.reflection,
          reflectionStatus: win.reflection?.status || null,
          hasGoal: !!win.goal, goalData: win.goal || null,
        };

        if (!categoryMap[win.category]) categoryMap[win.category] = [];
        categoryMap[win.category].push(star);
        allStars.push(star);
        return star;
      });

      arms.push({ cardId: card.id, date: card.date, x: armX, y: armY, stars, cardIdx, baseAngle, baseR });
    });

    // Spiral path for visual guide
    const spiralPoints = [];
    for (let t = 0; t <= maxAngle; t += 0.05) {
      const r = a * Math.exp(b * t / (Math.PI * 2));
      spiralPoints.push(`${CX + r * Math.cos(t)},${CY + r * Math.sin(t)}`);
    }
    const spiralPath = `M ${spiralPoints.join(' L ')}`;

    // Background stars
    const rng = seededRandom(77);
    const bgStars = Array.from({ length: 100 }, () => ({
      x: rng() * SIZE, y: rng() * SIZE,
      r: 0.4 + rng() * 1.2, opacity: 0.1 + rng() * 0.4, delay: rng() * 5,
    }));

    return { arms, allStars, categoryMap, spiralPath, bgStars };
  }, [allCards, CX, CY, SIZE]);

  const { arms, allStars, categoryMap, spiralPath, bgStars } = layout;

  const lastHoverCall = useRef(0);
  const setHoveredThrottled = (star) => {
    const now = Date.now();
    if (now - lastHoverCall.current > 40) { setHoveredStar(star); lastHoverCall.current = now; }
  };

  /* ──────────── Render ──────────── */
  return (
    <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 rounded-2xl p-8 border border-indigo-500/20 shadow-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-indigo-400 mb-1">Galaxy View</h2>
        <p className="text-sm text-slate-400">Time flows outward — center is your earliest win, rim is today</p>
      </div>

      <div className="relative overflow-hidden rounded-xl select-none"
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ touchAction: 'none' }}
      >
        <svg width={SIZE} height={SIZE} className="mx-auto stellar-canvas"
          style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`, transformOrigin: '0 0' }}
        >
          <defs>
            <filter id="gal-glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            <radialGradient id="gal-core">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Background stars */}
          {bgStars.map((s, i) => (
            <circle key={`bg-${i}`} cx={s.x} cy={s.y} r={s.r}
              fill="white" opacity={s.opacity}
              className="bg-star-twinkle" style={{ animationDelay: `${s.delay}s` }} />
          ))}

          {/* Core glow */}
          <circle cx={CX} cy={CY} r={60} fill="url(#gal-core)" className="stellar-breathe" />

          {/* Spiral guide */}
          <path d={spiralPath} fill="none" stroke="#4338ca" strokeWidth="0.8" opacity="0.15" />

          {/* Arm connections */}
          {arms.map((arm, idx) => {
            if (idx === 0) return null;
            const prev = arms[idx - 1];
            return (
              <line key={`arm-${idx}`}
                x1={prev.x} y1={prev.y} x2={arm.x} y2={arm.y}
                stroke="#6366f1" strokeWidth="0.6" opacity="0.12" />
            );
          })}

          {/* Date labels on arms (every other for clarity) */}
          {arms.map((arm, idx) => {
            if (idx % Math.max(1, Math.floor(arms.length / 8)) !== 0) return null;
            return (
              <text key={`lbl-${idx}`} x={arm.x} y={arm.y - 20}
                textAnchor="middle" fill="#94a3b8" fontSize="9" opacity="0.5" fontWeight="600">
                {formatDate(arm.date)}
              </text>
            );
          })}

          {/* Stars */}
          {arms.map((arm) =>
            arm.stars.map((star, idx) => {
              const isHovered = hoveredStar && hoveredStar.category === star.category;
              const isActive = hoveredStar && hoveredStar.cardId === star.cardId && hoveredStar.winIdx === star.winIdx;
              return (
                <g key={`s-${arm.cardId}-${idx}`} data-interactive="true">
                  <StarNode
                    x={star.x} y={star.y}
                    category={star.category}
                    size={star.hasReflection ? 7 : 5}
                    hasReflection={star.hasReflection}
                    reflectionStatus={star.reflectionStatus}
                    isHovered={isHovered} isActive={isActive}
                    onClick={() => setSelectedStar(star)}
                    onMouseEnter={() => setHoveredThrottled(star)}
                    onMouseLeave={() => setHoveredStar(null)}
                    label={star.win.text}
                    animDelay={idx * 0.3 + arm.cardIdx * 0.15}
                  />
                </g>
              );
            })
          )}

          {/* Hover: category connections across time */}
          {hoveredStar && categoryMap[hoveredStar.category]?.map((star, idx) => {
            if (star.cardId === hoveredStar.cardId && star.winIdx === hoveredStar.winIdx) return null;
            const colors = STAR_COLORS[hoveredStar.category] || STAR_COLORS.Other;
            return (
              <line key={`cat-${idx}`}
                x1={hoveredStar.x} y1={hoveredStar.y} x2={star.x} y2={star.y}
                stroke={colors.accent} strokeWidth="1" opacity="0.4"
                strokeDasharray="3,3" className="stellar-connection-reveal" />
            );
          })}
        </svg>

        {/* Interaction hint */}
        {!hoveredStar && !selectedStar && (
          <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
            <p className="text-slate-500 text-xs italic">Scroll to zoom | Drag to pan | Hover for category threads</p>
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="mt-4 text-center">
        <div className="inline-flex gap-5 bg-slate-900/60 backdrop-blur-sm px-5 py-2.5 rounded-full border border-indigo-500/20">
          <div>
            <span className="text-lg font-bold text-indigo-400">{allStars.length}</span>
            <span className="text-[10px] text-slate-500 ml-1 uppercase">Stars</span>
          </div>
          <div>
            <span className="text-lg font-bold text-slate-300">{arms.length}</span>
            <span className="text-[10px] text-slate-500 ml-1 uppercase">Days</span>
          </div>
          <div>
            <span className="text-lg font-bold text-purple-400">{Object.keys(categoryMap).length}</span>
            <span className="text-[10px] text-slate-500 ml-1 uppercase">Categories</span>
          </div>
        </div>
      </div>
    </div>
  );
};
