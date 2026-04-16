import React, { useState, useMemo } from 'react';
import { ChevronLeft, Folder, FolderOpen, Plus, Target } from 'lucide-react';
import { useStellar } from '../context/StellarContext.jsx';

/**
 * StackView — Trello-inspired Kanban board with monthly archives.
 *
 * Archives View: sidebar of monthly folders → click to open board.
 * Board View: 3 columns — Small Wins (green), Reflected Wins (orange), Quasars (blue).
 */
export const StackView = () => {
  const {
    allCards,
    handleAddReflection: onAddReflection,
    handleUpdateReflectionStatus: onUpdateReflectionStatus,
    addingReflectionTo,
    reflectionText,
    setReflectionText: onReflectionTextChange,
    handleSaveReflection: onSaveReflection,
  } = useStellar();

  const [selectedMonth, setSelectedMonth] = useState(null);

  /* ── Empty state ── */
  if (allCards.length === 0) {
    return (
      <div className="text-center py-24">
        <Folder className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-400 text-lg font-bold mb-2">No cards yet</p>
        <p className="text-gray-400 text-sm">Head to Settings to load sample data, or start logging wins from Today.</p>
      </div>
    );
  }

  /* ── Group cards by month ── */
  const monthGroups = useMemo(() => {
    const groups = {};
    allCards.forEach(card => {
      const date = new Date(card.date);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const label = date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!groups[key]) groups[key] = { label, key, count: 0, cards: [] };
      groups[key].cards.push(card);
      groups[key].count += card.wins.length;
    });
    return Object.values(groups).sort((a, b) => b.key.localeCompare(a.key));
  }, [allCards]);

  /* ── Format date helper ── */
  const fmt = (d) => {
    const dt = new Date(d);
    const today = new Date();
    if (dt.toDateString() === today.toDateString()) return 'Today';
    const y = new Date(today); y.setDate(y.getDate() - 1);
    if (dt.toDateString() === y.toDateString()) return 'Yesterday';
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  /* ══════════════════════════════════════════
     Win Card (used inside columns)
     ══════════════════════════════════════════ */
  const WinCard = ({ win, type }) => {
    const isAddingReflection = addingReflectionTo === `${win.cardId}-${win.winIndex}`;

    return (
      <div className="bg-white rounded-lg p-3 border border-gray-200 shadow-sm hover:shadow-md transition-all">
        {/* Date */}
        <div className="text-[10px] text-gray-400 font-medium mb-1">{fmt(win.date)}</div>

        {/* Win text */}
        <div className="text-sm font-medium text-gray-800 mb-2 leading-snug">{win.text}</div>

        {/* Goal badge (quasars) */}
        {type === 'goal' && win.goal && (
          <div className="bg-blue-50 rounded-lg p-2 mb-2 border border-blue-200">
            <div className="flex items-center gap-1.5">
              <Target className="w-3 h-3 text-blue-500" />
              <span className="text-xs text-blue-700 font-medium">{win.goal.text}</span>
            </div>
            {win.goal.deadline && (
              <div className="text-[10px] text-blue-500 mt-1">
                Due: {new Date(win.goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </div>
            )}
          </div>
        )}

        {/* Reflection content */}
        {win.reflection && (
          <div className="mb-2">
            <p className="text-xs text-blue-600 italic leading-snug">"{win.reflection.text}"</p>
            <div className="flex gap-1 mt-2">
              {[
                { key: 'open', label: 'Open' },
                { key: 'in_progress', label: 'WIP' },
                { key: 'complete', label: 'Done' },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => onUpdateReflectionStatus(win.cardId, win.winIndex, key)}
                  className={`px-2 py-0.5 rounded text-[10px] font-medium transition-all ${
                    win.reflection.status === key
                      ? key === 'complete' ? 'bg-green-100 text-green-700'
                        : key === 'in_progress' ? 'bg-yellow-100 text-yellow-700'
                        : 'bg-gray-200 text-gray-600'
                      : 'bg-gray-50 text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Add Reflection (small wins only) */}
        {type === 'small' && !win.reflection && (
          <>
            {isAddingReflection ? (
              <div className="mt-2">
                <textarea
                  value={reflectionText}
                  onChange={(e) => onReflectionTextChange(e.target.value)}
                  placeholder="Add your reflection..."
                  className="w-full px-2 py-1.5 border border-blue-200 rounded text-xs resize-none focus:outline-none focus:border-blue-400"
                  rows={2}
                />
                <div className="flex gap-1 mt-1">
                  <button
                    onClick={() => onSaveReflection(win.cardId, win.winIndex)}
                    className="px-2 py-1 bg-blue-500 text-white rounded text-[10px] font-medium"
                  >Save</button>
                  <button
                    onClick={() => onAddReflection(null)}
                    className="px-2 py-1 bg-gray-200 text-gray-600 rounded text-[10px]"
                  >Cancel</button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => onAddReflection(`${win.cardId}-${win.winIndex}`)}
                className="text-[10px] text-blue-500 hover:text-blue-700 flex items-center gap-1 mt-1 font-medium"
              >
                <Plus className="w-3 h-3" /> Reflect
              </button>
            )}
          </>
        )}
      </div>
    );
  };

  /* ══════════════════════════════════════════
     MODE A: Archives (no month selected)
     ══════════════════════════════════════════ */
  if (!selectedMonth) {
    return (
      <div className="flex gap-6 min-h-[calc(100vh-220px)]">
        {/* Archives sidebar */}
        <div className="w-72 shrink-0">
          <div className="bg-white/70 backdrop-blur-sm rounded-xl p-4 border border-gray-200/50 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
              <span className="font-bold text-gray-800 text-sm">Archives</span>
              <span className="text-xs text-gray-400 ml-auto">{monthGroups.length} months</span>
            </div>
            <div className="space-y-2">
              {monthGroups.map(group => (
                <button
                  key={group.key}
                  onClick={() => setSelectedMonth(group.key)}
                  className="w-full text-left p-3 bg-white rounded-lg border border-gray-200 hover:border-green-300 hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-2">
                    <Folder className="w-4 h-4 text-gray-400 group-hover:text-green-500 transition-colors" />
                    <span className="font-bold text-gray-800 text-sm group-hover:text-green-600 transition-colors">{group.label}</span>
                  </div>
                  <div className="text-xs text-gray-400 mt-1 ml-6">{group.count} total items</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Empty state placeholder */}
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center opacity-40">
            <FolderOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 font-medium">Select a month to view its board</p>
          </div>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════
     MODE B: Kanban Board (month selected)
     ══════════════════════════════════════════ */
  const monthData = monthGroups.find(g => g.key === selectedMonth);
  const monthCards = monthData ? monthData.cards : [];
  const monthName = monthData?.label?.split(' ')[0] || '';

  // Partition wins into 3 buckets
  const smallWins = [];
  const reflectedWins = [];
  const goalWins = [];

  monthCards.forEach(card => {
    card.wins.forEach((win, idx) => {
      const item = { ...win, date: card.date, cardId: card.id, winIndex: idx };
      if (win.goal) goalWins.push(item);
      else if (win.reflection) reflectedWins.push(item);
      else smallWins.push(item);
    });
  });

  return (
    <div>
      {/* Header bar */}
      <div className="flex items-center gap-4 mb-5">
        <button
          onClick={() => setSelectedMonth(null)}
          className="flex items-center gap-1.5 px-3 py-2 bg-white/70 rounded-lg border border-gray-200 hover:bg-white transition-all text-sm font-medium text-gray-600"
        >
          <ChevronLeft className="w-4 h-4" />
          Archives
        </button>
        <h2 className="text-lg font-bold text-gray-800">{monthData?.label} Board</h2>
        <div className="ml-auto flex gap-3 text-xs text-gray-400">
          <span><span className="font-bold text-green-500">{smallWins.length}</span> wins</span>
          <span><span className="font-bold text-orange-500">{reflectedWins.length}</span> reflected</span>
          <span><span className="font-bold text-blue-500">{goalWins.length}</span> quasars</span>
        </div>
      </div>

      {/* 3-column Trello board */}
      <div className="grid grid-cols-3 gap-4 min-h-[calc(100vh-260px)]">

        {/* ── Column 1: Small Wins (green) ── */}
        <div className="bg-green-50/50 backdrop-blur-sm rounded-xl p-3 border border-green-200/40 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full" />
              <span className="font-bold text-gray-800 text-sm">{monthName} Small Wins</span>
            </div>
            <span className="text-xs text-gray-400 bg-white/70 px-2 py-0.5 rounded-full">{smallWins.length}</span>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1 pr-1 custom-scrollbar">
            {smallWins.map((win, i) => (
              <WinCard key={`s-${win.cardId}-${i}`} win={win} type="small" />
            ))}
            {smallWins.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-12 italic">No small wins this month</p>
            )}
          </div>
        </div>

        {/* ── Column 2: Reflected Wins (orange) ── */}
        <div className="bg-orange-50/50 backdrop-blur-sm rounded-xl p-3 border border-orange-200/40 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-orange-500 rounded-full" />
              <span className="font-bold text-gray-800 text-sm">Stacked Reflected Wins</span>
            </div>
            <span className="text-xs text-gray-400 bg-white/70 px-2 py-0.5 rounded-full">{reflectedWins.length}</span>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1 pr-1 custom-scrollbar">
            {reflectedWins.map((win, i) => (
              <WinCard key={`r-${win.cardId}-${i}`} win={win} type="reflected" />
            ))}
            {reflectedWins.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-12 italic">No reflected wins this month</p>
            )}
          </div>
        </div>

        {/* ── Column 3: Quasars / Goal Wins (blue) ── */}
        <div className="bg-blue-50/50 backdrop-blur-sm rounded-xl p-3 border border-blue-200/40 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse" style={{ boxShadow: '0 0 6px #3b82f6, 0 0 12px rgba(59,130,246,0.3)' }} />
              <span className="font-bold text-gray-800 text-sm">Stacked Quasars</span>
              <span className="text-[10px] text-blue-500 font-medium">(Goal Wins)</span>
            </div>
            <span className="text-xs text-gray-400 bg-white/70 px-2 py-0.5 rounded-full">{goalWins.length}</span>
          </div>
          <div className="space-y-2 overflow-y-auto flex-1 pr-1 custom-scrollbar">
            {goalWins.map((win, i) => (
              <WinCard key={`q-${win.cardId}-${i}`} win={win} type="goal" />
            ))}
            {goalWins.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-12 italic">No goal wins this month</p>
            )}
          </div>
        </div>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
      `}</style>
    </div>
  );
};
