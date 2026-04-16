import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StellarProvider, useStellar } from './context/StellarContext.jsx';
import { Header } from './components/Header.jsx';
import { TodayView } from './components/TodayView.jsx';
import { StackView } from './components/StackView.jsx';
import { ConstellationView } from './components/ConstellationView.jsx';
import { DevMobilePreview } from './components/DevMobilePreview.jsx';
import { SettingsView } from './components/SettingsView.jsx';
import { GalaxyView } from './components/GalaxyView.jsx';

/**
 * Inner app layout that consumes context and renders routes.
 */
function AppLayout() {
  const { isLoading, showPreview, setShowPreview } = useStellar();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-gray-400 text-lg font-bold">Loading...</div>
      </div>
    );
  }

  return (
    <>
      <DevMobilePreview visible={showPreview} fullScreen />

      {!showPreview && (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-stone-50 to-slate-50 relative overflow-hidden">
          {/* Background decorative elements */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-20 right-20 w-96 h-96 bg-green-100/30 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 left-20 w-[36rem] h-[36rem] bg-blue-100/20 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/3 w-[27rem] h-[27rem] bg-purple-100/20 rounded-full blur-3xl"></div>

            <svg className="absolute inset-0 w-full h-full opacity-[0.03]">
              <defs>
                <pattern id="grid" width="60" height="60" patternUnits="userSpaceOnUse">
                  <path d="M 60 0 L 0 0 0 60" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
            </svg>
          </div>

          <Header onTogglePreview={() => setShowPreview(s => !s)} />

          <div className="relative max-w-5xl mx-auto px-9 py-12">
            <Routes>
              <Route path="/" element={<TodayView />} />
              <Route path="/stack" element={<StackView />} />
              <Route path="/brain" element={<ConstellationView />} />
              <Route path="/galaxy" element={<GalaxyView />} />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * Root App component - wraps everything in providers.
 */
function App() {
  return (
    <HashRouter>
      <StellarProvider>
        <AppLayout />
      </StellarProvider>
    </HashRouter>
  );
}

export default App;
