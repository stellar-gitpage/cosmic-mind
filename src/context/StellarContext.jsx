import React, { createContext, useContext, useState, useEffect } from 'react';
import { useCards } from '../hooks/useCards.js';

const StellarContext = createContext(null);

/**
 * Central state provider for the Stellar app.
 * Replaces prop drilling by exposing all card operations and UI state via context.
 */
export function StellarProvider({ children }) {
  // --- Card data & operations (from useCards hook) ---
  const {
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
  } = useCards();

  // --- Today view state ---
  const [currentWins, setCurrentWins] = useState(['']);
  const [dailyIntention, setDailyIntention] = useState('');

  // --- Reflection inline editing state ---
  const [addingReflectionTo, setAddingReflectionTo] = useState(null);
  const [reflectionText, setReflectionText] = useState('');

  // --- Goal inline editing state ---
  const [addingGoalTo, setAddingGoalTo] = useState(null);
  const [goalText, setGoalText] = useState('');
  const [goalDeadline, setGoalDeadline] = useState('');

  // --- Constellation interaction state ---
  const [hoveredStar, setHoveredStar] = useState(null);
  const [selectedStar, setSelectedStar] = useState(null);

  // --- Mobile preview state ---
  const [showPreview, setShowPreview] = useState(false);

  // Load today's intention if card exists
  useEffect(() => {
    const todayCard = getTodayCard();
    if (todayCard && todayCard.intention) {
      setDailyIntention(todayCard.intention);
    }
  }, [allCards]);

  // --- Action handlers ---
  const handleSaveCard = async () => {
    try {
      await createCard(currentWins, dailyIntention);
      setCurrentWins(['']);
      setDailyIntention('');
    } catch (error) {
      alert(error.message || 'Error saving card. Please try again.');
    }
  };

  const handleDeleteCard = async (cardId) => {
    if (!confirm('Delete this card? This cannot be undone.')) return;
    try {
      await deleteCard(cardId);
    } catch (error) {
      alert(error.message || 'Error deleting card. Please try again.');
    }
  };

  const handleAddReflection = (reflectionKey) => {
    setAddingReflectionTo(reflectionKey);
    setReflectionText('');
  };

  const handleSaveReflection = async (cardId, winIndex) => {
    if (!reflectionText.trim()) return;
    try {
      await addReflectionToWin(cardId, winIndex, reflectionText);
      setAddingReflectionTo(null);
      setReflectionText('');
    } catch (error) {
      alert(error.message || 'Error adding reflection. Please try again.');
    }
  };

  const handleUpdateReflectionStatus = async (cardId, winIndex, newStatus) => {
    try {
      await updateReflectionStatus(cardId, winIndex, newStatus);
    } catch (error) {
      alert(error.message || 'Error updating reflection. Please try again.');
    }
  };

  const handleAddGoal = async (cardId, winIndex) => {
    if (!goalText.trim()) return;
    try {
      await addGoalToWin(cardId, winIndex, goalText, goalDeadline);
      setAddingGoalTo(null);
      setGoalText('');
      setGoalDeadline('');
    } catch (error) {
      alert(error.message || 'Error adding goal. Please try again.');
    }
  };

  const handleLoadSampleData = async () => {
    try {
      await loadSampleData();
      alert('Sample data loaded! Check out the Second Brain to see the constellation.');
    } catch (error) {
      alert('Error loading sample data: ' + error.message);
    }
  };

  const value = {
    // Data
    allCards,
    isLoading,

    // Derived
    todayCard: getTodayCard(),
    openReflections: getOpenReflections(),

    // Card actions
    handleSaveCard,
    handleDeleteCard,
    handleLoadSampleData,
    bulkGenerate,
    clearAllData,
    refreshCards,

    // Today view state
    currentWins, setCurrentWins,
    dailyIntention, setDailyIntention,

    // Reflection state & actions
    addingReflectionTo, setAddingReflectionTo,
    reflectionText, setReflectionText,
    handleAddReflection,
    handleSaveReflection,
    handleUpdateReflectionStatus,

    // Goal state & actions
    addingGoalTo, setAddingGoalTo,
    goalText, setGoalText,
    goalDeadline, setGoalDeadline,
    handleAddGoal,

    // Constellation state
    hoveredStar, setHoveredStar,
    selectedStar, setSelectedStar,

    // Preview
    showPreview, setShowPreview,
  };

  return (
    <StellarContext.Provider value={value}>
      {children}
    </StellarContext.Provider>
  );
}

/**
 * Hook to access Stellar context. Must be used within StellarProvider.
 */
export function useStellar() {
  const context = useContext(StellarContext);
  if (!context) {
    throw new Error('useStellar must be used within a StellarProvider');
  }
  return context;
}
