import React from 'react';
import { useNavigate } from 'react-router-dom';
import { getIconComponent } from '../utils/categoryDetection.js';
import { formatDate } from '../utils/dateUtils.js';
import { Trash2, MessageCircle, Dumbbell, Code, Book, Heart, Briefcase, Brain, Palette, Target, Star } from 'lucide-react';
import { useStellar } from '../context/StellarContext.jsx';
import { ReflectionPrompt } from './ReflectionPrompt.jsx';

const iconMap = { Dumbbell, Code, Book, Heart, Briefcase, Brain, Palette, Target, Star };

/**
 * Today's view component for entering wins and reflections.
 * Now reads all state from StellarContext instead of props.
 */
export const TodayView = () => {
  const {
    currentWins, setCurrentWins,
    dailyIntention, setDailyIntention,
    handleSaveCard,
    todayCard,
    handleDeleteCard,
    openReflections,
    handleAddReflection,
    handleUpdateReflectionStatus,
    addingReflectionTo, setAddingReflectionTo,
    reflectionText, setReflectionText,
    handleSaveReflection,
    handleAddGoal,
    addingGoalTo, setAddingGoalTo,
    goalText, setGoalText,
    goalDeadline, setGoalDeadline,
  } = useStellar();

  const navigate = useNavigate();

  const onSaveCard = async () => {
    await handleSaveCard();
    navigate('/stack');
  };

  return (
    <div className="space-y-9">
      <ReflectionPrompt openReflections={openReflections} />

      {/* Win Entry Form */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm p-12 border border-gray-200/50 hover:shadow-md transition-all">
        <div className="mb-9">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Your wins today</h2>
          <p className="text-base text-gray-500 font-bold">What did you actually accomplish?</p>
        </div>

        {currentWins.map((win, idx) => (
          <div key={idx} className="mb-5">
            <input
              type="text"
              value={win}
              onChange={(e) => {
                const newWins = [...currentWins];
                newWins[idx] = e.target.value;
                setCurrentWins(newWins);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && win.trim()) {
                  setCurrentWins([...currentWins, '']);
                }
              }}
              placeholder=""
              className="w-full px-6 py-5 border border-gray-200/50 rounded-xl focus:border-gray-400 focus:outline-none text-gray-700 placeholder-gray-300 bg-white/50 backdrop-blur-sm text-base transition-all"
              maxLength={100}
            />
          </div>
        ))}

        <div className="flex gap-3 mt-9 mb-8">
          <button
            onClick={onSaveCard}
            disabled={currentWins.filter(w => w.trim()).length === 0}
            className="flex-1 bg-gray-800 text-white px-8 py-4 rounded-xl font-medium text-base hover:bg-gray-900 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
          >
            Stack Card
          </button>
          {currentWins.length < 5 && (
            <button
              onClick={() => setCurrentWins([...currentWins, ''])}
              className="px-8 py-4 border border-gray-300 text-gray-700 rounded-xl font-medium text-base hover:bg-white/80 transition-all"
            >
              + Add
            </button>
          )}
        </div>

        <div className="border-t border-gray-200/50 pt-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Reflection</h2>
            <p className="text-base text-gray-500 font-bold">What did you aim to accomplish?</p>
          </div>
          <div className="p-6 bg-red-900/5 rounded-xl border border-red-900/20">
            <textarea
              value={dailyIntention}
              onChange={(e) => setDailyIntention(e.target.value)}
              placeholder="Complete 5 chapters of quantum mechanics..."
              className="w-full px-6 py-5 border border-red-900/20 rounded-xl focus:border-red-900/40 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 backdrop-blur-sm text-base transition-all resize-none"
              rows={3}
              maxLength={200}
            />
          </div>
        </div>
      </div>

      {/* Today's Card Display */}
      {todayCard && (
        <div className="bg-white/60 backdrop-blur-sm border border-gray-200/50 rounded-2xl p-12">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold text-gray-800 flex items-center gap-3 text-2xl">Today's Card</h3>
            <button
              onClick={() => handleDeleteCard(todayCard.id)}
              className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-3 rounded-lg transition-all"
              title="Delete"
            >
              <Trash2 className="w-6 h-6" />
            </button>
          </div>

          <div className="mb-8">
            <div className="text-sm font-bold text-green-600 mb-4 uppercase tracking-wide">Achievements</div>
            {todayCard.wins.map((win, idx) => {
              const IconComponent = getIconComponent(win.icon, iconMap);
              const reflectionKey = `${todayCard.id}-${idx}`;

              return (
                <div key={idx} className="mb-4">
                  <div className="flex items-center gap-3">
                    <IconComponent className="w-5 h-5 flex-shrink-0" style={{ color: win.color }} />
                    <span className="font-bold text-gray-700 flex-1">{win.text}</span>
                    <div className="flex gap-2">
                      {!win.reflection && (
                        <button onClick={() => setAddingReflectionTo(reflectionKey)} className="text-gray-400 hover:text-blue-600 transition-colors" title="Add reflection">
                          <MessageCircle className="w-5 h-5" />
                        </button>
                      )}
                      {!win.goal && (
                        <button onClick={() => setAddingGoalTo(reflectionKey)} className="text-gray-400 hover:text-purple-600 transition-colors" title="Add goal">
                          <Target className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {win.goal && (
                    <div className="mt-3 ml-8 p-4 bg-purple-50/50 rounded-lg border border-purple-200/30">
                      <div className="text-xs font-bold text-purple-400 mb-2 uppercase tracking-wide">Goal</div>
                      <p className="text-purple-700 text-sm font-bold">{win.goal.text}</p>
                      <div className="mt-2 text-xs text-purple-600">
                        Target: {new Date(win.goal.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  )}

                  {addingGoalTo === reflectionKey && (
                    <div className="mt-3 ml-8 p-4 bg-purple-50/50 rounded-lg border border-purple-200/30">
                      <div className="text-xs font-bold text-purple-600 mb-2">What's the bigger goal?</div>
                      <textarea value={goalText} onChange={(e) => setGoalText(e.target.value)} placeholder="successfully run first app prototype in 30 days" className="w-full px-4 py-3 border border-purple-200/50 rounded-lg focus:border-purple-400 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 text-sm transition-all resize-none mb-2" rows={2} maxLength={200} />
                      <div className="mb-3">
                        <label className="text-xs text-gray-600 block mb-1">Deadline (optional)</label>
                        <input type="date" value={goalDeadline} onChange={(e) => setGoalDeadline(e.target.value)} className="w-full px-4 py-2 border border-purple-200/50 rounded-lg focus:border-purple-400 focus:outline-none text-gray-700 bg-white/70 text-sm" />
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { handleAddGoal(todayCard.id, idx); }} className="px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-bold hover:bg-purple-700 transition-all">Add Goal</button>
                        <button onClick={() => { setAddingGoalTo(null); setGoalText(''); setGoalDeadline(''); }} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-300 transition-all">Cancel</button>
                      </div>
                    </div>
                  )}

                  {addingReflectionTo === reflectionKey && (
                    <div className="mt-3 ml-8 p-4 bg-blue-50/50 rounded-lg border border-blue-200/30">
                      <textarea value={reflectionText} onChange={(e) => setReflectionText(e.target.value)} placeholder="Add your reflection..." className="w-full px-4 py-3 border border-blue-200/50 rounded-lg focus:border-blue-400 focus:outline-none text-gray-700 placeholder-gray-400 bg-white/70 text-sm transition-all resize-none" rows={2} maxLength={200} />
                      <div className="flex gap-2 mt-2">
                        <button onClick={() => { handleSaveReflection(todayCard.id, idx); }} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-all">Save</button>
                        <button onClick={() => { setAddingReflectionTo(null); setReflectionText(''); }} className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-300 transition-all">Cancel</button>
                      </div>
                    </div>
                  )}

                  {win.reflection && (
                    <div className="mt-3 ml-8 p-4 bg-blue-50/50 rounded-lg border border-blue-200/30">
                      <div className="text-sm text-blue-700 italic mb-2">{win.reflection.text}</div>
                      <div className="flex gap-2">
                        <button onClick={() => handleUpdateReflectionStatus(todayCard.id, idx, 'in_progress')} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${win.reflection.status === 'in_progress' ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-700 hover:bg-orange-100'}`}>In Progress</button>
                        <button onClick={() => handleUpdateReflectionStatus(todayCard.id, idx, 'complete')} className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${win.reflection.status === 'complete' ? 'bg-black text-white' : 'bg-gray-200 text-gray-700 hover:bg-green-100'}`}>Complete</button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {todayCard.intention && (
            <div className="mb-8 p-6 bg-red-900/5 rounded-xl border border-red-900/20">
              <div className="text-sm font-bold text-red-900 mb-2 uppercase tracking-wide">Reflection</div>
              <div className="text-gray-700 font-bold">{todayCard.intention}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
