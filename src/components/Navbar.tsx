import React from 'react';
import { ActiveTab } from '../types';
import { Gamepad2, Award, Terminal, Cpu, Sparkles } from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  onOpenBackendModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenBackendModal
}) => {
  return (
    <header id="app-navbar" className="h-16 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-4 sm:px-8 shadow-md sticky top-0 z-40">
      {/* Left: Brand / Title */}
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm">
          <div className="w-4 h-4 bg-slate-900 rounded-full [clip-path:polygon(100%_0,0_50%,100%_100%)]"></div>
        </div>
        <div>
          <h1 className="text-base sm:text-lg font-bold tracking-tight uppercase text-slate-100 flex items-center gap-2">
            PAC-AI <span className="text-slate-500 font-medium text-xs sm:text-sm">Engine v1.0.4</span>
          </h1>
        </div>
      </div>

      {/* Center: Main Web Menu Options (Tester, Player) */}
      <nav id="main-menu-nav" className="flex gap-1 bg-slate-800 p-1 rounded-lg font-sans">
        <button
          id="menu-tester-btn"
          onClick={() => onTabChange('tester')}
          className={`px-5 sm:px-6 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'tester'
              ? 'bg-slate-700 text-yellow-400 shadow-sm'
              : 'bg-transparent text-slate-400 hover:text-white'
          }`}
        >
          Tester
        </button>

        <button
          id="menu-player-btn"
          onClick={() => onTabChange('player')}
          className={`px-5 sm:px-6 py-1.5 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
            activeTab === 'player'
              ? 'bg-slate-700 text-yellow-400 shadow-sm'
              : 'bg-transparent text-slate-400 hover:text-white'
          }`}
        >
          Player
        </button>
      </nav>

      {/* Right: Connection Status & Python IPC Button */}
      <div className="hidden md:flex items-center gap-4">
        <button
          onClick={onOpenBackendModal}
          className="text-right cursor-pointer group"
          title="Click for Python Pygame IPC Guide"
        >
          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold text-right group-hover:text-slate-400 transition-colors">Connection Status</p>
          <p className="text-xs text-emerald-400 font-mono flex items-center justify-end gap-1.5 font-medium">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Localhost:8765
          </p>
        </button>
      </div>
    </header>
  );
};
