import React, { useState, useMemo, useRef, useCallback } from 'react';
import { Map, ZoomIn, ZoomOut, X, Sparkles, Target, ArrowLeft } from 'lucide-react';
import { formatDate } from '../utils/dateUtils.js';
import { STAR_COLORS } from './StarShapes.jsx';

/**
 * AtlasConstellationVisualization — "Atlas" theme
 *
 * A zoomable star map with two levels:
 *   MACRO — Each day rendered as a compact mini-constellation glyph on a grid.
 *           Memory bridges + goal pathways thread between day glyphs.
 *   MICRO — Click a day to expand it: left = full single-day constellation,
 *           right = structured win list with reflections & goals.
 *
 * Props: allCards, hoveredStar, setHoveredStar, selectedStar, setSelectedStar
 */

/* ── Seeded PRNG ── */
function seededRandom(seed) {
  let s = seed;
  return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
}

/* ── Category colors for the classic green/orange/blue palette ── */
const CLASSIC_COLORS = {
  regular: '#22c55e',
  reflected: '#f97316',
  goal: '#3b82f6',
};

/* ── Nebula palette ── */
const NEBULA_PALETTE = {
  Knowledge: '#8b5cf6', Tech: '#3b82f6', Fitness: '#10b981',
  Social: '#ec4899', Work: '#f59e0b', Mindfulness: '#14b8a6',
  Creative: '#f43f5e', Goals: '#06b6d4',
};

