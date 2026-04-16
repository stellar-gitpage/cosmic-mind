/**
 * DATA GENERATOR — Procedural win, reflection, and goal text generation
 *
 * Template libraries for creating realistic sample data with proper
 * category distribution and temporal spread.
 */

import { getCategoryForWin } from './categoryDetection.js';

/* ── Template Libraries ── */

const WIN_TEMPLATES = {
  Fitness: [
    'Morning run - {distance} miles in {time} minutes',
    'Hit a new PR on {exercise}: {weight}lbs',
    'Completed {duration}-minute HIIT workout',
    'Ran {distance}K without stopping',
    'Gym session: focused on {muscleGroup}',
    'Did {count} push-ups and {count2} pull-ups',
    'Walked {steps}K steps today',
    'Finished a {duration}-minute yoga flow',
    'Swimming laps - {count} laps in {time} minutes',
    'Bike ride: {distance} miles through the park',
  ],
  Tech: [
    'Built {feature} component from scratch',
    'Fixed critical {bugType} bug in production',
    'Deployed {project} to {platform}',
    'Refactored {module} for better performance',
    'Set up CI/CD pipeline for {project}',
    'Implemented {algorithm} algorithm',
    'Code review: approved {count} PRs',
    'Learned {framework} fundamentals',
    'Optimized {metric} by {percent}%',
    'Shipped new {feature} feature to users',
  ],
  Knowledge: [
    'Read {pages} pages of "{book}"',
    'Studied {topic} for {duration} hours',
    'Completed Module {num} of {course}',
    'Took notes on {topic} lecture',
    'Finished reading "{book}"',
    'Research deep-dive into {topic}',
    'Watched {count} educational videos on {topic}',
    'Practiced {skill} problems for {duration} hour',
    'Studied quantum {subtopic} fundamentals',
    'Mastered {concept} in linear algebra',
  ],
  Social: [
    'Called {person} - great catch-up conversation',
    'Dinner with {group} at {restaurant}',
    'Helped {person} with their {task}',
    'Connected with {person} on LinkedIn',
    'Game night with friends - played {game}',
    'Sent thank-you note to {person}',
    'Mentored {person} on {topic}',
    'Family video call with {group}',
    'Coffee chat with {person} about {topic}',
    'Organized team lunch at work',
  ],
  Work: [
    'Nailed the {type} presentation to {audience}',
    'Closed deal with {client}',
    'Completed quarterly review ahead of schedule',
    'Led productive meeting on {project}',
    'Submitted {deliverable} before deadline',
    'Onboarded new team member successfully',
    'Streamlined {process} workflow',
    'Got positive feedback from {person}',
    'Resolved conflict between {team1} and {team2}',
    'Finished project planning for Q{quarter}',
  ],
  Mindfulness: [
    'Meditated for {duration} minutes this morning',
    'Journaled about {topic} - felt clarity',
    'Practiced gratitude - listed {count} things',
    'Mindful breathing exercise before bed',
    'Digital detox for {duration} hours',
    'Reflected on weekly progress and growth',
    'Guided meditation on {theme}',
    'Morning pages - {count} pages of free writing',
    'Body scan meditation before sleep',
    'Practiced being present during lunch',
  ],
  Creative: [
    'Sketched {count} design concepts for {project}',
    'Wrote {wordcount} words of {genre} story',
    'Composed {duration}-minute musical piece',
    'Designed new {element} for personal brand',
    'Created digital art of {subject}',
    'Painted watercolor landscape',
    'Wrote a poem about {theme}',
    'Edited {count} photos from weekend shoot',
    'Brainstormed {count} new project ideas',
    'Built a {material} sculpture prototype',
  ],
  Goals: [
    'Completed milestone: {milestone}',
    'Achieved {percent}% of monthly target',
    'Finished phase {num} of {project}',
    'Hit goal: {goal}',
    'Accomplished {task} ahead of schedule',
  ],
};

