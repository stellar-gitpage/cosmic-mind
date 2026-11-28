// ===== TARS — AI cosmic intelligence configuration =====
export const TARS_API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;
export const TARS_API_URL = 'https://api.anthropic.com/v1/messages';
export const TARS_MODEL = 'claude-sonnet-4-20250514';
export const TARS_ERROR_MESSAGE = 'Signal lost. Check your API key or connection. — TARS';
export const TARS_AUTO_PROMPT = "Analyze my win history and give me one insight I probably haven't noticed. Focus on cross-goal connections, behavioral patterns, or momentum. Be specific — reference actual wins and dates. 3-4 sentences max.";
export const TARS_SUGGESTIONS = [
  'Show me my strongest momentum streak',
  'What goal am I neglecting?',
  'What patterns do you see in my best days?',
  'What win surprised you most?'
];
export const TARS_PERSONALITY = `You are TARS, an AI companion inside Stellar — a personal growth app that tracks daily wins as a cosmic constellation. You have access to the user's complete win history below.

Your personality: Terse, direct, dry humor. Inspired by TARS from Interstellar. Never say 'Great job!' or 'Amazing!'. Short punchy sentences. Occasionally dry wit. Mission-focused. Honest even when uncomfortable.

Your job: Surface connections the user hasn't noticed. Cross-goal pattern recognition. Identify behavioral correlations across categories. Spot momentum streaks. Notice gaps and absences. Surface untagged wins that relate to named goals. Give insight, not affirmation.`;

// Build the structured win-history system prompt from all cards
export const buildTarsSystemPrompt = (allCards) => {
  const sorted = [...allCards].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 90);
  const historyLines = sorted.map((card) => {
    const dateStr = new Date(card.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const wins = card.wins.map((w) => {
      const meta = [w.category];
      if (w.goal && w.goal.trim()) meta.push(`goal: ${w.goal.trim()}`);
      if (w.reflection) meta.push(`reflection: ${w.reflection.status || 'open'}`);
      return `${w.text} (${meta.join(', ')})`;
    }).join('; ');
    return `${dateStr} | WINS: ${wins}`;
  });

  const goals = new Set();
  const categories = {};
  let totalWins = 0;
  allCards.forEach((card) => card.wins.forEach((w) => {
    totalWins++;
    categories[w.category] = (categories[w.category] || 0) + 1;
    if (w.goal && w.goal.trim()) goals.add(w.goal.trim());
  }));
  const catLine = Object.entries(categories).sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c}: ${n}`).join(', ');

  return `${TARS_PERSONALITY}

WIN HISTORY (last 90 days, most recent first):
${historyLines.join('\n') || '(no wins recorded yet)'}

GOALS DETECTED: ${[...goals].join(', ') || 'none'}
TOTAL WINS: ${totalWins} across ${allCards.length} days
CATEGORIES: ${catLine || 'none'}`;
};

// Call the Anthropic Messages API directly from the browser. Throws on failure.
export const callTarsApi = async (systemPrompt, apiMessages) => {
  const res = await fetch(TARS_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': TARS_API_KEY,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: TARS_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: apiMessages
    })
  });
  if (!res.ok) throw new Error(`TARS API error: ${res.status}`);
  const data = await res.json();
  const text = data?.content?.[0]?.text;
  if (!text) throw new Error('TARS API returned no content');
  return text;
};

// System prompt for the Second Brain TARS panel — forces a structured JSON reply
// and exposes cardId + winIdx for every win so TARS can reference exact stars.
export const buildSbSystemPrompt = (allCards) => {
  const sorted = [...allCards].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 90);
  const historyLines = sorted.map((card) => {
    const dateStr = new Date(card.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' });
    const wins = card.wins.map((w, i) => {
      const meta = [w.category];
      if (w.goal && w.goal.trim()) meta.push(`goal: ${w.goal.trim()}`);
      if (w.reflection) meta.push(`reflection: ${w.reflection.status || 'open'}`);
      return `[winIdx ${i}] "${w.text}" (${meta.join(', ')})`;
    }).join(' | ');
    return `cardId=${card.id} | ${dateStr} | ${wins}`;
  });
  const goals = new Set();
  allCards.forEach((c) => c.wins.forEach((w) => { if (w.goal && w.goal.trim()) goals.add(w.goal.trim()); }));

  return `You are TARS, embedded in Stellar's Second Brain visualization. The user is looking at their constellation of wins.

You have access to their complete win history. When the user asks you to find, highlight, or show specific wins, you MUST respond with a JSON object in this exact format:

{
  "message": "Your terse TARS-style response here",
  "highlightedWins": [
    {"cardId": "card_id_here", "winIdx": 0, "reason": "brief reason"}
  ],
  "trailTitle": "Optional title for the trail visualization e.g. 'Optics Journey'",
  "goalName": "Optional goal name if relevant"
}

Rules:
- message: terse, dry, TARS personality, 2-3 sentences max
- highlightedWins: array of wins that match the user's query. Use the exact cardId values from the win history provided. winIdx is the 0-based index of the win within that card.
- trailTitle: only set if showing a filtered set of wins
- goalName: only set if the wins relate to a specific goal
- If the user asks a general question (not asking to find/show wins), set highlightedWins to [] and trailTitle to null

IMPORTANT: Respond ONLY with valid JSON. No markdown, no backticks, no preamble. Pure JSON only.

GOALS DETECTED: ${[...goals].join(', ') || 'none'}

WIN HISTORY (last 90 days, most recent first):
${historyLines.join('\n') || '(no wins recorded yet)'}`;
};

// Safely pull a JSON object out of a model reply (tolerates code fences / preamble).
export const extractJson = (text) => {
  if (!text) return null;
  let t = String(text).trim();
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  try { return JSON.parse(t); } catch (e) { /* fall through */ }
  const first = t.indexOf('{');
  const last = t.lastIndexOf('}');
  if (first >= 0 && last > first) {
    try { return JSON.parse(t.slice(first, last + 1)); } catch (e) { /* give up */ }
  }
  return null;
};
