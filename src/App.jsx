import React, { useState, useMemo, useCallback, useEffect, useRef, startTransition } from 'react';

// --- Extracted modules (Phase 0 file split) ---
import { BG_STARS_30 } from './constants/bgStars';
import { STORAGE_KEY, loadStoredCards } from './constants/storage';
import { T3_W, T3_H, T3_PAD, T3_CELL, t3Clamp } from './constants/tier3';
import { CONSTELLATION_PATTERNS, getConstellationPattern } from './constants/constellations';
import { GALAXY_FIGURINES, getGalaxyFigurine } from './constants/galaxyFigurines';
import {
  TARS_API_KEY, TARS_API_URL, TARS_MODEL, TARS_ERROR_MESSAGE,
  TARS_AUTO_PROMPT, TARS_SUGGESTIONS, TARS_PERSONALITY,
  buildTarsSystemPrompt, callTarsApi, buildSbSystemPrompt, extractJson
} from './api/tars';
import {
  Plus, Calendar, Brain, Settings, X, Folder, ArrowLeft, Trash2,
  MessageCircle, Download, ChevronDown, ChevronRight, Sparkles, Galaxy
} from './components/icons';

// --- Phase 0 Chunk 2: extracted components (React.memo wrapped) ---
import SingleDayConstellation from './components/brain/SingleDayConstellation';
import Tier3DotMap            from './components/brain/Tier3DotMap';
import ConstellationCanvas    from './components/brain/ConstellationCanvas';
import SbTrailViz             from './components/brain/SbTrailViz';
import SbTrailExpanded        from './components/brain/SbTrailExpanded';