const REFLECTION_TEMPLATES = [
  'This felt like a breakthrough moment — need to build on this momentum.',
  'Struggled at first but pushed through. The resistance was mostly mental.',
  'Noticed a pattern: I perform best when I {habit}.',
  'This connects to my bigger goal of {goal}. Small steps adding up.',
  'Want to try a different approach next time — maybe {approach}.',
  'Really proud of this one. Consistency is paying off.',
  'Need to dig deeper into {topic} to fully understand this.',
  'This opened my eyes to {insight}. Game changer.',
  'Reminded me why I started this journey in the first place.',
  'Could have been better if I had {improvement}. Learning experience.',
  'The key insight: {insight}. Applying this going forward.',
  'Felt energized after this — clear sign I am on the right track.',
  'This taught me that {lesson}. Will remember this.',
  'Progress is slow but undeniable. Trust the process.',
  'Had a moment of doubt but kept going. That matters.',
];

const GOAL_TEMPLATES = [
  'Complete {project} MVP by end of month',
  'Run a full marathon in under {time}',
  'Read {count} books this quarter',
  'Ship {feature} to production',
  'Meditate daily for 30 consecutive days',
  'Build and launch {product}',
  'Achieve {certification} certification',
  'Write {count} blog posts this month',
  'Hit {metric} in {timeframe}',
  'Master {skill} fundamentals',
];

/* ── Fill-in value pools ── */

const FILLS = {
  distance: ['2', '3', '4', '5', '6', '3.5', '4.2'],
  time: ['22', '25', '28', '30', '35', '18', '42'],
  exercise: ['deadlift', 'bench press', 'squat', 'overhead press', 'clean'],
  weight: ['135', '185', '205', '225', '275', '315'],
  duration: ['20', '30', '45', '60', '15', '90'],
  muscleGroup: ['chest and triceps', 'back and biceps', 'legs', 'shoulders', 'full body'],
  count: ['3', '5', '10', '15', '20', '25', '8', '12'],
  count2: ['5', '8', '10', '12', '15'],
  steps: ['8', '10', '12', '15', '7'],
  feature: ['authentication', 'dashboard', 'notifications', 'search', 'analytics', 'dark mode'],
  bugType: ['memory leak', 'race condition', 'null pointer', 'timeout', 'rendering'],
  project: ['Stellar', 'Nebula', 'Quasar', 'Pulsar', 'Cosmos'],
  platform: ['Vercel', 'AWS', 'Netlify', 'Railway', 'Fly.io'],
  module: ['data layer', 'auth flow', 'API routes', 'state manager', 'cache layer'],
  algorithm: ['graph traversal', 'pathfinding', 'sorting', 'compression', 'scheduling'],
  framework: ['React Server Components', 'Svelte 5', 'Solid.js', 'Astro', 'HTMX'],
  metric: ['load time', 'bundle size', 'memory usage', 'API latency', 'render speed'],
  percent: ['15', '20', '30', '40', '50', '25'],
  pages: ['30', '50', '75', '100', '45', '60'],
  book: ['Atomic Habits', 'Deep Work', 'Thinking Fast and Slow', 'The Pragmatic Programmer', 'Sapiens', 'Gödel Escher Bach'],
  topic: ['distributed systems', 'machine learning', 'quantum mechanics', 'category theory', 'neuroscience', 'philosophy of mind'],
  course: ['MIT OCW Physics', 'Stanford ML', 'Coursera Data Science', 'edX Algorithms'],
  num: ['1', '2', '3', '4', '5'],
  skill: ['dynamic programming', 'Bayesian inference', 'Fourier transforms', 'tensor calculus'],
  subtopic: ['entanglement', 'superposition', 'decoherence', 'tunneling'],
  concept: ['eigenvectors', 'Fourier series', 'gradient descent', 'backpropagation'],
  person: ['Alex', 'Sam', 'Jordan', 'Taylor', 'Morgan', 'Riley', 'Casey'],
  group: ['the team', 'college friends', 'family', 'old roommates', 'book club'],
  restaurant: ['that new ramen place', 'the Italian spot downtown', 'our favorite Thai restaurant'],
  task: ['resume', 'move', 'project', 'presentation', 'code review'],
  game: ['Catan', 'Codenames', 'Jackbox', 'poker', 'chess'],
  type: ['strategy', 'quarterly', 'product', 'pitch', 'retrospective'],
  audience: ['the board', 'stakeholders', 'the team', 'investors', 'clients'],
  client: ['Acme Corp', 'TechFlow', 'DataVerse', 'NeuralNet Inc'],
  deliverable: ['design specs', 'technical report', 'budget proposal', 'roadmap'],
  process: ['onboarding', 'deployment', 'review', 'feedback', 'testing'],
  team1: ['engineering', 'design'],
  team2: ['product', 'marketing'],
  quarter: ['1', '2', '3', '4'],
  theme: ['self-compassion', 'focus', 'letting go', 'abundance', 'courage'],
  genre: ['sci-fi', 'memoir', 'thriller', 'fantasy'],
  wordcount: ['500', '800', '1200', '1500', '2000'],
  element: ['logo', 'color palette', 'typography', 'layout'],
  subject: ['a nebula', 'city at night', 'abstract pattern', 'geometric landscape'],
  material: ['cardboard', 'clay', 'wire', 'paper'],
  habit: ['start early', 'minimize distractions', 'warm up properly', 'take breaks'],
  goal: ['building something meaningful', 'continuous growth', 'mastering my craft'],
  approach: ['breaking it into smaller chunks', 'getting feedback earlier', 'time-boxing'],
  insight: ['compound effects are real', 'rest is productive', 'clarity comes from action'],
  improvement: ['planned ahead more', 'asked for help sooner', 'set clearer boundaries'],
  lesson: ['progress beats perfection', 'small wins compound', 'showing up is half the battle'],
  product: ['a SaaS tool', 'an open-source lib', 'a mobile app', 'a browser extension'],
  certification: ['AWS Solutions Architect', 'GCP Professional', 'Kubernetes'],
  timeframe: ['this quarter', '30 days', '6 months', 'end of year'],
  milestone: ['first 100 users', 'version 1.0', 'profitability', 'product-market fit'],
};

