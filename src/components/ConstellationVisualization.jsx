import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Brain, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { formatDate } from '../utils/dateUtils.js';
import { StarDetailModal } from './StarDetailModal.jsx';
import { PlanetPathway } from './PlanetPathway.jsx';
import { StarNode, STAR_COLORS } from './StarShapes.jsx';
import '../styles/animations.css';

/* ── Seeded PRNG for deterministic background stars ── */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * ConstellationVisualization — Phase 2
 *
 * Upgrades over Phase 1:
 *   • StarNode component with category-shaped, multi-layer glowing stars
 *   • Pan / zoom via pointer events + mouse wheel
 *   • Zoom controls (+, −, Reset)
 *   • Seeded background star field (120 deterministic stars)
 *   • Category-colored nebula gradients, memory bridges, wormholes
 *   • Simplified sequential constellation connections (not full mesh)
 *   • Redesigned stats bar
 */
export const ConstellationVisualization = ({
  allCards,
  hoveredStar,
  setHoveredStar,
  selectedStar,
  setSelectedStar,
}) => {
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [hoveredTARS, setHoveredTARS] = useState(null);

  /* ── Pan / Zoom state ── */
  const [viewTransform, setViewTransform] = useState({ x: 0, y: 0, scale: 1 });
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  const MIN_ZOOM = 0.4;
  const MAX_ZOOM = 3;

  /* ── Pointer-based pan ── */
  const handlePointerDown = useCallback((e) => {
    if (e.target.closest('[data-interactive]')) return;
    isPanning.current = true;
    panStart.current = { x: e.clientX - viewTransform.x, y: e.clientY - viewTransform.y };
    containerRef.current?.setPointerCapture(e.pointerId);
  }, [viewTransform.x, viewTransform.y]);

  const handlePointerMove = useCallback((e) => {
    if (!isPanning.current) return;
    setViewTransform(prev => ({
      ...prev,
      x: e.clientX - panStart.current.x,
      y: e.clientY - panStart.current.y,
    }));
  }, []);

  const handlePointerUp = useCallback((e) => {
    isPanning.current = false;
    containerRef.current?.releasePointerCapture(e.pointerId);
  }, []);

  /* ── Wheel zoom (centered on cursor) ── */
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    setViewTransform(prev => {
      const newScale = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev.scale * delta));
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return { ...prev, scale: newScale };
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      return {
        scale: newScale,
        x: cx - (cx - prev.x) * (newScale / prev.scale),
        y: cy - (cy - prev.y) * (newScale / prev.scale),
      };
    });
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const zoomIn = () => setViewTransform(p => ({ ...p, scale: Math.min(MAX_ZOOM, p.scale * 1.25) }));
  const zoomOut = () => setViewTransform(p => ({ ...p, scale: Math.max(MIN_ZOOM, p.scale * 0.8) }));
  const zoomReset = () => setViewTransform({ x: 0, y: 0, scale: 1 });

  /* ── Empty state ── */
  if (allCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gradient-to-b from-slate-950 to-blue-950 rounded-xl p-12">
        <Brain className="w-20 h-20 text-slate-700 mb-4" />
        <p className="text-slate-400 text-lg font-bold">Your constellation is empty</p>
        <p className="text-slate-500 text-sm">Start documenting wins to build your cosmic brain</p>
      </div>
    );
  }

  const width = 1200;
  const height = 900;
  const padding = 120;

  /* ──────────────────────── Layout Memo ──────────────────────── */
  const memoizedLayout = useMemo(() => {
    const categoryStars = {};

    const constellations = allCards.map((card, cardIdx) => {
      const totalCards = allCards.length;
      const cols = Math.ceil(Math.sqrt(totalCards));
      const row = Math.floor(cardIdx / cols);
      const col = cardIdx % cols;

      const baseX = padding + col * ((width - 2 * padding) / Math.max(cols, 1));
      const baseY = padding + row * ((height - 2 * padding) / Math.max(Math.ceil(totalCards / cols), 1));

      const stars = card.wins.map((win, winIdx) => {
        const angle = (Math.PI * 2 * winIdx) / Math.max(card.wins.length, 1);
        const radius = 50 + (win.reflection ? 20 : 0);
        const categoryOffset = {
          Knowledge: { x: 30, y: -20 }, Tech: { x: -25, y: 20 },
          Fitness: { x: 25, y: 25 }, Social: { x: -30, y: -15 },
          Work: { x: 0, y: 30 }, Mindfulness: { x: -20, y: -25 },
        };
        const offset = categoryOffset[win.category] || { x: 0, y: 0 };

        const star = {
          x: baseX + Math.cos(angle) * radius + offset.x * 0.3,
          y: baseY + Math.sin(angle) * radius + offset.y * 0.3,
          win, cardDate: card.date, cardId: card.id,
          cardIdx, winIdx, category: win.category,
          hasReflection: !!win.reflection,
          reflectionStatus: win.reflection?.status || null,
          hasGoal: !!win.goal, goalData: win.goal || null,
        };

        if (!categoryStars[win.category]) categoryStars[win.category] = [];
        categoryStars[win.category].push(star);
        return star;
      });

      return { cardId: card.id, date: card.date, centerX: baseX, centerY: baseY, stars, cardIdx };
    });

    /* Memory bridges */
    const memoryBridges = [];
    constellations.forEach((c, idx) => {
      if (idx >= constellations.length - 1) return;
      const next = constellations[idx + 1];
      c.stars.forEach(s1 => {
        next.stars.forEach(s2 => {
          if (s1.category === s2.category) {
            memoryBridges.push({ from: s1, to: s2, category: s1.category, strength: s1.hasReflection || s2.hasReflection ? 1 : 0.5 });
          }
        });
      });
    });

    /* Wormholes */
    const wormholes = [];
    Object.entries(categoryStars).forEach(([cat, stars]) => {
      stars.forEach((s1, i) => {
        stars.slice(i + 1).forEach(s2 => {
          if (Math.abs(s1.cardIdx - s2.cardIdx) >= 2) {
            wormholes.push({ from: s1, to: s2, category: cat, distance: Math.abs(s1.cardIdx - s2.cardIdx) });
          }
        });
      });
    });

    /* Planets & goal groups */
    const planets = [];
    const goalGroups = {};
    const goalDateMap = {};
    constellations.forEach(c => c.stars.forEach(star => {
      if (!star.hasGoal) return;
      const key = `${star.goalData.text}|${new Date(star.cardDate).toDateString()}`;
      if (!goalDateMap[key]) goalDateMap[key] = [];
      goalDateMap[key].push(star);
    }));

    Object.entries(goalDateMap).forEach(([goalKey, starsArr]) => {
      const [goalText] = goalKey.split('|');
      const cx = starsArr.reduce((s, v) => s + v.x, 0) / starsArr.length;
      const cy = starsArr.reduce((s, v) => s + v.y, 0) / starsArr.length;
      const maxDist = Math.max(...starsArr.map(s => Math.hypot(s.x - cx, s.y - cy)));
      const ellipseA = maxDist + 20;
      const ellipseB = ellipseA * 0.7;
      const orbitAngle = (Date.now() / 3000) % (Math.PI * 2);

      const planet = {
        x: cx + ellipseA * Math.cos(orbitAngle),
        y: cy + ellipseB * Math.sin(orbitAngle),
        centerX: cx, centerY: cy, ellipseA, ellipseB,
        goalText, goalData: starsArr[0].goalData,
        category: starsArr[0].category, date: starsArr[0].cardDate,
      };
      planets.push(planet);
      if (!goalGroups[goalText]) goalGroups[goalText] = [];
      goalGroups[goalText].push(planet);
    });

    /* Curved pathway generator */
    const generateCurvedPath = (planetGroup) => {
      if (planetGroup.length < 2) return null;
      const sorted = [...planetGroup].sort((a, b) => new Date(a.date) - new Date(b.date));
      let pathD = `M ${sorted[0].x} ${sorted[0].y}`;
      const segments = [];
      for (let i = 0; i < sorted.length - 1; i++) {
        const cur = sorted[i], nxt = sorted[i + 1];
        const mx = (cur.x + nxt.x) / 2, my = (cur.y + nxt.y) / 2;
        segments.push({ start: cur, cp1: { x: mx, y: my - 50 }, cp2: { x: mx, y: my + 50 }, end: nxt });
        pathD += ` C ${mx} ${my - 50}, ${mx} ${my + 50}, ${nxt.x} ${nxt.y}`;
      }
      const mid = segments[Math.floor(segments.length / 2)];
      const t = 0.5, mt = 0.5;
      const bz = (comp) =>
        mt ** 3 * mid.start[comp] + 3 * mt ** 2 * t * mid.cp1[comp] +
        3 * mt * t ** 2 * mid.cp2[comp] + t ** 3 * mid.end[comp];
      return { pathD, sortedPlanets: sorted, tarsMidpoint: { x: bz('x'), y: bz('y') } };
    };

    /* Background stars (seeded) */
    const rng = seededRandom(42);
    const bgStars = Array.from({ length: 120 }, (_, i) => ({
      x: rng() * width,
      y: rng() * height,
      r: 0.5 + rng() * 1.5,
      opacity: 0.15 + rng() * 0.45,
      delay: rng() * 5,
    }));

    return { categoryStars, constellations, memoryBridges, wormholes, planets, goalGroups, generateCurvedPath, bgStars };
  }, [allCards, width, height, padding]);

  const { categoryStars, constellations, memoryBridges, wormholes, planets, goalGroups, generateCurvedPath, bgStars } = memoizedLayout;

  /* ── hover throttle ── */
  const lastHoverCall = useRef(0);
  const setHoveredThrottled = (star) => {
    const now = Date.now();
    if (now - lastHoverCall.current > 40) { setHoveredStar(star); lastHoverCall.current = now; }
  };

  /* ──────────────────────── Render ──────────────────────── */
  return (
    <div className="w-full bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 rounded-xl relative overflow-hidden select-none"
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ touchAction: 'none' }}
    >
      {/* ── Zoom controls ── */}
      <div className="absolute top-4 right-4 z-20 flex flex-col gap-2">
        <button onClick={zoomIn} className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-600/50 text-slate-300 hover:bg-slate-700 flex items-center justify-center backdrop-blur-sm transition-colors" title="Zoom in">
          <ZoomIn className="w-4 h-4" />
        </button>
        <button onClick={zoomOut} className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-600/50 text-slate-300 hover:bg-slate-700 flex items-center justify-center backdrop-blur-sm transition-colors" title="Zoom out">
          <ZoomOut className="w-4 h-4" />
        </button>
        <button onClick={zoomReset} className="w-9 h-9 rounded-lg bg-slate-800/80 border border-slate-600/50 text-slate-300 hover:bg-slate-700 flex items-center justify-center backdrop-blur-sm transition-colors" title="Reset view">
          <Maximize2 className="w-4 h-4" />
        </button>
        <div className="text-center text-[10px] text-slate-500 font-mono">{Math.round(viewTransform.scale * 100)}%</div>
      </div>

      {/* ── SVG canvas ── */}
      <svg width={width} height={height} className="mx-auto stellar-canvas"
        style={{ transform: `translate(${viewTransform.x}px, ${viewTransform.y}px) scale(${viewTransform.scale})`, transformOrigin: '0 0' }}
      >
        <defs>
          {/* Glow filters */}
          <filter id="glow-soft"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="glow-medium"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="glow-intense"><feGaussianBlur stdDeviation="8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>

          {/* Category nebula gradients */}
          {Object.entries(STAR_COLORS).map(([cat, { glow }]) => (
            <radialGradient key={cat} id={`nebula-${cat}`}>
              <stop offset="0%" stopColor={glow} stopOpacity="0.25" />
              <stop offset="60%" stopColor={glow} stopOpacity="0.08" />
              <stop offset="100%" stopColor={glow} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* ── Layer 0: Seeded background stars ── */}
        {bgStars.map((s, i) => (
          <circle key={`bg-${i}`} cx={s.x} cy={s.y} r={s.r}
            fill="white" opacity={s.opacity}
            className="bg-star-twinkle"
            style={{ animationDelay: `${s.delay}s` }}
          />
        ))}

        {/* ── Layer 1: Category nebulae ── */}
        {Object.entries(categoryStars).map(([category, stars]) => {
          if (stars.length < 2) return null;
          return stars.map((star, idx) => (
            <circle key={`neb-${category}-${idx}`} cx={star.x} cy={star.y} r={90}
              fill={`url(#nebula-${category})`}
              className="stellar-nebula"
              style={{ animationDelay: `${idx * 0.8}s` }}
            />
          ));
        })}

        {/* ── Layer 2: Wormhole portals ── */}
        {wormholes.map((wh, idx) => {
          const colors = STAR_COLORS[wh.category] || STAR_COLORS.Other;
          const mx = (wh.from.x + wh.to.x) / 2, my = (wh.from.y + wh.to.y) / 2;
          return (
            <g key={`wh-${idx}`} opacity="0.35">
              <circle cx={wh.from.x} cy={wh.from.y} r={14} fill="none" stroke={colors.primary} strokeWidth="1.5" opacity="0.5" className="stellar-breathe" />
              <circle cx={wh.to.x} cy={wh.to.y} r={14} fill="none" stroke={colors.primary} strokeWidth="1.5" opacity="0.5" className="stellar-breathe" style={{ animationDelay: '0.5s' }} />
              <path d={`M ${wh.from.x} ${wh.from.y} Q ${mx} ${my - 50} ${wh.to.x} ${wh.to.y}`}
                fill="none" stroke={colors.glow} strokeWidth="1" opacity="0.25" strokeDasharray="5,5" />
            </g>
          );
        })}

        {/* ── Layer 3: Memory bridges (category-colored) ── */}
        {memoryBridges.map((br, idx) => {
          const colors = STAR_COLORS[br.category] || STAR_COLORS.Other;
          return (
            <line key={`br-${idx}`}
              x1={br.from.x} y1={br.from.y} x2={br.to.x} y2={br.to.y}
              stroke={colors.primary} strokeWidth={br.strength * 2 + 0.5}
              opacity={br.strength * 0.35} filter="url(#glow-soft)"
            />
          );
        })}

        {/* ── Layer 4: Constellations ── */}
        {constellations.map((constellation) => (
          <g key={constellation.cardId}>
            {/* Date label */}
            <text x={constellation.centerX} y={constellation.centerY - 80}
              textAnchor="middle" fill="#94a3b8" fontSize="10" fontWeight="600" opacity="0.6">
              {formatDate(constellation.date)}
            </text>

            {/* Sequential connections (cleaner than full mesh) */}
            {constellation.stars.map((star, idx) => {
              if (idx === 0) return null;
              const prev = constellation.stars[idx - 1];
              const colors = STAR_COLORS[star.category] || STAR_COLORS.Other;
              return (
                <line key={`conn-${constellation.cardId}-${idx}`}
                  x1={prev.x} y1={prev.y} x2={star.x} y2={star.y}
                  stroke={colors.primary} strokeWidth="0.8" opacity="0.2"
                />
              );
            })}

            {/* StarNode for each win */}
            {constellation.stars.map((star, idx) => {
              const isHovered = hoveredStar && hoveredStar.category === star.category;
              const isActive = hoveredStar && hoveredStar.cardId === star.cardId && hoveredStar.winIdx === star.winIdx;
              return (
                <g key={`star-${constellation.cardId}-${idx}`} data-interactive="true">
                  <StarNode
                    x={star.x} y={star.y}
                    category={star.category}
                    size={star.hasReflection ? 8 : 6}
                    hasReflection={star.hasReflection}
                    reflectionStatus={star.reflectionStatus}
                    isHovered={isHovered}
                    isActive={isActive}
                    onClick={() => setSelectedStar(star)}
                    onMouseEnter={() => setHoveredThrottled(star)}
                    onMouseLeave={() => setHoveredStar(null)}
                    label={star.win.text}
                    animDelay={idx * 0.4 + constellation.cardIdx * 0.2}
                  />
                </g>
              );
            })}
          </g>
        ))}

        {/* ── Layer 5: Quantum entanglement on hover ── */}
        {hoveredStar && categoryStars[hoveredStar.category]?.map((star, idx) => {
          if (star.cardId === hoveredStar.cardId && star.winIdx === hoveredStar.winIdx) return null;
          const colors = STAR_COLORS[hoveredStar.category] || STAR_COLORS.Other;
          return (
            <line key={`ent-${idx}`}
              x1={hoveredStar.x} y1={hoveredStar.y} x2={star.x} y2={star.y}
              stroke={colors.accent} strokeWidth="1.5" opacity="0.5"
              filter="url(#glow-soft)" strokeDasharray="4,4"
              className="stellar-connection-reveal"
            />
          );
        })}

        {/* ── Layer 6: Timeline spine ── */}
        {constellations.map((c, idx) => {
          if (idx >= constellations.length - 1) return null;
          const next = constellations[idx + 1];
          return (
            <line key={`tl-${idx}`}
              x1={c.centerX} y1={c.centerY} x2={next.centerX} y2={next.centerY}
              stroke="#334155" strokeWidth="0.5" opacity="0.2" strokeDasharray="3,3" />
          );
        })}

        {/* ── Layer 7: Planet pathways + TARS ── */}
        {Object.entries(goalGroups).map(([goalText, pg]) => {
          const pathResult = generateCurvedPath(pg);
          if (!pathResult) return null;
          const { pathD, sortedPlanets, tarsMidpoint } = pathResult;
          const isH = hoveredPlanet && hoveredPlanet.goalText === goalText;
          return (
            <PlanetPathway key={`pw-${goalText}`}
              goalText={goalText} sortedPlanets={sortedPlanets}
              pathD={pathD} tarsMidpoint={tarsMidpoint}
              isHovered={isH} hoveredTARS={hoveredTARS}
              onPlanetHover={() => setHoveredPlanet({ goalText, goalData: pg[0].goalData })}
              onPlanetLeave={() => setHoveredPlanet(null)}
              onTARSHover={() => setHoveredTARS(goalText)}
              onTARSLeave={() => setHoveredTARS(null)}
              goalData={pg[0].goalData}
            />
          );
        })}

        {/* ── Layer 8: Planets with elliptical orbits ── */}
        {planets.map((planet, idx) => {
          const isH = hoveredPlanet && hoveredPlanet.goalText === planet.goalText;
          const colors = STAR_COLORS[planet.category] || STAR_COLORS.Other;
          return (
            <g key={`planet-${idx}`} data-interactive="true">
              <ellipse cx={planet.centerX} cy={planet.centerY} rx={planet.ellipseA} ry={planet.ellipseB}
                fill="none" stroke={isH ? colors.primary : '#4b5563'}
                strokeWidth={isH ? '2' : '1'} opacity={isH ? '0.6' : '0.25'}
                strokeDasharray="4,4" className="stellar-orbit" style={{ animationDuration: '40s' }} />
              <circle cx={planet.x} cy={planet.y} r={isH ? 3 : 2}
                fill={colors.primary} opacity={isH ? 0.95 : 0.8}
                style={{ cursor: 'pointer', transition: 'all 0.3s ease' }}
                onMouseEnter={() => setHoveredPlanet({ goalText: planet.goalText, goalData: planet.goalData })}
                onMouseLeave={() => setHoveredPlanet(null)} />
              {isH && <circle cx={planet.x} cy={planet.y} r={7} fill="none"
                stroke={colors.accent} strokeWidth="1" opacity="0.4" className="stellar-breathe" />}
            </g>
          );
        })}
      </svg>

      {/* ── Interaction hint ── */}
      {!hoveredStar && !selectedStar && !hoveredPlanet && !hoveredTARS && (
        <div className="absolute bottom-28 left-0 right-0 text-center pointer-events-none">
          <p className="text-slate-500 text-xs italic">Scroll to zoom | Drag to pan | Hover stars for connections</p>
        </div>
      )}

      {/* ── Planet info panel ── */}
      {hoveredPlanet && (
        <div className="absolute bottom-28 left-0 right-0 text-center pointer-events-none">
          <div className="inline-block bg-slate-900/80 backdrop-blur-sm px-6 py-3 rounded-lg border border-green-500/40">
            <div className="text-green-400 font-bold text-sm mb-1">{hoveredPlanet.goalText}</div>
            <div className="text-slate-400 text-xs">
              {goalGroups[hoveredPlanet.goalText]?.length || 0} wins tracking this goal
              {hoveredPlanet.goalData?.deadline && (
                <span className="ml-2">Target: {new Date(hoveredPlanet.goalData.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Stats bar ── */}
      <div className="py-4 text-center relative z-10">
        <div className="inline-flex gap-6 bg-slate-900/60 backdrop-blur-sm px-6 py-3 rounded-full border border-slate-700/50">
          <div>
            <div className="text-xl font-bold text-blue-400">{allCards.reduce((s, c) => s + c.wins.length, 0)}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Stars</div>
          </div>
          <div>
            <div className="text-xl font-bold text-purple-400">{allCards.reduce((s, c) => s + c.wins.filter(w => w.reflection).length, 0)}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Reflected</div>
          </div>
          <div>
            <div className="text-xl font-bold text-slate-300">{allCards.length}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Days</div>
          </div>
          <div>
            <div className="text-xl font-bold text-green-400">{memoryBridges.length}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Bridges</div>
          </div>
          <div>
            <div className="text-xl font-bold text-cyan-400">{Object.keys(goalGroups).length}</div>
            <div className="text-[10px] text-slate-500 uppercase tracking-wider">Goals</div>
          </div>
        </div>
      </div>

      {/* ── Star Detail Modal ── */}
      <StarDetailModal
        selectedStar={selectedStar}
        categoryStars={categoryStars}
        onClose={() => setSelectedStar(null)}
        onStarClick={setSelectedStar}
      />
    </div>
  );
};