export function AtlasConstellationVisualization({
  allCards,
  hoveredStar,
  setHoveredStar,
  selectedStar,
  setSelectedStar,
}) {
  const [selectedDay, setSelectedDay] = useState(null);
  const [hoveredDay, setHoveredDay] = useState(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const isPanning = useRef(false);
  const panStart = useRef({ x: 0, y: 0 });

  /* ═══════════════════════════════════════════
     MACRO LEVEL — Grid of day glyphs
     ═══════════════════════════════════════════ */

  const macroData = useMemo(() => {
    if (allCards.length === 0) return { dayGlyphs: [], bridges: [], goalPaths: {}, width: 800, height: 500, cols: 1 };

    const cardCount = allCards.length;
    const cols = Math.min(Math.ceil(Math.sqrt(cardCount * 1.5)), 14);
    const rows = Math.ceil(cardCount / cols);
    const cellW = 80;
    const cellH = 90;
    const padX = 60;
    const padY = 50;
    const width = Math.max(800, cols * cellW + padX * 2);
    const height = Math.max(500, rows * cellH + padY * 2);

    // Build day glyphs
    const dayGlyphs = allCards.map((card, idx) => {
      const row = Math.floor(idx / cols);
      const col = idx % cols;
      const cx = padX + col * cellW + cellW / 2;
      const cy = padY + row * cellH + cellH / 2;

      const wins = card.wins || [];
      const regularCount = wins.filter(w => !w.reflection && !w.goal).length;
      const reflectedCount = wins.filter(w => w.reflection).length;
      const goalCount = wins.filter(w => w.goal).length;
      const total = wins.length;

      // Categories present
      const categories = [...new Set(wins.map(w => w.category))];

      // Mini constellation: place up to 5 representative dots in a small circle
      const miniStars = wins.slice(0, 5).map((win, i) => {
        const angle = (Math.PI * 2 * i) / Math.min(wins.length, 5) - Math.PI / 2;
        const r = 12;
        return {
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          color: win.goal ? CLASSIC_COLORS.goal : win.reflection ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular,
          category: win.category,
        };
      });

      // Connections between adjacent mini stars
      const miniConnections = [];
      for (let i = 0; i < miniStars.length; i++) {
        const next = (i + 1) % miniStars.length;
        if (miniStars.length > 1) {
          miniConnections.push({ from: miniStars[i], to: miniStars[next] });
        }
      }

      return {
        cardId: card.id, date: card.date, cx, cy, idx,
        wins, total, regularCount, reflectedCount, goalCount,
        categories, miniStars, miniConnections, card,
      };
    });

    // Memory bridges — same categories between adjacent days
    const bridges = [];
    for (let i = 0; i < dayGlyphs.length - 1; i++) {
      const d1 = dayGlyphs[i];
      const d2 = dayGlyphs[i + 1];
      const shared = d1.categories.filter(c => d2.categories.includes(c));
      if (shared.length > 0) {
        bridges.push({
          from: d1, to: d2,
          strength: Math.min(shared.length / 3, 1),
          sharedCategories: shared,
        });
      }
    }

    // Goal pathways — thread through days sharing the same goal
    const goalPaths = {};
    dayGlyphs.forEach(dg => {
      dg.wins.forEach(win => {
        if (win.goal) {
          const gText = win.goal.text;
          if (!goalPaths[gText]) goalPaths[gText] = [];
          if (!goalPaths[gText].find(d => d.cardId === dg.cardId)) {
            goalPaths[gText].push(dg);
          }
        }
      });
    });

    return { dayGlyphs, bridges, goalPaths, width, height, cols };
  }, [allCards]);

  /* ── Pan/Zoom handlers ── */
  const handlePointerDown = useCallback((e) => {
    isPanning.current = true;
    panStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [pan]);

  const handlePointerMove = useCallback((e) => {
    if (!isPanning.current) return;
    setPan({ x: e.clientX - panStart.current.x, y: e.clientY - panStart.current.y });
  }, []);

  const handlePointerUp = useCallback(() => { isPanning.current = false; }, []);

  const handleWheel = useCallback((e) => {
    e.preventDefault();
    setZoom(z => Math.max(0.3, Math.min(3, z - e.deltaY * 0.001)));
  }, []);

  /* ═══════════════════════════════════════════
     MICRO LEVEL — Expanded day detail
     ═══════════════════════════════════════════ */

  const expandedDay = useMemo(() => {
    if (!selectedDay) return null;
    const card = allCards.find(c => c.id === selectedDay);
    if (!card) return null;

    const wins = card.wins || [];
    const rng = seededRandom(card.id.charCodeAt(card.id.length - 1) * 137);

    // Full constellation for this day
    const constellationR = 100;
    const stars = wins.map((win, i) => {
      const angle = (Math.PI * 2 * i) / wins.length - Math.PI / 2;
      const jitter = (rng() - 0.5) * 15;
      const r = constellationR + jitter;
      return {
        x: 160 + Math.cos(angle) * r,
        y: 160 + Math.sin(angle) * r,
        win, winIdx: i,
        color: win.goal ? CLASSIC_COLORS.goal : win.reflection ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular,
        category: win.category,
        hasReflection: !!win.reflection,
        isGoalWin: !!win.goal,
      };
    });

    // Sequential connections
    const connections = [];
    for (let i = 0; i < stars.length; i++) {
      const next = (i + 1) % stars.length;
      if (stars.length > 1) {
        connections.push({ from: stars[i], to: stars[next] });
      }
    }

    // Cross-connections for same category
    const catConnections = [];
    for (let i = 0; i < stars.length; i++) {
      for (let j = i + 2; j < stars.length; j++) {
        if (stars[i].category === stars[j].category) {
          catConnections.push({ from: stars[i], to: stars[j] });
        }
      }
    }

    return { card, wins, stars, connections, catConnections };
  }, [selectedDay, allCards]);

  /* ═══════════════════════════════════════════
     EMPTY STATE
     ═══════════════════════════════════════════ */
  if (allCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gradient-to-b from-slate-950 to-blue-950 rounded-xl p-12">
        <Map className="w-20 h-20 text-slate-700 mb-4" />
        <p className="text-slate-400 text-lg font-bold">Your atlas is empty</p>
        <p className="text-slate-500 text-sm">Generate data from Settings → Dev Tools</p>
      </div>
    );
  }

  /* ═══════════════════════════════════════════
     RENDER — MICRO (day expanded)
     ═══════════════════════════════════════════ */
  if (selectedDay && expandedDay) {
    return (
      <div className="w-full bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 rounded-xl relative">
        {/* Back button */}
        <button
          onClick={() => { setSelectedDay(null); setSelectedStar(null); }}
          className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3 py-2 bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white rounded-lg border border-slate-600/50 transition-all text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Atlas
        </button>

        {/* Date badge */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 px-4 py-2 bg-slate-800/80 rounded-lg border border-green-500/30">
          <span className="text-green-400 font-bold text-sm">{formatDate(expandedDay.card.date)}</span>
          <span className="text-slate-500 text-xs ml-2">·</span>
          <span className="text-slate-400 text-xs ml-2">{expandedDay.wins.length} wins</span>
        </div>

        {/* Split view */}
        <div className="flex gap-0 min-h-[520px]">
          {/* LEFT — Constellation */}
          <div className="flex-1 p-4 pt-16 relative">
            <svg width="320" height="320" viewBox="0 0 320 320" className="mx-auto">
              <defs>
                <filter id="atlas-glow-g"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                <filter id="atlas-glow-o"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
                <filter id="atlas-glow-b"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>

              {/* Background stars */}
              {Array.from({ length: 40 }, (_, i) => {
                const rng = seededRandom(i * 31 + 7);
                return <circle key={i} cx={rng() * 320} cy={rng() * 320} r={0.5 + rng() * 1} fill="white" opacity={0.1 + rng() * 0.2} />;
              })}

              {/* Center glow */}
              <circle cx="160" cy="160" r="30" fill={CLASSIC_COLORS.regular} opacity="0.05" />
              <circle cx="160" cy="160" r="6" fill={CLASSIC_COLORS.regular} opacity="0.3" filter="url(#atlas-glow-g)" />

              {/* Category cross-connections (faint) */}
              {expandedDay.catConnections.map((conn, i) => (
                <line key={`cc-${i}`}
                  x1={conn.from.x} y1={conn.from.y} x2={conn.to.x} y2={conn.to.y}
                  stroke={NEBULA_PALETTE[conn.from.category] || '#22c55e'}
                  strokeWidth="0.5" opacity="0.15" strokeDasharray="4,4"
                />
              ))}

              {/* Sequential connections */}
              {expandedDay.connections.map((conn, i) => (
                <line key={`sc-${i}`}
                  x1={conn.from.x} y1={conn.from.y} x2={conn.to.x} y2={conn.to.y}
                  stroke={conn.from.hasReflection || conn.to.hasReflection ? CLASSIC_COLORS.reflected : conn.from.isGoalWin || conn.to.isGoalWin ? CLASSIC_COLORS.goal : CLASSIC_COLORS.regular}
                  strokeWidth="1" opacity="0.3"
                />
              ))}

              {/* Spoke lines from center */}
              {expandedDay.stars.map((star, i) => (
                <line key={`spoke-${i}`}
                  x1="160" y1="160" x2={star.x} y2={star.y}
                  stroke={star.color} strokeWidth="0.5" opacity="0.1"
                />
              ))}

              {/* Stars */}
              {expandedDay.stars.map((star, i) => {
                const isHovered = selectedStar === i;
                const size = star.isGoalWin ? 8 : star.hasReflection ? 7 : 5;
                const filter = star.isGoalWin ? 'url(#atlas-glow-b)' : star.hasReflection ? 'url(#atlas-glow-o)' : 'url(#atlas-glow-g)';

                return (
                  <g key={i} className="cursor-pointer"
                    onClick={() => setSelectedStar(selectedStar === i ? null : i)}
                  >
                    {/* Ambient glow */}
                    <circle cx={star.x} cy={star.y} r={size + 6} fill={star.color} opacity={isHovered ? 0.2 : 0.06} />

                    {/* Reflection ring */}
                    {star.hasReflection && (
                      <circle cx={star.x} cy={star.y} r={size + 4} fill="none"
                        stroke={CLASSIC_COLORS.reflected} strokeWidth="1" opacity="0.4"
                        className="animate-pulse" style={{ animationDuration: '3s' }}
                      />
                    )}

                    {/* Goal quasar jets */}
                    {star.isGoalWin && (
                      <>
                        <line x1={star.x} y1={star.y - size - 8} x2={star.x} y2={star.y - size - 2}
                          stroke={CLASSIC_COLORS.goal} strokeWidth="1.5" opacity="0.6" />
                        <line x1={star.x} y1={star.y + size + 2} x2={star.x} y2={star.y + size + 8}
                          stroke={CLASSIC_COLORS.goal} strokeWidth="1.5" opacity="0.6" />
                        <circle cx={star.x} cy={star.y} r={size + 3} fill={CLASSIC_COLORS.goal} opacity="0.15"
                          className="animate-pulse" style={{ animationDuration: '2s' }} />
                      </>
                    )}

                    {/* The star */}
                    <circle cx={star.x} cy={star.y} r={isHovered ? size + 2 : size}
                      fill={star.color} filter={filter}
                      style={{ transition: 'all 0.2s ease' }}
                    />
                    <circle cx={star.x} cy={star.y} r={size * 0.35} fill="white" opacity="0.7" />

                    {/* Category label on hover */}
                    {isHovered && (
                      <text x={star.x} y={star.y - size - 10} textAnchor="middle"
                        fill={star.color} fontSize="8" fontWeight="bold" opacity="0.8">
                        {star.category}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Mini legend */}
            <div className="flex gap-4 justify-center mt-2">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500" style={{ boxShadow: '0 0 4px #22c55e' }} />
                <span className="text-xs text-slate-500">Win</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-orange-500" style={{ boxShadow: '0 0 4px #f97316' }} />
                <span className="text-xs text-slate-500">Reflected</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-blue-500" style={{ boxShadow: '0 0 4px #3b82f6' }} />
                <span className="text-xs text-slate-500">Goal</span>
              </div>
            </div>
          </div>

          {/* RIGHT — Win list */}
          <div className="flex-1 p-4 pt-16 border-l border-slate-700/30 overflow-y-auto max-h-[520px]">
            <div className="space-y-2">
              {expandedDay.wins.map((win, i) => {
                const isActive = selectedStar === i;
                const borderColor = win.goal ? 'border-blue-500/40' : win.reflection ? 'border-orange-500/40' : 'border-green-500/40';
                const bgColor = isActive
                  ? (win.goal ? 'bg-blue-500/10' : win.reflection ? 'bg-orange-500/10' : 'bg-green-500/10')
                  : 'bg-slate-800/40';

                return (
                  <div
                    key={i}
                    onClick={() => setSelectedStar(selectedStar === i ? null : i)}
                    className={`p-3 rounded-lg border ${borderColor} ${bgColor} cursor-pointer transition-all hover:bg-slate-700/40`}
                    style={isActive ? { boxShadow: `0 0 12px ${win.goal ? 'rgba(59,130,246,0.2)' : win.reflection ? 'rgba(249,115,22,0.2)' : 'rgba(34,197,94,0.2)'}` } : {}}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          background: win.goal ? CLASSIC_COLORS.goal : win.reflection ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular,
                          boxShadow: `0 0 4px ${win.goal ? CLASSIC_COLORS.goal : win.reflection ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular}`,
                        }}
                      />
                      <span className="text-xs px-2 py-0.5 bg-slate-700/50 text-slate-400 rounded-full">{win.category}</span>
                      {win.goal && <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full font-bold">⚡ Quasar</span>}
                    </div>

                    <p className="text-sm text-slate-200 font-medium">{win.text}</p>

                    {win.goal && (
                      <div className="mt-2 p-2 bg-blue-500/5 rounded border border-blue-500/20">
                        <div className="flex items-center gap-1">
                          <Target className="w-3 h-3 text-blue-400" />
                          <span className="text-xs text-blue-400 font-medium">{win.goal.text}</span>
                        </div>
                      </div>
                    )}

                    {win.reflection && (
                      <div className="mt-2 p-2 bg-orange-500/5 rounded border border-orange-500/20">
                        <p className="text-xs text-orange-300/80 italic">"{win.reflection.text}"</p>
                        <span className={`text-xs mt-1 inline-block px-2 py-0.5 rounded-full ${
                          win.reflection.status === 'complete' ? 'bg-green-500/20 text-green-400' :
                          win.reflection.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-slate-600/30 text-slate-400'
                        }`}>
                          {win.reflection.status === 'complete' ? '✓ Done' : win.reflection.status === 'in_progress' ? '◐ WIP' : '○ Open'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ═══════════════════════════════════════════
     RENDER — MACRO (atlas grid)
     ═══════════════════════════════════════════ */
  const { dayGlyphs, bridges, goalPaths, width, height } = macroData;

  return (
    <div className="w-full overflow-hidden bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 rounded-xl p-2 relative">
      {/* Background twinkle */}
      <div className="absolute inset-0 overflow-hidden rounded-xl opacity-20">
        {Array.from({ length: 60 }, (_, i) => (
          <div key={i} className="absolute w-0.5 h-0.5 bg-white rounded-full animate-pulse"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i * 0.4) % 4}s` }}
          />
        ))}
      </div>

      {/* Zoom controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-slate-800/80 rounded-lg p-1 border border-slate-700/50">
        <button onClick={() => setZoom(z => Math.min(3, z + 0.2))}
          className="w-7 h-7 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-600/50 rounded transition-colors">
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs text-slate-400 min-w-[36px] text-center font-mono">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom(z => Math.max(0.3, z - 0.2))}
          className="w-7 h-7 flex items-center justify-center text-slate-300 hover:text-white hover:bg-slate-600/50 rounded transition-colors">
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
          className="px-2 h-7 flex items-center justify-center text-slate-400 hover:text-white hover:bg-slate-600/50 rounded transition-colors text-xs">
          Reset
        </button>
      </div>

      {/* Instruction hint */}
      <div className="absolute top-3 left-3 z-20 px-3 py-1.5 bg-slate-800/60 rounded-lg border border-slate-700/30">
        <span className="text-xs text-slate-500">Click a day to explore · Scroll to zoom · Drag to pan</span>
      </div>

      <svg
        width="100%" height={Math.min(height * zoom + 40, 600)}
        viewBox={`0 0 ${width} ${height}`}
        className="relative z-10"
        style={{ cursor: isPanning.current ? 'grabbing' : 'grab' }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onWheel={handleWheel}
      >
        <g transform={`translate(${pan.x / zoom}, ${pan.y / zoom}) scale(${zoom})`}>
          <defs>
            <filter id="glyph-glow-g"><feGaussianBlur stdDeviation="2" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glyph-glow-o"><feGaussianBlur stdDeviation="2.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
            <filter id="glyph-glow-b"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          </defs>

          {/* ── Goal pathways ── */}
          {Object.entries(goalPaths).map(([goalText, days]) => {
            if (days.length < 2) return null;
            const sorted = [...days].sort((a, b) => a.idx - b.idx);
            const pathPoints = sorted.map(d => `${d.cx},${d.cy}`);
            const pathD = `M ${pathPoints[0]}` + sorted.slice(1).map((d, i) => {
              const prev = sorted[i];
              const mx = (prev.cx + d.cx) / 2;
              const my = Math.min(prev.cy, d.cy) - 20;
              return ` Q ${mx} ${my}, ${d.cx} ${d.cy}`;
            }).join('');

            return (
              <g key={`gp-${goalText}`} opacity="0.5">
                <path d={pathD} fill="none" stroke={CLASSIC_COLORS.goal} strokeWidth="1.5"
                  strokeDasharray="6,6" strokeLinecap="round">
                  <animate attributeName="stroke-dashoffset" from="0" to="12" dur="1.5s" repeatCount="indefinite" />
                </path>
                {/* Goal label at midpoint */}
                {sorted.length >= 2 && (
                  <text
                    x={(sorted[0].cx + sorted[sorted.length - 1].cx) / 2}
                    y={Math.min(sorted[0].cy, sorted[sorted.length - 1].cy) - 28}
                    textAnchor="middle" fill={CLASSIC_COLORS.goal} fontSize="7" fontWeight="bold" opacity="0.6"
                  >
                    🎯 {goalText.length > 25 ? goalText.substring(0, 25) + '…' : goalText}
                  </text>
                )}
              </g>
            );
          })}

          {/* ── Memory bridges between adjacent days ── */}
          {bridges.map((bridge, i) => (
            <line key={`mb-${i}`}
              x1={bridge.from.cx} y1={bridge.from.cy}
              x2={bridge.to.cx} y2={bridge.to.cy}
              stroke={CLASSIC_COLORS.regular} strokeWidth={0.8 + bridge.strength}
              opacity={0.08 + bridge.strength * 0.12}
              filter="url(#glyph-glow-g)"
            />
          ))}

          {/* ── Day glyphs ── */}
          {dayGlyphs.map((dg) => {
            const isHovered = hoveredDay === dg.cardId;
            const glyphScale = isHovered ? 1.15 : 1;

            return (
              <g key={dg.cardId}
                onMouseEnter={() => setHoveredDay(dg.cardId)}
                onMouseLeave={() => setHoveredDay(null)}
                onClick={() => { setSelectedDay(dg.cardId); setSelectedStar(null); }}
                style={{ cursor: 'pointer' }}
              >
                {/* Hover highlight */}
                {isHovered && (
                  <circle cx={dg.cx} cy={dg.cy} r="32" fill={CLASSIC_COLORS.regular} opacity="0.06" filter="url(#glyph-glow-g)" />
                )}

                {/* Outer ring — shows total win count by radius */}
                <circle cx={dg.cx} cy={dg.cy} r={20 + Math.min(dg.total * 1.5, 12)}
                  fill="none"
                  stroke={dg.goalCount > 0 ? CLASSIC_COLORS.goal : dg.reflectedCount > 0 ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular}
                  strokeWidth={isHovered ? 1.5 : 0.8}
                  opacity={isHovered ? 0.5 : 0.15}
                  strokeDasharray={dg.goalCount > 0 ? '3,3' : 'none'}
                  style={{ transition: 'all 0.2s ease' }}
                />

                {/* Mini constellation */}
                <g transform={`translate(${dg.cx}, ${dg.cy}) scale(${glyphScale})`} style={{ transition: 'transform 0.2s ease' }}>
                  {/* Mini connections */}
                  {dg.miniConnections.map((conn, ci) => (
                    <line key={ci}
                      x1={conn.from.x} y1={conn.from.y}
                      x2={conn.to.x} y2={conn.to.y}
                      stroke={conn.from.color} strokeWidth="0.6" opacity={isHovered ? 0.5 : 0.25}
                    />
                  ))}

                  {/* Center dot */}
                  <circle cx="0" cy="0" r={isHovered ? 2.5 : 2}
                    fill={dg.reflectedCount > 0 ? CLASSIC_COLORS.reflected : CLASSIC_COLORS.regular}
                    opacity={isHovered ? 0.6 : 0.3}
                    filter="url(#glyph-glow-g)"
                  />

                  {/* Mini stars */}
                  {dg.miniStars.map((star, si) => (
                    <g key={si}>
                      <circle cx={star.x} cy={star.y} r={isHovered ? 3 : 2.5}
                        fill={star.color}
                        opacity={isHovered ? 0.9 : 0.7}
                        filter={star.color === CLASSIC_COLORS.goal ? 'url(#glyph-glow-b)' : star.color === CLASSIC_COLORS.reflected ? 'url(#glyph-glow-o)' : 'url(#glyph-glow-g)'}
                        style={{ transition: 'all 0.2s ease' }}
                      />
                      <circle cx={star.x} cy={star.y} r="0.8" fill="white" opacity="0.6" />
                    </g>
                  ))}

                  {/* Win count overflow indicator (if more than 5 wins) */}
                  {dg.total > 5 && (
                    <text x="0" y="22" textAnchor="middle" fill="#94a3b8" fontSize="7" opacity={isHovered ? 0.8 : 0.4}>
                      +{dg.total - 5}
                    </text>
                  )}
                </g>

                {/* Date label */}
                <text x={dg.cx} y={dg.cy + 32} textAnchor="middle"
                  fill={isHovered ? '#22c55e' : '#64748b'} fontSize="8" fontWeight={isHovered ? 'bold' : 'normal'}
                  opacity={isHovered ? 1 : 0.6} style={{ transition: 'all 0.2s ease' }}>
                  {formatDate(dg.date)}
                </text>

                {/* Reflected count badge */}
                {dg.reflectedCount > 0 && (
                  <g>
                    <circle cx={dg.cx + 18} cy={dg.cy - 18} r="6" fill="#1e293b" stroke={CLASSIC_COLORS.reflected} strokeWidth="0.8" />
                    <text x={dg.cx + 18} y={dg.cy - 15} textAnchor="middle" fill={CLASSIC_COLORS.reflected} fontSize="7" fontWeight="bold">
                      {dg.reflectedCount}
                    </text>
                  </g>
                )}

                {/* Goal badge */}
                {dg.goalCount > 0 && (
                  <g>
                    <circle cx={dg.cx - 18} cy={dg.cy - 18} r="6" fill="#1e293b" stroke={CLASSIC_COLORS.goal} strokeWidth="0.8" />
                    <text x={dg.cx - 18} y={dg.cy - 15} textAnchor="middle" fill={CLASSIC_COLORS.goal} fontSize="7" fontWeight="bold">
                      ⚡
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* ── Hover tooltip ── */}
      {hoveredDay && (() => {
        const dg = dayGlyphs.find(d => d.cardId === hoveredDay);
        if (!dg) return null;
        return (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 bg-slate-900/90 backdrop-blur-sm px-4 py-2 rounded-lg border border-green-500/30 shadow-lg">
            <div className="flex items-center gap-3 text-xs">
              <span className="text-green-400 font-bold">{formatDate(dg.date)}</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300">{dg.total} wins</span>
              {dg.reflectedCount > 0 && <span className="text-orange-400">{dg.reflectedCount} reflected</span>}
              {dg.goalCount > 0 && <span className="text-blue-400">{dg.goalCount} goals</span>}
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">Click to explore</span>
            </div>
          </div>
        );
      })()}

      {/* ── Stats bar ── */}
      <div className="mt-2 text-center">
        <div className="inline-flex gap-4 bg-slate-900/50 px-4 py-2 rounded-full border border-green-500/30 text-xs">
          <div><span className="font-bold text-green-400">{allCards.reduce((s, c) => s + c.wins.length, 0)}</span> <span className="text-slate-500">stars</span></div>
          <div><span className="font-bold text-orange-400">{allCards.reduce((s, c) => s + c.wins.filter(w => w.reflection).length, 0)}</span> <span className="text-slate-500">reflected</span></div>
          <div><span className="font-bold text-blue-400">{Object.keys(goalPaths).length}</span> <span className="text-slate-500">goals</span></div>
          <div><span className="font-bold text-slate-300">{allCards.length}</span> <span className="text-slate-500">days</span></div>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="mt-2 flex flex-wrap gap-3 justify-center">
        <div className="flex items-center gap-1">
          <svg width="16" height="12"><circle cx="4" cy="6" r="2.5" fill="#22c55e" /><circle cx="12" cy="6" r="2.5" fill="#22c55e" /><line x1="4" y1="6" x2="12" y2="6" stroke="#22c55e" strokeWidth="0.6" opacity="0.4" /></svg>
          <span className="text-xs text-slate-500">Day Glyph</span>
        </div>
        <div className="flex items-center gap-1">
          <svg width="16" height="10"><line x1="0" y1="5" x2="16" y2="5" stroke="#22c55e" strokeWidth="1.5" opacity="0.3" /></svg>
          <span className="text-xs text-slate-500">Memory Bridge</span>
        </div>
        <div className="flex items-center gap-1">
          <svg width="20" height="10"><path d="M 2 5 Q 10 2, 18 5" fill="none" stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="3,3" opacity="0.6" /></svg>
          <span className="text-xs text-slate-500">Goal Pathway</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-green-500" style={{ boxShadow: '0 0 4px #22c55e' }} />
          <span className="text-xs text-slate-500">Win</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-orange-500" style={{ boxShadow: '0 0 4px #f97316' }} />
          <span className="text-xs text-slate-500">Reflected</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-blue-500" style={{ boxShadow: '0 0 4px #3b82f6' }} />
          <span className="text-xs text-slate-500">Goal</span>
        </div>
      </div>
    </div>
  );
}
