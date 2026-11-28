// localStorage key for persisting all cards
export const STORAGE_KEY = 'stellar_cards';

// Safely load persisted cards on startup (parse with try/catch)
export const loadStoredCards = () => {
  try {
    if (typeof localStorage === 'undefined') return [];
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.warn('Failed to load stored cards from localStorage:', e);
    return [];
  }
};
