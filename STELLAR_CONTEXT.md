# Stellar — Project Context & Handoff Document
*Last updated: June 1, 2026. Update this file after every meaningful 
exchange — feature built, decision made, direction chosen.*

---

## What Stellar Is

Stellar is a personal growth tracking app built by Vishnu Murthy. 
The core philosophy: effortless input, meaningful output. One sentence 
= one star. You shouldn't need discipline to document your growth.

Tagline: "Don't track your life. Build your universe."

This is a personal project Vishnu genuinely loves building. He plans 
to work on it every weekend. It is not a work project — it is a 
creative and technical outlet that he wants to grow into something 
real over time.

---

## Tech Stack

- React + Vite, single file: C:\StellarApp\src\App.jsx
- Tailwind CSS (CDN, no compiler — only pre-defined base classes work)
- No backend — all state in React, persisted to localStorage
- Anthropic API for TARS (key in C:\StellarApp\.env as VITE_ANTHROPIC_API_KEY,
  also backed up at C:\StellarApp\StellarAPIkey.txt)
- Dev server: npm run dev → http://127.0.0.1:5173/
- Claude Code for autonomous edits: cd C:\StellarApp && claude

---

## Core Data Model

allCards: array of card objects, persisted to localStorage key "stellar_cards"

Card object:
{
  id: string,
  date: ISO string,
  intention: string,
  wins: Win[],
  tags: []
}

Win object:
{
  text: string,
  category: string (Fitness|Tech|Knowledge|Social|Work|Mindfulness|Other),
  color: string (hex),
  reflection: null | { text, status (open|in_progress|complete), 
                       createdDate, addressedDate },
  goal: string | null
}

Category auto-detection: getCategoryForWin() does keyword matching on 
win text. Categories have colors:
- Fitness: #34d399
- Tech: #60a5fa  
- Knowledge: #a78bfa
- Social: #f472b6
- Work: #fbbf24
- Mindfulness: #2dd4bf
- Other: #4ade80

---

## App Structure — Views

Five views in the nav: Today | Stack | Second Brain | Galaxy | TARS

### Today View
- Add wins with optional goal field (free type or dropdown of existing goals)
- Optional reflection per win with status (open/in_progress/complete)
- "Stack Card" saves the day's wins to allCards
- Shows today's card below if already saved

### Stack View  
- Left sidebar: monthly archives
- Click a month → shows wins split into "Small Wins" and "Reflected Wins" columns

### Second Brain View (main visualization)
LOD system based on allCards.length:
- Tier 1 (≤30 days): Full Detail — all animations, planets orbiting, 
  pathways glowing, memory bridges flowing
- Tier 2 (31–90 days): Simplified — same visual but static (no CSS/SMIL animations)
- Tier 3 (>90 days): Universe View — Tier3DotMap component

**ConstellationView (Tier 1 & 2):**
- Each day = one constellation using getConstellationPattern(winCount, cardIdx)
- 80 constellation patterns in CONSTELLATION_PATTERNS object
- Stars colored by category, 4-point polygon if reflected, circle if not
- Black hole: win with open reflection >14 days old — purple spinning vortex
- Golden ring: completed reflection
- Pulsing ring: open reflection
- Memory bridges: dashed lines connecting same-category stars across consecutive days
- Goal system: wins with goal field get an orbiting planet (animateMotion SMIL)
- Same-goal pathway: bezier curve connecting planets across days sharing a goal
- Binary star: two wins same day same goal → one planet orbits their midpoint
- Click star → modal with win details + "Connected Knowledge" (other wins same category)
- Click date label → constellation detail modal with full day view + wins list

**Tier3DotMap (>90 days):**
- Universe View: each day = one glowing dot, size = win count, color = dominant category
- Simplified View (zoom ≥1.5x): static mini-constellations
- Full Detail (zoom ≥2.8x): SingleDayConstellation component with full animations
- Pan (drag) + scroll zoom (0.5x–3x)
- Viewport culling throughout
- Side panel: click any dot → panel slides in from right (360px wide)
  Shows: date, mini constellation SVG, wins list with reflections/goals
  "View full constellation →" button opens fullScreenDay overlay
