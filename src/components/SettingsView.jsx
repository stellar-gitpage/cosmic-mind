import React, { useRef, useState } from 'react';
import { Download, Upload, Trash2, Database, Zap, Sliders, Beaker, Sparkles } from 'lucide-react';
import { exportData, importData } from '../utils/storage.js';
import { useStellar } from '../context/StellarContext.jsx';

/**
 * Settings view with data backup/restore and rich Dev Tools panel.
 */
export const SettingsView = () => {
  const { allCards, refreshCards, handleLoadSampleData, bulkGenerate, clearAllData } = useStellar();
  const fileInputRef = useRef(null);
  const [importStatus, setImportStatus] = useState(null);
  const [genStatus, setGenStatus] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Dev Tools sliders
  const [days, setDays] = useState(30);
  const [winsPerDay, setWinsPerDay] = useState(3);
  const [reflectionRate, setReflectionRate] = useState(30); // percentage
  const [goalRate, setGoalRate] = useState(10); // percentage

  const handleExport = async () => {
    try {
      const json = await exportData();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `stellar-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Export failed: ' + error.message);
    }
  };

  const handleImport = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = await importData(text);
      await refreshCards();
      setImportStatus(`Successfully imported ${count} cards!`);
      setTimeout(() => setImportStatus(null), 3000);
    } catch (error) {
      alert('Import failed: ' + error.message);
    }
    event.target.value = '';
  };

  const handleClearAll = async () => {
    if (!confirm('This will delete ALL your data permanently. Are you absolutely sure?')) return;
    if (!confirm('Last chance — this cannot be undone. Continue?')) return;
    await clearAllData();
  };

  const handleQuickGenerate = async (preset) => {
    setIsGenerating(true);
    setGenStatus(null);
    try {
      const options = {
        light: { days: 7, winsPerDay: 2, reflectionRate: 0.2, goalRate: 0.05 },
        medium: { days: 30, winsPerDay: 3, reflectionRate: 0.3, goalRate: 0.1 },
        heavy: { days: 90, winsPerDay: 4, reflectionRate: 0.4, goalRate: 0.15 },
      }[preset];
      const count = await bulkGenerate({ ...options, seed: Date.now() });
      setGenStatus(`Generated ${count} cards (${preset})`);
      setTimeout(() => setGenStatus(null), 4000);
    } catch (error) {
      alert('Generation failed: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCustomGenerate = async () => {
    setIsGenerating(true);
    setGenStatus(null);
    try {
      const count = await bulkGenerate({
        days,
        winsPerDay,
        reflectionRate: reflectionRate / 100,
        goalRate: goalRate / 100,
        seed: Date.now(),
      });
      setGenStatus(`Generated ${count} cards (custom)`);
      setTimeout(() => setGenStatus(null), 4000);
    } catch (error) {
      alert('Generation failed: ' + error.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const totalWins = allCards.reduce((sum, card) => sum + card.wins.length, 0);
  const totalReflections = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.reflection).length, 0);
  const totalGoals = allCards.reduce((sum, card) => sum + card.wins.filter(w => w.goal).length, 0);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Settings</h2>
        <p className="text-base text-gray-500 font-bold">Manage your data and preferences</p>
      </div>

      {/* Stats Overview */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm p-8 border border-gray-200/50">
        <h3 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
          <Database className="w-5 h-5" />
          Your Data
        </h3>
        <div className="grid grid-cols-4 gap-4 text-center">
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-gray-800">{allCards.length}</div>
            <div className="text-xs text-gray-500 font-bold">Cards</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-green-600">{totalWins}</div>
            <div className="text-xs text-gray-500 font-bold">Wins</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-orange-600">{totalReflections}</div>
            <div className="text-xs text-gray-500 font-bold">Reflections</div>
          </div>
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="text-2xl font-bold text-purple-600">{totalGoals}</div>
            <div className="text-xs text-gray-500 font-bold">Goals</div>
          </div>
        </div>
      </div>

      {/* Backup / Restore */}
      <div className="bg-white/60 backdrop-blur-sm rounded-2xl shadow-sm p-8 border border-gray-200/50">
        <h3 className="font-bold text-gray-700 mb-4">Backup & Restore</h3>
        <div className="flex gap-4">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition-all"
          >
            <Download className="w-5 h-5" />
            Export Backup
          </button>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-all"
          >
            <Upload className="w-5 h-5" />
            Import Backup
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
        {importStatus && (
          <div className="mt-3 text-green-600 font-bold text-sm">{importStatus}</div>
        )}
      </div>

      {/* ═══════════════════════════════════════
          DEV TOOLS PANEL
         ═══════════════════════════════════════ */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl shadow-lg p-8 border border-gray-700">
        <h3 className="font-bold text-white mb-6 flex items-center gap-2 text-lg">
          <Beaker className="w-5 h-5 text-purple-400" />
          Dev Tools
          <span className="text-xs text-purple-400 bg-purple-900/50 px-2 py-0.5 rounded-full ml-2">Laboratory</span>
        </h3>

        {/* Quick Generators */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span className="text-sm font-bold text-gray-300">Quick Generate</span>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleQuickGenerate('light')}
              disabled={isGenerating}
              className="px-4 py-2.5 bg-green-600/20 text-green-400 border border-green-600/40 rounded-lg text-sm font-medium hover:bg-green-600/30 transition-all disabled:opacity-50"
            >
              Light (7 days)
            </button>
            <button
              onClick={() => handleQuickGenerate('medium')}
              disabled={isGenerating}
              className="px-4 py-2.5 bg-blue-600/20 text-blue-400 border border-blue-600/40 rounded-lg text-sm font-medium hover:bg-blue-600/30 transition-all disabled:opacity-50"
            >
              Medium (30 days)
            </button>
            <button
              onClick={() => handleQuickGenerate('heavy')}
              disabled={isGenerating}
              className="px-4 py-2.5 bg-purple-600/20 text-purple-400 border border-purple-600/40 rounded-lg text-sm font-medium hover:bg-purple-600/30 transition-all disabled:opacity-50"
            >
              Heavy (90 days)
            </button>
            <button
              onClick={handleLoadSampleData}
              disabled={isGenerating}
              className="px-4 py-2.5 bg-orange-600/20 text-orange-400 border border-orange-600/40 rounded-lg text-sm font-medium hover:bg-orange-600/30 transition-all disabled:opacity-50"
            >
              Story Data
            </button>
          </div>
        </div>

        {/* Custom Generator Sliders */}
        <div className="mb-6 bg-gray-800/60 rounded-xl p-5 border border-gray-700/50">
          <div className="flex items-center gap-2 mb-4">
            <Sliders className="w-4 h-4 text-cyan-400" />
            <span className="text-sm font-bold text-gray-300">Custom Generator</span>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-4">
            {/* Days slider */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-gray-400">Days</label>
                <span className="text-xs font-mono text-cyan-400">{days}</span>
              </div>
              <input
                type="range" min="1" max="180" value={days}
                onChange={e => setDays(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                <span>1</span><span>180</span>
              </div>
            </div>

            {/* Wins per day slider */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-gray-400">Wins / Day</label>
                <span className="text-xs font-mono text-cyan-400">{winsPerDay}</span>
              </div>
              <input
                type="range" min="1" max="8" value={winsPerDay}
                onChange={e => setWinsPerDay(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                <span>1</span><span>8</span>
              </div>
            </div>

            {/* Reflection rate slider */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-gray-400">Reflection Rate</label>
                <span className="text-xs font-mono text-orange-400">{reflectionRate}%</span>
              </div>
              <input
                type="range" min="0" max="100" value={reflectionRate}
                onChange={e => setReflectionRate(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                <span>0%</span><span>100%</span>
              </div>
            </div>

            {/* Goal rate slider */}
            <div>
              <div className="flex justify-between mb-1">
                <label className="text-xs text-gray-400">Goal Rate (Quasars)</label>
                <span className="text-xs font-mono text-blue-400">{goalRate}%</span>
              </div>
              <input
                type="range" min="0" max="100" value={goalRate}
                onChange={e => setGoalRate(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
              />
              <div className="flex justify-between text-[10px] text-gray-600 mt-0.5">
                <span>0%</span><span>100%</span>
              </div>
            </div>
          </div>

          {/* Estimated output */}
          <div className="mt-4 flex items-center justify-between">
            <div className="text-xs text-gray-500">
              Est. ~{Math.round(days * 0.8)} cards, ~{Math.round(days * 0.8 * winsPerDay)} wins,
              ~{Math.round(days * 0.8 * winsPerDay * reflectionRate / 100)} reflections,
              ~{Math.round(days * 0.8 * winsPerDay * goalRate / 100)} goals
            </div>
            <button
              onClick={handleCustomGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-lg text-sm font-bold hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-900/30 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              Generate
            </button>
          </div>
        </div>

        {/* Status & Danger Zone */}
        <div className="flex items-center justify-between">
          <div>
            {genStatus && (
              <div className="text-green-400 font-bold text-sm flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                {genStatus}
              </div>
            )}
            {isGenerating && (
              <div className="text-cyan-400 text-sm animate-pulse">Generating...</div>
            )}
          </div>
          <button
            onClick={handleClearAll}
            className="flex items-center gap-2 px-4 py-2 bg-red-900/30 text-red-400 border border-red-800/50 rounded-lg text-sm font-medium hover:bg-red-900/50 transition-all"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </button>
        </div>
      </div>
    </div>
  );
};