// ============================================================================
// SingleDayConstellation — full Tier-1-quality rendering of ONE day.
// This is a NEW component that DUPLICATES the rendering logic from the main
// ConstellationView useMemo (which is intentionally left untouched). It is used
// inside Tier3DotMap's closest zoom tier. Renders SVG only (meant to live inside
// a parent <svg>); hover is reported up via onHoverStar for a fixed tooltip.
// ============================================================================
export default function DailyWinsApp() {
  const [currentWins, setCurrentWins] = useState([{ text: '', reflection: '', status: null, showReflection: false, goal: '' }]);
  const [dailyIntention, setDailyIntention] = useState('');
  const [allCards, setAllCards] = useState(loadStoredCards);
  const [view, setView] = useState('today');
  const [isGenerating, setIsGenerating] = useState(false);
  const [addingReflectionTo, setAddingReflectionTo] = useState(null);
  const [reflectionText, setReflectionText] = useState('');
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

  // Live zoom-based LOD tier reported by Tier3DotMap ('universe' | 'simplified' | 'full')
  const [tier3ZoomTier, setTier3ZoomTier] = useState('universe');

  // ===== TARS view state =====
  const [tarsMessages, setTarsMessages] = useState([]);
  const [tarsLoading, setTarsLoading] = useState(false);
  const [tarsInput, setTarsInput] = useState('');
  const [tarsFullScreen, setTarsFullScreen] = useState(false);
  const tarsAutoFiredRef = React.useRef(false);
  const tarsScrollRef = React.useRef(null);

  // ===== Second Brain TARS panel state (separate from the TARS tab) =====
  const [sbHighlightedWins, setSbHighlightedWins] = useState([]); // [{ cardId, winIdx }]
  const [sbTrailData, setSbTrailData] = useState(null);           // { wins, goalName, trailTitle }
  const [sbTarsOpen, setSbTarsOpen] = useState(false);
  const [sbMessages, setSbMessages] = useState([]);
  const [sbLoading, setSbLoading] = useState(false);
  const [sbInput, setSbInput] = useState('');
  const [trailExpanded, setTrailExpanded] = useState(false);
  const sbScrollRef = React.useRef(null);

  const clearSbHighlights = () => { setSbHighlightedWins([]); setSbTrailData(null); };

  const sendSbMessage = async (text) => {
    const content = (text !== undefined ? text : sbInput).trim();
    if (!content || sbLoading) return;
    const next = [...sbMessages, { role: 'user', content, timestamp: Date.now() }];
    setSbMessages(next);
    setSbInput('');
    setSbLoading(true);
    try {
      const system = buildSbSystemPrompt(allCards);
      const apiMsgs = next.map((m) => ({ role: m.role === 'tars' ? 'assistant' : 'user', content: m.content }));
      const res = await fetch(TARS_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': TARS_API_KEY,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true'
        },
        body: JSON.stringify({ model: TARS_MODEL, max_tokens: 4096, system, messages: apiMsgs })
      });
      if (!res.ok) throw new Error(`TARS API error: ${res.status}`);
      const data = await res.json();

      const responseText = data.content
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('');

      const tryParse = (s) => { try { return JSON.parse(s); } catch (e) { return null; } };
      // Strip any markdown code fences, then parse. If that fails (e.g. the model
      // wrapped the JSON in preamble/trailing text), extract the first {...} object.
      const cleaned = responseText
        .replace(/```json\s*/gi, '')
        .replace(/```/g, '')
        .trim();
      let parsedResponse = tryParse(cleaned);
      if (!parsedResponse) {
        const first = cleaned.indexOf('{');
        const last = cleaned.lastIndexOf('}');
        if (first >= 0 && last > first) parsedResponse = tryParse(cleaned.slice(first, last + 1));
      }
      if (!parsedResponse) {
        // Try to extract just the message field from truncated JSON
        const msgMatch = responseText.match(/"message"\s*:\s*"((?:[^"\\]|\\.)*)"/);
        if (msgMatch) {
          // Also try to get whatever highlightedWins were parsed before truncation
          parsedResponse = {
            message: msgMatch[1],
            highlightedWins: [],
            trailTitle: null,
            goalName: null
          };
        }
      }
      if (!parsedResponse || typeof parsedResponse !== 'object') {
        // Genuinely not JSON — treat the whole response as a plain message
        parsedResponse = { message: responseText, highlightedWins: [], trailTitle: null, goalName: null };
      }

      console.log('TARS raw response:', responseText);
      console.log('TARS parsed:', parsedResponse);

      const tarsMessage = parsedResponse.message || responseText;
      const highlights = Array.isArray(parsedResponse.highlightedWins)
        ? parsedResponse.highlightedWins
        : [];
      const trailTitle = parsedResponse.trailTitle || null;
      const goalName = parsedResponse.goalName || null;

      // Chat only ever shows the terse TARS message, never raw JSON
      setSbMessages((prev) => [...prev, { role: 'tars', content: tarsMessage, timestamp: Date.now() }]);
      if (highlights.length > 0) {
        setSbHighlightedWins(highlights.map((h) => ({ cardId: h.cardId, winIdx: h.winIdx })));
        // Build trail data if trailTitle is set
        if (trailTitle) {
          const trailWins = highlights.map((h) => {
            const card = allCards.find((c) => c.id === h.cardId);
            if (!card) return null;
            const win = card.wins[h.winIdx];
            if (!win) return null;
            return { cardId: h.cardId, winIdx: h.winIdx, win, date: card.date, card };
          }).filter(Boolean);
          // Keep both `trailTitle` (read by SbTrailViz) and `title` (per spec)
          setSbTrailData({ wins: trailWins, goalName: goalName, trailTitle: trailTitle, title: trailTitle });
        }
      }
    } catch (e) {
      setSbMessages((m) => [...m, { role: 'tars', content: TARS_ERROR_MESSAGE, timestamp: Date.now() }]);
    } finally {
      setSbLoading(false);
    }
  };

  // Keep the SB chat scrolled to the latest message
  useEffect(() => {
    const el = sbScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [sbMessages, sbLoading, sbTarsOpen, sbTrailData]);

  // Persist all cards to localStorage (debounced 250ms). Writing a serialized
  // ~1500-win dataset synchronously on every keystroke/slider tick was the main
  // source of UI jank during Dev Tools interaction.
  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    const handle = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(allCards));
      } catch (e) {
        console.warn('Failed to save cards to localStorage:', e);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [allCards]);

  // Distinct goal names already used across existing wins (for the dropdown)
  const existingGoals = useMemo(() => {
    const set = new Set();
    allCards.forEach(card => card.wins.forEach(win => {
      const g = win.goal && win.goal.trim();
      if (g) set.add(g);
    }));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [allCards]);

  // ===== TARS logic =====
  // Convert display messages to API messages. The opening insight is shown as a
  // TARS message only, so prepend the original prompt to keep the conversation
  // valid (must start with 'user') and give TARS the full context.
  const buildTarsApiMessages = (msgs) => {
    const out = [];
    if (msgs.length && msgs[0].role === 'tars') out.push({ role: 'user', content: TARS_AUTO_PROMPT });
    msgs.forEach((m) => out.push({ role: m.role === 'tars' ? 'assistant' : 'user', content: m.content }));
    return out;
  };

  const fireTarsAutoInsight = async () => {
    setTarsLoading(true);
    try {
      const reply = await callTarsApi(buildTarsSystemPrompt(allCards), [{ role: 'user', content: TARS_AUTO_PROMPT }]);
      setTarsMessages([{ role: 'tars', content: reply, timestamp: Date.now() }]);
    } catch (e) {
      setTarsMessages([{ role: 'tars', content: TARS_ERROR_MESSAGE, timestamp: Date.now() }]);
    } finally {
      setTarsLoading(false);
    }
  };

  const sendTarsMessage = async (text) => {
    const content = (text !== undefined ? text : tarsInput).trim();
    if (!content || tarsLoading) return;
    const next = [...tarsMessages, { role: 'user', content, timestamp: Date.now() }];
    setTarsMessages(next);
    setTarsInput('');
    setTarsLoading(true);
    try {
      const reply = await callTarsApi(buildTarsSystemPrompt(allCards), buildTarsApiMessages(next));
      setTarsMessages((m) => [...m, { role: 'tars', content: reply, timestamp: Date.now() }]);
    } catch (e) {
      setTarsMessages((m) => [...m, { role: 'tars', content: TARS_ERROR_MESSAGE, timestamp: Date.now() }]);
    } finally {
      setTarsLoading(false);
    }
  };

  // Auto-fire the opening insight once per session when entering the TARS tab
  useEffect(() => {
    if (view === 'tars' && !tarsAutoFiredRef.current) {
      tarsAutoFiredRef.current = true;
      fireTarsAutoInsight();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  // Keep the chat scrolled to the latest message
  useEffect(() => {
    const el = tarsScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [tarsMessages, tarsLoading, tarsFullScreen, view]);

  // Renders the TARS chat — reused by the inline tab and the full-screen overlay
  const renderTarsChat = (fullScreen) => {
    const showChips = !tarsLoading && tarsMessages.length > 0 && tarsMessages.every((m) => m.role === 'tars');
    return (
      <div className="flex flex-col" style={{ height: fullScreen ? '70vh' : 460 }}>
        <div ref={tarsScrollRef} className="flex-1 overflow-y-auto pr-1 space-y-3">
          {tarsMessages.length === 0 && !tarsLoading && (
            <div className="text-slate-500 text-sm text-center mt-10">Booting TARS…</div>
          )}
          {tarsMessages.map((m, i) => (
            m.role === 'tars' ? (
              <div key={i} className="flex justify-start">
                <div className="max-w-[85%] rounded-lg bg-slate-900/70 border-l-2 border-indigo-500 px-3 py-2">
                  <div className="text-[10px] font-bold text-indigo-300 mb-1 tracking-widest">TARS</div>
                  <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{m.content}</div>
                </div>
              </div>
            ) : (
              <div key={i} className="flex justify-end">
                <div className="max-w-[85%] rounded-lg bg-slate-700/60 px-3 py-2">
                  <div className="text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">{m.content}</div>
                </div>
              </div>
            )
          ))}
          {tarsLoading && (
            <div className="flex justify-start">
              <div className="flex gap-1.5 items-center rounded-lg bg-slate-900/70 border-l-2 border-indigo-500 px-3 py-3">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {showChips && (
          <div className="flex flex-wrap gap-2 mt-3">
            {TARS_SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => sendTarsMessage(s)} disabled={tarsLoading}
                className="px-3 py-1.5 rounded-full text-xs bg-slate-800/70 border border-indigo-500/30 text-indigo-200 hover:bg-slate-700/70 transition-colors disabled:opacity-40">
                {s}
              </button>
            ))}
          </div>
        )}

        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={tarsInput}
            onChange={(e) => setTarsInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') sendTarsMessage(); }}
            disabled={tarsLoading}
            placeholder={tarsLoading ? 'TARS is thinking…' : 'Ask TARS anything about your wins…'}
            className="flex-1 px-3 py-2.5 rounded-lg bg-slate-900/70 border border-slate-700 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
          />
          <button onClick={() => sendTarsMessage()} disabled={tarsLoading || !tarsInput.trim()}
            className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
            Send
          </button>
        </div>
      </div>
    );
  };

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

  // Small pool of goals per category so generated data shows the planet system
  const goalPools = {
    Knowledge: ['Master Quantum Mechanics', 'Read 24 Books'],
    Tech: ['Ship Side Project', 'Learn Rust'],
    Fitness: ['Run a Marathon', 'Hit 225 lb Bench'],
    Social: ['Grow My Network', 'Reconnect with Friends'],
    Work: ['Get Promoted', 'Launch Q4 Product'],
    Mindfulness: ['Build a Meditation Habit'],
    Other: ['Personal Growth']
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
        const pool = goalPools[category.name];
        const goal = pool && Math.random() < 0.45 ? pool[Math.floor(Math.random() * pool.length)] : null;
        wins.push({ text: winText, category: category.name, color: category.color, reflection, goal });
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
      return { text: win.text, category: category.name, color: category.color, reflection, goal: win.goal?.trim() || null };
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
    setCurrentWins([{ text: '', reflection: '', status: null, showReflection: false, goal: '' }]);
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

  // Level-of-detail tier for the Second Brain view, based on number of days (cards):
  //   1 = Full Detail (<= 30), 2 = Simplified (31-90), 3 = Universe / Dot Map (> 90)
  const lodTier = allCards.length <= 30 ? 1 : allCards.length <= 90 ? 2 : 3;

  // LOD pill descriptor. In the Universe tier (3) it reflects the live zoom tier
  // reported by Tier3DotMap; otherwise it reflects the data-scale tier.
  const LOD_PILL_STYLES = {
    full: { label: 'Full Detail', dot: 'bg-emerald-400', box: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300' },
    simplified: { label: 'Simplified', dot: 'bg-cyan-400', box: 'bg-cyan-500/15 border-cyan-500/40 text-cyan-300' },
    universe: { label: 'Universe View', dot: 'bg-purple-400', box: 'bg-purple-500/15 border-purple-500/40 text-purple-300' }
  };
  const lodPill = lodTier === 3 ? LOD_PILL_STYLES[tier3ZoomTier] : lodTier === 1 ? LOD_PILL_STYLES.full : LOD_PILL_STYLES.simplified;

  // Constellation Component with beautiful space theme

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
            <button onClick={() => { setView('tars'); setSelectedMonth(null); }} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-medium text-sm transition-all ${view === 'tars' ? 'bg-gradient-to-r from-slate-700 via-indigo-700 to-slate-800 text-white shadow-lg shadow-indigo-500/25' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'}`}>
              <MessageCircle /> TARS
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

              {/* Suggestions of previously used goal names for the goal field */}
              <datalist id="stellar-goal-suggestions">
                {existingGoals.map(g => <option key={g} value={g} />)}
              </datalist>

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
                        setCurrentWins([...currentWins, { text: '', reflection: '', status: null, showReflection: false, goal: '' }]); 
                      }
                    }}
                    className="w-full px-3 py-2.5 border border-gray-200/50 rounded-lg focus:border-gray-400 focus:outline-none text-gray-700 bg-white/50 text-sm"
                    placeholder="Add a win..."
                    maxLength={100}
                  />

                  {/* Optional goal/planet field - free type or pick a previously used goal */}
                  {win.text.trim() && (
                    <div className="ml-4 mt-1.5 flex items-center gap-2">
                      <span className="text-xs text-gray-400 flex-shrink-0">🪐 Goal</span>
                      <input
                        type="text"
                        list="stellar-goal-suggestions"
                        value={win.goal || ''}
                        onChange={(e) => {
                          const newWins = [...currentWins];
                          newWins[idx] = { ...newWins[idx], goal: e.target.value };
                          setCurrentWins(newWins);
                        }}
                        className="flex-1 px-2 py-1 border border-gray-200/50 rounded-lg focus:border-indigo-400 focus:outline-none text-gray-600 bg-white/50 text-xs"
                        placeholder="Attach a goal (optional) — type new or pick existing"
                        maxLength={60}
                      />
                    </div>
                  )}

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
                    onClick={() => setCurrentWins([...currentWins, { text: '', reflection: '', status: null, showReflection: false, goal: '' }])} 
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
          <div className="relative rounded-xl overflow-hidden shadow-2xl" style={{
            background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 50%, #0f0f1a 100%)',
            border: '1px solid rgba(99, 102, 241, 0.2)'
          }}>
            <style>{`
              @keyframes sb-tars-glow {
                0%, 100% { box-shadow: 0 0 12px rgba(99,102,241,0.5), 0 0 24px rgba(168,85,247,0.3); }
                50% { box-shadow: 0 0 20px rgba(99,102,241,0.85), 0 0 40px rgba(168,85,247,0.5); }
              }
              .sb-tars-glow { animation: sb-tars-glow 2.5s ease-in-out infinite; }
            `}</style>
            <div className="px-6 pt-6 pb-2 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-cyan-400 to-purple-400 bg-clip-text text-transparent">
                  My Second Brain
                </h2>
                <p className="text-sm text-slate-500 mt-1">Your wins mapped across the cosmos • {Object.values(CONSTELLATION_PATTERNS).flat().length} constellation patterns</p>
              </div>
              {/* LOD indicator pill */}
              <div className={`flex-shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-bold ${lodPill.box}`}>
                <span className={`w-2 h-2 rounded-full ${lodPill.dot}`} />
                {lodPill.label}
                {lodTier === 3 && (
                  <span className="font-normal text-slate-400">• {stats.totalWins} wins • {allCards.length} days</span>
                )}
              </div>
            </div>
            {lodTier === 3
              ? <Tier3DotMap cards={allCards} categoryColors={categoryColors} onZoomTierChange={setTier3ZoomTier} sbHighlightedWins={sbHighlightedWins} />
              : <ConstellationCanvas cards={allCards} categoryColors={categoryColors} sbHighlightedWins={sbHighlightedWins} />}

            {/* Floating TARS button (shown when the panel is closed) */}
            {!sbTarsOpen && (
              <button
                onClick={() => setSbTarsOpen(true)}
                className="sb-tars-glow"
                title="Ask TARS"
                style={{
                  position: 'absolute', bottom: 20, right: 20, width: 52, height: 52, borderRadius: 12,
                  background: 'rgba(10, 12, 28, 0.95)', border: '1px solid rgba(99, 102, 241, 0.5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, zIndex: 40, cursor: 'pointer'
                }}
              >
                <span style={{ width: 6, height: 24, background: 'linear-gradient(180deg,#818cf8,#6366f1)', borderRadius: 2, boxShadow: '0 0 8px rgba(99,102,241,0.8)' }} />
                <span style={{ width: 6, height: 24, background: 'linear-gradient(180deg,#a78bfa,#7c3aed)', borderRadius: 2, boxShadow: '0 0 8px rgba(124,58,237,0.8)' }} />
              </button>
            )}

            {/* Floating TARS panel */}
            <div style={{
              position: 'absolute', top: 0, right: 0, bottom: 0, width: 360,
              background: 'rgba(8, 8, 20, 0.97)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
              borderLeft: '1px solid rgba(99, 102, 241, 0.4)',
              transform: sbTarsOpen ? 'translateX(0)' : 'translateX(100%)',
              transition: 'transform 0.3s ease', zIndex: 50, display: 'flex', flexDirection: 'column'
            }}>
              {/* Header */}
              <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-slate-800 flex-shrink-0">
                <div>
                  <div className="text-base font-bold text-white tracking-widest flex items-center gap-2"><span className="text-indigo-400 tracking-tighter">▮▮</span> TARS</div>
                  <div className="text-[11px] text-slate-500">Second Brain Intelligence</div>
                </div>
                <button onClick={() => setSbTarsOpen(false)} className="text-slate-400 hover:text-white p-1" aria-label="Close"><X /></button>
              </div>

              {/* Trail visualization (click to expand full-screen) */}
              {sbTrailData && (
                <div
                  onClick={() => setTrailExpanded(true)}
                  style={{ height: 200, cursor: 'pointer' }}
                  className="flex-shrink-0 border-b border-slate-800 bg-black/40 flex flex-col items-center justify-center overflow-hidden"
                >
                  <SbTrailViz key={`${sbTrailData.trailTitle || 'trail'}-${sbTrailData.wins.length}`} trailData={sbTrailData} categoryColors={categoryColors} />
                  <div style={{ textAlign: 'center', fontSize: 10, color: '#6366f1', marginTop: 4 }}>Click to explore →</div>
                </div>
              )}

              {/* Clear highlights */}
              {sbHighlightedWins.length > 0 && (
                <div className="px-4 py-2 border-b border-slate-800 flex-shrink-0">
                  <button onClick={clearSbHighlights} className="text-xs text-slate-400 hover:text-slate-200">Clear highlights ({sbHighlightedWins.length})</button>
                </div>
              )}

              {/* Messages */}
              <div ref={sbScrollRef} className="flex-1 overflow-y-auto p-4 space-y-3">
                {sbMessages.length === 0 && !sbLoading && (
                  <div className="text-slate-500 text-xs text-center mt-6">Ask TARS to find, highlight, or trace wins across your constellation.</div>
                )}
                {sbMessages.map((m, i) => (
                  m.role === 'tars' ? (
                    <div key={i} className="flex justify-start">
                      <div className="max-w-[88%] rounded-lg bg-slate-900/70 border-l-2 border-indigo-500 px-3 py-2">
                        <div className="text-[10px] font-bold text-indigo-300 mb-1 tracking-widest">TARS</div>
                        <div className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">{m.content}</div>
                      </div>
                    </div>
                  ) : (
                    <div key={i} className="flex justify-end">
                      <div className="max-w-[88%] rounded-lg bg-slate-700/60 px-3 py-2">
                        <div className="text-sm text-slate-100 whitespace-pre-wrap leading-relaxed">{m.content}</div>
                      </div>
                    </div>
                  )
                ))}
                {sbLoading && (
                  <div className="flex justify-start">
                    <div className="flex gap-1.5 items-center rounded-lg bg-slate-900/70 border-l-2 border-indigo-500 px-3 py-3">
                      {[0, 1, 2].map((i) => <span key={i} className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />)}
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-3 border-t border-slate-800 flex gap-2 flex-shrink-0">
                <input
                  type="text"
                  value={sbInput}
                  onChange={(e) => setSbInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') sendSbMessage(); }}
                  disabled={sbLoading}
                  placeholder={sbLoading ? 'TARS is thinking…' : 'Find wins, patterns, goals…'}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-700 text-slate-100 text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
                <button onClick={() => sendSbMessage()} disabled={sbLoading || !sbInput.trim()}
                  className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                  Send
                </button>
              </div>
            </div>

            {/* Full-screen expanded trail view */}
            {trailExpanded && sbTrailData && (
              <SbTrailExpanded trailData={sbTrailData} categoryColors={categoryColors} onClose={() => setTrailExpanded(false)} />
            )}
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

        {/* TARS View — AI cosmic intelligence */}
        {view === 'tars' && (
          <>
            <div className="rounded-xl overflow-hidden shadow-2xl border border-indigo-500/20" style={{ background: 'linear-gradient(135deg, #0a0a15 0%, #0f0f1a 100%)' }}>
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-3">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-widest flex items-center gap-2">
                    <span className="text-indigo-400 tracking-tighter">▮▮</span> TARS
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Cosmic intelligence · trained on your win history</p>
                </div>
                <button onClick={() => setTarsFullScreen(true)} title="Expand to full screen"
                  className="p-2 rounded-lg bg-slate-800/70 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700/70 transition-colors">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h6v6" /><path d="M9 21H3v-6" /><path d="M21 3l-7 7" /><path d="M3 21l7-7" />
                  </svg>
                </button>
              </div>

              {/* Inline chat (hidden while full screen to avoid duplicate mounts) */}
              {!tarsFullScreen && (
                <div className="px-5 pb-5">
                  {renderTarsChat(false)}
                </div>
              )}
            </div>

            {/* Full-screen overlay */}
            {tarsFullScreen && (
              <div style={{ position: 'fixed', inset: 0, zIndex: 200, background: 'radial-gradient(ellipse at center, #0d0d2b 0%, #050508 100%)' }}>
                <style>{`@keyframes tars-twinkle { 0%, 100% { opacity: 0.12; } 50% { opacity: 0.9; } }`}</style>

                {/* Twinkling stars (CSS only) */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                  {[...Array(50)].map((_, i) => (
                    <div key={i} style={{
                      position: 'absolute',
                      left: `${(i * 37) % 100}%`,
                      top: `${(i * 53) % 100}%`,
                      width: i % 5 === 0 ? 2 : 1,
                      height: i % 5 === 0 ? 2 : 1,
                      background: '#fff',
                      borderRadius: '50%',
                      animation: `tars-twinkle ${2 + (i % 4)}s ease-in-out ${(i % 5) * 0.3}s infinite`
                    }} />
                  ))}
                </div>

                {/* Close */}
                <button onClick={() => setTarsFullScreen(false)} title="Exit full screen"
                  className="absolute top-4 right-4 z-10 p-2 rounded-lg bg-slate-800/70 border border-slate-700 text-slate-300 hover:text-white hover:bg-slate-700/70 transition-colors">
                  <X />
                </button>

                {/* Centered chat */}
                <div className="relative h-full flex flex-col items-center justify-center px-4">
                  <div className="w-full" style={{ maxWidth: 700 }}>
                    <div className="text-center mb-4">
                      <h2 className="text-2xl font-bold text-white tracking-widest">TARS</h2>
                      <p className="text-xs text-slate-500 mt-0.5">Cosmic intelligence</p>
                    </div>
                    {renderTarsChat(true)}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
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
                          onChange={(e) => { const v = parseInt(e.target.value); startTransition(() => setGeneratorConfig(prev => ({ ...prev, categoryDistribution: { ...prev.categoryDistribution, [cat]: v } }))); }}
                          className="flex-1 h-1"/>
                        <span className="text-slate-400 text-xs w-6">{value}%</span>
                      </div>
                    ))}
                  </div>
                  <div>
                    <h4 className="text-slate-400 text-xs font-bold mb-1">Reflection Rate: {generatorConfig.reflectionRate}%</h4>
                    <input type="range" min="0" max="100" value={generatorConfig.reflectionRate}
                      onChange={(e) => { const v = parseInt(e.target.value); startTransition(() => setGeneratorConfig(prev => ({ ...prev, reflectionRate: v }))); }}
                      className="w-full h-1 mb-2"/>
                    {Object.entries(generatorConfig.reflectionStatusDistribution).map(([status, value]) => (
                      <div key={status} className="flex items-center gap-1.5 mb-0.5">
                        <span className="text-slate-300 text-xs w-16">{status === 'open' ? '🟡 Open' : status === 'inProgress' ? '🟠 WIP' : '⚫ Done'}</span>
                        <input type="range" min="0" max="100" value={value}
                          onChange={(e) => { const v = parseInt(e.target.value); startTransition(() => setGeneratorConfig(prev => ({ ...prev, reflectionStatusDistribution: { ...prev.reflectionStatusDistribution, [status]: v } }))); }}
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