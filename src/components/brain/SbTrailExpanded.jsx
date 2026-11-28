import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BG_STARS_30 } from '../../constants/bgStars';

const SbTrailExpanded = React.memo(function SbTrailExpanded({ trailData, categoryColors, onClose }) {
  const [trailHoveredWin, setTrailHoveredWin] = useState(null);
  const [panX, setPanX] = useState(0);
  const svgRef = React.useRef(null);
  const dragRef = React.useRef({ dragging: false, startX: 0, basePanX: 0 });

  const wins = [...(trailData?.wins || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
  const goalName = trailData?.goalName || null;
  const winColor = (w) => w.win.color || categoryColors[w.win.category]?.primary || '#4ade80';
  const trailColor = wins.length ? winColor(wins[0]) : '#6366f1';
  const VBW = Math.max(800, wins.length * 60);
  const VBH = 300;

  const pts = wins.map((w, i) => ({ x: 60 + i * 60, y: 150 + Math.sin(i * 0.6) * 50, w }));
  const pathD = (() => {
    if (!pts.length) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i], p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  })();
  const lastX = pts.length ? pts[pts.length - 1].x : 60;
  const planetX = lastX + 80;

  const starPoints = (cx, cy, outer, inner, spikes = 8) => {
    const a = [];
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const ang = (Math.PI / spikes) * i - Math.PI / 2;
      a.push(`${cx + Math.cos(ang) * r},${cy + Math.sin(ang) * r}`);
    }
    return a.join(' ');
  };
  const truncate = (s, n) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s);
  const shortDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Horizontal drag-to-pan
  useEffect(() => {
    const onMove = (e) => {
      const dr = dragRef.current;
      if (!dr.dragging) return;
      const rect = svgRef.current?.getBoundingClientRect();
      const scale = rect && rect.width ? VBW / rect.width : 1;
      setPanX(dr.basePanX + (e.clientX - dr.startX) * scale);
    };
    const onUp = () => { dragRef.current.dragging = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [VBW]);

  const onStarEnter = (e, w) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTrailHoveredWin({ win: w.win, screenX: rect.left + rect.width / 2, screenY: rect.top, color: winColor(w) });
  };

  const bgStars = Array.from({ length: 30 }, (_, i) => ({ left: (i * 53) % 100, top: (i * 79) % 100, r: i % 3 === 0 ? 2 : 1, delay: (i % 6) * 0.6 }));

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 300, overflow: 'hidden', background: 'radial-gradient(ellipse at center, #0d0d2b 0%, #050508 100%)' }}>
      <style>{`
        @keyframes sbexp-twinkle { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.2; } }
        .sbexp-twinkle { animation: sbexp-twinkle 4s ease-in-out infinite; }
        @keyframes sbexp-orbit { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .sbexp-orbit { animation: sbexp-orbit 8s linear infinite; }
      `}</style>

      {/* Twinkling background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {bgStars.map((s, i) => (
          <div key={i} className="sbexp-twinkle" style={{ position: 'absolute', left: `${s.left}%`, top: `${s.top}%`, width: s.r, height: s.r, background: '#fff', borderRadius: '50%', animationDelay: `${s.delay}s` }} />
        ))}
      </div>

      {/* Close */}
      <button onClick={onClose} className="absolute top-4 right-4 z-10 px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700 text-slate-200 text-sm hover:bg-slate-700/70 transition-colors">
        ✕ Back to universe
      </button>

      <div className="relative h-full flex flex-col">
        {/* Title */}
        <div className="text-center pt-6 pb-2 px-6 flex-shrink-0">
          <h2 className="text-2xl font-bold text-white">{trailData?.title || trailData?.trailTitle || 'Trail'}</h2>
          <p className="text-sm text-slate-400 mt-0.5">{wins.length} {wins.length === 1 ? 'win' : 'wins'}</p>
        </div>

        {/* Expanded trail SVG (horizontal pan via drag) */}
        <div className="flex-shrink-0" style={{ height: '50vh' }}>
          <svg ref={svgRef} width="100%" height="100%" viewBox={`0 0 ${VBW} ${VBH}`} preserveAspectRatio="xMinYMid meet"
            onMouseDown={(e) => { dragRef.current = { dragging: true, startX: e.clientX, basePanX: panX }; }}
            style={{ cursor: 'grab', touchAction: 'none', userSelect: 'none' }}>
            <defs>
              <linearGradient id="sbexp-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={trailColor} />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
              <filter id="sbexp-glow"><feGaussianBlur stdDeviation="2.5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              {goalName && (
                <radialGradient id="sbexp-planet">
                  <stop offset="0%" stopColor="#0a0a15" />
                  <stop offset="70%" stopColor={trailColor} stopOpacity="0.4" />
                  <stop offset="100%" stopColor={trailColor} />
                </radialGradient>
              )}
            </defs>

            <g transform={`translate(${panX} 0)`}>
              {/* Trail path */}
              <path d={pathD} fill="none" stroke="url(#sbexp-grad)" strokeWidth={3} opacity={0.5} strokeLinecap="round" />

              {/* Goal planet */}
              {goalName && (
                <g>
                  <text x={planetX} y={95} textAnchor="middle" fontSize="9" fill="#94a3b8" style={{ letterSpacing: '0.1em' }}>DESTINATION</text>
                  <circle cx={planetX} cy={150} r={40} fill={trailColor} opacity={0.15} />
                  <g className="sbexp-orbit" style={{ transformOrigin: `${planetX}px 150px` }}>
                    <ellipse cx={planetX} cy={150} rx={32} ry={10} fill="none" stroke={trailColor} strokeWidth={1.5} opacity={0.6} />
                  </g>
                  <circle cx={planetX} cy={150} r={22} fill="url(#sbexp-planet)" stroke={trailColor} strokeWidth={1.2} />
                  <text x={planetX} y={210} textAnchor="middle" fontSize="11" fontWeight="600" fill={trailColor}>{truncate(goalName, 14)}</text>
                </g>
              )}

              {/* Stars */}
              {pts.map((p) => {
                const col = winColor(p.w);
                const hasRef = !!p.w.win.reflection;
                return (
                  <g key={`${p.w.cardId}-${p.w.winIdx}`} style={{ cursor: 'pointer' }} onMouseEnter={(e) => onStarEnter(e, p.w)} onMouseLeave={() => setTrailHoveredWin(null)}>
                    {hasRef ? (
                      <polygon points={starPoints(p.x, p.y, 10, 4)} fill={col} filter="url(#sbexp-glow)" />
                    ) : (
                      <circle cx={p.x} cy={p.y} r={7} fill={col} filter="url(#sbexp-glow)" />
                    )}
                    <circle cx={p.x} cy={p.y} r={2} fill="#fff" />
                    <text x={p.x} y={p.y + 24} textAnchor="middle" fontSize="9" fill="#94a3b8">{shortDate(p.w.date)}</text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        {/* Wins list */}
        <div style={{ maxHeight: 'calc(50vh - 80px)', overflowY: 'auto', padding: '0 24px' }} className="grid grid-cols-1 md:grid-cols-2 gap-2 pb-6">
          {wins.map((w) => {
            const col = winColor(w);
            const goal = w.win.goal && w.win.goal.trim();
            return (
              <div key={`${w.cardId}-${w.winIdx}`} className="p-3 rounded-lg bg-slate-900/60" style={{ borderLeft: `2px solid ${col}` }}>
                <div className="text-sm text-white">{w.win.text}</div>
                <div className="text-xs text-slate-400 mt-1">
                  {new Date(w.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • <span style={{ color: col }}>{w.win.category}</span>
                </div>
                {goal && <div className="text-xs text-indigo-300 mt-1">🪐 {goal}</div>}
                {w.win.reflection && <div className="text-xs text-slate-400 italic mt-1">💭 {w.win.reflection.text}</div>}
              </div>
            );
          })}
        </div>
      </div>

      {/* Hover tooltip */}
      {trailHoveredWin && (() => {
        const hcol = trailHoveredWin.color;
        const hgoal = trailHoveredWin.win.goal && trailHoveredWin.win.goal.trim();
        return (
          <div style={{ position: 'fixed', left: trailHoveredWin.screenX - 90, top: trailHoveredWin.screenY - 80, width: 180, background: 'rgba(10, 12, 28, 0.97)', border: `1px solid ${hcol}`, borderRadius: 8, padding: 8, zIndex: 9999, pointerEvents: 'none', color: '#fff', fontSize: 11, boxShadow: `0 0 12px ${hcol}66` }}>
            <div style={{ fontWeight: 700, lineHeight: 1.3 }}>{trailHoveredWin.win.text}</div>
            <div style={{ color: hcol, fontSize: 10, marginTop: 2 }}>{trailHoveredWin.win.category}</div>
            {trailHoveredWin.win.reflection && <div style={{ color: '#94a3b8', fontStyle: 'italic', fontSize: 10, marginTop: 2 }}>💭 {trailHoveredWin.win.reflection.text}</div>}
            {hgoal && <div style={{ color: '#a5b4fc', fontSize: 10, marginTop: 2 }}>🪐 {hgoal}</div>}
          </div>
        );
      })()}
    </div>
  );
}
);

export default SbTrailExpanded;
