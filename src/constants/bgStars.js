// PERF: stable background-star field used by SingleDayConstellation and the
// expanded trail/overlay SVGs. Previously `Math.random()` ran inside JSX on
// every render, which (a) re-painted 30 circles per frame and (b) forced the
// browser to invalidate layout. Freezing these values once eliminates both.
export const BG_STARS_30 = Array.from({ length: 30 }, (_, i) => {
  // Deterministic pseudo-random so the layout looks organic but is stable
  const rSeed = ((i * 2654435761) >>> 0) / 4294967296;
  const oSeed = ((i * 40503 + 17) >>> 0) / 65536 % 1;
  return {
    cx: (i * 47) % 600,
    cy: (i * 31) % 400,
    r: 0.5 + rSeed * 0.5,
    opacity: 0.1 + oSeed * 0.15,
  };
});
