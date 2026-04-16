import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Plus, Calendar, Brain, Orbit, Settings } from 'lucide-react';
import { useStellar } from '../context/StellarContext.jsx';

/**
 * Header component with navigation and stats.
 * Uses React Router NavLink for real URL-based navigation.
 */
export const Header = ({ onTogglePreview }) => {
  const { allCards, handleLoadSampleData } = useStellar();
  const location = useLocation();

  const navItems = [
    { to: '/', icon: Plus, label: 'Today' },
    { to: '/stack', icon: Calendar, label: 'Stack' },
    { to: '/brain', icon: Brain, label: 'My Second Brain', activeClass: 'bg-gradient-to-r from-green-600 to-green-500 text-white shadow-lg border border-green-400' },
    { to: '/galaxy', icon: Orbit, label: 'Galaxy', activeClass: 'bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-lg border border-indigo-400' },
  ];

  return (
    <div className="relative bg-white/40 backdrop-blur-xl border-b border-gray-200/50 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-9 py-9">
        <div className="flex items-center justify-between mb-9">
          <div>
            <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Daily Wins</h1>
            <p className="text-base text-gray-500 mt-1 font-bold">every small win has a purpose</p>
          </div>
          <div className="text-right">
            <div className="text-4xl font-bold text-gray-700">{allCards.length}</div>
            <div className="text-base text-gray-400 font-bold">cards</div>
          </div>
        </div>

        <div className="flex gap-3">
          {navItems.map(({ to, icon: Icon, label, activeClass }) => {
            const isActive = location.pathname === to;
            const defaultActiveClass = 'bg-gray-800 text-white shadow-sm';
            const inactiveClass = 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50';

            return (
              <NavLink
                key={to}
                to={to}
                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-medium text-base transition-all ${
                  isActive ? (activeClass || defaultActiveClass) : inactiveClass
                }`}
              >
                <Icon className="w-6 h-6" />
                {label}
              </NavLink>
            );
          })}

          {import.meta.env.DEV && (
            <button
              onClick={onTogglePreview}
              className="ml-3 px-4 py-3 rounded-xl font-medium text-base bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all"
            >
              Preview
            </button>
          )}
          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `ml-auto flex items-center gap-2 px-4 py-3 rounded-xl font-medium text-base transition-all ${
                isActive ? 'bg-gray-800 text-white' : 'bg-white/60 text-gray-600 hover:bg-white/80 border border-gray-200/50'
              }`
            }
          >
            <Settings className="w-5 h-5" />
          </NavLink>
        </div>
      </div>
    </div>
  );
};
