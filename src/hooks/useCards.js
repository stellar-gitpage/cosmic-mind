import { useState, useEffect } from 'react';
import { loadCards, saveCard, deleteCard as deleteCardStorage, updateCard } from '../utils/storage.js';
import { getCategoryForWin, extractTags } from '../utils/categoryDetection.js';
import { populateSampleData } from '../data/sampleData.js';
import { generateCards } from '../utils/dataGenerator.js';

/**
 * Custom hook for managing cards
 * @returns {Object} Cards state and management functions
 */
export const useCards = () => {
  const [allCards, setAllCards] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const refreshCards = async () => {
    setIsLoading(true);
    try {
      const rawCards = await loadCards();

      // ---- merge duplicate-date cards ----
      const map = {};
      for (const c of rawCards) {
        const key = new Date(c.date).toDateString();
        if (!map[key]) {
          map[key] = { ...c }; // clone
        } else {
          // merge wins & tags into existing entry
          map[key].wins = [...map[key].wins, ...c.wins];
          map[key].tags = Array.from(new Set([...(map[key].tags || []), ...(c.tags || [])]));
          if (!map[key].intention && c.intention) {
            map[key].intention = c.intention;
          }
          // delete duplicate card record
          await deleteCardStorage(c.id).catch(()=>{});
        }
      }
      const mergedCards = Object.values(map).sort((a,b)=> new Date(b.date)-new Date(a.date));
      // write back merged cards to storage to keep consistency
      for (const card of mergedCards) {
        await updateCard(card).catch(()=>{});
      }

      setAllCards(mergedCards);

      // Auto-populate sample data if empty
      if (mergedCards.length === 0) {
        await populateSampleData();
        const newCards = await loadCards();
        setAllCards(newCards);
      }
    } catch (error) {
      console.error('Error loading cards:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshCards();
  }, []);

  const createCard = async (wins, intention) => {
    const filteredWins = wins.filter(w => w.trim());
    if (filteredWins.length === 0) return;

    const today = new Date().toDateString();
    const existingCard = allCards.find(card => new Date(card.date).toDateString() === today);
    
    const winsWithCategories = filteredWins.map(win => {
      const category = getCategoryForWin(win);
      return {
        text: win,
        category: category.name,
        color: category.color,
        icon: category.icon,
        reflection: null
      };
    });

    let card;
    if (existingCard) {
      // Merge new wins into the existing card for the same day
      card = {
        ...existingCard,
        intention: intention.trim() || existingCard.intention,
        wins: [...existingCard.wins, ...winsWithCategories],
        tags: Array.from(new Set([...(existingCard.tags || []), ...extractTags(filteredWins)]))
      };
    } else {
      card = {
        id: `card_${Date.now()}`,
        date: new Date().toISOString(),
        intention: intention.trim(),
        wins: winsWithCategories,
        tags: extractTags(filteredWins)
      };
    }

    try {
      await saveCard(card);
      await refreshCards();
      return card;
    } catch (error) {
      throw error;
    }
  };

  const deleteCard = async (cardId) => {
    try {
      await deleteCardStorage(cardId);
      await refreshCards();
    } catch (error) {
      throw error;
    }
  };

  const addReflectionToWin = async (cardId, winIndex, reflectionText) => {
    const card = allCards.find(c => c.id === cardId);
    if (!card) return;

    const updatedWins = [...card.wins];
    updatedWins[winIndex].reflection = {
      text: reflectionText.trim(),
      status: 'open',
      createdDate: new Date().toISOString(),
      addressedDate: null
    };

    const updatedCard = { ...card, wins: updatedWins };
    
    try {
      await updateCard(updatedCard);
      await refreshCards();
    } catch (error) {
      throw error;
    }
  };

  const updateReflectionStatus = async (cardId, winIndex, newStatus) => {
    const card = allCards.find(c => c.id === cardId);
    if (!card || !card.wins[winIndex].reflection) return;

    const updatedWins = [...card.wins];
    updatedWins[winIndex].reflection.status = newStatus;
    if (newStatus === 'complete') {
      updatedWins[winIndex].reflection.addressedDate = new Date().toISOString();
    }

    const updatedCard = { ...card, wins: updatedWins };
    
    try {
      await updateCard(updatedCard);
      await refreshCards();
    } catch (error) {
      throw error;
    }
  };

  const addGoalToWin = async (cardId, winIndex, goalText, goalDeadline) => {
    const card = allCards.find(c => c.id === cardId);
    if (!card) return;

    const updatedWins = [...card.wins];
    
    // Calculate deadline (30 days from now if not specified)
    const deadline = goalDeadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    updatedWins[winIndex].goal = {
      text: goalText.trim(),
      deadline: deadline,
      createdDate: new Date().toISOString()
    };

    const updatedCard = { ...card, wins: updatedWins };
    
    try {
      await updateCard(updatedCard);
      await refreshCards();
    } catch (error) {
      throw error;
    }
  };

  const loadSampleData = async () => {
    try {
      await populateSampleData();
      await refreshCards();
    } catch (error) {
      throw error;
    }
  };

  /**
   * Generate and save procedural data using the template engine.
   * @param {Object} options - Options passed to generateCards()
   * @returns {Promise<number>} Number of cards generated
   */
  const bulkGenerate = async (options = {}) => {
    try {
      const cards = generateCards(options);
      for (const card of cards) {
        await saveCard(card);
      }
      await refreshCards();
      return cards.length;
    } catch (error) {
      throw error;
    }
  };

  /**
   * Clear all card data from storage.
   */
  const clearAllData = async () => {
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('win:')) keysToRemove.push(key);
    }
    keysToRemove.forEach(k => localStorage.removeItem(k));
    await refreshCards();
  };

  const getTodayCard = () => {
    const today = new Date().toDateString();
    return allCards.find(card => new Date(card.date).toDateString() === today);
  };

  const getOpenReflections = () => {
    const reflections = [];
    allCards.forEach(card => {
      card.wins.forEach((win, idx) => {
        if (win.reflection && win.reflection.status === 'open') {
          reflections.push({
            cardId: card.id,
            winIndex: idx,
            win: win,
            date: card.date
          });
        }
      });
    });
    return reflections;
  };

  const getAllReflectionsByCategory = () => {
    const categories = {};
    
    allCards.forEach(card => {
      card.wins.forEach((win, idx) => {
        if (win.reflection) {
          const category = win.category;
          if (!categories[category]) {
            categories[category] = {
              color: win.color,
              icon: win.icon,
              wins: []
            };
          }
          categories[category].wins.push({
            ...win,
            cardId: card.id,
            winIndex: idx,
            date: card.date
          });
        }
      });
    });

    return categories;
  };

  return {
    allCards,
    isLoading,
    createCard,
    deleteCard,
    addReflectionToWin,
    updateReflectionStatus,
    addGoalToWin,
    loadSampleData,
    bulkGenerate,
    clearAllData,
    getTodayCard,
    getOpenReflections,
    getAllReflectionsByCategory,
    refreshCards
  };
};

