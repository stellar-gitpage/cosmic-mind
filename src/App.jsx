import React, { useState, useMemo, useCallback } from 'react';

// Icons as simple components
const Plus = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>;
const Calendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>;
const Brain = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.54"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.54"/></svg>;
const Settings = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;
const X = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>;
const Folder = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>;
const ArrowLeft = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>;
const Trash2 = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>;
const MessageCircle = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 21 1.9-5.7a8.5 8.5 0 1 1 3.8 3.8z"/></svg>;
const Download = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>;
const ChevronDown = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>;
const ChevronRight = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>;
const Sparkles = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>;
const Galaxy = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 2a10 10 0 0 1 7.38 16.75"/><path d="M12 2a10 10 0 0 0-7.38 16.75"/><path d="M4.62 19.25a10 10 0 0 0 14.76 0"/><circle cx="5" cy="8" r="1"/><circle cx="19" cy="8" r="1"/><circle cx="12" cy="20" r="1"/></svg>;

// ============================================
// CONSTELLATION PATTERNS - Inspired by real constellations
// Coordinates are normalized (0-1), will be scaled to cell size
// Each pattern includes star positions and connection lines
// Multiple unique patterns per star count for variety
// ============================================
const CONSTELLATION_PATTERNS = {
  // 1 STAR - Single bright stars
  1: [
    { name: 'Polaris', stars: [[0.5, 0.5]], connections: [] },
    { name: 'Sirius', stars: [[0.5, 0.45]], connections: [] },
    { name: 'Vega', stars: [[0.55, 0.5]], connections: [] },
    { name: 'Arcturus', stars: [[0.45, 0.55]], connections: [] }
  ],
  
  // 2 STARS - Binary systems and pairs
  2: [
    { name: 'Gemini', stars: [[0.3, 0.5], [0.7, 0.5]], connections: [[0, 1]] },
    { name: 'Libra Scale', stars: [[0.25, 0.4], [0.75, 0.6]], connections: [[0, 1]] },
    { name: 'Pisces Knot', stars: [[0.5, 0.25], [0.5, 0.75]], connections: [[0, 1]] },
    { name: 'Canis Pair', stars: [[0.35, 0.35], [0.65, 0.65]], connections: [[0, 1]] },
    { name: 'Aquila Wing', stars: [[0.3, 0.6], [0.7, 0.4]], connections: [[0, 1]] },
    { name: 'Cygnus Neck', stars: [[0.4, 0.3], [0.6, 0.7]], connections: [[0, 1]] }
  ],
  
  // 3 STARS - Triangles and arcs
  3: [
    { name: 'Triangulum', stars: [[0.5, 0.2], [0.2, 0.8], [0.8, 0.8]], connections: [[0, 1], [1, 2], [2, 0]] },
    { name: 'Aries', stars: [[0.15, 0.5], [0.5, 0.3], [0.85, 0.5]], connections: [[0, 1], [1, 2]] },
    { name: 'Summer Arc', stars: [[0.2, 0.7], [0.5, 0.25], [0.8, 0.7]], connections: [[0, 1], [1, 2]] },
    { name: 'Inv Triangle', stars: [[0.5, 0.8], [0.2, 0.2], [0.8, 0.2]], connections: [[0, 1], [1, 2], [2, 0]] },
    { name: 'Eridanus Bend', stars: [[0.2, 0.3], [0.5, 0.5], [0.4, 0.8]], connections: [[0, 1], [1, 2]] },
    { name: 'Fornax', stars: [[0.3, 0.25], [0.7, 0.4], [0.5, 0.75]], connections: [[0, 1], [1, 2], [2, 0]] },
    { name: 'Lepus Ears', stars: [[0.35, 0.2], [0.65, 0.2], [0.5, 0.7]], connections: [[0, 2], [1, 2]] },
    { name: 'Monoceros', stars: [[0.5, 0.15], [0.25, 0.6], [0.75, 0.6]], connections: [[0, 1], [0, 2]] }
  ],
  
  // 4 STARS - Quadrilaterals and crosses
  4: [
    { name: 'Crux', stars: [[0.5, 0.1], [0.5, 0.9], [0.15, 0.5], [0.85, 0.5]], connections: [[0, 1], [2, 3]] },
    { name: 'Corvus', stars: [[0.2, 0.25], [0.8, 0.25], [0.85, 0.75], [0.15, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Lyra Diamond', stars: [[0.5, 0.15], [0.85, 0.5], [0.5, 0.85], [0.15, 0.5]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Cancer Claw', stars: [[0.25, 0.2], [0.75, 0.3], [0.7, 0.75], [0.2, 0.65]], connections: [[0, 1], [1, 2], [2, 3]] },
    { name: 'Delphinus', stars: [[0.35, 0.15], [0.75, 0.3], [0.65, 0.75], [0.25, 0.6]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Crater Cup', stars: [[0.3, 0.3], [0.7, 0.3], [0.8, 0.7], [0.2, 0.7]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Scutum Shield', stars: [[0.5, 0.2], [0.75, 0.45], [0.5, 0.8], [0.25, 0.45]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Vulpecula', stars: [[0.2, 0.4], [0.5, 0.2], [0.8, 0.4], [0.5, 0.75]], connections: [[0, 1], [1, 2], [0, 3], [2, 3]] },
    { name: 'Equuleus', stars: [[0.3, 0.3], [0.6, 0.2], [0.75, 0.5], [0.45, 0.7]], connections: [[0, 1], [1, 2], [2, 3]] },
    { name: 'Pictor Frame', stars: [[0.2, 0.2], [0.8, 0.3], [0.7, 0.8], [0.3, 0.7]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Circinus', stars: [[0.5, 0.15], [0.7, 0.5], [0.35, 0.8], [0.3, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] },
    { name: 'Kite', stars: [[0.5, 0.1], [0.8, 0.4], [0.5, 0.9], [0.2, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [3, 0]] }
  ],
  
  // 5 STARS - Pentagons and W/M shapes
  5: [
    { name: 'Cassiopeia W', stars: [[0.05, 0.4], [0.25, 0.7], [0.5, 0.35], [0.75, 0.7], [0.95, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Corona Arc', stars: [[0.15, 0.55], [0.3, 0.25], [0.5, 0.15], [0.7, 0.25], [0.85, 0.55]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Cepheus House', stars: [[0.5, 0.1], [0.85, 0.4], [0.7, 0.85], [0.3, 0.85], [0.15, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
    { name: 'Auriga Pentagon', stars: [[0.5, 0.15], [0.8, 0.35], [0.7, 0.8], [0.3, 0.8], [0.2, 0.35]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
    { name: 'Sagitta Arrow', stars: [[0.1, 0.5], [0.35, 0.5], [0.6, 0.5], [0.9, 0.5], [0.6, 0.25]], connections: [[0, 1], [1, 2], [2, 3], [2, 4]] },
    { name: 'Capricorn Tail', stars: [[0.2, 0.3], [0.4, 0.2], [0.65, 0.35], [0.8, 0.6], [0.6, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Aquarius Flow', stars: [[0.15, 0.25], [0.35, 0.45], [0.55, 0.35], [0.75, 0.55], [0.85, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Pisces Fish', stars: [[0.2, 0.5], [0.4, 0.25], [0.6, 0.4], [0.8, 0.3], [0.5, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [0, 4], [2, 4]] },
    { name: 'Taurus V', stars: [[0.15, 0.3], [0.35, 0.5], [0.5, 0.65], [0.65, 0.5], [0.85, 0.3]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Lupus Wolf', stars: [[0.3, 0.2], [0.55, 0.3], [0.75, 0.5], [0.5, 0.7], [0.25, 0.55]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]] },
    { name: 'Lynx Line', stars: [[0.1, 0.2], [0.3, 0.35], [0.5, 0.5], [0.7, 0.65], [0.9, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: 'Serpens Head', stars: [[0.5, 0.15], [0.3, 0.35], [0.45, 0.55], [0.7, 0.5], [0.55, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [2, 4]] }
  ],
  
  // 6 STARS - Dippers and complex shapes
  6: [
    { name: 'Ursa Minor', stars: [[0.25, 0.15], [0.3, 0.35], [0.5, 0.4], [0.65, 0.5], [0.75, 0.7], [0.65, 0.85]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]] },
    { name: 'Perseus Hero', stars: [[0.5, 0.1], [0.35, 0.3], [0.55, 0.45], [0.3, 0.65], [0.65, 0.75], [0.8, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [2, 4], [2, 5]] },
    { name: 'Scorpius Head', stars: [[0.15, 0.35], [0.35, 0.2], [0.6, 0.25], [0.55, 0.5], [0.35, 0.7], [0.2, 0.55]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    { name: 'Bootes Kite', stars: [[0.5, 0.1], [0.75, 0.3], [0.8, 0.6], [0.5, 0.9], [0.2, 0.6], [0.25, 0.3]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    { name: 'Gemini Twins', stars: [[0.25, 0.2], [0.4, 0.35], [0.25, 0.55], [0.75, 0.2], [0.6, 0.35], [0.75, 0.55]], connections: [[0, 1], [1, 2], [3, 4], [4, 5], [1, 4]] },
    { name: 'Virgo Maiden', stars: [[0.5, 0.15], [0.35, 0.35], [0.5, 0.5], [0.65, 0.35], [0.3, 0.75], [0.7, 0.75]], connections: [[0, 2], [1, 2], [2, 3], [2, 4], [2, 5]] },
    { name: 'Hercules Torso', stars: [[0.35, 0.2], [0.65, 0.2], [0.75, 0.5], [0.6, 0.8], [0.4, 0.8], [0.25, 0.5]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    { name: 'Cetus Tail', stars: [[0.15, 0.3], [0.35, 0.45], [0.5, 0.35], [0.65, 0.5], [0.8, 0.4], [0.5, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] },
    { name: 'Pegasus Wing', stars: [[0.2, 0.4], [0.4, 0.2], [0.6, 0.3], [0.8, 0.5], [0.6, 0.7], [0.35, 0.6]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]] },
    { name: 'Andromeda Chain', stars: [[0.1, 0.5], [0.3, 0.35], [0.5, 0.45], [0.7, 0.35], [0.9, 0.5], [0.5, 0.7]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]] }
  ],
  
  // 7 STARS - Big Dipper and major patterns
  7: [
    { name: 'Ursa Major', stars: [[0.1, 0.35], [0.25, 0.3], [0.4, 0.35], [0.5, 0.45], [0.65, 0.55], [0.75, 0.45], [0.85, 0.55]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 4]] },
    { name: 'Orion Hunter', stars: [[0.3, 0.1], [0.7, 0.1], [0.5, 0.35], [0.3, 0.55], [0.5, 0.55], [0.7, 0.55], [0.5, 0.9]], connections: [[0, 2], [1, 2], [2, 4], [3, 4], [4, 5], [4, 6]] },
    { name: 'Draco Serpent', stars: [[0.15, 0.2], [0.3, 0.35], [0.5, 0.25], [0.7, 0.4], [0.6, 0.6], [0.4, 0.7], [0.2, 0.85]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
    { name: 'Cygnus Swan', stars: [[0.5, 0.1], [0.5, 0.35], [0.5, 0.55], [0.2, 0.4], [0.8, 0.4], [0.3, 0.8], [0.7, 0.8]], connections: [[0, 1], [1, 2], [2, 5], [2, 6], [1, 3], [1, 4]] },
    { name: 'Sagittarius Bow', stars: [[0.2, 0.7], [0.35, 0.5], [0.5, 0.35], [0.7, 0.3], [0.85, 0.4], [0.6, 0.6], [0.4, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 0]] },
    { name: 'Leo Lion', stars: [[0.2, 0.35], [0.35, 0.2], [0.55, 0.25], [0.7, 0.4], [0.55, 0.55], [0.35, 0.6], [0.5, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6]] },
    { name: 'Scorpius Body', stars: [[0.15, 0.3], [0.3, 0.4], [0.45, 0.5], [0.6, 0.55], [0.75, 0.65], [0.85, 0.8], [0.7, 0.85]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]] },
    { name: 'Aquila Eagle', stars: [[0.5, 0.1], [0.35, 0.3], [0.5, 0.45], [0.65, 0.3], [0.2, 0.6], [0.5, 0.75], [0.8, 0.6]], connections: [[0, 2], [1, 2], [2, 3], [2, 5], [1, 4], [3, 6]] }
  ],
  
  // 8+ STARS - Full constellations
  8: [
    { name: 'Scorpius Full', stars: [[0.1, 0.2], [0.2, 0.3], [0.3, 0.4], [0.45, 0.45], [0.6, 0.5], [0.7, 0.6], [0.8, 0.75], [0.7, 0.85]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7]] },
    { name: 'Leo Full', stars: [[0.15, 0.3], [0.3, 0.15], [0.5, 0.2], [0.7, 0.35], [0.55, 0.5], [0.35, 0.55], [0.2, 0.55], [0.45, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 0], [5, 7]] },
    { name: 'Centaurus', stars: [[0.2, 0.2], [0.4, 0.25], [0.55, 0.4], [0.7, 0.3], [0.85, 0.45], [0.6, 0.6], [0.4, 0.7], [0.25, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7]] },
    { name: 'Hydra Head', stars: [[0.5, 0.1], [0.3, 0.25], [0.45, 0.35], [0.6, 0.25], [0.7, 0.4], [0.55, 0.55], [0.35, 0.7], [0.5, 0.85]], connections: [[0, 2], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7]] },
    { name: 'Phoenix Bird', stars: [[0.5, 0.1], [0.35, 0.3], [0.5, 0.4], [0.65, 0.3], [0.25, 0.55], [0.5, 0.65], [0.75, 0.55], [0.5, 0.9]], connections: [[0, 2], [1, 2], [2, 3], [1, 4], [2, 5], [3, 6], [5, 7]] },
    { name: 'Ophiuchus', stars: [[0.5, 0.1], [0.35, 0.25], [0.65, 0.25], [0.3, 0.5], [0.7, 0.5], [0.4, 0.75], [0.6, 0.75], [0.5, 0.9]], connections: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7]] }
  ],
  
  // 9-10 STARS
  9: [
    { name: 'Sagittarius', stars: [[0.2, 0.3], [0.35, 0.2], [0.5, 0.15], [0.65, 0.25], [0.5, 0.4], [0.35, 0.5], [0.5, 0.6], [0.65, 0.55], [0.5, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [1, 4], [4, 5], [4, 6], [4, 7], [6, 8]] },
    { name: 'Pegasus Square', stars: [[0.3, 0.2], [0.7, 0.2], [0.7, 0.6], [0.3, 0.6], [0.15, 0.4], [0.5, 0.1], [0.85, 0.4], [0.5, 0.75], [0.5, 0.4]], connections: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [0, 5], [1, 5], [1, 6], [2, 6], [3, 7], [8, 0], [8, 1], [8, 2], [8, 3]] }
  ],
  10: [
    { name: 'Aquarius', stars: [[0.15, 0.2], [0.3, 0.15], [0.45, 0.25], [0.6, 0.2], [0.75, 0.3], [0.55, 0.45], [0.4, 0.55], [0.55, 0.65], [0.4, 0.8], [0.6, 0.85]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6], [6, 7], [7, 8], [7, 9]] },
    { name: 'Virgo Full', stars: [[0.5, 0.1], [0.35, 0.25], [0.65, 0.25], [0.25, 0.4], [0.5, 0.4], [0.75, 0.4], [0.35, 0.6], [0.65, 0.6], [0.25, 0.8], [0.5, 0.85]], connections: [[0, 4], [1, 4], [2, 4], [1, 3], [2, 5], [4, 6], [4, 7], [6, 8], [6, 9], [7, 9]] }
  ],
  
  // 11-12 STARS
  11: [
    { name: 'Pisces', stars: [[0.15, 0.3], [0.25, 0.2], [0.35, 0.3], [0.45, 0.25], [0.55, 0.3], [0.5, 0.5], [0.55, 0.7], [0.65, 0.8], [0.75, 0.7], [0.85, 0.75], [0.8, 0.6]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 4]] }
  ],
  12: [
    { name: 'Gemini Full', stars: [[0.2, 0.15], [0.35, 0.2], [0.25, 0.35], [0.3, 0.5], [0.2, 0.65], [0.35, 0.8], [0.65, 0.15], [0.8, 0.2], [0.75, 0.35], [0.7, 0.5], [0.8, 0.65], [0.65, 0.8]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [1, 7], [3, 9]] },
    { name: 'Zodiac Ring', stars: [[0.5, 0.1], [0.75, 0.15], [0.9, 0.35], [0.9, 0.6], [0.75, 0.8], [0.5, 0.9], [0.25, 0.8], [0.1, 0.6], [0.1, 0.35], [0.25, 0.15], [0.5, 0.35], [0.5, 0.65]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 0], [10, 11]] }
  ],
  
  // 13-15 STARS
  13: [
    { name: 'Corona Borealis', stars: [[0.1, 0.5], [0.2, 0.35], [0.3, 0.25], [0.4, 0.2], [0.5, 0.18], [0.6, 0.2], [0.7, 0.25], [0.8, 0.35], [0.9, 0.5], [0.5, 0.5], [0.35, 0.65], [0.5, 0.75], [0.65, 0.65]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [9, 10], [10, 11], [11, 12], [12, 9], [4, 9]] }
  ],
  14: [
    { name: 'Hercules', stars: [[0.4, 0.1], [0.6, 0.1], [0.3, 0.25], [0.5, 0.3], [0.7, 0.25], [0.35, 0.45], [0.65, 0.45], [0.25, 0.6], [0.5, 0.55], [0.75, 0.6], [0.2, 0.8], [0.4, 0.75], [0.6, 0.75], [0.8, 0.8]], connections: [[0, 3], [1, 3], [2, 3], [3, 4], [2, 5], [4, 6], [5, 7], [5, 8], [6, 8], [6, 9], [7, 10], [8, 11], [8, 12], [9, 13]] }
  ],
  15: [
    { name: 'Serpens', stars: [[0.1, 0.2], [0.2, 0.25], [0.3, 0.2], [0.4, 0.3], [0.5, 0.25], [0.6, 0.35], [0.65, 0.5], [0.6, 0.6], [0.5, 0.65], [0.4, 0.6], [0.35, 0.7], [0.4, 0.8], [0.5, 0.85], [0.6, 0.8], [0.7, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14]] },
    { name: 'Eridanus River', stars: [[0.8, 0.1], [0.75, 0.2], [0.65, 0.25], [0.55, 0.3], [0.5, 0.4], [0.55, 0.5], [0.6, 0.55], [0.55, 0.6], [0.45, 0.65], [0.35, 0.6], [0.3, 0.7], [0.35, 0.75], [0.3, 0.8], [0.2, 0.85], [0.15, 0.9]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14]] }
  ],
  
  // 16-20 STARS - Epic constellations
  16: [
    { name: 'Hydra', stars: [[0.15, 0.25], [0.25, 0.2], [0.3, 0.3], [0.2, 0.35], [0.35, 0.35], [0.45, 0.4], [0.55, 0.38], [0.65, 0.42], [0.72, 0.5], [0.78, 0.55], [0.82, 0.62], [0.85, 0.7], [0.82, 0.78], [0.75, 0.82], [0.65, 0.8], [0.55, 0.75]], connections: [[0, 1], [1, 2], [2, 3], [3, 0], [2, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15]] }
  ],
  18: [
    { name: 'Draco Full', stars: [[0.5, 0.15], [0.6, 0.12], [0.7, 0.18], [0.65, 0.28], [0.75, 0.35], [0.8, 0.45], [0.75, 0.55], [0.65, 0.6], [0.55, 0.55], [0.45, 0.6], [0.35, 0.55], [0.3, 0.65], [0.35, 0.75], [0.45, 0.8], [0.55, 0.78], [0.6, 0.85], [0.5, 0.9], [0.4, 0.88]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17]] }
  ],
  20: [
    { name: 'Milky Way Arm', stars: [[0.1, 0.15], [0.15, 0.22], [0.22, 0.2], [0.28, 0.28], [0.35, 0.25], [0.4, 0.32], [0.48, 0.3], [0.55, 0.35], [0.6, 0.4], [0.65, 0.48], [0.62, 0.55], [0.58, 0.62], [0.52, 0.65], [0.48, 0.72], [0.55, 0.78], [0.62, 0.75], [0.7, 0.8], [0.78, 0.78], [0.85, 0.82], [0.9, 0.88]], connections: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [12, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19]] }
  ]
};

// Get pattern for a specific star count with better variety
const getConstellationPattern = (starCount, seed) => {
  // Find the best matching pattern
  let count = starCount;
  
  // For counts without exact match, find closest available
  if (!CONSTELLATION_PATTERNS[count]) {
    const availableCounts = Object.keys(CONSTELLATION_PATTERNS).map(Number).sort((a, b) => a - b);
    // Find closest count that's <= starCount, or the highest available
    count = availableCounts.reduce((prev, curr) => 
      curr <= starCount ? curr : prev, availableCounts[0]);
  }
  
  const patterns = CONSTELLATION_PATTERNS[count];
  // Use a hash-like function for better distribution
  const hash = (seed * 2654435761) % patterns.length;
  const index = Math.abs(hash) % patterns.length;
  return patterns[index];
};

// Galaxy figurine patterns - detailed artwork for each category
const GALAXY_FIGURINES = {
  Fitness: [
    { 
      name: 'The Warrior',
      description: 'Strength through discipline',
      stars: [[0.5, 0.08], [0.5, 0.18], [0.35, 0.28], [0.65, 0.28], [0.22, 0.22], [0.78, 0.22], [0.5, 0.38], [0.32, 0.58], [0.68, 0.58], [0.22, 0.82], [0.78, 0.82], [0.12, 0.15], [0.88, 0.35]],
      connections: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [1, 6], [6, 7], [6, 8], [7, 9], [8, 10], [4, 11], [5, 12]],
      // Warrior figure with shield and sword
      figurePath: `
        M250,30 C235,30 225,45 225,60 C225,75 235,90 250,90 C265,90 275,75 275,60 C275,45 265,30 250,30
        M230,60 A8,8 0 1,1 230,61 M270,60 A8,8 0 1,1 270,61
        M250,90 L250,180 C250,180 240,200 250,200 C260,200 250,180 250,180
        M250,110 L200,130 C180,140 150,130 130,100 L110,70 L100,50
        M250,110 L300,130 C320,140 350,160 380,200 L400,240
        M200,130 C190,150 185,180 190,210 C195,240 180,270 170,300
        M300,130 C310,150 315,180 310,210 C305,240 320,270 330,300
        M250,200 L230,280 C220,320 200,360 180,400
        M250,200 L270,280 C280,320 300,360 320,400
        M130,100 C120,110 125,130 140,140 C155,150 140,170 130,180
        M380,200 L400,210 L420,200 L400,220 L390,240
      `
    },
    {
      name: 'The Runner',
      description: 'Speed and endurance',
      stars: [[0.4, 0.1], [0.42, 0.22], [0.35, 0.32], [0.52, 0.32], [0.38, 0.48], [0.25, 0.42], [0.68, 0.52], [0.15, 0.68], [0.82, 0.85], [0.55, 0.62], [0.42, 0.82]],
      connections: [[0, 1], [1, 2], [1, 3], [2, 5], [3, 6], [1, 4], [4, 9], [5, 7], [6, 8], [9, 10]],
      figurePath: `
        M195,45 C180,45 170,60 175,75 C180,90 195,95 205,90
        M185,65 A5,5 0 1,1 185,66 M200,65 A5,5 0 1,1 200,66
        M205,90 L190,140 L160,170 L100,260 L80,300
        M190,140 L250,180 L340,200 L400,340
        M220,160 L260,260 L210,360
        M160,170 C150,180 145,200 150,220
        M340,200 C350,210 355,230 350,250
      `
    }
  ],
  Tech: [
    {
      name: 'The Circuit',
      description: 'Connected innovation',
      stars: [[0.5, 0.1], [0.25, 0.25], [0.75, 0.25], [0.15, 0.5], [0.5, 0.4], [0.85, 0.5], [0.25, 0.75], [0.5, 0.65], [0.75, 0.75], [0.5, 0.9], [0.35, 0.55], [0.65, 0.55]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 5], [1, 4], [2, 4], [3, 6], [5, 8], [4, 7], [6, 9], [8, 9], [4, 10], [4, 11], [10, 7], [11, 7]],
      figurePath: `
        M250,50 L250,80
        M250,80 L150,120 L80,200 L120,300 L250,360 L380,300 L420,200 L350,120 L250,80
        M250,160 L180,220 L250,280 L320,220 L250,160
        M150,120 L120,120 L100,100 M350,120 L380,120 L400,100
        M80,200 L50,200 L30,180 M420,200 L450,200 L470,180
        M120,300 L100,320 L80,310 M380,300 L400,320 L420,310
        M180,220 L160,220 L140,200 M320,220 L340,220 L360,200
        M250,280 L250,310 L230,330 L270,330 L250,310
      `
    },
    {
      name: 'The Robot',
      description: 'Artificial intelligence',
      stars: [[0.5, 0.05], [0.35, 0.15], [0.65, 0.15], [0.3, 0.28], [0.7, 0.28], [0.35, 0.38], [0.65, 0.38], [0.5, 0.48], [0.28, 0.58], [0.72, 0.58], [0.25, 0.78], [0.75, 0.78], [0.35, 0.92], [0.65, 0.92]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [5, 7], [6, 7], [7, 8], [7, 9], [8, 10], [9, 11], [10, 12], [11, 13]],
      figurePath: `
        M250,20 L250,35
        M200,60 L200,150 L180,150 L180,60 L200,60 M300,60 L300,150 L320,150 L320,60 L300,60
        M200,60 L250,35 L300,60
        M200,150 L180,150 L180,160 L200,160 L250,200 L300,160 L320,160 L320,150 L300,150
        M220,90 A15,15 0 1,0 220,91 M280,90 A15,15 0 1,0 280,91
        M225,95 A5,5 0 1,0 225,96 M275,95 A5,5 0 1,0 275,96
        M230,130 L270,130
        M250,200 L160,240 L140,320 L180,380
        M250,200 L340,240 L360,320 L320,380
        M160,240 L130,230 L110,250 M340,240 L370,230 L390,250
      `
    }
  ],
  Knowledge: [
    {
      name: 'The Scholar',
      description: 'Wisdom through learning',
      stars: [[0.5, 0.08], [0.5, 0.2], [0.35, 0.3], [0.65, 0.3], [0.5, 0.4], [0.3, 0.5], [0.7, 0.5], [0.2, 0.45], [0.8, 0.45], [0.35, 0.7], [0.65, 0.7], [0.3, 0.9], [0.7, 0.9]],
      connections: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 4], [2, 5], [3, 6], [5, 7], [6, 8], [4, 9], [4, 10], [9, 11], [10, 12]],
      figurePath: `
        M250,35 C230,35 215,50 215,70 C215,90 230,105 250,105 C270,105 285,90 285,70 C285,50 270,35 250,35
        M235,65 A6,6 0 1,1 235,66 M265,65 A6,6 0 1,1 265,66
        M250,105 L250,180
        M250,120 C230,120 200,130 180,150 L150,170 L120,180 L100,160
        M250,120 C270,120 300,130 320,150 L350,170 L380,180 L400,160
        M180,150 C170,170 165,200 170,240 C175,280 160,320 150,370
        M320,150 C330,170 335,200 330,240 C325,280 340,320 350,370
        M250,180 L230,280 L220,370
        M250,180 L270,280 L280,370
        M150,170 L140,190 L160,200 L140,210 L150,230
        M350,170 L360,190 L340,200 L360,210 L350,230
      `
    },
    {
      name: 'The Owl',
      description: 'Ancient wisdom',
      stars: [[0.5, 0.12], [0.35, 0.22], [0.65, 0.22], [0.25, 0.32], [0.75, 0.32], [0.35, 0.38], [0.65, 0.38], [0.5, 0.48], [0.3, 0.55], [0.7, 0.55], [0.2, 0.7], [0.8, 0.7], [0.5, 0.75], [0.4, 0.9], [0.6, 0.9]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 4], [1, 5], [2, 6], [5, 7], [6, 7], [3, 8], [4, 9], [8, 10], [9, 11], [7, 12], [12, 13], [12, 14]],
      figurePath: `
        M250,55 C200,55 160,95 160,150 C160,180 175,200 195,215 L195,280 C195,320 215,355 250,355 C285,355 305,320 305,280 L305,215 C325,200 340,180 340,150 C340,95 300,55 250,55
        M195,120 A30,30 0 1,0 195,121 M305,120 A30,30 0 1,0 305,121
        M205,125 A12,12 0 1,0 205,126 M295,125 A12,12 0 1,0 295,126
        M250,160 L250,180 L240,195 L260,195 L250,180
        M160,150 L120,140 L80,160 L90,180 L110,170
        M340,150 L380,140 L420,160 L410,180 L390,170
        M195,280 C175,290 160,310 170,340 L200,380
        M305,280 C325,290 340,310 330,340 L300,380
      `
    }
  ],
  Social: [
    {
      name: 'The Embrace',
      description: 'Human connection',
      stars: [[0.32, 0.1], [0.68, 0.1], [0.32, 0.22], [0.68, 0.22], [0.22, 0.32], [0.78, 0.32], [0.5, 0.38], [0.18, 0.52], [0.82, 0.52], [0.32, 0.68], [0.68, 0.68], [0.28, 0.88], [0.72, 0.88]],
      connections: [[0, 2], [1, 3], [2, 4], [3, 5], [2, 6], [3, 6], [4, 7], [5, 8], [6, 9], [6, 10], [9, 11], [10, 12], [4, 5]],
      figurePath: `
        M160,45 C145,45 135,60 140,75 C145,90 160,95 170,90
        M340,45 C355,45 365,60 360,75 C355,90 340,95 330,90
        M150,65 A5,5 0 1,1 150,66 M165,65 A5,5 0 1,1 165,66
        M335,65 A5,5 0 1,1 335,66 M350,65 A5,5 0 1,1 350,66
        M170,90 L170,140 L140,170 L100,220
        M330,90 L330,140 L360,170 L400,220
        M170,140 C200,160 300,160 330,140
        M140,170 L180,280 L160,370
        M360,170 L320,280 L340,370
        M250,150 L230,280 L210,370
        M250,150 L270,280 L290,370
        M180,280 C200,270 300,270 320,280
      `
    },
    {
      name: 'The Heart',
      description: 'Love and care',
      stars: [[0.5, 0.18], [0.32, 0.22], [0.68, 0.22], [0.2, 0.35], [0.8, 0.35], [0.25, 0.52], [0.75, 0.52], [0.35, 0.68], [0.65, 0.68], [0.5, 0.88], [0.15, 0.42], [0.85, 0.42]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 9], [3, 10], [4, 11]],
      figurePath: `
        M250,80 
        C200,50 120,80 120,160 C120,240 250,350 250,350 
        C250,350 380,240 380,160 C380,80 300,50 250,80
        M180,120 A25,25 0 1,1 180,121
        M320,120 A25,25 0 1,1 320,121
        M250,180 L250,220
        M200,200 L250,220 L300,200
      `
    }
  ],
  Work: [
    {
      name: 'The Architect',
      description: 'Building greatness',
      stars: [[0.5, 0.08], [0.5, 0.2], [0.3, 0.3], [0.7, 0.3], [0.2, 0.45], [0.8, 0.45], [0.5, 0.5], [0.35, 0.65], [0.65, 0.65], [0.25, 0.8], [0.75, 0.8], [0.15, 0.6], [0.85, 0.6]],
      connections: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [2, 6], [3, 6], [6, 7], [6, 8], [7, 9], [8, 10], [4, 11], [5, 12]],
      figurePath: `
        M250,35 C230,35 220,50 225,65 C230,80 245,90 250,90 C255,90 270,80 275,65 C280,50 270,35 250,35
        M240,60 A5,5 0 1,1 240,61 M260,60 A5,5 0 1,1 260,61
        M250,90 L250,200
        M250,120 L180,150 L120,180 L80,240
        M250,120 L320,150 L380,180 L420,240
        M180,150 C170,170 170,200 175,240 C180,280 165,320 150,370
        M320,150 C330,170 330,200 325,240 C320,280 335,320 350,370
        M250,200 L220,280 L200,370
        M250,200 L280,280 L300,370
        M120,180 L100,200 L110,220 L90,240
        M380,180 L400,200 L390,220 L410,240
      `
    },
    {
      name: 'The Tower',
      description: 'Reaching new heights',
      stars: [[0.5, 0.05], [0.4, 0.15], [0.6, 0.15], [0.35, 0.3], [0.65, 0.3], [0.3, 0.5], [0.7, 0.5], [0.35, 0.7], [0.65, 0.7], [0.3, 0.9], [0.7, 0.9], [0.5, 0.45]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 8], [7, 9], [8, 10], [3, 4], [5, 6], [7, 8], [9, 10], [3, 11], [4, 11]],
      figurePath: `
        M250,20 L230,60 L210,60 L190,120 L170,120 L150,200 L130,200 L110,360
        M250,20 L270,60 L290,60 L310,120 L330,120 L350,200 L370,200 L390,360
        M110,360 L390,360
        M190,120 L310,120
        M150,200 L350,200
        M210,60 L290,60
        M230,160 L270,160 M210,240 L290,240 M190,320 L310,320
        M250,60 L250,360
      `
    }
  ],
  Mindfulness: [
    {
      name: 'The Meditator',
      description: 'Inner peace',
      stars: [[0.5, 0.1], [0.5, 0.22], [0.35, 0.32], [0.65, 0.32], [0.2, 0.4], [0.8, 0.4], [0.5, 0.45], [0.3, 0.6], [0.7, 0.6], [0.2, 0.75], [0.8, 0.75], [0.35, 0.85], [0.65, 0.85]],
      connections: [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [2, 6], [3, 6], [6, 7], [6, 8], [7, 9], [8, 10], [9, 11], [10, 12], [11, 12]],
      figurePath: `
        M250,45 C230,45 215,60 220,80 C225,100 240,110 250,110 C260,110 275,100 280,80 C285,60 270,45 250,45
        M240,70 A5,5 0 1,1 240,71 M260,70 A5,5 0 1,1 260,71
        M250,110 L250,180
        M250,140 L180,160 L120,180 L100,160
        M250,140 L320,160 L380,180 L400,160
        M250,180 C250,200 200,220 180,260 C160,300 180,340 200,360 L300,360 C320,340 340,300 320,260 C300,220 250,200 250,180
        M180,260 L120,300 L100,280
        M320,260 L380,300 L400,280
        M200,360 L200,380 L220,390 M300,360 L300,380 L280,390
      `
    },
    {
      name: 'The Lotus',
      description: 'Growth and enlightenment',
      stars: [[0.5, 0.15], [0.35, 0.25], [0.65, 0.25], [0.2, 0.4], [0.8, 0.4], [0.5, 0.45], [0.3, 0.55], [0.7, 0.55], [0.15, 0.65], [0.85, 0.65], [0.5, 0.7], [0.35, 0.85], [0.65, 0.85]],
      connections: [[0, 1], [0, 2], [1, 3], [2, 4], [1, 5], [2, 5], [3, 6], [4, 7], [6, 8], [7, 9], [5, 10], [10, 11], [10, 12], [8, 11], [9, 12]],
      figurePath: `
        M250,65 C220,65 200,85 200,110 C200,135 220,155 250,155 C280,155 300,135 300,110 C300,85 280,65 250,65
        M250,155 L250,200
        M200,110 C160,100 130,130 140,170 C150,210 180,230 200,240
        M300,110 C340,100 370,130 360,170 C350,210 320,230 300,240
        M140,170 C100,160 70,200 90,250 C110,300 160,320 200,340
        M360,170 C400,160 430,200 410,250 C390,300 340,320 300,340
        M200,240 C180,260 170,300 200,340 L250,280 L300,340 C330,300 320,260 300,240
        M250,280 L250,320
        M200,340 L180,370 L200,390
        M300,340 L320,370 L300,390
      `
    }
  ],
  Other: [
    {
      name: 'The Nova',
      description: 'Shining bright',
      stars: [[0.5, 0.1], [0.35, 0.35], [0.65, 0.35], [0.2, 0.45], [0.8, 0.45], [0.5, 0.5], [0.3, 0.7], [0.7, 0.7], [0.4, 0.9], [0.6, 0.9]],
      connections: [[0, 5], [1, 5], [2, 5], [3, 1], [4, 2], [5, 6], [5, 7], [6, 8], [7, 9], [1, 2], [6, 7]],
      figurePath: `
        M250,50 L265,130 L350,150 L280,180 L300,270 L250,210 L200,270 L220,180 L150,150 L235,130 Z
        M250,170 A35,35 0 1,0 250,171
        M250,50 L250,30 M350,150 L380,150 M300,270 L320,300 M200,270 L180,300 M150,150 L120,150
      `
    }
  ]
};

// Get figurine for a galaxy based on size and category
const getGalaxyFigurine = (category, starCount) => {
  const figurines = GALAXY_FIGURINES[category] || GALAXY_FIGURINES.Other;
  // Larger galaxies get the first (more elaborate) figurine
  const index = starCount > 15 ? 0 : figurines.length - 1;
  return figurines[Math.min(index, figurines.length - 1)];
};

export default function DailyWinsApp() {
  const [currentWins, setCurrentWins] = useState([{ text: '', reflection: '', status: null, showReflection: false }]);
  const [dailyIntention, setDailyIntention] = useState('');
  const [allCards, setAllCards] = useState([]);
  const [view, setView] = useState('today');
  const [isGenerating, setIsGenerating] = useState(false);
  const [addingReflectionTo, setAddingReflectionTo] = useState(null);
  const [reflectionText, setReflectionText] = useState('');
  const [hoveredStar, setHoveredStar] = useState(null);
  const [selectedStar, setSelectedStar] = useState(null);
  const [selectedConstellation, setSelectedConstellation] = useState(null);
  const [selectedGalaxy, setSelectedGalaxy] = useState(null);
  const [clickedStar, setClickedStar] = useState(null);
  const [devToolsOpen, setDevToolsOpen] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(null);
  
  // Boids flocking system state
  const [selectedParticle, setSelectedParticle] = useState(null);
  const boidsCanvasRef = React.useRef(null);
  const boidsParticlesRef = React.useRef([]);
  const boidsMouseRef = React.useRef({ x: -1000, y: -1000, active: false });
  const boidsAnimationRef = React.useRef(null);
  
  // Star chart state
  const [starChartOffset, setStarChartOffset] = useState({ x: 0, y: 0 });
  const [starChartZoom, setStarChartZoom] = useState(1);
  const [hoveredChartConstellation, setHoveredChartConstellation] = useState(null);
  const [selectedChartConstellation, setSelectedChartConstellation] = useState(null);
  const [chartConstellationNames, setChartConstellationNames] = useState({});
  const [editingConstellationName, setEditingConstellationName] = useState(false);
  const [constellationNameInput, setConstellationNameInput] = useState('');
  const starChartDragRef = React.useRef({ isDragging: false, startX: 0, startY: 0 });
  
  const [generatorConfig, setGeneratorConfig] = useState({
    categoryDistribution: { Knowledge: 35, Tech: 25, Fitness: 20, Social: 10, Work: 5, Mindfulness: 5 },
    reflectionRate: 60,
    reflectionStatusDistribution: { open: 40, inProgress: 35, complete: 25 },
    winsPerDay: { min: 2, max: 8 },
    epicDayChance: 15 // % chance of having 10-20 wins
  });

  const templates = {
    Knowledge: {
      wins: ["Studied quantum mechanics for {duration}", "Read chapter on {topic}", "Completed {count} practice problems", "Watched lecture about {topic}"],
      reflections: ["Need to brush up on {relatedTopic}", "Should practice more {skill}"],
      topics: ["quantum mechanics", "linear algebra", "eigenvectors", "wave functions"],
      durations: ["30 minutes", "1 hour", "2 hours"]
    },
    Tech: {
      wins: ["Built {component} component", "Fixed {count} bugs in codebase", "Deployed {feature} to production", "Refactored {module} for performance"],
      reflections: ["Should add tests for {component}", "Need to improve error handling"],
      components: ["authentication", "dashboard", "API client", "data visualization"],
      features: ["rate limiting", "caching layer", "search functionality"]
    },
    Fitness: {
      wins: ["Hit new PR on {exercise} - {weight} lbs", "Ran {distance}K in {time}", "Completed {type} workout", "Morning {activity} session"],
      reflections: ["Form needs work on {aspect}", "Should increase {metric} gradually"],
      exercises: ["bench press", "squat", "deadlift", "overhead press"],
      weights: [135, 155, 185, 205, 225],
      activities: ["yoga", "stretching", "foam rolling"]
    },
    Social: {
      wins: ["Called {person} and caught up", "Met {count} new people at {event}", "Had coffee with {person}"],
      reflections: ["Follow up with {person} about {topic}"],
      persons: ["mentor", "colleague", "old friend", "family member"],
      events: ["tech meetup", "conference", "community"]
    },
    Work: {
      wins: ["Delivered {deliverable} presentation", "Finished {project} milestone", "Led productive {meeting} meeting"],
      reflections: ["Improve {skill} for next presentation"],
      deliverables: ["Q4 strategy", "client proposal", "team roadmap"],
      projects: ["product launch", "system migration"]
    },
    Mindfulness: {
      wins: ["Meditated for {duration}", "Journaled about {topic}", "Practiced gratitude exercise"],
      reflections: ["Make {practice} a daily habit"],
      durations: ["10 minutes", "15 minutes", "20 minutes"],
      practices: ["meditation", "journaling", "gratitude"]
    }
  };

  const fillTemplate = useCallback((template, catTemplates) => {
    let result = template;
    const replacements = {
      '{duration}': () => catTemplates.durations?.[Math.floor(Math.random() * (catTemplates.durations?.length || 1))] || '1 hour',
      '{topic}': () => catTemplates.topics?.[Math.floor(Math.random() * (catTemplates.topics?.length || 1))] || 'key concepts',
      '{count}': () => Math.floor(Math.random() * 10) + 1,
      '{relatedTopic}': () => catTemplates.topics?.[Math.floor(Math.random() * (catTemplates.topics?.length || 1))] || 'fundamentals',
      '{skill}': () => 'problem solving',
      '{component}': () => catTemplates.components?.[Math.floor(Math.random() * (catTemplates.components?.length || 1))] || 'new feature',
      '{feature}': () => catTemplates.features?.[Math.floor(Math.random() * (catTemplates.features?.length || 1))] || 'new functionality',
      '{module}': () => 'core module',
      '{exercise}': () => catTemplates.exercises?.[Math.floor(Math.random() * (catTemplates.exercises?.length || 1))] || 'compound lift',
      '{weight}': () => catTemplates.weights?.[Math.floor(Math.random() * (catTemplates.weights?.length || 1))] || 185,
      '{distance}': () => Math.floor(Math.random() * 8) + 3,
      '{time}': () => `${Math.floor(Math.random() * 20) + 20} minutes`,
      '{type}': () => ['strength', 'HIIT', 'cardio', 'full body'][Math.floor(Math.random() * 4)],
      '{activity}': () => catTemplates.activities?.[Math.floor(Math.random() * (catTemplates.activities?.length || 1))] || 'exercise',
      '{aspect}': () => 'technique',
      '{metric}': () => 'volume',
      '{person}': () => catTemplates.persons?.[Math.floor(Math.random() * (catTemplates.persons?.length || 1))] || 'contact',
      '{event}': () => catTemplates.events?.[Math.floor(Math.random() * (catTemplates.events?.length || 1))] || 'networking',
      '{deliverable}': () => catTemplates.deliverables?.[Math.floor(Math.random() * (catTemplates.deliverables?.length || 1))] || 'project',
      '{project}': () => catTemplates.projects?.[Math.floor(Math.random() * (catTemplates.projects?.length || 1))] || 'main project',
      '{meeting}': () => 'team',
      '{practice}': () => catTemplates.practices?.[Math.floor(Math.random() * (catTemplates.practices?.length || 1))] || 'mindfulness'
    };
    for (const [placeholder, getValue] of Object.entries(replacements)) {
      if (result.includes(placeholder)) result = result.replace(placeholder, String(getValue()));
    }
    return result;
  }, []);

  const getCategoryForWin = (winText) => {
    const text = winText.toLowerCase();
    if (text.includes('gym') || text.includes('workout') || text.includes('exercise') || text.includes('run') || text.includes('pr') || text.includes('squat') || text.includes('bench') || text.includes('deadlift') || text.includes('reps')) return { name: 'Fitness', color: '#34d399' };
    if (text.includes('code') || text.includes('program') || text.includes('debug') || text.includes('deploy') || text.includes('build') || text.includes('component') || text.includes('refactor')) return { name: 'Tech', color: '#60a5fa' };
    if (text.includes('read') || text.includes('book') || text.includes('learn') || text.includes('study') || text.includes('quantum') || text.includes('lecture') || text.includes('chapter')) return { name: 'Knowledge', color: '#a78bfa' };
    if (text.includes('friend') || text.includes('family') || text.includes('call') || text.includes('connect') || text.includes('met') || text.includes('coffee')) return { name: 'Social', color: '#f472b6' };
    if (text.includes('work') || text.includes('meeting') || text.includes('project') || text.includes('presentation') || text.includes('milestone')) return { name: 'Work', color: '#fbbf24' };
    if (text.includes('meditat') || text.includes('journal') || text.includes('gratitude') || text.includes('breath')) return { name: 'Mindfulness', color: '#2dd4bf' };
    return { name: 'Other', color: '#4ade80' };
  };

  const generateData = useCallback((days) => {
    const cards = [];
    const categories = Object.keys(generatorConfig.categoryDistribution);
    
    for (let dayOffset = days - 1; dayOffset >= 0; dayOffset--) {
      const date = new Date();
      date.setDate(date.getDate() - dayOffset);
      date.setHours(10, 0, 0, 0);
      
      const isEpicDay = Math.random() * 100 < generatorConfig.epicDayChance;
      const winsCount = isEpicDay 
        ? Math.floor(Math.random() * 12) + 8 // 8-20 wins on epic days
        : Math.floor(Math.random() * (generatorConfig.winsPerDay.max - generatorConfig.winsPerDay.min + 1)) + generatorConfig.winsPerDay.min;
      const wins = [];
      
      for (let w = 0; w < winsCount; w++) {
        const rand = Math.random() * 100;
        let cumulative = 0;
        let selectedCategory = categories[0];
        
        for (const cat of categories) {
          cumulative += generatorConfig.categoryDistribution[cat];
          if (rand < cumulative) { selectedCategory = cat; break; }
        }
        
        const catTemplates = templates[selectedCategory];
        if (!catTemplates) continue;
        
        const winTemplate = catTemplates.wins[Math.floor(Math.random() * catTemplates.wins.length)];
        const winText = fillTemplate(winTemplate, catTemplates);
        
        const hasReflection = Math.random() * 100 < generatorConfig.reflectionRate;
        let reflection = null;
        
        if (hasReflection && catTemplates.reflections) {
          const reflectionTemplate = catTemplates.reflections[Math.floor(Math.random() * catTemplates.reflections.length)];
          const reflectionTextGen = fillTemplate(reflectionTemplate, catTemplates);
          
          const statusRand = Math.random() * 100;
          let status = 'open';
          if (statusRand < generatorConfig.reflectionStatusDistribution.complete) status = 'complete';
          else if (statusRand < generatorConfig.reflectionStatusDistribution.complete + generatorConfig.reflectionStatusDistribution.inProgress) status = 'in_progress';
          
          reflection = { text: reflectionTextGen, status, createdDate: date.toISOString(), addressedDate: status === 'complete' ? new Date(date.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString() : null };
        }
        
        const category = getCategoryForWin(winText);
        wins.push({ text: winText, category: category.name, color: category.color, reflection });
      }
      
      cards.push({
        id: `gen_${Date.now()}_${dayOffset}`,
        date: date.toISOString(),
        intention: `Focus on ${categories[Math.floor(Math.random() * categories.length)]}`,
        wins,
        tags: []
      });
    }
    
    return cards.sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [generatorConfig, fillTemplate]);

  const handleQuickGenerate = (days) => {
    setIsGenerating(true);
    setTimeout(() => {
      const newCards = generateData(days);
      setAllCards(newCards);
      setSelectedMonth(null);
      setIsGenerating(false);
    }, 50);
  };

  const getTodayCard = () => {
    const today = new Date().toDateString();
    return allCards.find(card => new Date(card.date).toDateString() === today);
  };

  const saveCard = () => {
    const wins = currentWins.filter(w => w.text.trim());
    if (wins.length === 0) return;

    const existingCard = getTodayCard();
    const winsWithCategories = wins.map(win => {
      const category = getCategoryForWin(win.text);
      const reflection = win.reflection.trim() ? {
        text: win.reflection.trim(),
        status: win.status || 'open',
        createdDate: new Date().toISOString(),
        addressedDate: win.status === 'complete' ? new Date().toISOString() : null
      } : null;
      return { text: win.text, category: category.name, color: category.color, reflection };
    });
    
    const card = {
      id: existingCard?.id || `card_${Date.now()}`,
      date: existingCard?.date || new Date().toISOString(),
      intention: dailyIntention.trim(),
      wins: winsWithCategories,
      tags: []
    };

    if (existingCard) {
      setAllCards(allCards.map(c => c.id === card.id ? card : c));
    } else {
      setAllCards([card, ...allCards]);
    }
    setCurrentWins([{ text: '', reflection: '', status: null, showReflection: false }]);
    setDailyIntention('');
    setView('stack');
  };

  const addReflection = (cardId, winIndex) => {
    if (!reflectionText.trim()) return;
    setAllCards(allCards.map(card => {
      if (card.id !== cardId) return card;
      const updatedWins = [...card.wins];
      updatedWins[winIndex].reflection = { text: reflectionText.trim(), status: 'open', createdDate: new Date().toISOString(), addressedDate: null };
      return { ...card, wins: updatedWins };
    }));
    setAddingReflectionTo(null);
    setReflectionText('');
  };

  const updateReflectionStatus = (cardId, winIndex, newStatus) => {
    setAllCards(allCards.map(card => {
      if (card.id !== cardId) return card;
      const updatedWins = [...card.wins];
      if (updatedWins[winIndex].reflection) {
        updatedWins[winIndex].reflection.status = newStatus;
        if (newStatus === 'complete') updatedWins[winIndex].reflection.addressedDate = new Date().toISOString();
      }
      return { ...card, wins: updatedWins };
    }));
  };

  const deleteCard = (cardId) => {
    if (!confirm('Delete this card?')) return;
    setAllCards(allCards.filter(c => c.id !== cardId));
  };

  const getOpenReflections = useMemo(() => {
    const reflections = [];
    allCards.forEach(card => {
      card.wins.forEach((win, idx) => {
        if (win.reflection && win.reflection.status === 'open') {
          reflections.push({ cardId: card.id, winIndex: idx, win, date: card.date });
        }
      });
    });
    return reflections;
  }, [allCards]);

  const monthlyArchives = useMemo(() => {
    const archives = {};
    allCards.forEach(card => {
      const date = new Date(card.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!archives[key]) archives[key] = { label, cards: [], totalWins: 0 };
      archives[key].cards.push(card);
      archives[key].totalWins += card.wins.length;
    });
    return Object.entries(archives).sort((a, b) => b[0].localeCompare(a[0])).map(([key, data]) => ({ key, ...data }));
  }, [allCards]);

  const stats = useMemo(() => {
    const totalWins = allCards.reduce((sum, card) => sum + card.wins.length, 0);
    const totalReflections = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection).length, 0);
    const openReflections = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection?.status === 'open').length, 0);
    const inProgressReflections = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection?.status === 'in_progress').length, 0);
    const completeReflections = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection?.status === 'complete').length, 0);
    const blackHoleCandidates = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection?.status === 'open' && (new Date() - new Date(w.reflection.createdDate)) / (1000 * 60 * 60 * 24) >= 14).length, 0);
    return { totalWins, totalReflections, openReflections, inProgressReflections, completeReflections, blackHoleCandidates };
  }, [allCards]);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (date.toDateString() === today.toDateString()) return 'Today';
    if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleExport = () => {
    const data = JSON.stringify(allCards, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-wins-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Category colors for stars
  const categoryColors = {
    Fitness: { primary: '#34d399', glow: 'rgba(52, 211, 153, 0.6)' },
    Tech: { primary: '#60a5fa', glow: 'rgba(96, 165, 250, 0.6)' },
    Knowledge: { primary: '#a78bfa', glow: 'rgba(167, 139, 250, 0.6)' },
    Social: { primary: '#f472b6', glow: 'rgba(244, 114, 182, 0.6)' },
    Work: { primary: '#fbbf24', glow: 'rgba(251, 191, 36, 0.6)' },
    Mindfulness: { primary: '#2dd4bf', glow: 'rgba(45, 212, 191, 0.6)' },
    Other: { primary: '#4ade80', glow: 'rgba(74, 222, 128, 0.6)' }
  };

  // Constellation Component with beautiful space theme
  const ConstellationView = useMemo(() => {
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
        `}</style>

        {/* Nebula clouds - breathing */}
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none">
          {nebulae.map((nebula, i) => (
            <div key={i} className="nebula-breathe" style={{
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
            <div key={i} className={i % 4 === 0 ? 'twinkle-fast' : 'twinkle'} style={{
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
          <div className="shooting-star" style={{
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
              strokeDasharray="4,8" className="flow-dash"/>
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
                  
                  return (
                    <g key={idx}>
                      {/* Black hole effect - spinning vortex */}
                      {star.isBlackHole && (
                        <g style={{ transformOrigin: `${star.x}px ${star.y}px` }} className="black-hole-spin">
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
                        <circle cx={star.x} cy={star.y} r={sz + 5} fill="none" stroke={colors.primary} className="pulse-ring"/>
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

          {/* Category connections on hover - flowing */}
          {hoveredStar && categoryStars[hoveredStar.category]?.slice(0, totalCards > 60 ? 10 : 15).map((star, idx) => {
            if (star.cardId === hoveredStar.cardId && star.winIdx === hoveredStar.winIdx) return null;
            const colors = categoryColors[hoveredStar.category] || categoryColors.Other;
            return (
              <line key={`entangle-${idx}`} 
                x1={hoveredStar.x} y1={hoveredStar.y} x2={star.x} y2={star.y}
                stroke={colors.primary} strokeWidth="1" opacity="0.3" strokeDasharray="4,4" className="flow-dash"/>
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
              <div className="w-3 h-3 rounded-full border border-emerald-400" style={{ animation: 'pulse-ring 2s ease-in-out infinite' }}/>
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

                    {/* Background stars */}
                    {[...Array(30)].map((_, i) => (
                      <circle key={i} cx={(i * 47) % 600} cy={(i * 31) % 400} r={0.5 + Math.random() * 0.5} fill="#fff" opacity={0.1 + Math.random() * 0.15}/>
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
  }, [allCards, hoveredStar, selectedStar, selectedConstellation, stats]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-stone-50 to-slate-50 relative">
      {/* Header */}
      <div className="bg-white/70 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">Daily Wins</h1>
              <p className="text-xs text-gray-500 font-bold">every small win has a purpose</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-700">{allCards.length}</div>
                <div className="text-xs text-gray-400 font-bold">cards</div>
              </div>
              <button onClick={() => setDevToolsOpen(!devToolsOpen)} className={`p-2 rounded-lg transition-all ${devToolsOpen ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'}`}>
                <Settings />
              </button>
            </div>
          </div>
          
          <div className="flex gap-2">
            <button onClick={() => { setView('today'); setSelectedMonth(null); }} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${view === 'today' ? 'bg-gray-800 text-white' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'}`}>
              <Plus /> Today
            </button>
            <button onClick={() => { setView('stack'); setSelectedMonth(null); }} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${view === 'stack' ? 'bg-gray-800 text-white' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'}`}>
              <Calendar /> Stack
            </button>
            <button onClick={() => { setView('constellation'); setSelectedMonth(null); }} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${view === 'constellation' ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/25' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'}`}>
              <Brain /> Second Brain
            </button>
            <button onClick={() => { setView('galaxy'); setSelectedMonth(null); }} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${view === 'galaxy' ? 'bg-gradient-to-r from-violet-600 via-fuchsia-600 to-pink-600 text-white shadow-lg shadow-fuchsia-500/25' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'}`}>
              <Galaxy /> Galaxy
            </button>
          </div>
        </div>
      </div>

      <div className={`max-w-4xl mx-auto px-4 py-6 ${devToolsOpen ? 'pb-72' : ''}`}>
        {/* Today View */}
        {view === 'today' && (
          <div className="space-y-4">
            <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-6 border border-gray-200/50">
              <h2 className="text-lg font-bold text-gray-800 mb-3">Your wins today</h2>
              
              {currentWins.map((win, idx) => (
                <div key={idx} className="mb-3">
                  {/* Win input */}
                  <input 
                    type="text" 
                    value={win.text}
                    onChange={(e) => { 
                      const newWins = [...currentWins]; 
                      newWins[idx] = { ...newWins[idx], text: e.target.value }; 
                      setCurrentWins(newWins); 
                    }}
                    onKeyDown={(e) => { 
                      if (e.key === 'Enter' && win.text.trim()) {
                        setCurrentWins([...currentWins, { text: '', reflection: '', status: null, showReflection: false }]); 
                      }
                    }}
                    className="w-full px-3 py-2.5 border border-gray-200/50 rounded-lg focus:border-gray-400 focus:outline-none text-gray-700 bg-white/50 text-sm"
                    placeholder="Add a win..." 
                    maxLength={100}
                  />
                  
                  {/* Sub-arrow reflection toggle */}
                  {win.text.trim() && (
                    <div className="ml-4 mt-1">
                      <button 
                        onClick={() => {
                          const newWins = [...currentWins];
                          newWins[idx] = { ...newWins[idx], showReflection: !newWins[idx].showReflection };
                          setCurrentWins(newWins);
                        }}
                        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors py-1"
                      >
                        {/* Sub-arrow icon */}
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M7 7v10"/>
                          <path d="M7 17h10"/>
                          <path d="M13 13l4 4-4 4"/>
                        </svg>
                        <span className={win.showReflection || win.reflection ? 'text-orange-600 font-medium' : ''}>
                          {win.reflection ? 'edit reflection' : 'add reflection'}
                        </span>
                        {win.status && (
                          <span className={`px-1.5 py-0.5 rounded text-xs font-bold ${
                            win.status === 'complete' ? 'bg-green-100 text-green-700' :
                            win.status === 'in_progress' ? 'bg-orange-100 text-orange-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {win.status === 'complete' ? '✓ Done' : win.status === 'in_progress' ? 'WIP' : 'Open'}
                          </span>
                        )}
                      </button>
                      
                      {/* Reflection input area */}
                      {win.showReflection && (
                        <div className="mt-2 p-3 bg-orange-50/50 rounded-lg border border-orange-200/50">
                          <textarea 
                            value={win.reflection}
                            onChange={(e) => {
                              const newWins = [...currentWins];
                              newWins[idx] = { ...newWins[idx], reflection: e.target.value };
                              setCurrentWins(newWins);
                            }}
                            placeholder="What did you learn? What could be improved?"
                            className="w-full px-2 py-2 border border-orange-200/50 rounded-lg focus:border-orange-400 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 text-xs resize-none"
                            rows={2}
                            maxLength={200}
                          />
                          
                          {/* Status buttons */}
                          <div className="flex items-center gap-2 mt-2">
                            <span className="text-xs text-gray-500">Status:</span>
                            <button 
                              onClick={() => {
                                const newWins = [...currentWins];
                                newWins[idx] = { ...newWins[idx], status: 'open' };
                                setCurrentWins(newWins);
                              }}
                              className={`px-2 py-1 rounded-full text-xs font-bold transition-colors ${
                                win.status === 'open' ? 'bg-yellow-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-yellow-100'
                              }`}
                            >
                              🟡 Open
                            </button>
                            <button 
                              onClick={() => {
                                const newWins = [...currentWins];
                                newWins[idx] = { ...newWins[idx], status: 'in_progress' };
                                setCurrentWins(newWins);
                              }}
                              className={`px-2 py-1 rounded-full text-xs font-bold transition-colors ${
                                win.status === 'in_progress' ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-orange-100'
                              }`}
                            >
                              🟠 WIP
                            </button>
                            <button 
                              onClick={() => {
                                const newWins = [...currentWins];
                                newWins[idx] = { ...newWins[idx], status: 'complete' };
                                setCurrentWins(newWins);
                              }}
                              className={`px-2 py-1 rounded-full text-xs font-bold transition-colors ${
                                win.status === 'complete' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-green-100'
                              }`}
                            >
                              ✓ Done
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={saveCard} 
                  disabled={currentWins.filter(w => w.text.trim()).length === 0} 
                  className="flex-1 bg-gray-800 text-white px-4 py-2.5 rounded-lg font-medium text-sm hover:bg-gray-900 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Stack Card
                </button>
                {currentWins.length < 5 && (
                  <button 
                    onClick={() => setCurrentWins([...currentWins, { text: '', reflection: '', status: null, showReflection: false }])} 
                    className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium text-sm hover:bg-white/80 transition-colors"
                  >
                    + Add
                  </button>
                )}
              </div>
            </div>

            {getTodayCard() && (
              <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold text-gray-800 text-lg">Today's Card</h3>
                  <button onClick={() => deleteCard(getTodayCard().id)} className="text-gray-400 hover:text-red-500 p-1.5 rounded-lg"><Trash2 /></button>
                </div>
                <div className="mb-4">
                  <div className="text-xs font-bold text-green-600 mb-2 uppercase">Achievements</div>
                  {getTodayCard().wins.map((win, idx) => (
                    <div key={idx} className="mb-3">
                      <div className="flex items-center gap-2">
                        {/* Star indicator based on reflection */}
                        {win.reflection ? (
                          <svg width="14" height="14" viewBox="0 0 14 14" className="flex-shrink-0">
                            <polygon points="7,1 8.5,5.5 13,7 8.5,8.5 7,13 5.5,8.5 1,7 5.5,5.5" fill={win.color}/>
                          </svg>
                        ) : (
                          <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: win.color }}/>
                        )}
                        <span className="font-bold text-gray-700 flex-1 text-sm">{win.text}</span>
                        <span className="text-xs text-gray-400">{win.category}</span>
                        {!win.reflection && <button onClick={() => setAddingReflectionTo(`${getTodayCard().id}-${idx}`)} className="text-gray-400 hover:text-orange-500"><MessageCircle /></button>}
                      </div>
                      {addingReflectionTo === `${getTodayCard().id}-${idx}` && (
                        <div className="mt-2 ml-5 p-3 bg-orange-50/50 rounded-lg border border-orange-200/30">
                          <textarea value={reflectionText} onChange={(e) => setReflectionText(e.target.value)} placeholder="Add your reflection..."
                            className="w-full px-2 py-1 border border-orange-200/50 rounded-lg focus:border-orange-400 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 text-xs resize-none" rows={2} maxLength={200}/>
                          <div className="flex gap-2 mt-2">
                            <button onClick={() => addReflection(getTodayCard().id, idx)} className="px-2 py-1 bg-orange-500 text-white rounded-lg text-xs font-bold hover:bg-orange-600">Save</button>
                            <button onClick={() => { setAddingReflectionTo(null); setReflectionText(''); }} className="px-2 py-1 bg-gray-200 text-gray-700 rounded-lg text-xs font-bold hover:bg-gray-300">Cancel</button>
                          </div>
                        </div>
                      )}
                      {win.reflection && (
                        <div className="mt-2 ml-5 p-2 bg-orange-50/50 rounded-lg border border-orange-200/30">
                          <div className="text-xs text-orange-700 italic mb-1.5">💭 {win.reflection.text}</div>
                          <div className="flex gap-2">
                            <button onClick={() => updateReflectionStatus(getTodayCard().id, idx, 'open')} className={`px-2 py-0.5 rounded-full text-xs font-bold ${win.reflection.status === 'open' ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-600'}`}>Open</button>
                            <button onClick={() => updateReflectionStatus(getTodayCard().id, idx, 'in_progress')} className={`px-2 py-0.5 rounded-full text-xs font-bold ${win.reflection.status === 'in_progress' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-600'}`}>WIP</button>
                            <button onClick={() => updateReflectionStatus(getTodayCard().id, idx, 'complete')} className={`px-2 py-0.5 rounded-full text-xs font-bold ${win.reflection.status === 'complete' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'}`}>Done</button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {getTodayCard().intention && (
                  <div className="p-3 bg-red-900/5 rounded-lg border border-red-900/20">
                    <div className="text-xs font-bold text-red-900 mb-1 uppercase">Daily Note</div>
                    <div className="text-gray-700 text-sm font-bold">{getTodayCard().intention}</div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Stack View */}
        {view === 'stack' && (
          <div className="flex gap-4 min-h-96">
            <div className="w-48 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-200/50 p-3 flex-shrink-0">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2 text-sm"><Folder /> Archives</h3>
              {monthlyArchives.length === 0 ? (
                <p className="text-gray-400 text-xs">No archives yet. Generate data!</p>
              ) : (
                <div className="space-y-2">
                  {monthlyArchives.map(archive => (
                    <button key={archive.key} onClick={() => setSelectedMonth(archive.key)}
                      className={`w-full text-left px-2.5 py-2 rounded-lg transition-all text-sm ${selectedMonth === archive.key ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-green-100'}`}>
                      <div className="font-bold text-sm">{archive.label}</div>
                      <div className="text-xs opacity-75">{archive.cards.length} cards • {archive.totalWins} wins</div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex-1">
              {!selectedMonth ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="text-gray-300 mb-2"><Folder /></div>
                    <p className="text-gray-500 text-sm font-bold">Select a month to view</p>
                    <p className="text-gray-400 text-xs mt-1">Or generate data using Dev Tools (⚙️)</p>
                  </div>
                </div>
              ) : (
                <div>
                  <button onClick={() => setSelectedMonth(null)} className="flex items-center gap-1.5 text-gray-600 hover:text-gray-800 mb-3 text-sm"><ArrowLeft /> Back to Archives</button>
                  <h2 className="text-lg font-bold text-gray-800 mb-3">{monthlyArchives.find(a => a.key === selectedMonth)?.label}</h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-green-50/50 rounded-lg p-3 border border-green-200/50">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <h4 className="font-bold text-gray-700 text-sm">Small Wins</h4>
                        <span className="text-xs text-gray-500">({monthlyArchives.find(a => a.key === selectedMonth)?.cards.flatMap(c => c.wins.filter(w => !w.reflection)).length || 0})</span>
                      </div>
                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {monthlyArchives.find(a => a.key === selectedMonth)?.cards.flatMap(card => 
                          card.wins.filter(w => !w.reflection).map((win, idx) => ({ win, date: card.date, key: `${card.id}-${idx}` }))
                        ).map(item => (
                          <div key={item.key} className="bg-white rounded-lg p-2 shadow-sm border border-green-100">
                            <div className="text-xs text-gray-500">{formatDate(item.date)}</div>
                            <div className="text-xs font-bold text-gray-700">{item.win.text}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-orange-50/50 rounded-lg p-3 border border-orange-200/50">
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                        <h4 className="font-bold text-gray-700 text-sm">Reflected Wins</h4>
                        <span className="text-xs text-gray-500">({monthlyArchives.find(a => a.key === selectedMonth)?.cards.flatMap(c => c.wins.filter(w => w.reflection)).length || 0})</span>
                      </div>
                      <div className="space-y-1.5 max-h-64 overflow-y-auto">
                        {monthlyArchives.find(a => a.key === selectedMonth)?.cards.flatMap(card => 
                          card.wins.filter(w => w.reflection).map((win, idx) => ({ win, date: card.date, key: `${card.id}-${idx}` }))
                        ).map(item => (
                          <div key={item.key} className="bg-white rounded-lg p-2 shadow-sm border border-orange-100">
                            <div className="text-xs text-gray-500">{formatDate(item.date)}</div>
                            <div className="text-xs font-bold text-gray-700">{item.win.text}</div>
                            <div className="text-xs text-orange-600 italic">💭 {item.win.reflection.text}</div>
                            <div className="mt-1">
                              {item.win.reflection.status === 'open' && <span className="px-1.5 py-0.5 bg-yellow-100 text-yellow-700 rounded text-xs">Open</span>}
                              {item.win.reflection.status === 'in_progress' && <span className="px-1.5 py-0.5 bg-orange-100 text-orange-700 rounded text-xs">WIP</span>}
                              {item.win.reflection.status === 'complete' && <span className="px-1.5 py-0.5 bg-green-100 text-green-700 rounded text-xs">Done</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Constellation View */}
        {view === 'constellation' && (
          <div className="rounded-xl overflow-hidden shadow-2xl" style={{ 
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)',
            border: '1px solid rgba(99, 102, 241, 0.2)'
          }}>
            <div className="px-6 pt-6 pb-2">
              <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                My Second Brain
              </h2>
              <p className="text-sm text-slate-500 mt-1">Your wins mapped across the cosmos • {Object.values(CONSTELLATION_PATTERNS).flat().length} constellation patterns</p>
            </div>
            {ConstellationView}
          </div>
        )}

        {/* Galaxy View */}
        {view === 'galaxy' && (() => {
          // Compute galaxy data
          const galaxyData = {};
          const categoryEmojis = { Knowledge: '📚', Tech: '💻', Fitness: '💪', Social: '🤝', Work: '💼', Mindfulness: '🧘' };
          
          allCards.forEach(card => {
            card.wins.forEach(win => {
              if (!galaxyData[win.category]) {
                galaxyData[win.category] = { 
                  stars: [], 
                  totalStars: 0, 
                  reflections: 0,
                  completeReflections: 0,
                  days: new Set()
                };
              }
              galaxyData[win.category].stars.push({ win, date: card.date });
              galaxyData[win.category].totalStars++;
              galaxyData[win.category].days.add(card.date);
              if (win.reflection) {
                galaxyData[win.category].reflections++;
                if (win.reflection.status === 'complete') galaxyData[win.category].completeReflections++;
              }
            });
          });

          // Sort galaxies by size
          const sortedGalaxies = Object.entries(galaxyData)
            .map(([category, data]) => ({ category, ...data, daysCount: data.days.size }))
            .sort((a, b) => b.totalStars - a.totalStars);

          const totalStars = sortedGalaxies.reduce((sum, g) => sum + g.totalStars, 0);
          const largestGalaxy = sortedGalaxies[0];
          
          // Determine galaxy type based on distribution
          const getGalaxyType = () => {
            if (sortedGalaxies.length === 0) return { type: 'Empty', description: 'Start adding wins to form your first galaxy' };
            const topGalaxyShare = largestGalaxy.totalStars / totalStars;
            const activeCategories = sortedGalaxies.filter(g => g.totalStars > totalStars * 0.1).length;
            
            if (topGalaxyShare > 0.6) return { type: 'Elliptical', emoji: '🔴', description: 'Focused mastery - deep expertise in one area', color: 'from-red-500 to-orange-500' };
            if (activeCategories >= 4) return { type: 'Spiral', emoji: '🌀', description: 'Balanced growth - multiple areas evolving together', color: 'from-blue-500 to-purple-500' };
            return { type: 'Irregular', emoji: '✨', description: 'Experimental phase - exploring many directions', color: 'from-green-500 to-teal-500' };
          };
          
          const galaxyType = getGalaxyType();
          const galaxyColors = categoryColors;

          // Generate spiral positions for galaxy visualization
          const generateSpiralPositions = (count, centerX, centerY, maxRadius) => {
            const positions = [];
            const arms = 2;
            const rotations = 2;
            for (let i = 0; i < count; i++) {
              const t = i / count;
              const angle = t * Math.PI * 2 * rotations + (i % arms) * (Math.PI / arms);
              const radius = t * maxRadius * 0.9 + maxRadius * 0.1;
              const wobble = (Math.random() - 0.5) * maxRadius * 0.15;
              positions.push({
                x: centerX + Math.cos(angle) * radius + wobble,
                y: centerY + Math.sin(angle) * radius * 0.6 + wobble * 0.6
              });
            }
            return positions;
          };

          return (
            <div className="rounded-xl overflow-hidden shadow-2xl" style={{ 
              background: 'linear-gradient(135deg, #0a0a15 0%, #151528 50%, #0a0a15 100%)',
              border: '1px solid rgba(139, 92, 246, 0.2)'
            }}>
              {/* Header */}
              <div className="px-6 pt-6 pb-4 border-b border-slate-800/50">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-bold bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                      🌌 Galaxy View
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">Your wins organized into cosmic structures</p>
                  </div>
                  {allCards.length >= 30 && (
                    <div className="px-3 py-1.5 bg-gradient-to-r from-violet-500/20 to-fuchsia-500/20 rounded-full border border-violet-500/30">
                      <span className="text-xs font-bold text-violet-300">🎉 Galaxy Formation Active</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Galaxy Type Card */}
              {totalStars > 0 && (
                <div className="px-6 py-4">
                  <div className={`p-4 rounded-xl bg-gradient-to-r ${galaxyType.color} bg-opacity-10 border border-white/10`} style={{ background: `linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(236, 72, 153, 0.1) 100%)` }}>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-2xl">{galaxyType.emoji}</span>
                      <div>
                        <h3 className="text-lg font-bold text-white">{galaxyType.type} Galaxy</h3>
                        <p className="text-sm text-slate-400">{galaxyType.description}</p>
                      </div>
                    </div>
                    <div className="flex gap-4 mt-3">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-violet-400">{totalStars}</div>
                        <div className="text-xs text-slate-500">Total Stars</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-fuchsia-400">{sortedGalaxies.length}</div>
                        <div className="text-xs text-slate-500">Galaxies</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-pink-400">{allCards.length}</div>
                        <div className="text-xs text-slate-500">Days</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Galaxy Visualization */}
              <div className="px-6 py-4">
                <div className="relative rounded-xl overflow-hidden" style={{ background: 'radial-gradient(ellipse at center, #1a1a35 0%, #0a0a15 70%)' }}>
                  <svg width="100%" height="400" viewBox="0 0 600 400" className="mx-auto">
                    <defs>
                      {Object.entries(galaxyColors).map(([cat, colors]) => (
                        <radialGradient key={cat} id={`galaxy-${cat}`}>
                          <stop offset="0%" stopColor={colors.primary} stopOpacity="1"/>
                          <stop offset="100%" stopColor={colors.primary} stopOpacity="0.3"/>
                        </radialGradient>
                      ))}
                      <filter id="galaxy-glow">
                        <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                        <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                      </filter>
                    </defs>

                    {/* Background stars */}
                    {[...Array(80)].map((_, i) => (
                      <circle key={i} cx={(i * 47) % 600} cy={(i * 31) % 400} r={Math.random() > 0.8 ? 1.5 : 0.8}
                        fill="#fff" opacity={0.1 + Math.random() * 0.2}/>
                    ))}

                    {/* Galaxy core glow */}
                    <ellipse cx="300" cy="200" rx="150" ry="100" fill="url(#galaxy-core)" opacity="0.3"/>
                    <defs>
                      <radialGradient id="galaxy-core">
                        <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.4"/>
                        <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0"/>
                      </radialGradient>
                    </defs>

                    {/* Render each galaxy as a cluster */}
                    {sortedGalaxies.map((galaxy, gIdx) => {
                      const angle = (gIdx / sortedGalaxies.length) * Math.PI * 2 - Math.PI / 2;
                      const distFromCenter = 80 + (gIdx * 20);
                      const clusterCenterX = 300 + Math.cos(angle) * distFromCenter;
                      const clusterCenterY = 200 + Math.sin(angle) * distFromCenter * 0.6;
                      const clusterRadius = Math.min(50, 20 + galaxy.totalStars * 1.5);
                      const colors = galaxyColors[galaxy.category] || galaxyColors.Other;
                      
                      // Generate star positions within cluster
                      const starPositions = generateSpiralPositions(
                        Math.min(galaxy.totalStars, 30), 
                        clusterCenterX, 
                        clusterCenterY, 
                        clusterRadius
                      );

                      return (
                        <g key={galaxy.category}>
                          {/* Cluster glow */}
                          <ellipse cx={clusterCenterX} cy={clusterCenterY} rx={clusterRadius + 10} ry={clusterRadius * 0.6 + 10}
                            fill={colors.primary} opacity="0.1" filter="url(#galaxy-glow)"/>
                          
                          {/* Stars in cluster */}
                          {starPositions.map((pos, sIdx) => {
                            const star = galaxy.stars[sIdx];
                            const hasReflection = star?.win?.reflection;
                            return (
                              <circle key={sIdx} cx={pos.x} cy={pos.y} r={hasReflection ? 3 : 2}
                                fill={colors.primary} opacity={0.6 + Math.random() * 0.4}
                                filter="url(#galaxy-glow)"/>
                            );
                          })}

                          {/* Cluster label */}
                          <text x={clusterCenterX} y={clusterCenterY + clusterRadius + 18} 
                            textAnchor="middle" fill={colors.primary} fontSize="10" fontWeight="bold" opacity="0.8">
                            {categoryEmojis[galaxy.category] || '⭐'} {galaxy.totalStars}
                          </text>
                        </g>
                      );
                    })}

                    {/* Central core */}
                    <circle cx="300" cy="200" r="8" fill="#fff" opacity="0.9" filter="url(#galaxy-glow)"/>
                    <circle cx="300" cy="200" r="4" fill="#fff"/>
                  </svg>
                </div>
              </div>

              {/* Individual Galaxies */}
              <div className="px-6 pb-6">
                <h3 className="text-sm font-bold text-slate-400 mb-3 flex items-center gap-2">
                  <span>Individual Galaxies</span>
                  <span className="text-xs text-slate-600">({sortedGalaxies.length} active)</span>
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {sortedGalaxies.map((galaxy, idx) => {
                    const colors = galaxyColors[galaxy.category] || galaxyColors.Other;
                    const sharePercent = Math.round((galaxy.totalStars / totalStars) * 100);
                    const reflectionRate = galaxy.totalStars > 0 ? Math.round((galaxy.reflections / galaxy.totalStars) * 100) : 0;
                    const figurine = getGalaxyFigurine(galaxy.category, galaxy.totalStars);
                    
                    return (
                      <div key={galaxy.category} 
                        className="p-4 rounded-xl border transition-all hover:scale-[1.02] cursor-pointer group"
                        style={{ 
                          background: `linear-gradient(135deg, ${colors.primary}10 0%, transparent 100%)`,
                          borderColor: colors.primary + '30'
                        }}
                        onClick={() => setSelectedGalaxy({ ...galaxy, figurine, colors })}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xl">{categoryEmojis[galaxy.category] || '⭐'}</span>
                            <div>
                              <h4 className="font-bold text-white">{galaxy.category} Galaxy</h4>
                              <p className="text-xs text-slate-500">{figurine.name} • {galaxy.daysCount} days</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold" style={{ color: colors.primary }}>{galaxy.totalStars}</div>
                            <div className="text-xs text-slate-500">{sharePercent}% of universe</div>
                          </div>
                        </div>
                        
                        {/* Progress bar */}
                        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mb-2">
                          <div className="h-full rounded-full transition-all" 
                            style={{ width: `${sharePercent}%`, backgroundColor: colors.primary }}/>
                        </div>
                        
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">
                            {galaxy.reflections} reflected ({reflectionRate}%)
                          </span>
                          <span className="text-slate-400 group-hover:text-white transition-colors">
                            View figurine →
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {sortedGalaxies.length === 0 && (
                  <div className="text-center py-12">
                    <div className="text-6xl mb-4">🌌</div>
                    <h3 className="text-lg font-bold text-slate-400">No galaxies yet</h3>
                    <p className="text-sm text-slate-600">Start adding wins to form your first galaxy</p>
                  </div>
                )}
              </div>

              {/* Insights Section */}
              {allCards.length >= 7 && sortedGalaxies.length > 0 && (
                <div className="px-6 pb-6">
                  <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50">
                    <h3 className="text-sm font-bold text-violet-400 mb-3 flex items-center gap-2">
                      <Sparkles /> Galaxy Insights
                    </h3>
                    <div className="space-y-2 text-sm">
                      <p className="text-slate-300">
                        <span className="text-violet-400">Dominant Galaxy:</span> {largestGalaxy?.category} with {largestGalaxy?.totalStars} stars
                      </p>
                      {sortedGalaxies[1] && (
                        <p className="text-slate-300">
                          <span className="text-fuchsia-400">Rising Galaxy:</span> {sortedGalaxies[1].category} ({sortedGalaxies[1].totalStars} stars)
                        </p>
                      )}
                      {sortedGalaxies.some(g => g.reflections === 0 && g.totalStars > 3) && (
                        <p className="text-slate-400 text-xs mt-2">
                          💡 Tip: Some galaxies have no reflections - consider adding insights to strengthen those neural pathways!
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* Galaxy Detail View Modal - NIGHT SKY STAR CHART */}
        {selectedGalaxy && (() => {
          const { category, stars, totalStars, reflections, figurine, colors, daysCount } = selectedGalaxy;
          
          // Category colors
          const CATEGORY_CONFIG = {
            Fitness: { color: '#fbbf24', glow: '#f59e0b' },
            Knowledge: { color: '#a78bfa', glow: '#8b5cf6' },
            Tech: { color: '#60a5fa', glow: '#3b82f6' },
            Social: { color: '#f472b6', glow: '#ec4899' },
            Work: { color: '#f59e0b', glow: '#d97706' },
            Mindfulness: { color: '#34d399', glow: '#10b981' },
            Other: { color: '#f59e0b', glow: '#d97706' },
          };
          
          const config = CATEGORY_CONFIG[category] || CATEGORY_CONFIG.Other;
          
          // Nakshatra-inspired names based on star count
          const NAKSHATRA_NAMES = {
            1: ['Dhruva', 'Agni', 'Vayu'],
            2: ['Ashwini', 'Yamuna', 'Mitra'],
            3: ['Krittika', 'Trishul', 'Triveni'],
            4: ['Rohini', 'Chatura', 'Veda'],
            5: ['Mrigashira', 'Pancha', 'Prithvi'],
            6: ['Ardra', 'Shashti', 'Karthika'],
            7: ['Saptarishi', 'Sapta', 'Marut'],
            8: ['Pushya', 'Ashta', 'Lakshmi'],
            9: ['Ashlesha', 'Nava', 'Durga'],
            10: ['Magha', 'Dasha', 'Indra'],
          };
          
          const getConstellationName = (starCount, dateStr) => {
            const count = Math.min(starCount, 10);
            const names = NAKSHATRA_NAMES[count] || NAKSHATRA_NAMES[10];
            const dateHash = dateStr.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
            return names[dateHash % names.length];
          };
          
          // Group wins by date to form constellations
          const constellationsByDate = {};
          stars.forEach(win => {
            const dateKey = win.date;
            if (!constellationsByDate[dateKey]) {
              constellationsByDate[dateKey] = [];
            }
            constellationsByDate[dateKey].push(win);
          });
          
          // Use component-level state (no hooks inside IIFE)
          const viewOffset = starChartOffset;
          const setViewOffset = setStarChartOffset;
          const zoom = starChartZoom;
          const setZoom = setStarChartZoom;
          const hoveredConstellation = hoveredChartConstellation;
          const setHoveredConstellation = setHoveredChartConstellation;
          const selectedConst = selectedChartConstellation;
          const setSelectedConst = setSelectedChartConstellation;
          const constellationNames = chartConstellationNames;
          const setConstellationNames = setChartConstellationNames;
          const editingName = editingConstellationName;
          const setEditingName = setEditingConstellationName;
          const nameInput = constellationNameInput;
          const setNameInput = setConstellationNameInput;
          
          const canvasWidth = 800;
          const canvasHeight = 600;
          const centerX = canvasWidth / 2;
          const centerY = canvasHeight / 2;
          
          // Seeded random for stable positions
          const seededRandom = (seed) => {
            const x = Math.sin(seed) * 10000;
            return x - Math.floor(x);
          };
          
          // Build constellation data with time spiral positioning (stable, no hooks)
          const now = new Date();
          const sortedDates = Object.keys(constellationsByDate).sort((a, b) => new Date(b) - new Date(a));
          
          const constellations = sortedDates.map((dateStr, idx) => {
            const wins = constellationsByDate[dateStr];
            const dateObj = new Date(dateStr);
            const ageInDays = Math.floor((now - dateObj) / (1000 * 60 * 60 * 24));
            
            // Seed based on date for stable randomness
            const dateSeed = dateStr.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
            
            // Time spiral: recent = center, older = outer
            const spiralA = 30;
            const spiralB = 8;
            const theta = (ageInDays / 7) * Math.PI * 0.5;
            const radius = spiralA + spiralB * ageInDays;
            
            // Stable jitter based on date seed
            const angleJitter = (seededRandom(dateSeed) - 0.5) * 0.5;
            const radiusJitter = (seededRandom(dateSeed + 1) - 0.5) * 20;
            
            const constellationX = centerX + Math.cos(theta + angleJitter) * (radius + radiusJitter);
            const constellationY = centerY + Math.sin(theta + angleJitter) * (radius + radiusJitter);
            
            // Generate star positions (stable)
            const constellationRadius = 15 + wins.length * 5;
            const starPositions = wins.map((win, starIdx) => {
              const starSeed = dateSeed + starIdx * 100;
              const angle = (starIdx / wins.length) * Math.PI * 2 + seededRandom(starSeed) * 0.8;
              const dist = seededRandom(starSeed + 1) * constellationRadius;
              return {
                x: constellationX + Math.cos(angle) * dist,
                y: constellationY + Math.sin(angle) * dist,
                win: win,
                brightness: Math.max(0.4, 1 - ageInDays / 90),
                size: 2 + Math.max(0, 1 - ageInDays / 60) * 2,
              };
            });
            
            // Generate organic connection lines (minimum spanning tree)
            const connections = [];
            if (starPositions.length > 1) {
              const connected = [0];
              const unconnected = starPositions.slice(1).map((_, i) => i + 1);
              
              while (unconnected.length > 0) {
                let bestDist = Infinity;
                let bestFrom = 0;
                let bestTo = 0;
                let bestToIdx = 0;
                
                connected.forEach(fromIdx => {
                  unconnected.forEach((toIdx, uIdx) => {
                    const dx = starPositions[toIdx].x - starPositions[fromIdx].x;
                    const dy = starPositions[toIdx].y - starPositions[fromIdx].y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    if (dist < bestDist) {
                      bestDist = dist;
                      bestFrom = fromIdx;
                      bestTo = toIdx;
                      bestToIdx = uIdx;
                    }
                  });
                });
                
                connections.push([bestFrom, bestTo]);
                connected.push(bestTo);
                unconnected.splice(bestToIdx, 1);
              }
            }
            
            const defaultName = getConstellationName(wins.length, dateStr);
            
            return {
              id: dateStr,
              date: dateObj,
              dateStr: dateStr,
              ageInDays: ageInDays,
              wins: wins,
              stars: starPositions,
              connections: connections,
              centerX: constellationX,
              centerY: constellationY,
              radius: constellationRadius,
              defaultName: defaultName,
              brightness: Math.max(0.3, 1 - ageInDays / 120),
            };
          });
          
          // Animation
          const startAnimation = (canvas) => {
            if (!canvas || boidsAnimationRef.current) return;
            const ctx = canvas.getContext('2d');
            let time = 0;
            
            // Category colors (vibrant like Second Brain)
            const STAR_COLORS = {
              Fitness: '#fbbf24',
              Knowledge: '#a78bfa', 
              Tech: '#60a5fa',
              Social: '#f472b6',
              Work: '#f59e0b',
              Mindfulness: '#34d399',
              Other: '#f59e0b',
            };
            
            // Draw different star shapes
            const drawStar4Point = (ctx, x, y, size, color) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
                const r = i % 2 === 0 ? size : size * 0.4;
                const px = x + Math.cos(angle) * r;
                const py = y + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
              }
              ctx.closePath();
              ctx.fill();
            };
            
            const drawDiamond = (ctx, x, y, size, color) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.moveTo(x, y - size);
              ctx.lineTo(x + size * 0.7, y);
              ctx.lineTo(x, y + size);
              ctx.lineTo(x - size * 0.7, y);
              ctx.closePath();
              ctx.fill();
            };
            
            const drawCircle = (ctx, x, y, size, color) => {
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.arc(x, y, size, 0, Math.PI * 2);
              ctx.fill();
            };
            
            const animate = () => {
              time += 1;
              
              // Clear
              ctx.fillStyle = '#0a0f1a';
              ctx.fillRect(0, 0, canvasWidth, canvasHeight);
              
              // Draw subtle grid lines (like second brain)
              ctx.strokeStyle = 'rgba(100, 120, 150, 0.08)';
              ctx.lineWidth = 1;
              for (let i = 0; i < canvasWidth; i += 40) {
                ctx.beginPath();
                ctx.moveTo(i, 0);
                ctx.lineTo(i, canvasHeight);
                ctx.stroke();
              }
              for (let i = 0; i < canvasHeight; i += 40) {
                ctx.beginPath();
                ctx.moveTo(0, i);
                ctx.lineTo(canvasWidth, i);
                ctx.stroke();
              }
              
              // Transform for pan/zoom
              ctx.save();
              ctx.translate(canvasWidth / 2, canvasHeight / 2);
              ctx.scale(zoom, zoom);
              ctx.translate(-canvasWidth / 2 + viewOffset.x, -canvasHeight / 2 + viewOffset.y);
              
              // Draw distant background stars
              for (let i = 0; i < 80; i++) {
                const bx = ((i * 127 + 50) % canvasWidth);
                const by = ((i * 211 + 30) % canvasHeight);
                const btwinkle = 0.15 + 0.1 * Math.sin(time * 0.02 + i);
                ctx.fillStyle = `rgba(255, 255, 255, ${btwinkle})`;
                ctx.beginPath();
                ctx.arc(bx, by, 0.8, 0, Math.PI * 2);
                ctx.fill();
              }
              
              // Draw constellations
              constellations.forEach(constellation => {
                const isHovered = hoveredConstellation === constellation.id;
                const isSelected = selectedConst === constellation.id;
                const highlight = isHovered || isSelected ? 1 : 0.85;
                
                // Draw date label above constellation
                if (zoom > 0.6) {
                  ctx.font = `${11 / zoom}px system-ui, sans-serif`;
                  ctx.fillStyle = `rgba(255, 255, 255, ${0.5 * highlight})`;
                  ctx.textAlign = 'center';
                  const dateLabel = constellation.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                  ctx.fillText(dateLabel, constellation.centerX, constellation.centerY - constellation.radius - 12);
                }
                
                // Draw constellation lines
                constellation.connections.forEach(([fromIdx, toIdx]) => {
                  const from = constellation.stars[fromIdx];
                  const to = constellation.stars[toIdx];
                  
                  ctx.strokeStyle = `rgba(180, 190, 220, ${0.4 * highlight})`;
                  ctx.lineWidth = 1.5;
                  ctx.beginPath();
                  ctx.moveTo(from.x, from.y);
                  ctx.lineTo(to.x, to.y);
                  ctx.stroke();
                });
                
                // Draw stars with Second Brain style
                constellation.stars.forEach((star, starIdx) => {
                  const twinkle = 0.9 + 0.1 * Math.sin(time * 0.04 + starIdx * 2);
                  const brightness = star.brightness * twinkle * highlight;
                  const size = (star.size + 2) * (isHovered ? 1.2 : 1);
                  
                  // Get win category for color
                  const winCat = star.win.win?.category || star.win.category || category;
                  const starColor = STAR_COLORS[winCat] || config.color;
                  
                  // Check if has reflection for ring
                  const hasReflection = star.win.reflection && (star.win.reflection.status || star.win.reflection.text);
                  
                  // Draw purple halo/ring for reflected wins
                  if (hasReflection) {
                    const haloGradient = ctx.createRadialGradient(star.x, star.y, size * 0.8, star.x, star.y, size * 3);
                    haloGradient.addColorStop(0, 'rgba(139, 92, 246, 0.3)');
                    haloGradient.addColorStop(0.5, 'rgba(139, 92, 246, 0.15)');
                    haloGradient.addColorStop(1, 'transparent');
                    ctx.fillStyle = haloGradient;
                    ctx.beginPath();
                    ctx.arc(star.x, star.y, size * 3, 0, Math.PI * 2);
                    ctx.fill();
                    
                    // Ring
                    ctx.strokeStyle = 'rgba(139, 92, 246, 0.6)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(star.x, star.y, size * 1.8, 0, Math.PI * 2);
                    ctx.stroke();
                  }
                  
                  // Outer glow
                  const glow = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, size * 2.5);
                  glow.addColorStop(0, starColor);
                  glow.addColorStop(0.3, starColor + '80');
                  glow.addColorStop(1, 'transparent');
                  ctx.fillStyle = glow;
                  ctx.beginPath();
                  ctx.arc(star.x, star.y, size * 2.5, 0, Math.PI * 2);
                  ctx.fill();
                  
                  // Draw shape based on category
                  ctx.globalAlpha = brightness;
                  const shapeType = starIdx % 3;
                  if (shapeType === 0) {
                    drawStar4Point(ctx, star.x, star.y, size, starColor);
                  } else if (shapeType === 1) {
                    drawDiamond(ctx, star.x, star.y, size, starColor);
                  } else {
                    drawCircle(ctx, star.x, star.y, size * 0.8, starColor);
                  }
                  
                  // Bright center
                  ctx.fillStyle = '#ffffff';
                  ctx.globalAlpha = brightness * 0.9;
                  ctx.beginPath();
                  ctx.arc(star.x, star.y, size * 0.25, 0, Math.PI * 2);
                  ctx.fill();
                  ctx.globalAlpha = 1;
                  
                  // Yellow ring for "complete" reflections
                  if (hasReflection && star.win.reflection?.status === 'complete') {
                    ctx.strokeStyle = '#fbbf24';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(star.x, star.y, size * 1.4, 0, Math.PI * 2);
                    ctx.stroke();
                  }
                });
              });
              
              ctx.restore();
              
              // Draw center indicator (today) - subtle pulsing ring
              const pulse = 1 + 0.15 * Math.sin(time * 0.05);
              ctx.strokeStyle = `rgba(99, 102, 241, 0.3)`;
              ctx.lineWidth = 1.5;
              ctx.beginPath();
              ctx.arc(canvasWidth / 2, canvasHeight / 2, 30 * pulse, 0, Math.PI * 2);
              ctx.stroke();
              
              boidsAnimationRef.current = requestAnimationFrame(animate);
            };
            animate();
          };
          
          // Mouse handlers (using ref for drag state to avoid hooks)
          const handleMouseDown = (e) => {
            const rect = boidsCanvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            starChartDragRef.current.isDragging = true;
            starChartDragRef.current.startX = e.clientX;
            starChartDragRef.current.startY = e.clientY;
          };
          
          const handleMouseMove = (e) => {
            const rect = boidsCanvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            
            if (starChartDragRef.current.isDragging) {
              const dx = (e.clientX - starChartDragRef.current.startX) / zoom;
              const dy = (e.clientY - starChartDragRef.current.startY) / zoom;
              setViewOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
              starChartDragRef.current.startX = e.clientX;
              starChartDragRef.current.startY = e.clientY;
            } else {
              // Check hover
              const mouseX = (e.clientX - rect.left) * (canvasWidth / rect.width);
              const mouseY = (e.clientY - rect.top) * (canvasHeight / rect.height);
              
              // Transform mouse to world coords
              const worldX = (mouseX - canvasWidth / 2) / zoom + canvasWidth / 2 - viewOffset.x;
              const worldY = (mouseY - canvasHeight / 2) / zoom + canvasHeight / 2 - viewOffset.y;
              
              let found = null;
              constellations.forEach(c => {
                const dx = worldX - c.centerX;
                const dy = worldY - c.centerY;
                if (Math.sqrt(dx * dx + dy * dy) < c.radius + 15) {
                  found = c.id;
                }
              });
              setHoveredConstellation(found);
            }
          };
          
          const handleMouseUp = () => {
            starChartDragRef.current.isDragging = false;
          };
          
          const handleClick = (e) => {
            if (starChartDragRef.current.isDragging) return;
            
            const rect = boidsCanvasRef.current?.getBoundingClientRect();
            if (!rect) return;
            
            const mouseX = (e.clientX - rect.left) * (canvasWidth / rect.width);
            const mouseY = (e.clientY - rect.top) * (canvasHeight / rect.height);
            
            const worldX = (mouseX - canvasWidth / 2) / zoom + canvasWidth / 2 - viewOffset.x;
            const worldY = (mouseY - canvasHeight / 2) / zoom + canvasHeight / 2 - viewOffset.y;
            
            let found = null;
            constellations.forEach(c => {
              const dx = worldX - c.centerX;
              const dy = worldY - c.centerY;
              if (Math.sqrt(dx * dx + dy * dy) < c.radius + 15) {
                found = c;
              }
            });
            
            if (found) {
              setSelectedConst(found.id);
              setEditingName(false);
            } else {
              setSelectedConst(null);
            }
          };
          
          const handleWheel = (e) => {
            e.preventDefault();
            const delta = e.deltaY > 0 ? 0.9 : 1.1;
            setZoom(prev => Math.max(0.3, Math.min(3, prev * delta)));
          };
          
          // Find selected constellation object
          const selectedConstObj = constellations.find(c => c.id === selectedConst);
          
          const cleanup = () => {
            if (boidsAnimationRef.current) {
              cancelAnimationFrame(boidsAnimationRef.current);
              boidsAnimationRef.current = null;
            }
          };
          
          return (
            <div 
              className="fixed inset-0 z-50 overflow-hidden"
              onClick={(e) => {
                if (e.target === e.currentTarget) {
                  cleanup();
                  setSelectedGalaxy(null);
                }
              }}
            >
              {/* Deep space background */}
              <div className="absolute inset-0" style={{
                background: 'radial-gradient(ellipse at 50% 50%, #0a0f1a 0%, #050810 50%, #020305 100%)'
              }} />
              
              {/* Header */}
              <div className="absolute top-4 left-4 z-20">
                <button 
                  onClick={() => { cleanup(); setSelectedGalaxy(null); }}
                  className="flex items-center gap-2 text-white/60 hover:text-white transition-colors text-sm backdrop-blur-sm bg-white/5 px-3 py-1.5 rounded-full"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  Back
                </button>
              </div>
              
              {/* Stats */}
              <div className="absolute top-4 right-4 z-20">
                <div className="backdrop-blur-sm bg-white/5 px-3 py-1.5 rounded-full text-white/70 text-sm flex items-center gap-2">
                  <span style={{ color: config.color }}>✦</span> 
                  {totalStars} stars · {constellations.length} constellations
                </div>
              </div>
              
              {/* Zoom controls */}
              <div className="absolute bottom-24 right-4 z-20 flex flex-col gap-2">
                <button 
                  onClick={() => setZoom(prev => Math.min(3, prev * 1.2))}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/70 hover:bg-white/20 flex items-center justify-center text-lg"
                >
                  +
                </button>
                <button 
                  onClick={() => setZoom(prev => Math.max(0.3, prev * 0.8))}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/70 hover:bg-white/20 flex items-center justify-center text-lg"
                >
                  −
                </button>
                <button 
                  onClick={() => { setZoom(1); setViewOffset({ x: 0, y: 0 }); }}
                  className="w-8 h-8 rounded-full bg-white/10 text-white/70 hover:bg-white/20 flex items-center justify-center text-xs"
                >
                  ⟲
                </button>
              </div>
              
              {/* Canvas */}
              <canvas
                ref={(el) => { boidsCanvasRef.current = el; if (el) startAnimation(el); }}
                width={canvasWidth}
                height={canvasHeight}
                className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onClick={handleClick}
                onWheel={handleWheel}
              />
              
              {/* Selected constellation detail */}
              {selectedConstObj && (
                <div 
                  className="absolute left-4 top-20 z-30 w-72 backdrop-blur-xl bg-slate-900/95 border rounded-xl p-4 shadow-2xl max-h-[70vh] overflow-y-auto"
                  style={{ borderColor: config.color + '40', boxShadow: `0 0 30px ${config.glow}20` }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button 
                    onClick={() => setSelectedConst(null)}
                    className="absolute top-3 right-3 text-white/40 hover:text-white/80"
                  >
                    ✕
                  </button>
                  
                  {/* Constellation name */}
                  <div className="mb-4">
                    {editingName ? (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={nameInput}
                          onChange={(e) => setNameInput(e.target.value)}
                          className="flex-1 bg-white/10 border border-white/20 rounded px-2 py-1 text-white text-sm"
                          placeholder="Name this constellation..."
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              setConstellationNames(prev => ({ ...prev, [selectedConstObj.id]: nameInput }));
                              setEditingName(false);
                            }
                            if (e.key === 'Escape') setEditingName(false);
                          }}
                        />
                        <button
                          onClick={() => {
                            setConstellationNames(prev => ({ ...prev, [selectedConstObj.id]: nameInput }));
                            setEditingName(false);
                          }}
                          className="text-white/60 hover:text-white text-sm"
                        >
                          ✓
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-medium text-white" style={{ textShadow: `0 0 20px ${config.glow}` }}>
                          {constellationNames[selectedConstObj.id] || selectedConstObj.defaultName}
                        </h3>
                        <button
                          onClick={() => {
                            setNameInput(constellationNames[selectedConstObj.id] || selectedConstObj.defaultName);
                            setEditingName(true);
                          }}
                          className="text-white/30 hover:text-white/60 text-xs"
                        >
                          ✏️
                        </button>
                      </div>
                    )}
                    <p className="text-white/50 text-sm">
                      {selectedConstObj.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
                    </p>
                    <p className="text-white/40 text-xs mt-1">
                      {selectedConstObj.ageInDays === 0 ? 'Today' : 
                       selectedConstObj.ageInDays === 1 ? 'Yesterday' :
                       `${selectedConstObj.ageInDays} days ago`} · {selectedConstObj.wins.length} {selectedConstObj.wins.length === 1 ? 'star' : 'stars'}
                    </p>
                  </div>
                  
                  {/* Wins list */}
                  <div className="space-y-3">
                    {selectedConstObj.wins.map((win, idx) => (
                      <div key={idx} className="flex gap-2">
                        <div 
                          className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
                          style={{ backgroundColor: config.color, boxShadow: `0 0 6px ${config.glow}` }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-white/90 text-sm">
                            {win.win?.text || win.text || 'Win recorded'}
                          </p>
                          {(win.win?.reflection || win.reflection) && (
                            <p className="text-white/40 text-xs italic mt-1">
                              "{win.win?.reflection?.text || win.reflection?.text || win.reflection}"
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Bottom label */}
              <div className="absolute bottom-6 left-0 right-0 text-center z-10">
                <h2 className="text-2xl font-light text-white tracking-wider mb-1" style={{ textShadow: `0 0 40px ${config.glow}` }}>
                  {category} Star Chart
                </h2>
                <p className="text-white/40 text-sm">
                  Drag to explore · Scroll to zoom · Click constellations for details
                </p>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Dev Tools */}
      {devToolsOpen && (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 shadow-2xl z-40 max-h-64 overflow-y-auto">
          <div className="max-w-4xl mx-auto p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-3">
                <h3 className="text-white font-bold text-sm flex items-center gap-2"><Settings /> Dev Tools</h3>
                <span className="text-slate-400 text-xs">{allCards.length} cards | {stats.totalWins} wins</span>
                {isGenerating && <span className="text-green-400 text-xs animate-pulse">⏳ Generating...</span>}
              </div>
              <button onClick={() => setDevToolsOpen(false)} className="text-slate-400 hover:text-white"><X /></button>
            </div>

            <div className="flex flex-wrap gap-2 mb-2">
              <button onClick={() => handleQuickGenerate(7)} disabled={isGenerating} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-wait text-white rounded-lg text-xs font-bold">7 Days</button>
              <button onClick={() => handleQuickGenerate(30)} disabled={isGenerating} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-wait text-white rounded-lg text-xs font-bold">30 Days</button>
              <button onClick={() => handleQuickGenerate(90)} disabled={isGenerating} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-wait text-white rounded-lg text-xs font-bold">90 Days</button>
              <button onClick={() => handleQuickGenerate(365)} disabled={isGenerating} className="px-3 py-1.5 bg-green-600 hover:bg-green-700 disabled:bg-green-800 disabled:cursor-wait text-white rounded-lg text-xs font-bold">1 Year</button>
              <button onClick={() => { setAllCards([]); setSelectedMonth(null); }} disabled={isGenerating} className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold">Clear All</button>
              <button onClick={handleExport} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"><Download /> Export</button>
            </div>

            <div className="bg-slate-800 rounded-lg p-2">
              <button onClick={() => setAdvancedOpen(!advancedOpen)} className="flex items-center gap-1.5 text-slate-300 hover:text-white text-xs">
                {advancedOpen ? <ChevronDown /> : <ChevronRight />} Advanced Config
              </button>
              {advancedOpen && (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div>
                    <h4 className="text-slate-400 text-xs font-bold mb-1">Category Distribution</h4>
                    {Object.entries(generatorConfig.categoryDistribution).map(([cat, value]) => (
                      <div key={cat} className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-slate-300 text-xs w-16 truncate">{cat}</span>
                        <input type="range" min="0" max="100" value={value}
                          onChange={(e) => setGeneratorConfig(prev => ({ ...prev, categoryDistribution: { ...prev.categoryDistribution, [cat]: parseInt(e.target.value) } }))}
                          className="flex-1 h-1"/>
                        <span className="text-slate-400 text-xs w-6">{value}%</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-slate-400 text-xs font-bold mb-1">Reflection Rate: {generatorConfig.reflectionRate}%</h4>
                    <input type="range" min="0" max="100" value={generatorConfig.reflectionRate}
                      onChange={(e) => setGeneratorConfig(prev => ({ ...prev, reflectionRate: parseInt(e.target.value) }))}
                      className="w-full h-1 mb-2"/>
                    {Object.entries(generatorConfig.reflectionStatusDistribution).map(([status, value]) => (
                      <div key={status} className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-slate-300 text-xs w-16">{status === 'open' ? '🟡 Open' : status === 'inProgress' ? '🟠 WIP' : '⚫ Done'}</span>
                        <input type="range" min="0" max="100" value={value}
                          onChange={(e) => setGeneratorConfig(prev => ({ ...prev, reflectionStatusDistribution: { ...prev.reflectionStatusDistribution, [status]: parseInt(e.target.value) } }))}
                          className="flex-1 h-1"/>
                        <span className="text-slate-400 text-xs w-6">{value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-6 gap-2 mt-2 text-center">
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-green-400">{allCards.length}</div><div className="text-xs text-slate-400">Cards</div></div>
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-blue-400">{stats.totalWins}</div><div className="text-xs text-slate-400">Wins</div></div>
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-yellow-400">{stats.openReflections}</div><div className="text-xs text-slate-400">🟡 Open</div></div>
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-orange-400">{stats.inProgressReflections}</div><div className="text-xs text-slate-400">🟠 WIP</div></div>
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-slate-400">{stats.completeReflections}</div><div className="text-xs text-slate-400">⚫ Done</div></div>
              <div className="bg-slate-800 rounded-lg p-1.5"><div className="text-sm font-bold text-red-400">{stats.blackHoleCandidates}</div><div className="text-xs text-slate-400">⚠️ 14d+</div></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}