/* ── Seeded random ── */
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/* ── Template filler ── */
function fillTemplate(template, rng) {
  return template.replace(/\{(\w+)\}/g, (_, key) => {
    const pool = FILLS[key];
    if (!pool) return key;
    return pool[Math.floor(rng() * pool.length)];
  });
}

/* ── Category weights ── */
const CATEGORY_WEIGHTS = [
  { name: 'Tech', weight: 0.25 },
  { name: 'Fitness', weight: 0.18 },
  { name: 'Knowledge', weight: 0.15 },
  { name: 'Social', weight: 0.12 },
  { name: 'Work', weight: 0.12 },
  { name: 'Mindfulness', weight: 0.08 },
  { name: 'Creative', weight: 0.07 },
  { name: 'Goals', weight: 0.03 },
];

function pickWeightedCategory(rng) {
  const r = rng();
  let cumulative = 0;
  for (const c of CATEGORY_WEIGHTS) {
    cumulative += c.weight;
    if (r < cumulative) return c.name;
  }
  return 'Other';
}

/**
 * Generate a batch of cards with procedural wins, reflections, and goals.
 *
 * @param {Object} options
 * @param {number} options.days       — How many days back to generate (default 30)
 * @param {number} options.winsPerDay — Average wins per day (default 3)
 * @param {number} options.reflectionRate — Fraction of wins with reflections (0–1, default 0.3)
 * @param {number} options.goalRate   — Fraction of wins with goals (0–1, default 0.1)
 * @param {number} options.seed       — PRNG seed for determinism (default Date.now())
 * @returns {Array} Array of card objects ready to save
 */
