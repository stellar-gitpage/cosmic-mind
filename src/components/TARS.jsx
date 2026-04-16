import React from 'react';

/**
 * TARS Robot Component
 * Animated TARS figure from Interstellar, positioned on goal pathways
 */
export const TARS = ({ 
  x, 
  y, 
  goalText, 
  planetCount, 
  goalData, 
  isHovered, 
  onMouseEnter, 
  onMouseLeave 
}) => {
  // Generate motivational message based on progress
  const getTARSMessage = () => {
    const messages = [
      "Excellent work. Mission progressing as planned.",
      `${planetCount} wins logged. Maintaining optimal trajectory.`,
      "Your dedication is admirable. Continue forward.",
      "Data analysis: Progress is consistent. Well done.",
      "The mission continues. Stay focused on the objective.",
      "Calculating success probability: Rising steadily.",
      `Goal: ${goalText.substring(0, 40)}... Status: On track.`,
      "Humor setting: 75%. But seriously, great progress.",
      "Recording your achievements. The data looks promising.",
      "Cooper would be proud. Keep pushing forward."
    ];
    
    const messageIndex = planetCount % messages.length;
    return messages[messageIndex];
  };

  const tarsMessage = getTARSMessage();

  return (
    <g 
      transform={`translate(${x}, ${y})`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{ cursor: 'pointer' }}
    >
      {/* TARS body (rectangular modular design) */}
      <g className="tars-body">
        {/* Main body */}
        <rect
          x="-6"
          y="-10"
          width="12"
          height="20"
          fill="#1e293b"
          stroke="#60a5fa"
          strokeWidth="1"
          rx="1"
        >
          <animate
            attributeName="y"
            values="-10;-11;-10"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Upper segment (chest) */}
        <rect
          x="-5"
          y="-8"
          width="10"
          height="6"
          fill="#334155"
          stroke="#60a5fa"
          strokeWidth="0.5"
        >
          <animate
            attributeName="y"
            values="-8;-9;-8"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Lower segment (legs area) */}
        <rect
          x="-5"
          y="2"
          width="10"
          height="6"
          fill="#334155"
          stroke="#60a5fa"
          strokeWidth="0.5"
        >
          <animate
            attributeName="y"
            values="2;1;2"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Left arm/module */}
        <rect
          x="-9"
          y="-4"
          width="3"
          height="8"
          fill="#1e293b"
          stroke="#60a5fa"
          strokeWidth="0.5"
          rx="0.5"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="0 -7.5 0; -10 -7.5 0; 0 -7.5 0"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Right arm/module */}
        <rect
          x="6"
          y="-4"
          width="3"
          height="8"
          fill="#1e293b"
          stroke="#60a5fa"
          strokeWidth="0.5"
          rx="0.5"
        >
          <animateTransform
            attributeName="transform"
            type="rotate"
            values="0 7.5 0; 10 7.5 0; 0 7.5 0"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Head/sensor module */}
        <rect
          x="-4"
          y="-14"
          width="8"
          height="4"
          fill="#1e293b"
          stroke="#60a5fa"
          strokeWidth="1"
          rx="1"
        >
          <animate
            attributeName="y"
            values="-14;-15;-14"
            dur="1s"
            repeatCount="indefinite"
          />
        </rect>
        
        {/* Eye/camera (blue glow) */}
        <circle
          cx="0"
          cy="-12"
          r="1.5"
          fill="#60a5fa"
          opacity="0.9"
        >
          <animate
            attributeName="opacity"
            values="0.9;0.5;0.9"
            dur="2s"
            repeatCount="indefinite"
          />
          <animate
            attributeName="cy"
            values="-12;-13;-12"
            dur="1s"
            repeatCount="indefinite"
          />
        </circle>
        
        {/* Left leg */}
        <line
          x1="-3"
          y1="8"
          x2="-3"
          y2="12"
          stroke="#60a5fa"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <animate
            attributeName="y2"
            values="12;13;12"
            dur="0.5s"
            repeatCount="indefinite"
          />
        </line>
        
        {/* Right leg */}
        <line
          x1="3"
          y1="8"
          x2="3"
          y2="12"
          stroke="#60a5fa"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <animate
            attributeName="y2"
            values="12;11;12"
            dur="0.5s"
            repeatCount="indefinite"
          />
        </line>
      </g>
      
      {/* Glow effect when hovered */}
      {isHovered && (
        <circle
          cx="0"
          cy="0"
          r="20"
          fill="#60a5fa"
          opacity="0.1"
        >
          <animate
            attributeName="r"
            values="20;25;20"
            dur="2s"
            repeatCount="indefinite"
          />
        </circle>
      )}
      
      {/* Speech bubble on hover */}
      {isHovered && (
        <g>
          {/* Bubble background */}
          <rect
            x="20"
            y="-25"
            width="140"
            height="40"
            fill="#1e293b"
            stroke="#60a5fa"
            strokeWidth="1.5"
            rx="8"
            opacity="0.95"
          />
          
          {/* Bubble pointer */}
          <polygon
            points="20,-10 15,-5 20,-5"
            fill="#1e293b"
            stroke="#60a5fa"
            strokeWidth="1"
          />
          
          {/* Message text */}
          <text
            x="90"
            y="-10"
            textAnchor="middle"
            fill="#60a5fa"
            fontSize="9"
            fontWeight="bold"
            fontFamily="monospace"
          >
            {tarsMessage.substring(0, 35)}
          </text>
          {tarsMessage.length > 35 && (
            <text
              x="90"
              y="0"
              textAnchor="middle"
              fill="#60a5fa"
              fontSize="9"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {tarsMessage.substring(35, 70)}
            </text>
          )}
        </g>
      )}
    </g>
  );
};

