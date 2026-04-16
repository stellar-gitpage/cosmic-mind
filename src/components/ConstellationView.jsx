import React, { useState } from 'react';
import { Sparkles, Grid3X3, Map } from 'lucide-react';
import { ConstellationVisualization } from './ConstellationVisualization.jsx';
import { ClassicConstellationVisualization } from './ClassicConstellationVisualization.jsx';
import { AtlasConstellationVisualization } from './AtlasConstellationVisualization.jsx';
import { useStellar } from '../context/StellarContext.jsx';

/**
 * Wrapper component for the constellation view.
 * Supports three themes:
 *   - "stellar"  → Multi-colored StarNode constellation (default)
 *   - "atlas"    → Zoomable star map with day glyphs + split detail view
 *   - "classic"  → Green/orange grid-based constellation with TARS, wormholes, etc.
 */
export const ConstellationView = () => {
  const { allCards, hoveredStar, setHoveredStar, selectedStar, setSelectedStar } = useStellar();
  const [theme, setTheme] = useState('stellar');

  const themes = [
    { id: 'stellar', label: 'Stellar', icon: Sparkles, activeGradient: 'from-purple-600 to-blue-600', shadowColor: 'shadow-purple-900/30' },
    { id: 'atlas', label: 'Atlas', icon: Map, activeGradient: 'from-cyan-600 to-teal-600', shadowColor: 'shadow-cyan-900/30' },
    { id: 'classic', label: 'Classic', icon: Grid3X3, activeGradient: 'from-green-600 to-emerald-600', shadowColor: 'shadow-green-900/30' },
  ];

  return (
    <div className="bg-gradient-to-br from-slate-950 via-blue-950 to-slate-950 rounded-2xl p-12 border border-orange-500/30 shadow-2xl">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-green-400 mb-2">My Second Brain</h2>
          <p className="text-base text-slate-400 font-bold">Your constellation grows with every win</p>
        </div>

        {/* Theme Toggle */}
        <div className="flex items-center gap-1 bg-slate-800/80 rounded-xl p-1 border border-slate-700/50">
          {themes.map(t => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  theme === t.id
                    ? `bg-gradient-to-r ${t.activeGradient} text-white shadow-lg ${t.shadowColor}`
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {theme === 'stellar' && (
        <ConstellationVisualization
          allCards={allCards}
          hoveredStar={hoveredStar}
          setHoveredStar={setHoveredStar}
          selectedStar={selectedStar}
          setSelectedStar={setSelectedStar}
        />
      )}
      {theme === 'atlas' && (
        <AtlasConstellationVisualization
          allCards={allCards}
          hoveredStar={hoveredStar}
          setHoveredStar={setHoveredStar}
          selectedStar={selectedStar}
          setSelectedStar={setSelectedStar}
        />
      )}
      {theme === 'classic' && (
        <ClassicConstellationVisualization
          allCards={allCards}
          hoveredStar={hoveredStar}
          setHoveredStar={setHoveredStar}
          selectedStar={selectedStar}
          setSelectedStar={setSelectedStar}
        />
      )}
    </div>
  );
};
