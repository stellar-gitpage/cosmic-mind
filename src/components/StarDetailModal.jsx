import React from 'react';
import { X, Sparkles, Target } from 'lucide-react';
import { formatDate } from '../utils/dateUtils.js';

/**
 * Modal component for displaying star details and connections
 */
export const StarDetailModal = ({ selectedStar, categoryStars, onClose, onStarClick }) => {
  if (!selectedStar) return null;

  const connectedStars = categoryStars[selectedStar.category]
    ?.filter(star => !(star.cardId === selectedStar.cardId && star.winIdx === selectedStar.winIdx)) || [];

  return (
    <div 
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-8"
      onClick={onClose}
    >
      <div 
        className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-2xl p-8 max-w-2xl w-full border-2 border-green-500/40 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-4 h-4 rounded-full"
              style={{ 
                backgroundColor: selectedStar.hasReflection ? '#f97316' : '#22c55e',
                boxShadow: `0 0 12px ${selectedStar.hasReflection ? 'rgba(249, 115, 22, 0.8)' : 'rgba(34, 197, 94, 0.8)'}`
              }}
            />
            <span className="text-sm text-slate-400 font-bold">{formatDate(selectedStar.cardDate)}</span>
            <span className="px-3 py-1 bg-orange-500/20 text-orange-400 rounded-full text-xs font-bold">
              {selectedStar.category}
            </span>
          </div>
          <h3 className="text-2xl font-bold text-green-400 mb-2">{selectedStar.win.text}</h3>
          
          {selectedStar.win.goal && (
            <div className="mt-4 p-4 bg-purple-500/10 rounded-lg border border-purple-500/30">
              <div className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-wide flex items-center gap-2">
                <Target className="w-4 h-4" />
                Goal
              </div>
              <p className="text-slate-200 text-base font-bold">{selectedStar.win.goal.text}</p>
              <div className="mt-2 text-xs text-slate-400">
                Target: {new Date(selectedStar.win.goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              </div>
            </div>
          )}
          
          {selectedStar.win.reflection && (
            <div className="mt-4 p-4 bg-orange-500/10 rounded-lg border border-orange-500/30">
              <div className="text-xs font-bold text-orange-400 mb-2 uppercase tracking-wide">Reflection</div>
              <p className="text-slate-300 text-sm italic">{selectedStar.win.reflection.text}</p>
              <div className="mt-2 text-xs text-slate-500">
                Status: {selectedStar.win.reflection.status === 'open' ? '🟡 Open' : 
                         selectedStar.win.reflection.status === 'in_progress' ? '🟠 In Progress' : 
                         '⚫ Complete'}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-700 pt-6">
          <h4 className="text-lg font-bold text-slate-300 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-green-400" />
            Connected Knowledge ({connectedStars.length} links)
          </h4>
          
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {connectedStars.map((connectedStar, idx) => {
              const daysDiff = Math.abs(connectedStar.cardIdx - selectedStar.cardIdx);
              const isRecent = daysDiff <= 2;
              
              return (
                <div 
                  key={idx}
                  className="relative pl-8 p-3 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:border-green-500/50 transition-all cursor-pointer group"
                  onClick={() => onStarClick(connectedStar)}
                >
                  <div className="absolute left-3 top-0 bottom-0 w-px bg-gradient-to-b from-green-500/50 to-transparent" />
                  <div className="absolute left-3 top-6 w-4 h-px bg-green-500/50" />
                  
                  <div 
                    className="absolute left-1 top-5 w-2 h-2 rounded-full"
                    style={{ 
                      backgroundColor: connectedStar.hasReflection ? '#f97316' : '#22c55e',
                      boxShadow: `0 0 6px ${connectedStar.hasReflection ? 'rgba(249, 115, 22, 0.8)' : 'rgba(34, 197, 94, 0.8)'}`
                    }}
                  />

                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="text-sm text-slate-300 font-bold group-hover:text-green-400 transition-colors">
                        {connectedStar.win.text}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{formatDate(connectedStar.cardDate)}</span>
                        {isRecent && (
                          <span className="px-2 py-0.5 bg-green-500/20 text-green-400 rounded-full text-xs font-bold">
                            Recent
                          </span>
                        )}
                        {connectedStar.hasReflection && (
                          <span className="px-2 py-0.5 bg-orange-500/20 text-orange-400 rounded-full text-xs font-bold">
                            Reflected
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-col items-end">
                      <div className="text-xs text-slate-500">{daysDiff === 0 ? 'Same day' : `${daysDiff}d ago`}</div>
                      {daysDiff >= 3 && (
                        <div className="mt-1 text-xs text-orange-400 flex items-center gap-1">
                          <svg width="16" height="16" viewBox="0 0 16 16">
                            <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.6"/>
                          </svg>
                          Wormhole
                        </div>
                      )}
                    </div>
                  </div>

                  {connectedStar.win.reflection && (
                    <div className="mt-2 text-xs text-slate-400 italic pl-0">
                      💭 {connectedStar.win.reflection.text.slice(0, 60)}...
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {connectedStars.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">
              <Sparkles className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p>This is your first win in <span className="text-green-400 font-bold">{selectedStar.category}</span></p>
              <p className="text-xs mt-1">Keep adding to build connections!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

