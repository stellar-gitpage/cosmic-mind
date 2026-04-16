// Storage utilities - localStorage with future IndexedDB migration path

const STORAGE_PREFIX = 'win:';

/**
 * Loads all cards from storage
 * @returns {Promise<Array>} Array of card objects
 */
export const loadCards = async () => {
  try {
    const cards = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        try {
          const value = localStorage.getItem(key);
          if (value) {
            cards.push(JSON.parse(value));
          }
        } catch (error) {
          console.error(`Error parsing card ${key}:`, error);
        }
      }
    }
    return cards.sort((a, b) => new Date(b.date) - new Date(a.date));
  } catch (error) {
    console.log('No existing cards found:', error);
    return [];
  }
};

/**
 * Saves a card to storage
 * @param {Object} card - Card object to save
 */
export const saveCard = async (card) => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${card.id}`, JSON.stringify(card));
  } catch (error) {
    console.error('Error saving card:', error);
    throw new Error('Error saving card. Please try again.');
  }
};

/**
 * Deletes a card from storage
 * @param {string} cardId - ID of the card to delete
 */
export const deleteCard = async (cardId) => {
  try {
    localStorage.removeItem(`${STORAGE_PREFIX}${cardId}`);
  } catch (error) {
    console.error('Error deleting card:', error);
    throw new Error('Error deleting card. Please try again.');
  }
};

/**
 * Updates a card in storage
 * @param {Object} card - Updated card object
 */
export const updateCard = async (card) => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${card.id}`, JSON.stringify(card));
  } catch (error) {
    console.error('Error updating card:', error);
    throw new Error('Error updating card. Please try again.');
  }
};

/**
 * Exports all cards as a JSON string (for backup)
 * @returns {Promise<string>} JSON string of all cards
 */
export const exportData = async () => {
  const cards = await loadCards();
  return JSON.stringify({ version: 1, exportDate: new Date().toISOString(), cards }, null, 2);
};

/**
 * Imports cards from a JSON string (restores backup)
 * @param {string} jsonString - JSON string from exportData
 * @returns {Promise<number>} Number of cards imported
 */
export const importData = async (jsonString) => {
  const data = JSON.parse(jsonString);
  if (!data.cards || !Array.isArray(data.cards)) {
    throw new Error('Invalid backup format');
  }
  for (const card of data.cards) {
    await saveCard(card);
  }
  return data.cards.length;
};