- Monthly toggle: Universe | Monthly
  Monthly view: one month at a time via ConstellationCanvas component
  Navigation: Previous/Next with TARS badges showing highlighted wins in adjacent months
  All months fully animated (key prop + 80ms transition forces SMIL restart)
- TARS badges on month nav when sbHighlightedWins contains wins in adjacent months

**TARS Second Brain floating panel:**
- Floating TARS icon button bottom-right of Second Brain view
- Expands to 360px right panel with full height
- Sends messages to Anthropic API with structured JSON response format
- TARS returns: { message, highlightedWins, trailTitle, goalName }
- highlightedWins: array of {cardId, winIdx} that get highlighted in the visualization
- Highlighted dots in Universe View get cyan-white pulsing rings
- Trail visualization in panel: comet trail SVG showing filtered wins
  with goal planet at the end
- "Click to explore →" opens expanded full-screen trail view (trailExpanded state)
- Clear highlights button when highlights active
- sbHighlightedWins state at DailyWinsApp level, passed down to ConstellationView 
  and Tier3DotMap

### Galaxy View
- Shows wins organized by category as galaxy clusters
- Each category = a galaxy with star count, reflection rate, days active
- Galaxy type detection: Elliptical (focused), Spiral (balanced), Irregular (exploring)
- Click a galaxy → full screen star chart (canvas-based, pan/zoom)
  Nakshatra-inspired constellation names, drag to pan, scroll to zoom
  Click constellation → side panel with wins list, editable name

### TARS Tab (separate from Second Brain TARS panel)
- Full dark cosmic chat interface
- Auto-generates opening insight on tab load (once per session via useRef flag)
- Full win history passed as system prompt context (last 90 days)
- TARS personality: terse, dry, TARS from Interstellar inspired
- Never says "Great job!" — gives insights not affirmations
- Suggested prompt chips when chat empty
- Expand to full screen button (⤢) → cosmic overlay with twinkling stars
- Model: claude-sonnet-4-20250514, max_tokens: 4096
- Header: "anthropic-dangerous-direct-browser-access": "true"

---

## Key Architectural Decisions

**Why single App.jsx file:**
Started as a Claude artifact, grew organically. Claude Code handles 
it well despite 3000+ lines. Could be split into components but 
no immediate need.

**Why localStorage not a backend:**
Personal app, single user, no auth needed. Data persists fine.
Export button in Dev Tools saves JSON backup.

**Why SMIL animateMotion for planets not CSS:**
Planet orbits follow an elliptical path — SMIL handles this natively 
with animateMotion + path attribute. CSS can only do circular orbits.

**Why key prop + 80ms timeout for monthly view:**
SMIL animations don't restart in Chrome when React reuses component 
instances. The key prop forces remount, but 80ms gap between unmount 
and remount is needed to give Chrome a genuine repaint cycle.

**Why LOD tiers instead of one view:**
365 days = 2000+ animated elements = browser lag. LOD keeps perf 
smooth at any scale. Tier 3 dot map is the navigation layer, 
monthly view is the experience layer.

**Why TARS JSON structured response:**
TARS needs to both answer in natural language AND highlight specific 
wins in the visualization. A structured JSON response with 
{message, highlightedWins, trailTitle, goalName} lets one API call 
do both. max_tokens: 4096 needed because highlightedWins array 
can be large.

**ConstellationCanvas as reusable component:**
Extracted from ConstellationView useMemo to accept a cards prop.
Used in both main Second Brain view (all cards) and monthly view 
(filtered cards). Key prop forces fresh renders on month change.

---

## Features Built (Complete)

