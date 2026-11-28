// ============================================================================
// TIER 3 — "Universe View" dot map with pan/zoom, viewport culling, focus zoom.
// Each day is a single glowing dot; zooming past 1.5x upgrades visible dots to
// simplified (Tier 2) mini-constellations; clicking a dot animates the camera to
// center on it and reveals its full constellation. No CSS keyframe animations;
// requestAnimationFrame is used ONLY for the pan/zoom camera transform.
// ============================================================================
export const T3_W = 860;        // logical canvas width (px)
export const T3_H = 540;        // logical canvas height (px)
export const T3_PAD = 56;
export const T3_CELL = 60;
export const t3Clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
