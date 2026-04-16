import React, { useState, useMemo } from 'react';
import { Brain, X, Sparkles, Target, Settings } from 'lucide-react';

/**
 * ClassicConstellationVisualization — The original green/orange grid-based theme.
 *
 * Key differences from the "Stellar" theme:
 *   - Stars laid out in a grid by DATE (each card = one cluster)
 *   - Binary green (regular) / orange (reflected) palette
 *   - Blue quasar stars with pulsing jets for goal wins
 *   - Memory bridges (green lines) between same-category stars across days
 *   - Wormhole portals (orange rings) for distant category links
 *   - Elliptical orbits + tiny blue planet dots for goal-linked wins
 *   - TARS robot figures on goal pathways with speech bubbles
 *   - Curved dashed pathways connecting same-goal planets
 *   - Full mesh connections within each day's cluster
 *   - Date labels above each constellation cluster
 *
 * Props: allCards, hoveredStar, setHoveredStar, selectedStar, setSelectedStar
 */
export function ClassicConstellationVisualization({
  allCards,
  hoveredStar,
  setHoveredStar,
  selectedStar,
  setSelectedStar,
}) {
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const [hoveredTARS, setHoveredTARS] = useState(null);

  /* ═══ Helpers ═══ */
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) return 'Today';
    const y = new Date(today); y.setDate(y.getDate() - 1);
    if (date.toDateString() === y.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  /* ═══ Layout math ═══ */
  const {
    constellations, categoryStars, memoryBridges, wormholes,
    planets, goalGroups,
    width, height, cols, starRadius, starBaseSize, showLabels,
    bridgeOpacity,
  } = useMemo(() => {
    if (allCards.length === 0) return {
      constellations: [], categoryStars: {}, memoryBridges: [], wormholes: [],
      planets: [], goalGroups: {}, width: 800, height: 500, cols: 1,
      starRadius: 35, starBaseSize: 5, showLabels: true, bridgeOpacity: 0.3,
    };

    const cardCount = allCards.length;
    const _cols = Math.ceil(Math.sqrt(cardCount));
    const _rows = Math.ceil(cardCount / _cols);
    const cellSize = cardCount <= 30 ? 120 : cardCount <= 90 ? 80 : cardCount <= 180 ? 60 : 45;
    const padding = 60;
    const _width = Math.max(800, _cols * cellSize + padding * 2);
    const _height = Math.max(500, _rows * cellSize + padding * 2);
    const _starRadius = cardCount <= 30 ? 35 : cardCount <= 90 ? 25 : cardCount <= 180 ? 18 : 12;
    const _showLabels = cardCount <= 60;
    const _starBaseSize = cardCount <= 30 ? 5 : cardCount <= 90 ? 4 : cardCount <= 180 ? 3 : 2;
    const _bridgeOpacity = cardCount <= 30 ? 0.3 : cardCount <= 90 ? 0.2 : 0.1;

    const _categoryStars = {};

    // Build constellations (one per card/day)
    const _constellations = allCards.map((card, cardIdx) => {
      const row = Math.floor(cardIdx / _cols);
      const col = cardIdx % _cols;
      const baseX = padding + col * cellSize + cellSize / 2;
      const baseY = padding + row * cellSize + cellSize / 2;

      const stars = card.wins.map((win, winIdx) => {
        const angle = (Math.PI * 2 * winIdx) / card.wins.length - Math.PI / 2;
        const radius = _starRadius + (win.reflection ? 8 : 0);
        const star = {
          x: baseX + Math.cos(angle) * radius,
          y: baseY + Math.sin(angle) * radius,
          win, cardDate: card.date, cardId: card.id,
          cardIdx, winIdx, category: win.category,
          hasReflection: !!win.reflection,
          isGoalWin: !!win.goal,
          reflectionStatus: win.reflection?.status || null,
          goalData: win.goal || null,
        };
        if (!_categoryStars[win.category]) _categoryStars[win.category] = [];
        _categoryStars[win.category].push(star);
        return star;
      });

      return { cardId: card.id, date: card.date, centerX: baseX, centerY: baseY, stars, cardIdx };
    });

    // Memory bridges — same category between adjacent days
    const _memoryBridges = [];
    _constellations.forEach((c, idx) => {
      if (idx < _constellations.length - 1) {
        c.stars.forEach(s1 => {
          _constellations[idx + 1].stars.forEach(s2 => {
            if (s1.category === s2.category)
              _memoryBridges.push({ from: s1, to: s2, strength: s1.hasReflection || s2.hasReflection ? 1 : 0.5 });
          });
        });
      }
    });

    // Wormholes — same category but distant (2+ days apart)
    const _wormholes = [];
    Object.entries(_categoryStars).forEach(([, stars]) => {
      stars.forEach((s1, i) => {
        stars.slice(i + 1).forEach(s2 => {
          if (Math.abs(s1.cardIdx - s2.cardIdx) >= 2)
            _wormholes.push({ from: s1, to: s2, category: s1.category, distance: Math.abs(s1.cardIdx - s2.cardIdx) });
        });
      });
    });

    // Planets for goal-linked wins
    const _planets = [];
    const _goalGroups = {};
    _constellations.forEach(c => {
      c.stars.forEach(star => {
        if (star.isGoalWin && star.goalData) {
          const gText = star.goalData.text;
          const ellipseA = 45, ellipseB = 30;
          const orbitAngle = ((Date.now() / 3000) + star.winIdx) % (Math.PI * 2);
          const planet = {
            x: star.x + ellipseA * Math.cos(orbitAngle),
            y: star.y + ellipseB * Math.sin(orbitAngle),
            starX: star.x, starY: star.y,
            ellipseA, ellipseB,
            goalText: gText, goalData: star.goalData,
            parentStar: star, category: star.category, date: star.cardDate,
          };
          _planets.push(planet);
          if (!_goalGroups[gText]) _goalGroups[gText] = [];
          _goalGroups[gText].push(planet);
        }
      });
    });

    return {
      constellations: _constellations, categoryStars: _categoryStars,
      memoryBridges: _memoryBridges, wormholes: _wormholes,
      planets: _planets, goalGroups: _goalGroups,
      width: _width, height: _height, cols: _cols,
      starRadius: _starRadius, starBaseSize: _starBaseSize,
      showLabels: _showLabels, bridgeOpacity: _bridgeOpacity,
    };
  }, [allCards]);

  /* ═══ TARS messages ═══ */
  const getTARSMessage = (goalText, count) => {
    const msgs = [
      "Excellent work. Mission progressing as planned.",
      `${count} wins logged. Maintaining optimal trajectory.`,
      "Your dedication is admirable. Continue forward.",
      "Calculating success probability: Rising steadily.",
      "Humor setting: 75%. But seriously, great progress.",
      "Recording your achievements. Data looks promising.",
    ];
    return msgs[count % msgs.length];
  };

  /* ═══ Curved pathway + TARS positioning ═══ */
  const generateCurvedPath = (planetGroup) => {
    if (planetGroup.length < 2) return null;
    const sorted = [...planetGroup].sort((a, b) => new Date(a.date) - new Date(b.date));
    let pathD = `M ${sorted[0].x} ${sorted[0].y}`;
    for (let i = 0; i < sorted.length - 1; i++) {
      const cur = sorted[i], nxt = sorted[i + 1];
      const mx = (cur.x + nxt.x) / 2, my = (cur.y + nxt.y) / 2;
      pathD += ` C ${mx} ${my - 50}, ${mx} ${my + 50}, ${nxt.x} ${nxt.y}`;
    }
    const mi = Math.floor(sorted.length / 2);
    let tx, ty;
    if (sorted.length === 2) { tx = (sorted[0].x + sorted[1].x) / 2; ty = (sorted[0].y + sorted[1].y) / 2; }
    else { tx = sorted[mi].x; ty = sorted[mi].y - 40; }
    return { pathD, sortedPlanets: sorted, tarsX: tx, tarsY: ty };
  };

  /* ═══ Nebula palette ═══ */
  const nebulaPalette = {
    Knowledge: '#8b5cf6', Tech: '#3b82f6', Fitness: '#10b981',
    Social: '#ec4899', Work: '#f59e0b', Mindfulness: '#14b8a6',
    Creative: '#f43f5e', Goals: '#06b6d4',
  };

  /* ═══ Empty state ═══ */
  if (allCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-96 bg-gradient-to-b from-slate-950 to-blue-950 rounded-xl p-12">
        <Brain className="w-20 h-20 text-slate-700 mb-4" />
        <p className="text-slate-400 text-lg font-bold">Your constellation is empty</p>
        <p className="text-slate-500 text-sm">Generate data from Settings → Dev Tools</p>
      </div>
    );
  }

  /* ═══ RENDER ═══ */
  return (
    <div className="w-full overflow-x-auto bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 rounded-xl p-4 relative">
      {/* Background twinkling stars (div-based) */}
      <div className="absolute inset-0 overflow-hidden rounded-xl opacity-30">
        {Array.from({ length: Math.min(100, allCards.length * 2) }, (_, i) => (
          <div key={i} className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i * 0.3) % 3}s` }}
          />
        ))}
      </div>

      <svg width={width} height={height} className="mx-auto relative z-10" style={{ minWidth: width }}>
        <defs>
          <filter id="glow-g"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="glow-o"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="glow-b"><feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <filter id="glow-intense"><feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="star-green"><stop offset="0%" stopColor="#22c55e" stopOpacity="1" /><stop offset="100%" stopColor="#16a34a" stopOpacity="0.8" /></radialGradient>
          <radialGradient id="star-orange"><stop offset="0%" stopColor="#fb923c" stopOpacity="1" /><stop offset="100%" stopColor="#f97316" stopOpacity="0.9" /></radialGradient>
          {Object.entries(nebulaPalette).map(([cat, color]) => (
            <radialGradient key={cat} id={`classic-nebula-${cat}`}>
              <stop offset="0%" stopColor={color} stopOpacity="0.3" />
              <stop offset="50%" stopColor={color} stopOpacity="0.15" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>

        {/* ── Nebula clouds ── */}
        {Object.entries(categoryStars).map(([cat, stars]) =>
          stars.length >= 2 && nebulaPalette[cat]
            ? stars.map((s, i) => (
                <circle key={`neb-${cat}-${i}`} cx={s.x} cy={s.y} r="80"
                  fill={`url(#classic-nebula-${cat})`} className="animate-pulse"
                  style={{ animationDuration: '6s', animationDelay: `${i * 0.5}s` }}
                />
              ))
            : null
        )}

        {/* ── Wormholes ── */}
        {wormholes.map((w, i) => {
          const mx = (w.from.x + w.to.x) / 2, my = (w.from.y + w.to.y) / 2;
          return (
            <g key={`wh-${i}`} opacity="0.4">
              <circle cx={w.from.x} cy={w.from.y} r="15" fill="none" stroke="#f97316" strokeWidth="2" opacity="0.5" className="animate-pulse" style={{ animationDuration: '3s' }} />
              <circle cx={w.from.x} cy={w.from.y} r="10" fill="none" stroke="#f97316" strokeWidth="1" opacity="0.3" />
              <circle cx={w.to.x} cy={w.to.y} r="15" fill="none" stroke="#f97316" strokeWidth="2" opacity="0.5" className="animate-pulse" style={{ animationDuration: '3s', animationDelay: '0.5s' }} />
              <circle cx={w.to.x} cy={w.to.y} r="10" fill="none" stroke="#f97316" strokeWidth="1" opacity="0.3" />
              <path d={`M ${w.from.x} ${w.from.y} Q ${mx} ${my - 50} ${w.to.x} ${w.to.y}`}
                fill="none" stroke="#f97316" strokeWidth="1" opacity="0.2" strokeDasharray="5,5">
                <animate attributeName="stroke-dashoffset" from="0" to="10" dur="1s" repeatCount="indefinite" />
              </path>
            </g>
          );
        })}

        {/* ── Goal pathways + TARS ── */}
        {Object.entries(goalGroups).map(([gText, group]) => {
          const res = generateCurvedPath(group);
          if (!res) return null;
          const { pathD, sortedPlanets, tarsX, tarsY } = res;
          const isHovered = hoveredPlanet && hoveredPlanet.goalText === gText;
          const isTH = hoveredTARS === gText;
          const tarsMsg = getTARSMessage(gText, sortedPlanets.length);
          return (
            <g key={`pw-${gText}`}>
              {isHovered && <path d={pathD} fill="none" stroke="#22c55e" strokeWidth="6" opacity="0.4" filter="url(#glow-intense)" className="animate-pulse" style={{ animationDuration: '1s' }} />}
              <path d={pathD} fill="none" stroke={isHovered ? '#22c55e' : '#60a5fa'}
                strokeWidth={isHovered ? '2.5' : '1.5'} opacity={isHovered ? '1' : '0.8'}
                strokeDasharray="10,10" strokeLinecap="round" style={{ transition: 'all 0.3s ease' }}>
                <animate attributeName="stroke-dashoffset" from="0" to="20" dur={isHovered ? '0.5s' : '1.2s'} repeatCount="indefinite" />
              </path>
              {group.map((p, i) => (
                <g key={i}>
                  <circle cx={p.x} cy={p.y} r={isHovered ? '6' : '4'} fill={isHovered ? '#22c55e' : '#60a5fa'} opacity="0.3" />
                  <circle cx={p.x} cy={p.y} r={isHovered ? '4' : '3'} fill={isHovered ? '#22c55e' : '#60a5fa'} opacity={isHovered ? '1' : '0.9'} />
                </g>
              ))}

              {/* TARS Robot */}
              <g transform={`translate(${tarsX}, ${tarsY})`}
                onMouseEnter={() => setHoveredTARS(gText)} onMouseLeave={() => setHoveredTARS(null)}
                style={{ cursor: 'pointer' }}>
                <rect x="-6" y="-10" width="12" height="20" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" rx="1">
                  <animate attributeName="y" values="-10;-11;-10" dur="1s" repeatCount="indefinite" />
                </rect>
                <rect x="-5" y="-8" width="10" height="6" fill="#334155" stroke="#60a5fa" strokeWidth="0.5">
                  <animate attributeName="y" values="-8;-9;-8" dur="1s" repeatCount="indefinite" />
                </rect>
                <rect x="-4" y="-14" width="8" height="4" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" rx="1">
                  <animate attributeName="y" values="-14;-15;-14" dur="1s" repeatCount="indefinite" />
                </rect>
                <circle cx="0" cy="-12" r="1.5" fill="#60a5fa" opacity="0.9">
                  <animate attributeName="opacity" values="0.9;0.5;0.9" dur="2s" repeatCount="indefinite" />
                  <animate attributeName="cy" values="-12;-13;-12" dur="1s" repeatCount="indefinite" />
                </circle>
                <line x1="-3" y1="8" x2="-3" y2="12" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round">
                  <animate attributeName="y2" values="12;13;12" dur="0.5s" repeatCount="indefinite" />
                </line>
                <line x1="3" y1="8" x2="3" y2="12" stroke="#60a5fa" strokeWidth="1.5" strokeLinecap="round">
                  <animate attributeName="y2" values="12;11;12" dur="0.5s" repeatCount="indefinite" />
                </line>
                {isTH && <circle cx="0" cy="0" r="20" fill="#60a5fa" opacity="0.1" filter="url(#glow-g)" />}
                {isTH && (
                  <g>
                    <rect x="20" y="-25" width="140" height="40" fill="#1e293b" stroke="#60a5fa" strokeWidth="1.5" rx="8" opacity="0.95" />
                    <polygon points="20,-10 15,-5 20,-5" fill="#1e293b" stroke="#60a5fa" strokeWidth="1" />
                    <text x="90" y="-10" textAnchor="middle" fill="#60a5fa" fontSize="9" fontWeight="bold" fontFamily="monospace">
                      {tarsMsg.substring(0, 35)}
                    </text>
                    {tarsMsg.length > 35 && (
                      <text x="90" y="0" textAnchor="middle" fill="#60a5fa" fontSize="9" fontWeight="bold" fontFamily="monospace">
                        {tarsMsg.substring(35, 70)}
                      </text>
                    )}
                  </g>
                )}
              </g>
            </g>
          );
        })}

        {/* ── Elliptical orbits & planet dots ── */}
        {planets.map((planet, idx) => {
          const isH = hoveredPlanet && hoveredPlanet.goalText === planet.goalText;
          const pc = planet.category === 'Tech' ? '#3b82f6' : planet.category === 'Fitness' ? '#10b981'
            : planet.category === 'Knowledge' ? '#8b5cf6' : planet.category === 'Work' ? '#f59e0b' : '#22c55e';
          return (
            <g key={`pl-${idx}`}>
              <ellipse cx={planet.starX} cy={planet.starY} rx={planet.ellipseA} ry={planet.ellipseB}
                fill="none" stroke={isH ? pc : '#4b5563'} strokeWidth={isH ? '2' : '1'}
                opacity={isH ? '0.7' : '0.3'} strokeDasharray="4,4" style={{ transition: 'all 0.3s ease' }} />
              {isH && <circle cx={planet.x} cy={planet.y} r="6" fill={pc} opacity="0.15" filter="url(#glow-g)" />}
              <circle cx={planet.x} cy={planet.y} r={isH ? '2.5' : '2'} fill={pc}
                opacity={isH ? '0.95' : '0.8'} filter={isH ? 'url(#glow-g)' : 'none'}
                className={isH ? 'animate-pulse' : ''} style={{ cursor: 'pointer', transition: 'all 0.3s ease', animationDuration: '1.5s' }}
                onMouseEnter={() => setHoveredPlanet(planet)} onMouseLeave={() => setHoveredPlanet(null)}>
                <title>🪐 {planet.goalText}</title>
              </circle>
              {isH && <circle cx={planet.x} cy={planet.y} r="6" fill="none" stroke={pc} strokeWidth="1" opacity="0.5" className="animate-pulse" style={{ animationDuration: '1.5s' }} />}
            </g>
          );
        })}

        {/* ── Memory bridges ── */}
        {memoryBridges.map((b, i) => (
          <line key={`mb-${i}`} x1={b.from.x} y1={b.from.y} x2={b.to.x} y2={b.to.y}
            stroke="#22c55e" strokeWidth={b.strength * (allCards.length <= 90 ? 1.5 : 1) + 1}
            opacity={bridgeOpacity * b.strength} filter="url(#glow-g)" />
        ))}

        {/* ── Constellations (per-day clusters) ── */}
        {constellations.map((c) => (
          <g key={c.cardId}>
            {/* Date label */}
            {showLabels && (
              <text x={c.centerX} y={c.centerY - starRadius - 15} textAnchor="middle"
                fill="#22c55e" fontSize={allCards.length <= 30 ? '9' : '7'} fontWeight="bold" opacity="0.6">
                {formatDate(c.date)}
              </text>
            )}

            {/* Center reflection glow */}
            {c.stars.some(s => s.hasReflection) && (
              <circle cx={c.centerX} cy={c.centerY} r="8" fill="url(#star-orange)" opacity="0.6" filter="url(#glow-o)" />
            )}

            {/* Intra-day connections (full mesh) */}
            {c.stars.map((s, i) =>
              c.stars.slice(i + 1).map((s2, j) => (
                <line key={`ic-${c.cardId}-${i}-${j}`} x1={s.x} y1={s.y} x2={s2.x} y2={s2.y}
                  stroke={s.hasReflection || s2.hasReflection ? '#f97316' : s.isGoalWin || s2.isGoalWin ? '#3b82f6' : '#22c55e'}
                  strokeWidth="0.5" opacity="0.2" />
              ))
            )}

            {/* Reflection halos */}
            {c.stars.filter(s => s.hasReflection).map((s, i) => (
              <g key={`rh-${i}`}>
                <circle cx={s.x} cy={s.y} r="15" fill="none" stroke="#f97316" strokeWidth="0.5" opacity="0.3" className="animate-pulse" style={{ animationDuration: '3s' }} />
                <line x1={c.centerX} y1={c.centerY} x2={s.x} y2={s.y} stroke="#f97316" strokeWidth="1" opacity="0.3" strokeDasharray="2,2" />
              </g>
            ))}

            {/* Stars */}
            {c.stars.map((s, i) => {
              const isGoal = s.isGoalWin;
              const size = isGoal ? starBaseSize + 3 : s.hasReflection ? starBaseSize + 2 : starBaseSize;
              const color = isGoal ? '#3b82f6' : s.hasReflection ? 'url(#star-orange)' : 'url(#star-green)';
              const filter = isGoal ? 'url(#glow-b)' : s.hasReflection ? 'url(#glow-o)' : 'url(#glow-g)';
              const isHov = hoveredStar?.category === s.category;
              const isActive = hoveredStar?.cardId === s.cardId && hoveredStar?.winIdx === s.winIdx;

              if (isGoal) {
                /* ── QUASAR ── */
                return (
                  <g key={i} className="cursor-pointer"
                    onMouseEnter={() => setHoveredStar(s)} onMouseLeave={() => setHoveredStar(null)}
                    onClick={() => setSelectedStar(s)}>
                    <circle cx={s.x} cy={s.y} r={size + 8} fill="none" stroke="#3b82f6" strokeWidth="0.5" opacity="0.2" className="animate-pulse" />
                    <circle cx={s.x} cy={s.y} r={size + 5} fill="none" stroke="#60a5fa" strokeWidth="0.5" opacity="0.3" className="animate-pulse" style={{ animationDelay: '0.2s' }} />
                    {/* Jets */}
                    <line x1={s.x} y1={s.y - size - 10} x2={s.x} y2={s.y - size - 2} stroke="#3b82f6" strokeWidth="1.5" opacity="0.6" />
                    <line x1={s.x} y1={s.y + size + 2} x2={s.x} y2={s.y + size + 10} stroke="#3b82f6" strokeWidth="1.5" opacity="0.6" />
                    <circle cx={s.x} cy={s.y} r={size + 2} fill="#60a5fa" opacity="0.4" filter={filter} className="animate-pulse" />
                    <circle cx={s.x} cy={s.y} r={size} fill="#3b82f6" filter={filter} />
                    <circle cx={s.x} cy={s.y} r={size * 0.4} fill="#ffffff" opacity="0.8" />
                    <title>{s.win.text} ⚡ QUASAR (Goal Win)</title>
                  </g>
                );
              }

              return (
                <g key={i}>
                  {/* Outer glow ring */}
                  <circle cx={s.x} cy={s.y} r={size + 8} fill="none"
                    stroke={s.hasReflection ? '#f97316' : '#22c55e'} strokeWidth="1"
                    opacity={isHov ? 0.6 : 0.1} className="animate-pulse" style={{ animationDuration: '2s' }} />
                  {/* Ambient glow */}
                  <circle cx={s.x} cy={s.y} r={size + 3}
                    fill={s.hasReflection ? '#f97316' : '#22c55e'}
                    opacity={isActive ? 0.4 : 0.2}
                    className={s.reflectionStatus === 'open' || s.reflectionStatus === 'in_progress' ? 'animate-pulse' : ''}
                    style={{ animationDuration: '2s' }} />
                  {/* The star */}
                  <circle cx={s.x} cy={s.y} r={size + (isHov ? 2 : 0)} fill={color} filter={filter}
                    className={`cursor-pointer transition-all ${s.reflectionStatus === 'open' ? 'animate-pulse' : ''}`}
                    style={{ animationDuration: '2s' }}
                    onMouseEnter={() => setHoveredStar(s)} onMouseLeave={() => setHoveredStar(null)}
                    onClick={() => setSelectedStar(s)}>
                    <title>{s.win.text}</title>
                  </circle>
                  {/* Cross-hairs for reflected */}
                  {s.hasReflection && allCards.length <= 90 && (
                    <>
                      <line x1={s.x - 6} y1={s.y} x2={s.x + 6} y2={s.y} stroke="#f97316" strokeWidth="0.5" opacity="0.4" />
                      <line x1={s.x} y1={s.y - 6} x2={s.x} y2={s.y + 6} stroke="#f97316" strokeWidth="0.5" opacity="0.4" />
                    </>
                  )}
                </g>
              );
            })}
          </g>
        ))}

        {/* ── Hover entanglement lines ── */}
        {hoveredStar && categoryStars[hoveredStar.category]?.map((s, i) => {
          if (s.cardId === hoveredStar.cardId && s.winIdx === hoveredStar.winIdx) return null;
          return (
            <line key={`ent-${i}`} x1={hoveredStar.x} y1={hoveredStar.y} x2={s.x} y2={s.y}
              stroke="#22c55e" strokeWidth="1.5" opacity="0.6" filter="url(#glow-g)" strokeDasharray="4,4">
              <animate attributeName="stroke-dashoffset" from="0" to="8" dur="0.5s" repeatCount="indefinite" />
            </line>
          );
        })}

        {/* ── Inter-day spine ── */}
        {constellations.map((c, i) => {
          if (i >= constellations.length - 1) return null;
          const n = constellations[i + 1];
          return <line key={`spine-${i}`} x1={c.centerX} y1={c.centerY} x2={n.centerX} y2={n.centerY}
            stroke="#1e40af" strokeWidth="0.5" opacity="0.15" strokeDasharray="3,3" />;
        })}
      </svg>

      {/* ── Legend ── */}
      <div className="mt-4 flex flex-wrap gap-3 justify-center">
        <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" style={{ boxShadow: '0 0 6px rgba(34,197,94,0.6)' }} /><span className="text-xs text-slate-400">Win (Star)</span></div>
        <div className="flex items-center gap-1">
          <div className="relative"><div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" style={{ boxShadow: '0 0 6px rgba(249,115,22,0.8)' }} /></div>
          <span className="text-xs text-slate-400">Reflected</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-blue-500" style={{ boxShadow: '0 0 4px rgba(96,165,250,0.8)' }} />
          <span className="text-xs text-slate-400">Goal Planet</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="20" height="12"><path d="M 2 6 Q 10 3, 18 6" fill="none" stroke="#60a5fa" strokeWidth="1.5" strokeDasharray="4,4" opacity="0.8" /></svg>
          <span className="text-xs text-slate-400">Goal Pathway</span>
        </div>
        <div className="flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 12 12"><rect x="3" y="1" width="6" height="10" fill="#1e293b" stroke="#60a5fa" strokeWidth="0.8" rx="1" /><circle cx="6" cy="4" r="0.8" fill="#60a5fa" /></svg>
          <span className="text-xs text-slate-400">TARS</span>
        </div>
        <div className="flex items-center gap-1"><svg width="16" height="10"><line x1="0" y1="5" x2="16" y2="5" stroke="#22c55e" strokeWidth="2" opacity="0.6" /></svg><span className="text-xs text-slate-400">Memory Bridge</span></div>
        <div className="flex items-center gap-1"><svg width="16" height="12"><circle cx="8" cy="6" r="5" fill="none" stroke="#f97316" strokeWidth="1.5" opacity="0.5" /></svg><span className="text-xs text-slate-400">Wormhole</span></div>
      </div>

      {/* ── Hover info ── */}
      {hoveredPlanet && (
        <div className="mt-3 text-center relative z-10">
          <div className="inline-block bg-slate-900/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-green-500/40">
            <div className="text-green-400 font-bold text-sm mb-1">🪐 {hoveredPlanet.goalText}</div>
            <div className="text-slate-400 text-xs">
              {goalGroups[hoveredPlanet.goalText]?.length || 0} wins tracking this goal
              {hoveredPlanet.goalData?.deadline && (
                <span className="ml-2">• Target: {new Date(hoveredPlanet.goalData.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Stats bar ── */}
      <div className="mt-4 text-center">
        <div className="inline-flex gap-4 bg-slate-900/50 px-4 py-2 rounded-full border border-green-500/30 text-xs">
          <div><span className="font-bold text-green-400">{allCards.reduce((s, c) => s + c.wins.length, 0)}</span> <span className="text-slate-500">stars</span></div>
          <div><span className="font-bold text-orange-400">{allCards.reduce((s, c) => s + c.wins.filter(w => w.reflection).length, 0)}</span> <span className="text-slate-500">reflected</span></div>
          <div><span className="font-bold text-blue-400">{Object.keys(goalGroups).length}</span> <span className="text-slate-500">goals</span></div>
          <div><span className="font-bold text-purple-400">{allCards.length}</span> <span className="text-slate-500">days</span></div>
          {Object.keys(goalGroups).length > 0 && <div><span className="text-blue-300">🤖</span> <span className="text-slate-500">TARS active</span></div>}
        </div>
      </div>

      {/* ── Selected star modal ── */}
      {selectedStar && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setSelectedStar(null)}>
          <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-xl p-5 max-w-md w-full border border-green-500/40 shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setSelectedStar(null)} className="absolute top-3 right-3 text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            <div className="flex items-center gap-2 mb-2">
              <div className={`w-3 h-3 rounded-full ${selectedStar.isGoalWin ? 'bg-blue-500' : selectedStar.hasReflection ? 'bg-orange-500' : 'bg-green-500'}`}
                style={selectedStar.isGoalWin ? { boxShadow: '0 0 8px #3b82f6' } : {}} />
              <span className="text-xs text-slate-400">{formatDate(selectedStar.cardDate)}</span>
              <span className="px-2 py-0.5 bg-slate-700 text-slate-300 rounded-full text-xs">{selectedStar.category}</span>
              {selectedStar.isGoalWin && <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full text-xs font-bold">⚡ QUASAR</span>}
            </div>
            <h3 className="text-lg font-bold text-green-400 mb-3">{selectedStar.win.text}</h3>
            {selectedStar.isGoalWin && selectedStar.goalData && (
              <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30 mb-3">
                <div className="text-xs font-bold text-blue-400 mb-1">⚡ Higher Purpose</div>
                <p className="text-slate-300 text-sm">{selectedStar.goalData.text}</p>
                <p className="text-xs text-blue-400/70 mt-1">This win contributes to something bigger</p>
              </div>
            )}
            {selectedStar.win.reflection && (
              <div className="p-3 bg-orange-500/10 rounded-lg border border-orange-500/30">
                <div className="text-xs font-bold text-orange-400 mb-1">Reflection</div>
                <p className="text-slate-300 text-sm italic">{selectedStar.win.reflection.text}</p>
                <div className="mt-2 text-xs text-slate-500">
                  Status: {selectedStar.win.reflection.status === 'open' ? '🟡 Open' : selectedStar.win.reflection.status === 'in_progress' ? '🟠 WIP' : '✅ Done'}
                </div>
              </div>
            )}
            {/* Connected knowledge */}
            {categoryStars[selectedStar.category]?.length > 1 && (
              <div className="mt-3 border-t border-slate-700 pt-3">
                <h4 className="text-sm font-bold text-slate-300 mb-2 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-green-400" />
                  Connected ({categoryStars[selectedStar.category].length - 1} links)
                </h4>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {categoryStars[selectedStar.category]
                    .filter(s => !(s.cardId === selectedStar.cardId && s.winIdx === selectedStar.winIdx))
                    .slice(0, 6)
                    .map((cs, i) => (
                      <div key={i} className="text-xs text-slate-400 cursor-pointer hover:text-green-400 transition-colors"
                        onClick={(e) => { e.stopPropagation(); setSelectedStar(cs); }}>
                        <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${cs.hasReflection ? 'bg-orange-500' : 'bg-green-500'}`} />
                        {formatDate(cs.cardDate)}: {cs.win.text}
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
