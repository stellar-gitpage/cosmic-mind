import React from 'react';
import { Sparkles } from 'lucide-react';
import { formatDate } from '../utils/dateUtils.js';

/**
 * Component to display open reflections as prompts
 */
export const ReflectionPrompt = ({ openReflections }) => {
  if (openReflections.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400/50 rounded-2xl p-8">
      <div className="flex items-center gap-3 mb-4">
        <Sparkles className="w-6 h-6 text-yellow-600" />
        <h3 className="text-xl font-bold text-gray-800">From Your Reflection Map</h3>
      </div>
      <div className="space-y-3">
        {openReflections.slice(0, 3).map((ref, idx) => (
          <div key={idx} className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-yellow-200">
            <div className="text-sm text-gray-500 mb-1">{formatDate(ref.date)}</div>
            <div className="text-base font-bold text-gray-700 mb-2">{ref.win.text}</div>
            <div className="text-sm text-orange-700 italic">💭 {ref.win.reflection.text}</div>
          </div>
        ))}
      </div>
    </div>
  );
};

