import React, { useMemo } from 'react';

const SbTrailViz = React.memo(function SbTrailViz({ trailData, categoryColors }) {
  const [trailHover, setTrailHover] = useState(null); // { x, y, color, text }
  const W = 340, H = 190;
  const wins = [...(trailData?.wins || [])].sort((a, b) => new Date(a.date) - new Date(b.date));
  const goalName = trailData?.goalName || null;
  const startX = 30, midY = 95;
  const endX = goalName ? 270 : 310;
  const winColor = (w) => w.win.color || categoryColors[w.win.category]?.primary || '#4ade80';
  const trailColor = wins.length ? winColor(wins[0]) : '#6366f1';

  // Gentle S-curve cubic bezier
  const c1x = startX + (endX - startX) * 0.33, c1y = midY - 28;
  const c2x = startX + (endX - startX) * 0.66, c2y = midY + 28;
  const bez = (t, p0, p1, p2, p3) => {
    const mt = 1 - t;
    return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
  };
  const pointAt = (t) => ({ x: bez(t, startX, c1x, c2x, endX), y: bez(t, midY, c1y, c2y, midY) });
  const pathD = `M ${startX} ${midY} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${endX} ${midY}`;
  const truncate = (s, n) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s);

  const goalColor = goalName ? trailColor : null;

  return (
    <>
      <svg width={W} height={H} style={{ display: 'block', overflow: 'visible' }}>
        <style>{`
          @keyframes sb-trail-draw { from { stroke-dashoffset: 420; } to { stroke-dashoffset: 0; } }
          @keyframes sb-star-in { from { opacity: 0; } to { opacity: 1; } }
          @keyframes sb-orbit-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .sb-orbit-ring { animation: sb-orbit-spin 10s linear infinite; }
        `}</style>
        <defs>
          <linearGradient id="sb-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={trailColor} />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
          <filter id="sb-trail-glow">
            <feGaussianBlur stdDeviation="1.6" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          {goalColor && (
            <radialGradient id="sb-planet-grad">
              <stop offset="0%" stopColor="#0a0a15" />
              <stop offset="70%" stopColor={goalColor} stopOpacity="0.5" />
              <stop offset="100%" stopColor={goalColor} />
            </radialGradient>
          )}
        </defs>

        {/* Title + count */}
        {trailData?.trailTitle && (
          <text x={12} y={16} fontSize="11" fontWeight="700" fill="#e2e8f0">{truncate(trailData.trailTitle, 34)}</text>
        )}
        <text x={12} y={H - 8} fontSize="9" fill="#94a3b8">{wins.length} {wins.length === 1 ? 'win' : 'wins'}</text>

        {/* Comet trail path with draw-in animation */}
        <path d={pathD} fill="none" stroke="url(#sb-trail-grad)" strokeWidth={2} opacity={0.6}
          strokeLinecap="round" strokeDasharray={420} style={{ animation: 'sb-trail-draw 1.5s ease-out forwards' }} />

        {/* Stars along the trail */}
        {wins.map((w, i) => {
          const t = wins.length > 1 ? i / (wins.length - 1) : 0.5;
          const { x, y } = pointAt(t);
          const col = winColor(w);
          const hasRef = !!w.win.reflection;
          const sz = hasRef ? 7 : 5;
          const onEnter = () => setTrailHover({ x, y, color: col, text: w.win.text });
          const onLeave = () => setTrailHover(null);
          return (
            <g key={`${w.cardId}-${w.winIdx}`} style={{ opacity: 0, animation: `sb-star-in 0.4s ease-out ${i * 0.12}s forwards`, cursor: 'pointer' }}
              onMouseEnter={onEnter} onMouseLeave={onLeave}>
              <circle cx={x} cy={y} r={sz + 3} fill={col} opacity={0.18} />
              {hasRef ? (
                <polygon filter="url(#sb-trail-glow)"
                  points={`${x},${y - sz - 2} ${x + sz * 0.4},${y - sz * 0.4} ${x + sz + 2},${y} ${x + sz * 0.4},${y + sz * 0.4} ${x},${y + sz + 2} ${x - sz * 0.4},${y + sz * 0.4} ${x - sz - 2},${y} ${x - sz * 0.4},${y - sz * 0.4}`}
                  fill={col} />
              ) : (
                <circle cx={x} cy={y} r={sz} fill={col} filter="url(#sb-trail-glow)" />
              )}
            </g>
          );
        })}

        {/* Goal planet at the destination end */}
        {goalName && (
          <g>
            <text x={290} y={62} textAnchor="middle" fontSize="8" fill="#818cf8" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}>destination</text>
            <g className="sb-orbit-ring" style={{ transformOrigin: '290px 95px' }}>
              <circle cx={290} cy={95} r={24} fill="none" stroke={goalColor} strokeWidth={1} opacity={0.5} strokeDasharray="3,4" />
            </g>
            <circle cx={290} cy={95} r={18} fill="url(#sb-planet-grad)" stroke={goalColor} strokeWidth={0.8} />
            <text x={290} y={132} textAnchor="middle" fontSize="9" fontWeight="600" fill="#e2e8f0">{truncate(goalName, 16)}</text>
          </g>
        )}

        {/* Hover tooltip (in-SVG so it isn't clipped by the panel transform) */}
        {trailHover && (
          <g pointerEvents="none">
            <rect x={Math.max(2, Math.min(trailHover.x - 62, W - 126))} y={Math.max(2, trailHover.y - 40)} width={124} height={26} rx={5}
              fill="rgba(10, 12, 28, 0.97)" stroke={trailHover.color} strokeWidth={0.6} />
            <text x={Math.max(64, Math.min(trailHover.x, W - 64))} y={Math.max(19, trailHover.y - 23)} textAnchor="middle" fontSize="9" fill="#fff">
              {truncate(trailHover.text, 24)}
            </text>
          </g>
        )}
      </svg>
    </>
  );
}
);

export default SbTrailViz;
