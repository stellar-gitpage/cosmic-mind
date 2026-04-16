import React from 'react';
import { getIconComponent } from '../utils/categoryDetection.js';
import { formatDate } from '../utils/dateUtils.js';
import { Trash2, MessageCircle, Dumbbell, Code, Book, Heart, Briefcase, Brain, Palette, Target, Star } from 'lucide-react';

// Icon map for getIconComponent
const iconMap = {
  Dumbbell, Code, Book, Heart, Briefcase, Brain, Palette, Target, Star
};

/**
 * Reusable win card component
 */
export const WinCard = ({ 
  card, 
  onDelete, 
  onAddReflection, 
  onUpdateReflectionStatus,
  addingReflectionTo,
  onReflectionTextChange,
  reflectionText,
  onSaveReflection
}) => {
  return (
    <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-sm p-8 border border-gray-200/50 hover:shadow-md hover:bg-white/80 transition-all group">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-5">
          <span className="text-base font-bold text-gray-500">
            {formatDate(card.date)}
          </span>
          {card.tags && card.tags.length > 0 && (
            <div className="flex gap-2">
              {card.tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="text-sm bg-gray-100 text-gray-600 px-3 py-1 rounded-full font-bold"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        {onDelete && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-3 rounded-lg transition-all"
            title="Delete this card"
          >
            <Trash2 className="w-6 h-6" />
          </button>
        )}
      </div>

      {card.intention && (
        <div className="mb-6 p-4 bg-red-900/5 rounded-lg border border-red-900/20">
          <div className="text-xs font-bold text-red-900 mb-1 uppercase tracking-wide">Reflection</div>
          <div className="text-gray-700 text-sm font-bold">{card.intention}</div>
        </div>
      )}

      <div className="space-y-2">
        <div className="text-xs font-bold text-green-600 mb-2 uppercase tracking-wide">Achieved</div>
        {card.wins.map((win, wIdx) => {
          const IconComponent = getIconComponent(win.icon, iconMap);
          const reflectionKey = `${card.id}-${wIdx}`;
          
          return (
            <div key={wIdx}>
              <div className="text-gray-700 mb-2 flex items-center gap-3 text-base">
                <IconComponent className="w-5 h-5 flex-shrink-0 opacity-60" style={{ color: win.color }} />
                <span className="font-bold">{win.text}</span>
                {win.goal && (
                  <span className="ml-auto px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-bold flex items-center gap-1">
                    <Target className="w-3 h-3" />
                    Goal
                  </span>
                )}
                {!win.reflection && onAddReflection && (
                  <button
                    onClick={() => onAddReflection(reflectionKey)}
                    className="text-gray-400 hover:text-blue-600 transition-colors"
                    title="Add reflection"
                  >
                    <MessageCircle className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {win.goal && (
                <div className="ml-8 mb-3 p-3 bg-purple-50/50 rounded-lg border border-purple-200/30">
                  <div className="text-xs text-purple-700 font-bold">🪐 {win.goal.text}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    Target: {new Date(win.goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                </div>
              )}
              
              {addingReflectionTo === reflectionKey && (
                <div className="mt-3 ml-8 p-4 bg-blue-50/50 rounded-lg border border-blue-200/30">
                  <textarea
                    value={reflectionText}
                    onChange={(e) => onReflectionTextChange(e.target.value)}
                    placeholder="Add your reflection..."
                    className="w-full px-4 py-3 border border-blue-200/50 rounded-lg focus:border-blue-400 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 text-sm transition-all resize-none"
                    rows={2}
                    maxLength={200}
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => onSaveReflection(card.id, wIdx)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        onAddReflection(null);
                        onReflectionTextChange('');
                      }}
                      className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-300 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {win.reflection && (
                <div className="ml-8 mb-3 p-3 bg-blue-50/50 rounded-lg border border-blue-200/30">
                  <div className="text-xs text-blue-700 italic">💭 {win.reflection.text}</div>
                  {onUpdateReflectionStatus && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => onUpdateReflectionStatus(card.id, wIdx, 'in_progress')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          win.reflection.status === 'in_progress'
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-orange-100'
                        }`}
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => onUpdateReflectionStatus(card.id, wIdx, 'complete')}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                          win.reflection.status === 'complete'
                            ? 'bg-black text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-green-100'
                        }`}
                      >
                        Complete
                      </button>
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-1">
                    Status: {win.reflection.status === 'open' ? '🟡 Open' : win.reflection.status === 'in_progress' ? '🟠 In Progress' : '⚫ Complete'}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

