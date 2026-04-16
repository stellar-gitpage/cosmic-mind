import React from 'react';
import { TARS } from './TARS.jsx';

/**
 * Planet Pathway Component
 * Renders curved pathways connecting same-goal planets and TARS
 */
export const PlanetPathway = ({
  goalText,
  sortedPlanets,
  pathD,
  tarsMidpoint,
  isHovered,
  hoveredTARS,
  onPlanetHover,
  onPlanetLeave,
  onTARSHover,
  onTARSLeave,
  goalData
}) => {
  const planetCount = sortedPlanets.length;
  const isTARSHovered = hoveredTARS === goalText;

  return (
    <g key={`pathway-${goalText}`}>
      {/* Background glow when hovered */}
      {isHovered && (
        <path
          d={pathD}
          fill="none"
          stroke="#22c55e"
          strokeWidth="6"
          opacity="0.4"
          className="animate-pulse"
          style={{ animationDuration: '1s' }}
        />
      )}
      
      {/* Main pathway */}
      <path
        id={`path-${goalText}`}
        d={pathD}
        fill="none"
        stroke={isHovered ? "#22c55e" : "#60a5fa"}
        strokeWidth={isHovered ? "2.5" : "1.5"}
        opacity={isHovered ? "1" : "0.8"}
        strokeDasharray="10,10"
        style={{ transition: 'all 0.3s ease' }}
        strokeLinecap="round"
      >
        {/* dash animation removed for performance */}
      </path>
      
      {/* Pathway nodes at each planet */}
      {sortedPlanets.map((planet, idx) => (
        <g key={idx}>
          <circle
            cx={planet.x}
            cy={planet.y}
            r={isHovered ? "6" : "4"}
            fill={isHovered ? "#22c55e" : "#60a5fa"}
            opacity="0.3"
          />
          <circle
            cx={planet.x}
            cy={planet.y}
            r={isHovered ? "4" : "3"}
            fill={isHovered ? "#22c55e" : "#60a5fa"}
            opacity={isHovered ? "1" : "0.9"}
          />
        </g>
      ))}
      
      {/* TARS ROBOT - POSITIONED AT EXACT MIDPOINT OF PATH */}
      {tarsMidpoint && (
        <TARS
          x={tarsMidpoint.x}
          y={tarsMidpoint.y}
          goalText={goalText}
          planetCount={planetCount}
          goalData={goalData}
          isHovered={isTARSHovered}
          onMouseEnter={onTARSHover}
          onMouseLeave={onTARSLeave}
        />
      )}
      
      {/* Pathway label when hovered */}
      {isHovered && planetCount > 1 && (
        <text
          x={(sortedPlanets[0].x + sortedPlanets[sortedPlanets.length - 1].x) / 2}
          y={(sortedPlanets[0].y + sortedPlanets[sortedPlanets.length - 1].y) / 2 + 40}
          textAnchor="middle"
          fill="#22c55e"
          fontSize="12"
          fontWeight="bold"
          opacity="0.9"
        >
          ✨ Goal pathway: {planetCount} wins
        </text>
      )}
    </g>
  );
};

