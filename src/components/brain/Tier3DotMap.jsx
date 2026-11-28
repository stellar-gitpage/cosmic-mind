import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { getConstellationPattern } from '../../constants/constellations';
import { T3_W, T3_H, T3_PAD, T3_CELL, t3Clamp } from '../../constants/tier3';
import { ArrowLeft, ChevronRight, X } from '../icons';
import SingleDayConstellation from './SingleDayConstellation';
import ConstellationCanvas from './ConstellationCanvas';

const Tier3DotMap = React.memo(function Tier3DotMap({ cards, categoryColors, onZoomTierChange, sbHighlightedWins = [] }) {
  // Map cardId -> count of highlighted wins (for dot glow + monthly badges)
  const sbHiByCard = {};
  (sbHighlightedWins || []).forEach((h) => { sbHiByCard[h.cardId] = (sbHiByCard[h.cardId] || 0) + 1; });
  const sbHiKeys = new Set((sbHighlightedWins || []).map((h) => `${h.cardId}::${h.winIdx}`));
  const svgRef = React.useRef(null);
  const nowMs = React.useRef(Date.now()).current;

  // ---- World layout (memoized so camera frames don't recompute it) ----
  const layout = useMemo(() => {
    const sorted = [...cards].sort((a, b) => new Date(a.date) - new Date(b.date));
    const n = sorted.length || 1;
    const cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.6)));
    const rows = Math.ceil(n / cols);
    const days = sorted.map((card, i) => {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const cx = T3_PAD + col * T3_CELL + T3_CELL / 2;
      const cy = T3_PAD + row * T3_CELL + T3_CELL / 2;
      const counts = {};
      card.wins.forEach((w) => { counts[w.category] = (counts[w.category] || 0) + 1; });
      let dom = 'Other', max = -1;
      Object.entries(counts).forEach(([cat, c]) => { if (c > max) { max = c; dom = cat; } });
      const color = categoryColors[dom]?.primary || '#4ade80';
      const winCount = card.wins.length;
      const radius = Math.min(4 + winCount * 0.8, 14);
      const daysAgo = Math.floor((nowMs - new Date(card.date).getTime()) / 86400000);
      const opacity = daysAgo <= 7 ? 1 : Math.max(0.4, 1 - ((daysAgo - 7) / 60) * 0.6);
      return { card, idx: i, cx, cy, color, dom, winCount, radius, daysAgo, opacity };
    });
    // Flowing connector: link consecutive days that share a dominant category color
    const segments = [];
    for (let i = 0; i < days.length - 1; i++) {
      if (days[i].dom && days[i].dom === days[i + 1].dom) {
        segments.push({ x1: days[i].cx, y1: days[i].cy, x2: days[i + 1].cx, y2: days[i + 1].cy, color: days[i].color, key: i });
      }
    }
    const worldW = cols * T3_CELL + T3_PAD * 2;
    const worldH = rows * T3_CELL + T3_PAD * 2;
    return { days, worldW, worldH, segments };
  }, [cards, categoryColors, nowMs]);

  const fitCamera = useCallback((worldW, worldH) => {
    const zoom = Math.min(T3_W / worldW, T3_H / worldH, 1);
    return { zoom, panX: (T3_W - worldW * zoom) / 2, panY: (T3_H - worldH * zoom) / 2 };
  }, []);

  const [cam, setCam] = useState(() => fitCamera(layout.worldW, layout.worldH));
  const [selectedDay, setSelectedDay] = useState(null);
  const [panelHoveredStar, setPanelHoveredStar] = useState(null);
  const [fullScreenDay, setFullScreenDay] = useState(null);
  const [fsHoveredStar, setFsHoveredStar] = useState(null);
  const [fullDetailHover, setFullDetailHover] = useState(null);
  const [mode, setMode] = useState('universe'); // 'universe' | 'monthly'
  const [monthIndex, setMonthIndex] = useState(0);
  const [monthTransitioning, setMonthTransitioning] = useState(false);
  const panelSvgRef = React.useRef(null);
  const camRef = React.useRef(cam);
  const targetRef = React.useRef(cam);
  const rafRef = React.useRef(null);
  const dragRef = React.useRef({ dragging: false, moved: false, startX: 0, startY: 0, panX: 0, panY: 0 });

  const applyCam = useCallback((c) => { camRef.current = c; setCam(c); }, []);

  // rAF camera tween toward a target
  const animateTo = useCallback((target) => {
    targetRef.current = target;
    if (rafRef.current) return;
    const step = () => {
      const c = camRef.current;
      const t = targetRef.current;
      const lerp = (a, b) => a + (b - a) * 0.2;
      const nc = { panX: lerp(c.panX, t.panX), panY: lerp(c.panY, t.panY), zoom: lerp(c.zoom, t.zoom) };
      const done = Math.abs(nc.panX - t.panX) < 0.5 && Math.abs(nc.panY - t.panY) < 0.5 && Math.abs(nc.zoom - t.zoom) < 0.002;
      const next = done ? t : nc;
      applyCam(next);
      if (done) { rafRef.current = null; } else { rafRef.current = requestAnimationFrame(step); }
    };
    rafRef.current = requestAnimationFrame(step);
  }, [applyCam]);

  // Refit whenever the dataset (world size) changes
  useEffect(() => {
    if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    setSelectedDay(null);
    applyCam(fitCamera(layout.worldW, layout.worldH));
  }, [layout.worldW, layout.worldH, fitCamera, applyCam]);

  // Native non-passive wheel listener (zoom toward cursor)
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (T3_W / rect.width);
      const my = (e.clientY - rect.top) * (T3_H / rect.height);
      const c = camRef.current;
      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15;
      const nz = t3Clamp(c.zoom * factor, 0.5, 3);
      const wx = (mx - c.panX) / c.zoom;
      const wy = (my - c.panY) / c.zoom;
      animateTo({ zoom: nz, panX: mx - wx * nz, panY: my - wy * nz });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [animateTo, mode]);

  // Drag-to-pan via window listeners
  useEffect(() => {
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d.dragging) return;
      const el = svgRef.current;
      const rect = el.getBoundingClientRect();
      const sx = T3_W / rect.width;
      const sy = T3_H / rect.height;
      const dx = (e.clientX - d.startX) * sx;
      const dy = (e.clientY - d.startY) * sy;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) d.moved = true;
      const nc = { ...camRef.current, panX: d.panX + dx, panY: d.panY + dy };
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
      camRef.current = nc; targetRef.current = nc; setCam(nc);
    };
    const onUp = () => { dragRef.current.dragging = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, []);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  // Report the current zoom-based LOD tier to the parent; clear a stale full-detail tooltip
  useEffect(() => {
    const t = cam.zoom >= 2.8 ? 'full' : cam.zoom >= 1.5 ? 'simplified' : 'universe';
    if (t !== 'full') setFullDetailHover(null);
    if (onZoomTierChange) onZoomTierChange(t);
  }, [cam.zoom, onZoomTierChange]);

  // Reset the panel's hovered star + close the full-screen view whenever the selected day changes/closes
  useEffect(() => { setPanelHoveredStar(null); setFullScreenDay(null); setFsHoveredStar(null); }, [selectedDay]);

  // Reset the full-screen hovered star whenever the full-screen day changes/closes
  useEffect(() => { setFsHoveredStar(null); }, [fullScreenDay]);

  const onMouseDown = (e) => {
    dragRef.current = { dragging: true, moved: false, startX: e.clientX, startY: e.clientY, panX: camRef.current.panX, panY: camRef.current.panY };
  };

  // Click a dot (not a pan drag) -> open the side panel. The camera is left untouched.
  const selectDay = (day) => {
    if (dragRef.current.moved) return; // it was a pan, not a click
    setSelectedDay(day);
  };

  // Navigate months with a genuine unmount + repaint window so Chrome fully
  // destroys and recreates all SVG SMIL animations on every navigation.
  const goToMonth = (newIndex) => {
    setMonthTransitioning(true);
    setTimeout(() => {
      setMonthIndex(newIndex);
      setTimeout(() => setMonthTransitioning(false), 50);
    }, 100);
  };

  // Render a (static) constellation for a day — used for mini upgrades and the side panel.
  // `interactive` enables per-star hover tooltips (used only by the side panel).
  const renderConstellation = (day, scale, baseSize, detailed, interactive) => {
    const { card, cx, cy, idx } = day;
    const pattern = getConstellationPattern(card.wins.length, idx);
    const pts = card.wins.map((win, i) => {
      let x, y;
      if (i < pattern.stars.length) {
        x = cx + (pattern.stars[i][0] - 0.5) * scale * 2;
        y = cy + (pattern.stars[i][1] - 0.5) * scale * 2;
      } else {
        const a = (Math.PI * 2 * i) / card.wins.length;
        x = cx + Math.cos(a) * scale * 0.6;
        y = cy + Math.sin(a) * scale * 0.6;
      }
      return { x, y, win, i };
    });
    const conns = pattern.connections.filter(([a, b]) => a < pts.length && b < pts.length);

    let planetEls = null;
    if (detailed) {
      const groups = {};
      pts.forEach((p) => { const g = p.win.goal && p.win.goal.trim(); if (g) (groups[g] || (groups[g] = [])).push(p); });
      const rx = scale * 0.35, ry = scale * 0.2;
      planetEls = Object.entries(groups).map(([goal, gp], gi) => {
        const pcx = gp.reduce((s, p) => s + p.x, 0) / gp.length;
        const pcy = gp.reduce((s, p) => s + p.y, 0) / gp.length;
        const col = categoryColors[gp[0].win.category]?.primary || '#4ade80';
        return (
          <g key={`fp-${gi}`}>
            <ellipse cx={pcx} cy={pcy} rx={rx} ry={ry} fill="none" stroke={col} strokeWidth={0.6} opacity={0.25} />
            <circle cx={pcx + rx} cy={pcy} r={Math.max(3, baseSize * 0.9)} fill={col} stroke="#fff" strokeWidth={0.4} opacity={0.95} />
          </g>
        );
      });
    }

    return (
      <g>
        {conns.map(([a, b], ci) => {
          const s1 = pts[a], s2 = pts[b];
          const col = categoryColors[s1.win.category]?.primary || '#4ade80';
          return <line key={`c-${ci}`} x1={s1.x} y1={s1.y} x2={s2.x} y2={s2.y} stroke={col} strokeWidth={detailed ? 1.2 : 0.6} opacity={0.4} />;
        })}
        {planetEls}
        {pts.map((p, pi) => {
          const col = categoryColors[p.win.category]?.primary || '#4ade80';
          const hasRef = !!p.win.reflection;
          const sz = hasRef ? baseSize + 1.5 : baseSize;
          const isHovered = interactive && panelHoveredStar && panelHoveredStar.win === p.win;
          const drawSz = isHovered ? sz + 2 : sz;
          const interactiveProps = interactive
            ? {
                onMouseEnter: (e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  setPanelHoveredStar({ win: p.win, screenX: rect.left + rect.width / 2, screenY: rect.top });
                },
                onMouseLeave: () => setPanelHoveredStar(null),
                style: { cursor: 'pointer' }
              }
            : {};
          if (detailed && hasRef) {
            return (
              <polygon key={pi} filter="url(#t3-glow)"
                points={`${p.x},${p.y - drawSz - 2} ${p.x + drawSz * 0.4},${p.y - drawSz * 0.4} ${p.x + drawSz + 2},${p.y} ${p.x + drawSz * 0.4},${p.y + drawSz * 0.4} ${p.x},${p.y + drawSz + 2} ${p.x - drawSz * 0.4},${p.y + drawSz * 0.4} ${p.x - drawSz - 2},${p.y} ${p.x - drawSz * 0.4},${p.y - drawSz * 0.4}`}
                fill={col} {...interactiveProps} />
            );
          }
          return (
            <g key={pi} {...interactiveProps}>
              <circle cx={p.x} cy={p.y} r={drawSz + 1.5} fill={col} opacity={0.18} />
              <circle cx={p.x} cy={p.y} r={drawSz} fill={col} filter={detailed ? 'url(#t3-glow)' : undefined} />
              <circle cx={p.x} cy={p.y} r={Math.max(1, drawSz * 0.4)} fill="#fff" opacity={0.85} />
            </g>
          );
        })}
      </g>
    );
  };

  // ---- Viewport culling ----
  const visLeft = (0 - cam.panX) / cam.zoom;
  const visTop = (0 - cam.panY) / cam.zoom;
  const visRight = (T3_W - cam.panX) / cam.zoom;
  const visBottom = (T3_H - cam.panY) / cam.zoom;
  const margin = T3_CELL * 2;
  const visibleDays = layout.days.filter((d) =>
    d.cx > visLeft - margin && d.cx < visRight + margin && d.cy > visTop - margin && d.cy < visBottom + margin
  );
  const fullDetail = cam.zoom >= 2.8;
  const upgraded = cam.zoom >= 1.5 && cam.zoom < 2.8;
  // Full Tier-1 detail is capped at the 8 most-recent visible days
  const fullDetailIds = new Set(
    fullDetail
      ? [...visibleDays].sort((a, b) => new Date(b.card.date) - new Date(a.card.date)).slice(0, 8).map((d) => d.card.id)
      : []
  );
  const totalWins = layout.days.reduce((s, d) => s + d.winCount, 0);

  // ---- Atmosphere descriptors (full detail only) ----
  const bgStars = fullDetail
    ? Array.from({ length: 40 }, (_, i) => ({ cx: (i * 71) % T3_W, cy: (i * 137) % T3_H, r: 0.8 + (i % 3) * 0.2, delay: (i % 6) * 0.7 }))
    : [];
  const nebulae = [
    { left: '15%', top: '20%', size: 220, color: 'rgba(139, 92, 246, 0.12)' },  // purple
    { left: '72%', top: '28%', size: 200, color: 'rgba(59, 130, 246, 0.10)' },  // blue
    { left: '45%', top: '68%', size: 240, color: 'rgba(99, 102, 241, 0.10)' },  // indigo
    { left: '82%', top: '78%', size: 180, color: 'rgba(236, 72, 153, 0.10)' },  // pink
    { left: '24%', top: '82%', size: 200, color: 'rgba(34, 211, 238, 0.09)' }   // cyan
  ];

  // ---- Month View: continuous list of months from earliest to latest card ----
  const months = useMemo(() => {
    if (!cards.length) return [];
    const times = cards.map((c) => new Date(c.date).getTime());
    const min = new Date(Math.min(...times));
    const max = new Date(Math.max(...times));
    const list = [];
    let y = min.getFullYear(), m = min.getMonth();
    while (y < max.getFullYear() || (y === max.getFullYear() && m <= max.getMonth())) {
      const monthCards = cards.filter((c) => { const d = new Date(c.date); return d.getFullYear() === y && d.getMonth() === m; });
      list.push({
        key: `${y}-${m}`,
        label: new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
        cards: monthCards,
        wins: monthCards.reduce((s, c) => s + c.wins.length, 0)
      });
      m++; if (m > 11) { m = 0; y++; }
    }
    return list;
  }, [cards]);
  const safeMonthIdx = months.length ? Math.min(Math.max(monthIndex, 0), months.length - 1) : 0;
  const currentMonth = months[safeMonthIdx] || null;
  // Highlighted-win counts in adjacent months (for TARS monthly-nav badges)
  const monthHiCount = (mo) => (mo ? mo.cards.reduce((s, c) => s + (sbHiByCard[c.id] || 0), 0) : 0);
  const prevMonthHi = safeMonthIdx > 0 ? monthHiCount(months[safeMonthIdx - 1]) : 0;
  const nextMonthHi = safeMonthIdx < months.length - 1 ? monthHiCount(months[safeMonthIdx + 1]) : 0;

  return (
    <div className="relative" style={{ overflow: 'hidden' }}>
      {/* Universe | Monthly toggle (top-left) */}
      <div className="absolute top-3 left-3 z-30 flex items-center gap-1 p-1 rounded-full bg-slate-900/70 backdrop-blur border border-slate-700/50">
        <button
          onClick={() => setMode('universe')}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${mode === 'universe' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'}`}
        >
          Universe
        </button>
        <button
          onClick={() => { setMode('monthly'); setMonthIndex(months.length - 1); }}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${mode === 'monthly' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:text-white'}`}
        >
          Monthly
        </button>
      </div>

      {/* ===== UNIVERSE MODE (dot map) ===== */}
      {mode === 'universe' && (<>
      {/* Atmosphere — fixed over the container, only at full detail (zoom >= 2.8x) */}
      {fullDetail && (
        <>
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {nebulae.map((n, i) => (
              <div key={`neb-${i}`} className="t3-nebula-breathe" style={{
                position: 'absolute', left: n.left, top: n.top, width: n.size, height: n.size,
                background: `radial-gradient(circle, ${n.color} 0%, transparent 70%)`,
                borderRadius: '50%', filter: 'blur(40px)', animationDelay: `${i * 1.5}s`
              }} />
            ))}
          </div>
          <div className="absolute top-12 left-12 pointer-events-none">
            <div className="t3-shooting" style={{ width: 2, height: 2, background: '#fff', borderRadius: '50%', boxShadow: '0 0 4px #fff, -10px -10px 0 -1px rgba(255,255,255,0.2), -20px -20px 0 -1px rgba(255,255,255,0.1)' }} />
          </div>
        </>
      )}

      <svg
        ref={svgRef}
        width={T3_W}
        height={T3_H}
        onMouseDown={onMouseDown}
        style={{ display: 'block', margin: '0 auto', maxWidth: '100%', height: 'auto', cursor: dragRef.current.dragging ? 'grabbing' : 'grab', touchAction: 'none', userSelect: 'none' }}
      >
        <defs>
          <filter id="t3-glow">
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Animation classes for full Tier-1 detail (mirrors ConstellationView's <style>) */}
        <style>{`
          @keyframes pulse-ring { 0%, 100% { opacity: 0.25; stroke-width: 1; } 50% { opacity: 0.7; stroke-width: 2; } }
          .pulse-ring { animation: pulse-ring 2s ease-in-out infinite; }
          @keyframes black-hole-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .black-hole-spin { animation: black-hole-spin 20s linear infinite; }
          @keyframes flow-dash { to { stroke-dashoffset: -20; } }
          .flow-dash { animation: flow-dash 3s linear infinite; }
          @keyframes t3-flow-dash { to { stroke-dashoffset: -20; } }
          .t3-flow-dash { animation: t3-flow-dash 3s linear infinite; }
          @keyframes t3-nebula-breathe { 0%, 100% { opacity: 0.08; } 50% { opacity: 0.14; } }
          .t3-nebula-breathe { animation: t3-nebula-breathe 8s ease-in-out infinite; }
          @keyframes t3-twinkle { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.3; } }
          .t3-twinkle { animation: t3-twinkle 4s ease-in-out infinite; }
          @keyframes t3-shooting { 0% { transform: translate(0,0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(300px, 300px); opacity: 0; } }
          .t3-shooting { animation: t3-shooting 8s ease-out infinite; }
        `}</style>

        {/* Background twinkling stars — fixed on screen (outside the camera transform) */}
        {fullDetail && (
          <g>
            {bgStars.map((s, i) => (
              <circle key={`bg-${i}`} cx={s.cx} cy={s.cy} r={s.r} fill="#fff" className="t3-twinkle" style={{ animationDelay: `${s.delay}s` }} />
            ))}
          </g>
        )}

        <g transform={`translate(${cam.panX} ${cam.panY}) scale(${cam.zoom})`}>
          {/* Flowing connector lines between same-category consecutive days */}
          {layout.segments.map((s) => (
            <line key={`seg-${s.key}`} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke={s.color} strokeWidth={1} opacity={0.18} />
          ))}

          {visibleDays.map((day) => {
            const hiCount = sbHiByCard[day.card.id] || 0;
            // Closest zoom tier: full Tier-1 detail for the 8 most-recent visible days
            if (fullDetailIds.has(day.card.id)) {
              return (
                <g key={day.card.id}>
                  <SingleDayConstellation
                    card={day.card}
                    cardIdx={day.idx}
                    centerX={day.cx}
                    centerY={day.cy}
                    scale={cam.zoom * 28}
                    categoryColors={categoryColors}
                    animate={true}
                    highlightedWinIds={(sbHighlightedWins || []).filter((h) => h.cardId === day.card.id).map((h) => `${day.card.id}-${h.winIdx}`)}
                    onStarClick={(card, winIdx) => console.log('TARS star click:', card.id, winIdx)}
                    onHoverStar={setFullDetailHover}
                  />
                </g>
              );
            }
            let content;
            if (upgraded || fullDetail) {
              // Simplified static mini-constellation (also the fallback for full-detail days beyond the cap)
              content = renderConstellation(day, T3_CELL * 0.32, 2.5, false);
            } else {
              // Dot map. Days containing TARS-highlighted wins glow brighter + larger.
              const r = day.radius * (hiCount > 0 ? 1.4 : 1);
              const op = hiCount > 0 ? 1 : day.opacity;
              content = (
                <g>
                  {hiCount > 0 && <circle cx={day.cx} cy={day.cy} r={r + 6} fill="none" stroke="#e0f2fe" strokeWidth={1.5} opacity={0.9} />}
                  <circle cx={day.cx} cy={day.cy} r={r + 3} fill={day.color} opacity={op * 0.25} />
                  <circle cx={day.cx} cy={day.cy} r={r} fill={day.color} opacity={op} />
                  <circle cx={day.cx - r * 0.3} cy={day.cy - r * 0.3} r={Math.max(1, r * 0.35)} fill="#fff" opacity={op * 0.8} />
                </g>
              );
            }
            return (
              <g key={day.card.id} style={{ cursor: 'pointer' }} onClick={() => selectDay(day)}>
                {content}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Day detail side panel - overlays the right side of the map (camera untouched) */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          height: '100%',
          width: 300,
          background: 'rgba(10, 12, 28, 0.97)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          borderLeft: '1px solid rgba(99, 102, 241, 0.3)',
          transform: selectedDay ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.3s ease',
          overflowY: 'auto',
          zIndex: 20
        }}
      >
        <button
          onClick={() => setSelectedDay(null)}
          className="absolute top-3 right-3 text-slate-400 hover:text-white p-1 z-10"
          aria-label="Close"
        >
          <X />
        </button>

        {selectedDay && (
          <div className="p-5">
            {/* Date header */}
            <div className="text-xl font-bold text-white pr-8 leading-tight">
              {new Date(selectedDay.card.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
            </div>
            <div className="text-sm text-slate-400 mt-0.5">
              {selectedDay.card.wins.length} {selectedDay.card.wins.length === 1 ? 'win' : 'wins'}
            </div>

            {/* Mini constellation */}
            <div className="my-4">
              <svg
                ref={panelSvgRef}
                width={280}
                height={200}
                style={{ display: 'block', margin: '0 auto', cursor: 'pointer' }}
                onClick={() => setFullScreenDay(selectedDay.card)}
              >
                {renderConstellation({ card: selectedDay.card, cx: 140, cy: 100, idx: selectedDay.idx }, 85, 5, false, true)}
              </svg>
              <button
                onClick={() => setFullScreenDay(selectedDay.card)}
                className="block mx-auto mt-1 text-xs text-indigo-300 hover:text-indigo-200"
                style={{ cursor: 'pointer' }}
              >
                View full constellation →
              </button>
            </div>

            {/* Hover tooltip for panel stars — rendered as a fixed-position HTML overlay (not clipped by the SVG) */}
            {panelHoveredStar && (() => {
              const hcol = categoryColors[panelHoveredStar.win.category]?.primary || '#4ade80';
              const hgoal = panelHoveredStar.win.goal && panelHoveredStar.win.goal.trim();
              return (
                <div style={{
                  position: 'fixed',
                  left: panelHoveredStar.screenX - 90,
                  top: panelHoveredStar.screenY - 80,
                  width: 180,
                  background: 'rgba(10, 12, 28, 0.97)',
                  border: `1px solid ${hcol}`,
                  borderRadius: 8,
                  padding: 8,
                  zIndex: 9999,
                  pointerEvents: 'none',
                  color: '#fff',
                  fontSize: 11,
                  boxShadow: `0 0 12px ${hcol}66`
                }}>
                  <div style={{ fontWeight: 700, lineHeight: 1.3 }}>{panelHoveredStar.win.text}</div>
                  <div style={{ color: hcol, fontSize: 10, marginTop: 2 }}>{panelHoveredStar.win.category}</div>
                  {panelHoveredStar.win.reflection && (
                    <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 10, marginTop: 2 }}>💭 {panelHoveredStar.win.reflection.text}</div>
                  )}
                  {hgoal && (
                    <div style={{ color: '#a5b4fc', fontSize: 10, marginTop: 2 }}>🪐 {hgoal}</div>
                  )}
                </div>
              );
            })()}

            {/* Wins list */}
            <div className="space-y-2">
              {selectedDay.card.wins.map((win, i) => {
                const c = categoryColors[win.category]?.primary || '#4ade80';
                const st = win.reflection?.status;
                const goal = win.goal && win.goal.trim();
                return (
                  <div key={i} className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/40">
                    <div className="flex items-start gap-2">
                      <div className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: c }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-white">{win.text}</div>
                        {goal && (
                          <div className="text-xs text-indigo-300 mt-1">🪐 {goal}</div>
                        )}
                        {win.reflection && (
                          <div className="text-xs text-slate-400 italic mt-1">💭 {win.reflection.text}</div>
                        )}
                        {win.reflection && (
                          <span className={`inline-block mt-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                            st === 'complete' ? 'bg-green-500/20 text-green-300' :
                            st === 'in_progress' ? 'bg-orange-500/20 text-orange-300' :
                            'bg-yellow-500/20 text-yellow-300'
                          }`}>
                            {st === 'complete' ? 'Done' : st === 'in_progress' ? 'WIP' : 'Open'}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Corner legend */}
      <div className="absolute bottom-3 left-3 bg-slate-900/70 backdrop-blur px-3 py-2 rounded-lg border border-slate-700/50 pointer-events-none">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full bg-slate-400" />
          <div className="w-3 h-3 rounded-full bg-slate-400" />
          <span className="text-[10px] text-slate-400">dot size = win count</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'linear-gradient(90deg,#60a5fa,#f472b6,#34d399)' }} />
          <span className="text-[10px] text-slate-400">color = dominant category</span>
        </div>
        <div className="text-[10px] text-slate-500 mt-1 pointer-events-none">drag to pan • scroll to zoom{(!upgraded && !fullDetail) ? ' • click a dot' : ''}</div>
      </div>

      {/* Win/day counts for Universe view */}
      <div className="absolute bottom-3 right-3 bg-slate-900/70 backdrop-blur px-3 py-2 rounded-lg border border-slate-700/50 text-right pointer-events-none">
        <div className="text-sm font-bold text-emerald-400">{totalWins} <span className="text-[10px] font-normal text-slate-500">wins</span></div>
        <div className="text-sm font-bold text-blue-400">{layout.days.length} <span className="text-[10px] font-normal text-slate-500">days</span></div>
      </div>

      {/* Hover tooltip for full-detail stars (fixed overlay, not clipped by the SVG/camera) */}
      {fullDetailHover && (() => {
        const hcol = categoryColors[fullDetailHover.win.category]?.primary || '#4ade80';
        const hgoal = fullDetailHover.win.goal && fullDetailHover.win.goal.trim();
        return (
          <div style={{
            position: 'fixed',
            left: fullDetailHover.screenX - 90,
            top: fullDetailHover.screenY - 78,
            width: 180,
            background: 'rgba(10, 12, 28, 0.97)',
            border: `1px solid ${hcol}`,
            borderRadius: 8,
            padding: 8,
            zIndex: 9999,
            pointerEvents: 'none',
            color: '#fff',
            fontSize: 11,
            boxShadow: `0 0 12px ${hcol}66`
          }}>
            <div style={{ fontWeight: 700, lineHeight: 1.3 }}>{fullDetailHover.win.text}</div>
            <div style={{ color: hcol, fontSize: 10, marginTop: 2 }}>{fullDetailHover.win.category}</div>
            {fullDetailHover.win.reflection && (
              <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 10, marginTop: 2 }}>💭 {fullDetailHover.win.reflection.text}</div>
            )}
            {hgoal && (
              <div style={{ color: '#a5b4fc', fontSize: 10, marginTop: 2 }}>🪐 {hgoal}</div>
            )}
          </div>
        );
      })()}

      {/* ===== Full-screen single-day view (3rd drill-down level) ===== */}
      {fullScreenDay && (() => {
        const card = fullScreenDay;
        const dayIndex = layout.days.findIndex((d) => d.card.id === card.id);
        const seed = dayIndex >= 0 ? dayIndex : 0;
        const detailPattern = getConstellationPattern(card.wins.length, seed);
        const detailScale = 280;
        const centerX = 300, centerY = 200;
        const baseSize = 6;

        const detailStars = card.wins.map((win, winIdx) => {
          let posX, posY;
          if (winIdx < detailPattern.stars.length) {
            posX = centerX + (detailPattern.stars[winIdx][0] - 0.5) * detailScale;
            posY = centerY + (detailPattern.stars[winIdx][1] - 0.5) * detailScale;
          } else {
            const angle = (Math.PI * 2 * winIdx) / card.wins.length;
            posX = centerX + Math.cos(angle) * detailScale * 0.4;
            posY = centerY + Math.sin(angle) * detailScale * 0.4;
          }
          return { x: posX, y: posY, win, winIdx };
        });

        const categoryBreakdown = {};
        card.wins.forEach((win) => { categoryBreakdown[win.category] = (categoryBreakdown[win.category] || 0) + 1; });

        const onStarEnter = (e, win) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setFsHoveredStar({ win, screenX: rect.left + rect.width / 2, screenY: rect.top });
        };

        return (
          <div
            onClick={() => setFullScreenDay(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 100,
              background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)',
              overflowY: 'auto'
            }}
          >
            <div className="flex flex-col max-w-4xl mx-auto w-full p-4" onClick={(e) => e.stopPropagation()}>
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <button onClick={() => setFullScreenDay(null)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                  <ArrowLeft /> Back to universe
                </button>
                <div className="text-right">
                  <div className="text-lg font-bold text-white">
                    {new Date(card.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                  </div>
                  <div className="text-sm text-slate-400">{detailPattern.name} • {card.wins.length} stars</div>
                </div>
              </div>

              {/* Category Pills */}
              <div className="flex flex-wrap gap-2 mb-4">
                {Object.entries(categoryBreakdown).map(([cat, count]) => {
                  const colors = categoryColors[cat] || categoryColors.Other;
                  return (
                    <div key={cat} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full"
                      style={{ backgroundColor: colors.primary + '20', border: `1px solid ${colors.primary}40` }}>
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }} />
                      <span className="text-xs font-medium" style={{ color: colors.primary }}>{cat}</span>
                      <span className="text-xs text-slate-500">({count})</span>
                    </div>
                  );
                })}
              </div>

              {/* Large Constellation View (Tier 1 visual quality) */}
              <div className="rounded-xl overflow-hidden" style={{ background: 'radial-gradient(ellipse at center, #1a1a35 0%, #0a0a15 70%)' }}>
                <svg width="100%" height="400" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet">
                  <defs>
                    {Object.entries(categoryColors).map(([cat, colors]) => (
                      <React.Fragment key={cat}>
                        <radialGradient id={`t3fs-star-${cat}`}>
                          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
                          <stop offset="30%" stopColor={colors.primary} stopOpacity="1" />
                          <stop offset="100%" stopColor={colors.primary} stopOpacity="0.6" />
                        </radialGradient>
                        <filter id={`t3fs-glow-${cat}`}>
                          <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                          <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                      </React.Fragment>
                    ))}
                  </defs>

                  {/* Background stars (stable, see BG_STARS_30) */}
                  {BG_STARS_30.map((s, i) => (
                    <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#fff" opacity={s.opacity} />
                  ))}

                  {/* Connections */}
                  {detailPattern.connections.filter(([a, b]) => a < detailStars.length && b < detailStars.length).map(([a, b], idx) => {
                    const star1 = detailStars[a];
                    const star2 = detailStars[b];
                    const color1 = categoryColors[star1.win.category]?.primary || '#4ade80';
                    return <line key={idx} x1={star1.x} y1={star1.y} x2={star2.x} y2={star2.y} stroke={color1} strokeWidth="1.5" opacity="0.4" />;
                  })}

                  {/* Stars */}
                  {detailStars.map((star, idx) => {
                    const colors = categoryColors[star.win.category] || categoryColors.Other;
                    const hasReflection = !!star.win.reflection;
                    const sz = hasReflection ? baseSize + 4 : baseSize + 1;
                    return (
                      <g key={idx}>
                        {/* Glow */}
                        <circle cx={star.x} cy={star.y} r={sz + 4} fill={colors.primary} opacity="0.15" />
                        {/* Reflection ring */}
                        {hasReflection && (
                          <circle cx={star.x} cy={star.y} r={sz + 8} fill="none" stroke={colors.primary} strokeWidth="1.5" opacity="0.4" />
                        )}
                        {/* Main star */}
                        {hasReflection ? (
                          <polygon
                            points={`${star.x},${star.y - sz - 3} ${star.x + sz * 0.4},${star.y - sz * 0.4} ${star.x + sz + 3},${star.y} ${star.x + sz * 0.4},${star.y + sz * 0.4} ${star.x},${star.y + sz + 3} ${star.x - sz * 0.4},${star.y + sz * 0.4} ${star.x - sz - 3},${star.y} ${star.x - sz * 0.4},${star.y - sz * 0.4}`}
                            fill={`url(#t3fs-star-${star.win.category})`}
                            filter={`url(#t3fs-glow-${star.win.category})`}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={(e) => onStarEnter(e, star.win)}
                            onMouseLeave={() => setFsHoveredStar(null)}
                          />
                        ) : (
                          <circle cx={star.x} cy={star.y} r={sz}
                            fill={`url(#t3fs-star-${star.win.category})`}
                            filter={`url(#t3fs-glow-${star.win.category})`}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={(e) => onStarEnter(e, star.win)}
                            onMouseLeave={() => setFsHoveredStar(null)}
                          />
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Wins List */}
              <div className="mt-4">
                <h3 className="text-sm font-bold text-slate-400 mb-3">All Wins ({card.wins.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                  {card.wins.map((win, idx) => {
                    const colors = categoryColors[win.category] || categoryColors.Other;
                    const goal = win.goal && win.goal.trim();
                    return (
                      <div key={idx} className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/30">
                        <div className="flex items-start gap-2">
                          <div className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: colors.primary }} />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-slate-200">{win.text}</div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs" style={{ color: colors.primary }}>{win.category}</span>
                              {win.reflection && (
                                <span className="text-xs px-1.5 py-0.5 bg-orange-500/20 text-orange-400 rounded">
                                  {win.reflection.status === 'complete' ? '✓' : win.reflection.status === 'in_progress' ? '🟠' : '🟡'} Reflected
                                </span>
                              )}
                            </div>
                            {goal && (
                              <div className="text-xs text-indigo-300 mt-1">🪐 {goal}</div>
                            )}
                            {win.reflection && (
                              <div className="text-xs text-slate-500 mt-1 italic">💭 {win.reflection.text}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Navigation across days */}
              <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-800">
                <button
                  onClick={() => { if (dayIndex > 0) setFullScreenDay(layout.days[dayIndex - 1].card); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={dayIndex <= 0}
                >
                  <ArrowLeft /> Previous Day
                </button>
                <button
                  onClick={() => { if (dayIndex >= 0 && dayIndex < layout.days.length - 1) setFullScreenDay(layout.days[dayIndex + 1].card); }}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  disabled={dayIndex < 0 || dayIndex >= layout.days.length - 1}
                >
                  Next Day <ChevronRight />
                </button>
              </div>
            </div>

            {/* Hover tooltip for full-screen stars (fixed overlay, not clipped) */}
            {fsHoveredStar && (() => {
              const hcol = categoryColors[fsHoveredStar.win.category]?.primary || '#4ade80';
              const hgoal = fsHoveredStar.win.goal && fsHoveredStar.win.goal.trim();
              return (
                <div style={{
                  position: 'fixed',
                  left: fsHoveredStar.screenX - 90,
                  top: fsHoveredStar.screenY - 80,
                  width: 180,
                  background: 'rgba(10, 12, 28, 0.97)',
                  border: `1px solid ${hcol}`,
                  borderRadius: 8,
                  padding: 8,
                  zIndex: 9999,
                  pointerEvents: 'none',
                  color: '#fff',
                  fontSize: 11,
                  boxShadow: `0 0 12px ${hcol}66`
                }}>
                  <div style={{ fontWeight: 700, lineHeight: 1.3 }}>{fsHoveredStar.win.text}</div>
                  <div style={{ color: hcol, fontSize: 10, marginTop: 2 }}>{fsHoveredStar.win.category}</div>
                  {fsHoveredStar.win.reflection && (
                    <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 10, marginTop: 2 }}>💭 {fsHoveredStar.win.reflection.text}</div>
                  )}
                  {hgoal && (
                    <div style={{ color: '#a5b4fc', fontSize: 10, marginTop: 2 }}>🪐 {hgoal}</div>
                  )}
                </div>
              );
            })()}
          </div>
        );
      })()}
      </>)}

      {/* ===== MONTHLY MODE ===== */}
      {mode === 'monthly' && (
        <div className="rounded-xl" style={{ minHeight: T3_H, background: 'linear-gradient(135deg, #0a0a15 0%, #0f0f1a 100%)' }}>
          {/* Month navigation */}
          <div className="flex items-center justify-between px-5 pt-14 pb-2">
            <button onClick={() => goToMonth(Math.max(0, safeMonthIdx - 1))} disabled={safeMonthIdx <= 0}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {'< Previous'}
              {prevMonthHi > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />{prevMonthHi}
                </span>
              )}
            </button>
            <div className="text-center">
              <div className="text-lg font-bold text-white">{currentMonth ? currentMonth.label : '—'}</div>
              <div className="text-xs text-slate-400">{currentMonth ? currentMonth.wins : 0} {currentMonth && currentMonth.wins === 1 ? 'win' : 'wins'}</div>
            </div>
            <button onClick={() => goToMonth(Math.min(months.length - 1, safeMonthIdx + 1))} disabled={safeMonthIdx >= months.length - 1}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
              {nextMonthHi > 0 && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />{nextMonthHi}
                </span>
              )}
              {'Next >'}
            </button>
          </div>

          {/* Month body — reuses ConstellationCanvas for just this month's cards.
              Gated on !monthTransitioning so the SVG fully unmounts between months,
              forcing all SMIL animations to restart from zero on every navigation. */}
          {monthTransitioning ? (
            <div style={{ height: 600, background: 'transparent' }} />
          ) : (
            currentMonth && currentMonth.cards.length > 0 ? (
              <ConstellationCanvas key={currentMonth.key} cards={currentMonth.cards} categoryColors={categoryColors} sbHighlightedWins={sbHighlightedWins} forceAnimate />
            ) : (
              <div className="flex flex-col items-center justify-center text-center" style={{ height: 360 }}>
                <div className="text-5xl mb-3 opacity-60">🌑</div>
                <p className="text-slate-400 text-sm">No wins recorded for {currentMonth ? currentMonth.label : 'this month'}</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
);

export default Tier3DotMap;
