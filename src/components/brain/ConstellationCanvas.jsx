import React, { useState, useMemo, useRef, useEffect } from 'react';
import { getConstellationPattern } from '../../constants/constellations';
import { ArrowLeft, ChevronRight, Sparkles, X } from '../icons';

const ConstellationCanvas = React.memo(function ConstellationCanvas({ cards, categoryColors, forceAnimate, sbHighlightedWins = [] }) {
  const allCards = cards;
  const sbHi = new Set((sbHighlightedWins || []).map((h) => `${h.cardId}::${h.winIdx}`));
  const [hoveredStar, setHoveredStar] = useState(null);
  const [selectedStar, setSelectedStar] = useState(null);
  const [selectedConstellation, setSelectedConstellation] = useState(null);
  const [hoveredPlanet, setHoveredPlanet] = useState(null);
  const stats = useMemo(() => {
    const totalWins = cards.reduce((s, c) => s + c.wins.length, 0);
    const totalReflections = cards.reduce((s, c) => s + c.wins.filter((w) => w.reflection).length, 0);
    const blackHoleCandidates = cards.reduce((s, c) => s + c.wins.filter((w) => w.reflection?.status === 'open' && (new Date() - new Date(w.reflection.createdDate)) / (1000 * 60 * 60 * 24) >= 14).length, 0);
    return { totalWins, totalReflections, blackHoleCandidates };
  }, [cards]);

  // Force every SMIL animation in this constellation to (re)start when the cards
  // change — Chrome leaves animateMotion frozen on a same-shaped remount otherwise.
  useEffect(() => {
    const timer = setTimeout(() => {
      const animations = document.querySelectorAll('animateMotion, animate, animateTransform');
      animations.forEach((el) => {
        try { el.beginElement(); } catch (e) {}
      });
    }, 100);
    return () => clearTimeout(timer);
  }, [cards]);

  return (() => {
    if (allCards.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-80 rounded-xl p-8 relative overflow-hidden">
          {/* Empty state nebula background */}
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950" />
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />
          <div className="relative z-10 text-center">
            <div className="text-6xl mb-4">🌌</div>
            <p className="text-slate-300 text-lg font-bold">Your universe awaits</p>
            <p className="text-slate-500 text-sm mt-1">Add wins to start building your constellation</p>
          </div>
        </div>
      );
    }

    const categoryStars = {};
    const totalCards = allCards.length;
    const now = new Date();

    // LOD tier (this component renders tiers 1 & 2; tier 3 uses the dot map).
    // animate = full CSS/SMIL animations (Tier 1 only). Tier 2 renders everything statically.
    const tier = totalCards <= 30 ? 1 : totalCards <= 90 ? 2 : 3;
    const animate = forceAnimate || tier === 1;

    // Adaptive sizing
    let cellSize = totalCards > 200 ? 65 : totalCards > 120 ? 75 : totalCards > 60 ? 90 : totalCards > 30 ? 110 : 130;
    let baseStarSize = totalCards > 200 ? 2.5 : totalCards > 120 ? 3 : totalCards > 60 ? 4 : totalCards > 30 ? 5 : 6;
    const constellationScale = cellSize * 0.35;

    const cols = Math.ceil(Math.sqrt(totalCards * 1.4));
    const rows = Math.ceil(totalCards / cols);
    const padding = 70;
    const width = cols * cellSize + padding * 2;
    const height = rows * cellSize + padding * 2;

    // Build constellations
    const constellations = allCards.map((card, cardIdx) => {
      const row = Math.floor(cardIdx / cols);
      const col = cardIdx % cols;
      const centerX = padding + col * cellSize + cellSize / 2;
      const centerY = padding + row * cellSize + cellSize / 2;
      const cardDate = new Date(card.date);
      const daysAgo = Math.floor((now - cardDate) / (1000 * 60 * 60 * 24));
      const isRecent = daysAgo <= 7;
      
      const starCount = card.wins.length;
      const pattern = getConstellationPattern(starCount, cardIdx);
      
      const stars = card.wins.map((win, winIdx) => {
        let posX, posY;
        if (winIdx < pattern.stars.length) {
          posX = centerX + (pattern.stars[winIdx][0] - 0.5) * constellationScale * 2;
          posY = centerY + (pattern.stars[winIdx][1] - 0.5) * constellationScale * 2;
        } else {
          const angle = (Math.PI * 2 * winIdx) / starCount;
          posX = centerX + Math.cos(angle) * constellationScale * 0.6;
          posY = centerY + Math.sin(angle) * constellationScale * 0.6;
        }
        
        // Check if reflection is old (black hole candidate)
        const isBlackHole = win.reflection?.status === 'open' && 
          (now - new Date(win.reflection.createdDate)) / (1000 * 60 * 60 * 24) >= 14;
        
        const star = {
          x: posX, y: posY, win, cardDate: card.date, cardId: card.id, cardIdx, winIdx,
          category: win.category, hasReflection: !!win.reflection, isRecent, isBlackHole,
          patternName: pattern.name, daysAgo,
          reflectionStatus: win.reflection?.status || null
        };
        
        if (!categoryStars[win.category]) categoryStars[win.category] = [];
        categoryStars[win.category].push(star);
        return star;
      });

      const connections = pattern.connections.filter(([a, b]) => a < stars.length && b < stars.length);
      return { cardId: card.id, cardIdx, date: card.date, centerX, centerY, stars, connections, patternName: pattern.name, isRecent, daysAgo };
    });

    // Memory bridges
    const memoryBridges = [];
    const maxBridges = totalCards > 150 ? 50 : totalCards > 80 ? 80 : 120;
    const bridgeSkip = totalCards > 100 ? 3 : totalCards > 50 ? 2 : 1;
    
    for (let i = 0; i < Math.min(constellations.length - bridgeSkip, 60); i += bridgeSkip) {
      const currentStars = constellations[i].stars;
      const nextIdx = Math.min(i + bridgeSkip, constellations.length - 1);
      const nextStars = constellations[nextIdx].stars;
      
      const connectedCategories = new Set();
      for (const star1 of currentStars) {
        if (connectedCategories.has(star1.category)) continue;
        for (const star2 of nextStars) {
          if (star1.category === star2.category && memoryBridges.length < maxBridges) {
            const color = categoryColors[star1.category]?.primary || '#4ade80';
            memoryBridges.push({ from: star1, to: star2, color });
            connectedCategories.add(star1.category);
            break;
          }
        }
      }
    }

    // ===== Goal / planet system (lives spatially inside the constellation) =====
    // Map each goal to a category color (taken from the first win that uses it)
    const goalCategory = {};
    allCards.forEach(card => card.wins.forEach(win => {
      const g = win.goal && win.goal.trim();
      if (g && !goalCategory[g]) goalCategory[g] = win.category;
    }));

    const PLANET_ORBIT_RX = 35;
    const PLANET_ORBIT_RY = 20;
    const PLANET_RADIUS = 6;

    // Build planets per card. Multiple wins on the SAME day sharing a goal
    // collapse into ONE planet orbiting the midpoint between their stars (binary system).
    const planets = [];
    constellations.forEach((constellation) => {
      const groups = {};
      constellation.stars.forEach((star) => {
        const g = star.win.goal && star.win.goal.trim();
        if (g) (groups[g] || (groups[g] = [])).push(star);
      });
      Object.entries(groups).forEach(([goal, gStars]) => {
        const cx = gStars.reduce((sum, s) => sum + s.x, 0) / gStars.length;
        const cy = gStars.reduce((sum, s) => sum + s.y, 0) / gStars.length;
        const category = goalCategory[goal] || gStars[0].category;
        const color = categoryColors[category]?.primary || '#4ade80';
        planets.push({
          key: `${constellation.cardId}::${goal}`,
          cardId: constellation.cardId,
          date: constellation.date,
          goal, cx, cy, color, category,
          stars: gStars,
          isBinary: gStars.length >= 2
        });
      });
    });

    // Same-goal pathways: connect planets that share a goal across different days
    // with a glowing curved cubic-bezier path.
    const goalPlanetGroups = {};
    planets.forEach((p) => (goalPlanetGroups[p.goal] || (goalPlanetGroups[p.goal] = [])).push(p));
    const goalPathways = [];
    Object.entries(goalPlanetGroups).forEach(([goal, ps]) => {
      if (ps.length < 2) return;
      const sorted = [...ps].sort((a, b) => new Date(a.date) - new Date(b.date));
      const category = goalCategory[goal] || sorted[0].category;
      const color = categoryColors[category]?.primary || '#4ade80';
      for (let i = 0; i < sorted.length - 1; i++) {
        const p1 = sorted[i];
        const p2 = sorted[i + 1];
        const dx = p2.cx - p1.cx;
        const dy = p2.cy - p1.cy;
        const dist = Math.hypot(dx, dy) || 1;
        const bow = Math.min(dist * 0.3, 60);
        const nx = -dy / dist;
        const ny = dx / dist;
        const c1x = p1.cx + dx * 0.33 + nx * bow;
        const c1y = p1.cy + dy * 0.33 + ny * bow;
        const c2x = p1.cx + dx * 0.66 + nx * bow;
        const c2y = p1.cy + dy * 0.66 + ny * bow;
        goalPathways.push({
          key: `${goal}::${i}`,
          goal, color, category,
          d: `M ${p1.cx} ${p1.cy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.cx} ${p2.cy}`
        });
      }
    });

    const showDateLabels = totalCards <= 35;
    const showPatternNames = totalCards <= 15;

    // Generate random but consistent nebula positions
    const nebulae = [
      { x: '15%', y: '20%', size: 200, color: 'purple', opacity: 0.12 },
      { x: '75%', y: '30%', size: 180, color: 'blue', opacity: 0.1 },
      { x: '45%', y: '70%', size: 220, color: 'indigo', opacity: 0.08 },
      { x: '85%', y: '80%', size: 150, color: 'pink', opacity: 0.1 },
      { x: '25%', y: '85%', size: 170, color: 'cyan', opacity: 0.08 }
    ];

    return (
      <div className="w-full overflow-x-auto rounded-xl relative" style={{ background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 25%, #16213e 50%, #1a1a2e 75%, #0f0f1a 100%)' }}>
        
        {/* CSS Animations - breathing universe */}
        <style>{`
          @keyframes twinkle {
            0%, 100% { opacity: 0.15; }
            50% { opacity: 0.6; }
          }
          @keyframes twinkle-fast {
            0%, 100% { opacity: 0.2; }
            50% { opacity: 0.8; }
          }
          @keyframes pulse-ring {
            0%, 100% { opacity: 0.25; stroke-width: 1; }
            50% { opacity: 0.7; stroke-width: 2; }
          }
          .pulse-ring { animation: pulse-ring 2s ease-in-out infinite; }
          @keyframes black-hole-spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes shooting-star {
            0% { transform: translateX(0) translateY(0); opacity: 1; }
            70% { opacity: 1; }
            100% { transform: translateX(250px) translateY(250px); opacity: 0; }
          }
          @keyframes flow-dash {
            to { stroke-dashoffset: -20; }
          }
          @keyframes nebula-breathe {
            0%, 100% { opacity: 0.08; }
            50% { opacity: 0.12; }
          }
          .twinkle { animation: twinkle 4s ease-in-out infinite; }
          .twinkle-fast { animation: twinkle-fast 2s ease-in-out infinite; }
          .pulse-opacity { animation: pulse-opacity 3s ease-in-out infinite; }
          .black-hole-spin { animation: black-hole-spin 20s linear infinite; }
          .shooting-star { animation: shooting-star 6s ease-out infinite; }
          .flow-dash { animation: flow-dash 3s linear infinite; }
          .nebula-breathe { animation: nebula-breathe 8s ease-in-out infinite; }
          @keyframes sb-highlight-pulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.25); } }
          .sb-highlight-pulse { animation: sb-highlight-pulse 1.5s ease-in-out infinite; }
        `}</style>

        {/* Nebula clouds - breathing */}
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          {nebulae.map((nebula, i) => (
            <div key={i} className={animate ? 'nebula-breathe' : ''} style={{
              position: 'absolute',
              left: nebula.x, top: nebula.y,
              width: nebula.size, height: nebula.size,
              background: `radial-gradient(circle, ${
                nebula.color === 'purple' ? 'rgba(139, 92, 246, 0.15)' :
                nebula.color === 'blue' ? 'rgba(59, 130, 246, 0.12)' :
                nebula.color === 'indigo' ? 'rgba(99, 102, 241, 0.1)' :
                nebula.color === 'pink' ? 'rgba(236, 72, 153, 0.12)' :
                'rgba(34, 211, 238, 0.1)'
              } 0%, transparent 70%)`,
              borderRadius: '50%',
              filter: 'blur(40px)',
              animationDelay: `${i * 2}s`
            }} />
          ))}
        </div>

        {/* Background stars - twinkling */}
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          {[...Array(50)].map((_, i) => (
            <div key={i} className={animate ? (i % 4 === 0 ? 'twinkle-fast' : 'twinkle') : ''} style={{
              position: 'absolute',
              left: `${(i * 17) % 100}%`,
              top: `${(i * 23) % 100}%`,
              width: i % 5 === 0 ? 2 : 1,
              height: i % 5 === 0 ? 2 : 1,
              backgroundColor: '#fff',
              borderRadius: '50%',
              animationDelay: `${(i * 0.5) % 5}s`
            }} />
          ))}
        </div>

        {/* Shooting star */}
        <div className="absolute top-16 left-16 pointer-events-none">
          <div className={animate ? 'shooting-star' : ''} style={{
            width: 2, height: 2,
            background: '#fff',
            borderRadius: '50%',
            boxShadow: '0 0 4px #fff, -10px -10px 0 -1px rgba(255,255,255,0.2), -20px -20px 0 -1px rgba(255,255,255,0.1)'
          }} />
        </div>

        
        <svg width={width} height={height} className="mx-auto relative" style={{ minHeight: 300 }}>
          <defs>
            {/* Category-specific gradients and glows */}
            {Object.entries(categoryColors).map(([cat, colors]) => (
              <React.Fragment key={cat}>
                <radialGradient id={`star-${cat}`}>
                  <stop offset="0%" stopColor="#fff" stopOpacity="0.9"/>
                  <stop offset="30%" stopColor={colors.primary} stopOpacity="1"/>
                  <stop offset="100%" stopColor={colors.primary} stopOpacity="0.6"/>
                </radialGradient>
                <filter id={`glow-${cat}`}>
                  <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                  <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                </filter>
              </React.Fragment>
            ))}
            {/* Black hole gradient */}
            <radialGradient id="black-hole-gradient">
              <stop offset="0%" stopColor="#000" stopOpacity="1"/>
              <stop offset="40%" stopColor="#1e1b4b" stopOpacity="0.9"/>
              <stop offset="70%" stopColor="#7c3aed" stopOpacity="0.5"/>
              <stop offset="100%" stopColor="#7c3aed" stopOpacity="0"/>
            </radialGradient>
            {/* Supernova gradient for completed reflections */}
            <radialGradient id="supernova-gradient">
              <stop offset="0%" stopColor="#fef08a" stopOpacity="1"/>
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="0.6"/>
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0"/>
            </radialGradient>
          </defs>

          {/* Memory bridges - flowing energy lines */}
          {memoryBridges.map((bridge, idx) => (
            <line key={`bridge-${idx}`} 
              x1={bridge.from.x} y1={bridge.from.y} 
              x2={bridge.to.x} y2={bridge.to.y}
              stroke={bridge.color} strokeWidth={0.6} opacity={0.15}
              strokeDasharray="4,8" className={animate ? 'flow-dash' : undefined}/>
          ))}

          {/* Constellations */}
          {constellations.map((constellation) => {
            const isHovered = hoveredStar && constellation.stars.some(s => s.cardId === hoveredStar.cardId);
            const constellationOpacity = hoveredStar ? (isHovered ? 1 : 0.3) : 1;
            
            return (
              <g key={constellation.cardId} style={{ opacity: constellationOpacity, transition: 'opacity 0.3s ease' }}>
                {/* Clickable background area for constellation detail view */}
                <rect 
                  x={constellation.centerX - constellationScale - 15} 
                  y={constellation.centerY - constellationScale - 25} 
                  width={constellationScale * 2 + 30} 
                  height={constellationScale * 2 + 45}
                  fill="transparent" 
                  style={{ cursor: 'pointer' }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedConstellation(constellation);
                  }}
                />
                
                {/* Date label - clickable */}
                {showDateLabels && (
                  <text 
                    x={constellation.centerX} 
                    y={constellation.centerY - constellationScale - 10} 
                    textAnchor="middle"
                    fill={constellation.isRecent ? '#fbbf24' : '#64748b'} 
                    fontSize="9" 
                    fontWeight="600" 
                    opacity="0.7"
                    style={{ cursor: 'pointer' }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedConstellation(constellation);
                    }}
                  >
                    {new Date(constellation.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </text>
                )}
                
                {/* Pattern name */}
                {showPatternNames && (
                  <text x={constellation.centerX} y={constellation.centerY + constellationScale + 14} textAnchor="middle"
                    fill="#475569" fontSize="7" opacity="0.5" fontStyle="italic">
                    {constellation.patternName}
                  </text>
                )}

                {/* Comet tail for recent constellations */}
                {constellation.isRecent && totalCards <= 60 && (
                  <ellipse cx={constellation.centerX - 15} cy={constellation.centerY} rx={25} ry={8}
                    fill="url(#supernova-gradient)" opacity={0.15} transform={`rotate(-30 ${constellation.centerX} ${constellation.centerY})`}/>
                )}

                {/* Constellation connections */}
                {constellation.connections.map(([a, b], idx) => {
                  const star1 = constellation.stars[a];
                  const star2 = constellation.stars[b];
                  if (!star1 || !star2) return null;
                  const color1 = categoryColors[star1.category]?.primary || '#4ade80';
                  const color2 = categoryColors[star2.category]?.primary || '#4ade80';
                  return (
                    <line key={`conn-${idx}`} x1={star1.x} y1={star1.y} x2={star2.x} y2={star2.y}
                      stroke={color1} strokeWidth={star1.hasReflection || star2.hasReflection ? 1 : 0.7}
                      opacity={0.4}/>
                  );
                })}

                {/* Stars */}
                {constellation.stars.map((star, idx) => {
                  const colors = categoryColors[star.category] || categoryColors.Other;
                  const sz = star.hasReflection ? baseStarSize + 1.5 : baseStarSize;
                  const isComplete = star.reflectionStatus === 'complete';
                  const isOpenReflection = star.reflectionStatus === 'open' && !star.isBlackHole;
                  const isSbHighlighted = sbHi.has(`${star.cardId}::${star.winIdx}`);

                  return (
                    <g key={idx}>
                      {/* TARS highlight — bright pulsing ring + boosted glow */}
                      {isSbHighlighted && (
                        <>
                          <circle cx={star.x} cy={star.y} r={sz + 4} fill="#e0f2fe" opacity={0.3} />
                          <g className="sb-highlight-pulse" style={{ transformOrigin: `${star.x}px ${star.y}px` }}>
                            <circle cx={star.x} cy={star.y} r={sz + 8} fill="none" stroke="#e0f2fe" strokeWidth={2} />
                          </g>
                        </>
                      )}

                      {/* Black hole effect - spinning vortex */}
                      {star.isBlackHole && (
                        <g style={{ transformOrigin: `${star.x}px ${star.y}px` }} className={animate ? 'black-hole-spin' : undefined}>
                          <circle cx={star.x} cy={star.y} r={sz + 8} fill="url(#black-hole-gradient)" opacity="0.9"/>
                          <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke="#7c3aed" strokeWidth="0.5" opacity="0.4" strokeDasharray="2,3"/>
                        </g>
                      )}
                      
                      {/* Golden ring for completed reflections */}
                      {isComplete && totalCards <= 80 && (
                        <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke="#fbbf24" strokeWidth="1.5" opacity="0.5"/>
                      )}
                      
                      {/* Pulsing ring for open reflections - opacity only, no scale */}
                      {isOpenReflection && totalCards <= 80 && (
                        <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke={colors.primary}
                          className={animate ? 'pulse-ring' : undefined}
                          strokeWidth={animate ? undefined : 1} opacity={animate ? undefined : 0.4}/>
                      )}
                      
                      {/* Outer glow */}
                      <circle cx={star.x} cy={star.y} r={sz + 2} fill={colors.primary} opacity={star.isRecent ? 0.2 : 0.1}/>
                      
                      {/* Main star - 4-pointed star shape for reflected wins */}
                      {star.hasReflection && !star.isBlackHole ? (
                        <g filter={`url(#glow-${star.category})`}>
                          <polygon 
                            points={`${star.x},${star.y - sz - 2} ${star.x + sz * 0.4},${star.y - sz * 0.4} ${star.x + sz + 2},${star.y} ${star.x + sz * 0.4},${star.y + sz * 0.4} ${star.x},${star.y + sz + 2} ${star.x - sz * 0.4},${star.y + sz * 0.4} ${star.x - sz - 2},${star.y} ${star.x - sz * 0.4},${star.y - sz * 0.4}`}
                            fill={`url(#star-${star.category})`}
                            style={{ cursor: 'pointer' }}
                            onMouseEnter={() => setHoveredStar(star)} 
                            onMouseLeave={() => setHoveredStar(null)} 
                            onClick={() => setSelectedStar(star)}
                          />
                        </g>
                      ) : (
                        <circle cx={star.x} cy={star.y} r={sz} 
                          fill={star.isBlackHole ? '#1e1b4b' : `url(#star-${star.category})`}
                          filter={star.isBlackHole ? undefined : `url(#glow-${star.category})`}
                          style={{ cursor: 'pointer' }}
                          onMouseEnter={() => setHoveredStar(star)} 
                          onMouseLeave={() => setHoveredStar(null)} 
                          onClick={() => setSelectedStar(star)}
                        />
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })}

          {/* Same-goal pathways - glowing curved beziers connecting planets that share a goal */}
          {goalPathways.map((path) => {
            const isActive = animate && hoveredPlanet?.goal === path.goal;
            return (
              <path
                key={`goalpath-${path.key}`}
                d={path.d}
                fill="none"
                stroke={path.color}
                strokeWidth={isActive ? 2.5 : 1.5}
                strokeLinecap="round"
                opacity={isActive ? 0.85 : 0.4}
                filter={isActive ? `url(#glow-${path.category})` : undefined}
                style={{ ...(animate ? { transition: 'opacity 0.3s ease, stroke-width 0.3s ease' } : {}), pointerEvents: 'none' }}
              />
            );
          })}

          {/* Category connections on hover - flowing */}
          {hoveredStar && categoryStars[hoveredStar.category]?.slice(0, totalCards > 60 ? 10 : 15).map((star, idx) => {
            if (star.cardId === hoveredStar.cardId && star.winIdx === hoveredStar.winIdx) return null;
            const colors = categoryColors[hoveredStar.category] || categoryColors.Other;
            return (
              <line key={`entangle-${idx}`}
                x1={hoveredStar.x} y1={hoveredStar.y} x2={star.x} y2={star.y}
                stroke={colors.primary} strokeWidth="1" opacity="0.3" strokeDasharray="4,4" className={animate ? 'flow-dash' : undefined}/>
            );
          })}

          {/* Orbiting planets - one per goal attached to a star (or to the midpoint for same-day binary goals) */}
          {planets.map((planet, idx) => {
            const orbitPath = `M ${planet.cx + PLANET_ORBIT_RX} ${planet.cy} A ${PLANET_ORBIT_RX} ${PLANET_ORBIT_RY} 0 1 1 ${planet.cx - PLANET_ORBIT_RX} ${planet.cy} A ${PLANET_ORBIT_RX} ${PLANET_ORBIT_RY} 0 1 1 ${planet.cx + PLANET_ORBIT_RX} ${planet.cy} Z`;
            const isHovered = hoveredPlanet?.key === planet.key;
            const linkedDays = goalPlanetGroups[planet.goal]?.length || 1;
            return (
              <g key={`planet-${planet.key}`}>
                {/* Faint orbit ring */}
                <ellipse cx={planet.cx} cy={planet.cy} rx={PLANET_ORBIT_RX} ry={PLANET_ORBIT_RY}
                  fill="none" stroke={planet.color} strokeWidth={0.5}
                  opacity={isHovered ? 0.35 : 0.15} style={{ pointerEvents: 'none' }}/>

                {/* The planet itself - animated orbit (Tier 1) or static point on the ellipse (Tier 2) */}
                <circle r={PLANET_RADIUS}
                  cx={animate ? 0 : planet.cx + PLANET_ORBIT_RX} cy={animate ? 0 : planet.cy}
                  fill={planet.color}
                  filter={`url(#glow-${planet.category})`}
                  stroke="#fff" strokeWidth={isHovered ? 1 : 0.4} opacity={0.95}
                  style={{ cursor: 'pointer' }}
                  onMouseEnter={() => setHoveredPlanet({ key: planet.key, goal: planet.goal })}
                  onMouseLeave={() => setHoveredPlanet(null)}>
                  {animate && <animateMotion dur={`${6 + (idx % 5)}s`} repeatCount="indefinite" rotate="0" path={orbitPath}/>}
                </circle>

                {/* Tooltip: goal name + linked wins */}
                {isHovered && (
                  <foreignObject x={planet.cx - 90} y={planet.cy - PLANET_ORBIT_RY - 72} width={180} height={66}
                    style={{ pointerEvents: 'none', overflow: 'visible' }}>
                    <div style={{
                      background: 'rgba(15, 23, 42, 0.95)',
                      border: `1px solid ${planet.color}`,
                      borderRadius: 8,
                      padding: '6px 8px',
                      color: '#e2e8f0',
                      fontSize: 10,
                      lineHeight: 1.35,
                      boxShadow: `0 0 12px ${planet.color}66`
                    }}>
                      <div style={{ fontWeight: 700, color: planet.color, marginBottom: 2 }}>🪐 {planet.goal}</div>
                      {planet.stars.map((s, i) => (
                        <div key={i} style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>• {s.win.text}</div>
                      ))}
                      {linkedDays > 1 && (
                        <div style={{ color: '#94a3b8', marginTop: 2 }}>Linked across {linkedDays} days</div>
                      )}
                    </div>
                  </foreignObject>
                )}
              </g>
            );
          })}
        </svg>

        {/* Legend */}
        <div className="px-4 pb-4">
          <div className="flex flex-wrap gap-3 justify-center mb-3">
            {Object.entries(categoryColors).slice(0, 6).map(([cat, colors]) => (
              <div key={cat} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors.primary, boxShadow: `0 0 6px ${colors.glow}` }}/>
                <span className="text-xs text-slate-400">{cat}</span>
              </div>
            ))}
          </div>
          
          <div className="flex flex-wrap gap-4 justify-center mb-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-emerald-400"/>
              <span className="text-xs text-slate-300">Win</span>
            </div>
            <div className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 14 14">
                <polygon points="7,1 8.5,5.5 13,7 8.5,8.5 7,13 5.5,8.5 1,7 5.5,5.5" fill="#a78bfa"/>
              </svg>
              <span className="text-xs text-slate-300">Reflected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full border border-emerald-400" style={{ animation: animate ? 'pulse-ring 2s ease-in-out infinite' : 'none' }}/>
              <span className="text-xs text-slate-300">Open</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full border-2 border-amber-400"/>
              <span className="text-xs text-slate-300">Complete</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-purple-600 to-slate-900 border border-purple-500"/>
              <span className="text-xs text-slate-300">Black Hole</span>
            </div>
          </div>
          
          <p className="text-center text-slate-500 text-xs italic">Hover a star to see category connections • Click to explore</p>

          {/* Stats */}
          <div className="mt-4 flex justify-center">
            <div className="inline-flex gap-4 bg-slate-900/60 backdrop-blur px-5 py-2.5 rounded-full border border-slate-700/50">
              <div className="text-center">
                <div className="text-xl font-bold text-emerald-400">{stats.totalWins}</div>
                <div className="text-xs text-slate-500">Stars</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-amber-400">{stats.totalReflections}</div>
                <div className="text-xs text-slate-500">Reflected</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold text-blue-400">{allCards.length}</div>
                <div className="text-xs text-slate-500">Days</div>
              </div>
              {stats.blackHoleCandidates > 0 && (
                <div className="text-center">
                  <div className="text-xl font-bold text-purple-400">{stats.blackHoleCandidates}</div>
                  <div className="text-xs text-slate-500">Black Holes</div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Star detail modal with Connected Knowledge */}
        {selectedStar && (() => {
          // Compute connected stars in same category
          const connectedStars = [];
          allCards.forEach(card => {
            const cardDate = new Date(card.date);
            const daysAgo = Math.floor((new Date() - cardDate) / (1000 * 60 * 60 * 24));
            card.wins.forEach((win, winIdx) => {
              if (win.category === selectedStar.category && 
                  !(card.id === selectedStar.cardId && winIdx === selectedStar.winIdx)) {
                connectedStars.push({
                  win,
                  date: card.date,
                  cardId: card.id,
                  winIdx,
                  daysAgo,
                  isRecent: daysAgo <= 7
                });
              }
            });
          });
          // Sort by date descending
          connectedStars.sort((a, b) => new Date(b.date) - new Date(a.date));
          
          return (
            <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-start justify-center overflow-y-auto py-8 px-4" onClick={() => setSelectedStar(null)}>
              <div className="relative w-full max-w-lg my-auto" onClick={(e) => e.stopPropagation()}>
                {/* Modal glow effect */}
                <div className="absolute inset-0 rounded-2xl pointer-events-none" style={{
                  background: `radial-gradient(circle at center, ${categoryColors[selectedStar.category]?.glow || 'rgba(74, 222, 128, 0.3)'} 0%, transparent 70%)`,
                  filter: 'blur(20px)', transform: 'scale(1.1)'
                }}/>
                
                <div className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 rounded-2xl border border-slate-700/50 shadow-2xl">
                  {/* Header */}
                  <div className="p-5 border-b border-slate-800">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-5 h-5 rounded-full" style={{ 
                          backgroundColor: categoryColors[selectedStar.category]?.primary || '#4ade80',
                          boxShadow: `0 0 12px ${categoryColors[selectedStar.category]?.glow || 'rgba(74, 222, 128, 0.6)'}`
                        }}/>
                        <div>
                          <div className="text-sm text-slate-300 font-medium">
                            {new Date(selectedStar.cardDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                          </div>
                          <div className="text-xs text-slate-500">{selectedStar.daysAgo === 0 ? 'Today' : selectedStar.daysAgo === 1 ? 'Yesterday' : `${selectedStar.daysAgo}d ago`}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 rounded-lg text-xs font-bold" style={{ 
                          backgroundColor: categoryColors[selectedStar.category]?.primary + '20',
                          color: categoryColors[selectedStar.category]?.primary 
                        }}>
                          {selectedStar.category}
                        </span>
                        <button onClick={() => setSelectedStar(null)} className="text-slate-500 hover:text-white p-1">
                          <X />
                        </button>
                      </div>
                    </div>
                    
                    {/* Win text */}
                    <h3 className="text-xl font-bold" style={{ color: categoryColors[selectedStar.category]?.primary }}>
                      {selectedStar.win.text}
                    </h3>
                    
                    {/* Reflection */}
                    {selectedStar.win.reflection && (
                      <div className={`mt-4 p-3 rounded-xl border ${
                        selectedStar.isBlackHole ? 'bg-purple-950/30 border-purple-500/30' :
                        selectedStar.reflectionStatus === 'complete' ? 'bg-amber-950/30 border-amber-500/30' :
                        'bg-slate-800/50 border-slate-700/50'
                      }`}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-orange-400 uppercase">Reflection</span>
                          {selectedStar.isBlackHole && <span className="text-xs px-2 py-0.5 bg-purple-500/20 text-purple-300 rounded-full">🕳️ Black Hole</span>}
                          {selectedStar.reflectionStatus === 'open' && !selectedStar.isBlackHole && <span className="text-xs px-2 py-0.5 bg-yellow-500/20 text-yellow-300 rounded-full">🟡 Open</span>}
                          {selectedStar.reflectionStatus === 'in_progress' && <span className="text-xs px-2 py-0.5 bg-orange-500/20 text-orange-300 rounded-full">🟠 In Progress</span>}
                          {selectedStar.reflectionStatus === 'complete' && <span className="text-xs px-2 py-0.5 bg-green-500/20 text-green-300 rounded-full">✓ Complete</span>}
                        </div>
                        <p className="text-slate-300 text-sm italic">{selectedStar.win.reflection.text}</p>
                      </div>
                    )}
                  </div>
                  
                  {/* Connected Knowledge */}
                  {connectedStars.length > 0 && (
                    <div className="p-5 pt-4 max-h-[50vh] overflow-y-auto">
                      <div className="flex items-center gap-2 mb-3 sticky top-0 bg-slate-900 py-1">
                        <Sparkles />
                        <span className="text-sm font-bold text-white">Connected Knowledge</span>
                        <span className="text-xs text-slate-500">({connectedStars.length} links)</span>
                      </div>
                      
                      <div className="space-y-2">
                        {connectedStars.slice(0, 20).map((star, idx) => (
                          <div key={idx} 
                            className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/60 transition-colors cursor-pointer"
                            onClick={() => setSelectedStar({
                              ...star,
                              category: selectedStar.category,
                              hasReflection: !!star.win.reflection,
                              reflectionStatus: star.win.reflection?.status,
                              isBlackHole: star.win.reflection?.status === 'open' && star.daysAgo >= 14,
                              patternName: '',
                              cardDate: star.date
                            })}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-2 flex-1">
                                <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ 
                                  backgroundColor: categoryColors[selectedStar.category]?.primary 
                                }}/>
                                <div className="flex-1 min-w-0">
                                  <div className="text-sm font-medium text-slate-200">{star.win.text}</div>
                                  <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-1">
                                    <span>{new Date(star.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                    {star.win.reflection && (
                                      <span className="px-1.5 py-0.5 bg-orange-500/20 text-orange-400 rounded text-xs">Reflected</span>
                                    )}
                                    {star.isRecent && (
                                      <span className="px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded text-xs">Recent</span>
                                    )}
                                  </div>
                                  {star.win.reflection && (
                                    <div className="text-xs text-slate-400 mt-1 italic">💭 {star.win.reflection.text}</div>
                                  )}
                                </div>
                              </div>
                              <div className="text-xs text-slate-500 ml-2 flex-shrink-0">
                                {star.daysAgo === 0 ? 'today' : star.daysAgo === 1 ? '1d' : `${star.daysAgo}d`}
                              </div>
                            </div>
                          </div>
                        ))}
                        {connectedStars.length > 20 && (
                          <div className="text-center text-xs text-slate-500 py-2">
                            +{connectedStars.length - 20} more connections
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Empty state for no connections */}
                  {connectedStars.length === 0 && (
                    <div className="p-5 text-center">
                      <div className="text-slate-500 text-sm">No other {selectedStar.category} wins yet</div>
                      <div className="text-slate-600 text-xs mt-1">Keep adding wins to build connections!</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })()}

        {/* Constellation Detail View Modal */}
        {selectedConstellation && (() => {
          const card = allCards.find(c => c.id === selectedConstellation.cardId);
          if (!card) return null;
          
          const detailPattern = getConstellationPattern(card.wins.length, selectedConstellation.cardIdx || 0);
          const detailScale = 280; // Large scale for detail view
          const centerX = 300;
          const centerY = 200;
          
          // Build detailed stars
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
          
          // Category breakdown
          const categoryBreakdown = {};
          card.wins.forEach(win => {
            categoryBreakdown[win.category] = (categoryBreakdown[win.category] || 0) + 1;
          });
          
          return (
            <div className="fixed inset-0 bg-black/90 backdrop-blur-lg z-50 flex flex-col overflow-y-auto" onClick={() => setSelectedConstellation(null)}>
              <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-4" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                  <button onClick={() => setSelectedConstellation(null)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
                    <ArrowLeft /> Back to Universe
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
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colors.primary }}/>
                        <span className="text-xs font-medium" style={{ color: colors.primary }}>{cat}</span>
                        <span className="text-xs text-slate-500">({count})</span>
                      </div>
                    );
                  })}
                </div>

                {/* Large Constellation View */}
                <div className="flex-1 min-h-0 rounded-xl overflow-hidden" style={{ background: 'radial-gradient(ellipse at center, #1a1a35 0%, #0a0a15 70%)' }}>
                  <svg width="100%" height="400" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid meet">
                    <defs>
                      {Object.entries(categoryColors).map(([cat, colors]) => (
                        <React.Fragment key={cat}>
                          <radialGradient id={`detail-star-${cat}`}>
                            <stop offset="0%" stopColor="#fff" stopOpacity="0.95"/>
                            <stop offset="30%" stopColor={colors.primary} stopOpacity="1"/>
                            <stop offset="100%" stopColor={colors.primary} stopOpacity="0.6"/>
                          </radialGradient>
                          <filter id={`detail-glow-${cat}`}>
                            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                            <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                          </filter>
                        </React.Fragment>
                      ))}
                    </defs>

                    {/* Background stars (stable, see BG_STARS_30) */}
                    {BG_STARS_30.map((s, i) => (
                      <circle key={i} cx={s.cx} cy={s.cy} r={s.r} fill="#fff" opacity={s.opacity}/>
                    ))}

                    {/* Constellation connections */}
                    {detailPattern.connections.filter(([a, b]) => a < detailStars.length && b < detailStars.length).map(([a, b], idx) => {
                      const star1 = detailStars[a];
                      const star2 = detailStars[b];
                      const color1 = categoryColors[star1.win.category]?.primary || '#4ade80';
                      return (
                        <line key={idx} x1={star1.x} y1={star1.y} x2={star2.x} y2={star2.y}
                          stroke={color1} strokeWidth="1.5" opacity="0.4"/>
                      );
                    })}

                    {/* Stars */}
                    {detailStars.map((star, idx) => {
                      const colors = categoryColors[star.win.category] || categoryColors.Other;
                      const hasReflection = !!star.win.reflection;
                      const sz = hasReflection ? 10 : 7;
                      
                      return (
                        <g key={idx}>
                          {/* Glow */}
                          <circle cx={star.x} cy={star.y} r={sz + 4} fill={colors.primary} opacity="0.15"/>
                          
                          {/* Reflection ring */}
                          {hasReflection && (
                            <circle cx={star.x} cy={star.y} r={sz + 8} fill="none" stroke={colors.primary} strokeWidth="1.5" opacity="0.4"/>
                          )}
                          
                          {/* Main star */}
                          {hasReflection ? (
                            <polygon 
                              points={`${star.x},${star.y - sz - 3} ${star.x + sz * 0.4},${star.y - sz * 0.4} ${star.x + sz + 3},${star.y} ${star.x + sz * 0.4},${star.y + sz * 0.4} ${star.x},${star.y + sz + 3} ${star.x - sz * 0.4},${star.y + sz * 0.4} ${star.x - sz - 3},${star.y} ${star.x - sz * 0.4},${star.y - sz * 0.4}`}
                              fill={`url(#detail-star-${star.win.category})`}
                              filter={`url(#detail-glow-${star.win.category})`}
                              style={{ cursor: 'pointer' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStar({
                                  win: star.win,
                                  cardDate: card.date,
                                  cardId: card.id,
                                  winIdx: star.winIdx,
                                  category: star.win.category,
                                  hasReflection: hasReflection,
                                  reflectionStatus: star.win.reflection?.status,
                                  daysAgo: Math.floor((new Date() - new Date(card.date)) / (1000 * 60 * 60 * 24)),
                                  patternName: detailPattern.name
                                });
                              }}
                            />
                          ) : (
                            <circle cx={star.x} cy={star.y} r={sz} 
                              fill={`url(#detail-star-${star.win.category})`}
                              filter={`url(#detail-glow-${star.win.category})`}
                              style={{ cursor: 'pointer' }}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedStar({
                                  win: star.win,
                                  cardDate: card.date,
                                  cardId: card.id,
                                  winIdx: star.winIdx,
                                  category: star.win.category,
                                  hasReflection: hasReflection,
                                  reflectionStatus: star.win.reflection?.status,
                                  daysAgo: Math.floor((new Date() - new Date(card.date)) / (1000 * 60 * 60 * 24)),
                                  patternName: detailPattern.name
                                });
                              }}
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
                      return (
                        <div key={idx} 
                          className="p-3 rounded-lg border border-slate-700/50 bg-slate-800/30 hover:bg-slate-800/60 transition-colors cursor-pointer"
                          onClick={() => setSelectedStar({
                            win,
                            cardDate: card.date,
                            cardId: card.id,
                            winIdx: idx,
                            category: win.category,
                            hasReflection: !!win.reflection,
                            reflectionStatus: win.reflection?.status,
                            daysAgo: Math.floor((new Date() - new Date(card.date)) / (1000 * 60 * 60 * 24)),
                            patternName: detailPattern.name
                          })}
                        >
                          <div className="flex items-start gap-2">
                            <div className="w-2.5 h-2.5 rounded-full mt-1 flex-shrink-0" style={{ backgroundColor: colors.primary }}/>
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

                {/* Navigation */}
                <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-800">
                  <button 
                    onClick={() => {
                      const currentIdx = allCards.findIndex(c => c.id === card.id);
                      if (currentIdx < allCards.length - 1) {
                        const prevCard = allCards[currentIdx + 1];
                        const prevPattern = getConstellationPattern(prevCard.wins.length, currentIdx + 1);
                        setSelectedConstellation({
                          cardId: prevCard.id,
                          date: prevCard.date,
                          patternName: prevPattern.name,
                          cardIdx: currentIdx + 1
                        });
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
                    disabled={allCards.findIndex(c => c.id === card.id) >= allCards.length - 1}
                  >
                    <ArrowLeft /> Previous Day
                  </button>
                  <button 
                    onClick={() => {
                      const currentIdx = allCards.findIndex(c => c.id === card.id);
                      if (currentIdx > 0) {
                        const nextCard = allCards[currentIdx - 1];
                        const nextPattern = getConstellationPattern(nextCard.wins.length, currentIdx - 1);
                        setSelectedConstellation({
                          cardId: nextCard.id,
                          date: nextCard.date,
                          patternName: nextPattern.name,
                          cardIdx: currentIdx - 1
                        });
                      }
                    }}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm transition-colors"
                    disabled={allCards.findIndex(c => c.id === card.id) <= 0}
                  >
                    Next Day <ChevronRight />
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
      </div>
    );
  })();
}

);

export default ConstellationCanvas;