export function generateCards({
  days = 30,
  winsPerDay = 3,
  reflectionRate = 0.3,
  goalRate = 0.1,
  seed = Date.now(),
} = {}) {
  const rng = seededRandom(seed);
  const cards = [];
  const now = new Date();

  for (let d = 0; d < days; d++) {
    // Skip ~20% of days randomly for realism
    if (rng() < 0.2) continue;

    const date = new Date(now);
    date.setDate(date.getDate() - d);
    date.setHours(12, 0, 0, 0);

    // Vary wins per day: winsPerDay ± 1
    const winCount = Math.max(1, Math.round(winsPerDay + (rng() - 0.5) * 2));
    const wins = [];

    for (let w = 0; w < winCount; w++) {
      const category = pickWeightedCategory(rng);
      const templates = WIN_TEMPLATES[category] || WIN_TEMPLATES.Goals;
      const template = templates[Math.floor(rng() * templates.length)];
      const text = fillTemplate(template, rng);
      const detected = getCategoryForWin(text);

      const win = {
        text,
        category: detected.name,
        color: detected.color,
        icon: detected.icon,
        reflection: null,
      };

      // Maybe add reflection
      if (rng() < reflectionRate) {
        const refTemplate = REFLECTION_TEMPLATES[Math.floor(rng() * REFLECTION_TEMPLATES.length)];
        const refText = fillTemplate(refTemplate, rng);
        const statuses = ['open', 'in_progress', 'complete'];
        const statusWeights = [0.4, 0.3, 0.3];
        let sr = rng(), sc = 0, status = 'open';
        for (let i = 0; i < statuses.length; i++) {
          sc += statusWeights[i];
          if (sr < sc) { status = statuses[i]; break; }
        }
        win.reflection = {
          text: refText,
          status,
          createdDate: date.toISOString(),
          addressedDate: status === 'complete' ? new Date(date.getTime() + 2 * 86400000).toISOString() : null,
        };
      }

      // Maybe add goal
      if (rng() < goalRate) {
        const goalTemplate = GOAL_TEMPLATES[Math.floor(rng() * GOAL_TEMPLATES.length)];
        const goalTextFilled = fillTemplate(goalTemplate, rng);
        const daysAhead = Math.floor(rng() * 60) + 7;
        const deadline = new Date(date.getTime() + daysAhead * 86400000);
        win.goal = {
          text: goalTextFilled,
          deadline: deadline.toISOString().split('T')[0],
          createdDate: date.toISOString(),
        };
      }

      wins.push(win);
    }

    // Intention from first win category
    const intentionPrefixes = [
      'Focus on', 'Deep dive into', 'Push forward with', 'Level up', 'Make progress on',
      'Tackle', 'Explore', 'Build momentum in', 'Commit to', 'Show up for',
    ];
    const intention = `${intentionPrefixes[Math.floor(rng() * intentionPrefixes.length)]} ${wins[0]?.category?.toLowerCase() || 'growth'} today`;

    cards.push({
      id: `gen_${date.getTime()}_${Math.floor(rng() * 10000)}`,
      date: date.toISOString(),
      intention,
      wins,
      tags: [...new Set(wins.map(w => w.category.toLowerCase()))],
    });
  }

  return cards.sort((a, b) => new Date(b.date) - new Date(a.date));
}

/**
 * Quick-generate preset: light dataset (7 days, 2 wins/day)
 */
export function generateLight(seed) {
  return generateCards({ days: 7, winsPerDay: 2, reflectionRate: 0.2, goalRate: 0.05, seed });
}

/**
 * Quick-generate preset: medium dataset (30 days, 3 wins/day)
 */
export function generateMedium(seed) {
  return generateCards({ days: 30, winsPerDay: 3, reflectionRate: 0.3, goalRate: 0.1, seed });
}

/**
 * Quick-generate preset: heavy dataset (90 days, 4 wins/day)
 */
export function generateHeavy(seed) {
  return generateCards({ days: 90, winsPerDay: 4, reflectionRate: 0.4, goalRate: 0.15, seed });
}