- [x] Persistent localStorage storage
- [x] Win logging with category auto-detection
- [x] Reflections with status tracking (open/wip/complete)
- [x] Goal attachment to wins (free type or dropdown)
- [x] Constellation visualization with 80 patterns
- [x] Black holes, golden rings, pulsing rings
- [x] Memory bridges between constellations
- [x] Planet orbit system (goal-tagged wins)
- [x] Binary star system (same day same goal)
- [x] Same-goal pathways across days
- [x] LOD system (3 tiers)
- [x] Universe dot map with pan/zoom
- [x] Side panel drill-down in year view
- [x] Full screen single-day constellation
- [x] Monthly view with full animations
- [x] TARS AI tab with auto-insight
- [x] TARS expand to full screen
- [x] TARS Second Brain floating panel
- [x] Star highlighting from TARS
- [x] Comet trail visualization in TARS panel
- [x] Expanded comet trail full screen view (just built)
- [x] Galaxy view with category galaxies
- [x] Dev tools (generate data, export)
- [x] Data generator with goal pools

---

## Features Planned (Not Yet Built)

### HIGH PRIORITY — Next Session
**Journey View (expanded comet trail redesign)**
Current expanded trail shows all wins as a horizontal string — 
looks like a DNA strand, scales badly at 500+ wins.
Correct design: group wins by WEEK. Each week = a constellation 
cluster. Clusters arranged in flowing arc/spiral. Dense weeks = 
bigger clusters. TARS annotates key moments.
This is a full design session — don't rush it.

**Personal Rules / Daily Sprint**
TARS watches wins and reflections over time, surfaces a pattern, 
suggests it as a rule. User decides whether to add it.
Every morning: "Good morning Vishnu. Here are your rules for your 
daily sprint." Only user can add rules — TARS mirrors, doesn't nag.
Most differentiated feature from existing habit trackers.

### MEDIUM PRIORITY
**Focused Universe**
Ask TARS "show me my optics journey" → TARS filters entire history 
to wins related to that theme → renders as a separate clean 
constellation showing just that story.

**TARS badges on monthly navigation (partially built)**
When TARS highlights wins, adjacent month buttons show badge 
with win count. Needs testing.

**Supernova animation**
When a goal planet hits 100% (all associated wins reflected+complete)
→ supernova explosion animation on that planet.

**Meteor shower**
When user logs 5+ wins in a single day → meteor shower animation 
across the constellation.

### LOW PRIORITY / FUTURE
- UA Wyant M.S. application tracking (August 15 deadline)
- Seurat internship win tracking starting June 8
- Mobile responsive layout
- Share/export constellation as image
- Weekly email digest (would need backend)

---

## Design Principles

1. **Effortless input** — logging a win should take 5 seconds
2. **Cosmic theme is not decoration** — every visual metaphor 
   should mean something (black holes = neglected reflections, 
   planets = goals in motion, memory bridges = recurring themes)
3. **TARS gives insight not affirmation** — never hollow praise, 
   always specific and honest
4. **LOD preserves beauty at scale** — a year of data should still 
   feel like a universe not a spreadsheet
5. **The monthly view is the daily driver** — this is what users 
   open every day; it must be flawless
6. **Don't clutter the year view** — dots are navigation, not 
   visualization; resist making them more complex

---

## How To Resume In A New Chat

Paste this entire file at the start of the conversation, then say:

"This is my Stellar project context. Read it fully. I am Vishnu and 
this is my personal project. After every meaningful exchange — 
feature built, decision made, direction chosen — update 
C:\StellarApp\STELLAR_CONTEXT.md via Claude Code to reflect what 
just happened. Always keep it current. Last session stopped at: 
[describe where you stopped]."

Claude will read the file, understand the full project, and 
continue seamlessly. Update the "Last session stopped at" line 
each time you start fresh.

---

## Last Session Stopped At

Sunday June 1 2026 evening session. Just built:
- TARS Second Brain floating panel (fully working)
- Star highlighting in year view dot map
- Comet trail visualization in TARS panel
- Expanded comet trail full-screen view (skeleton built, 
  needs redesign — current horizontal string layout doesn't 
  scale, planned redesign is weekly cluster approach)

Next session priority: Journey View redesign (expanded trail), 
then Personal Rules feature.
