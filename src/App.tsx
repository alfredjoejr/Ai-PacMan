import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { PlayerView } from './components/PlayerView';
import { TesterView } from './components/TesterView';
import { BackendBridgeModal } from './components/BackendBridgeModal';
import { ActiveTab } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('player');
  const [isBackendModalOpen, setIsBackendModalOpen] = useState<boolean>(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-yellow-500 selection:text-black">
      {/* Top Navbar with Tester & Player main web menu options */}
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenBackendModal={() => setIsBackendModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 py-6 px-2 sm:px-4">
        {activeTab === 'player' && <PlayerView />}
        {activeTab === 'tester' && <TesterView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/60 py-4 px-4 text-center font-mono text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>PAC-MAN AI STUDIO • PYGAME & PYTORCH INTEGRATION SUITE</span>
          <div className="flex items-center space-x-3 text-[11px]">
            <button
              onClick={() => setIsBackendModalOpen(true)}
              className="hover:text-yellow-400 transition-colors cursor-pointer"
            >
              PYTHON IPC GUIDE
            </button>
            <span>•</span>
            <span className="text-emerald-400">STATUS: FRONTEND READY</span>
          </div>
        </div>
      </footer>

      {/* Python Backend Setup Modal */}
      <BackendBridgeModal
        isOpen={isBackendModalOpen}
        onClose={() => setIsBackendModalOpen(false)}
      />
    </div>
  );
}
