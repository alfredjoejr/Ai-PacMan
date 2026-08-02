import React from 'react';
import { Terminal, Cpu, Monitor, Maximize2, Minus, X, RefreshCw } from 'lucide-react';

interface PygameHeaderProps {
  fps: number;
  aiRunning: boolean;
  modelName: string;
  gameSpeed: number;
  resolution?: string;
  onResetGame?: () => void;
}

export const PygameHeader: React.FC<PygameHeaderProps> = ({
  fps,
  aiRunning,
  modelName,
  gameSpeed,
  resolution = "760x840",
  onResetGame
}) => {
  return (
    <div id="pygame-window-header" className="bg-slate-900 border-b border-slate-700/80 rounded-t-xl px-4 py-2.5 flex items-center justify-between text-xs select-none shadow-md">
      {/* Left: Window title and icons */}
      <div className="flex items-center space-x-3">
        <div className="flex items-center space-x-1.5 mr-1">
          <span className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 inline-block cursor-pointer transition-colors" title="Close Pygame Window" />
          <span className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 inline-block cursor-pointer transition-colors" title="Minimize" />
          <span className="w-3 h-3 rounded-full bg-emerald-500/80 hover:bg-emerald-500 inline-block cursor-pointer transition-colors" title="Maximize" />
        </div>

        <div className="flex items-center space-x-2 text-slate-200 font-mono font-medium">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span>pygame.display :: [Pacman_Env_v2]</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 text-[11px] font-normal">{resolution} @ {fps}FPS</span>
        </div>
      </div>

      {/* Middle: AI Status & Model badge */}
      <div className="hidden md:flex items-center space-x-2.5">
        <div className={`px-2.5 py-1 rounded-full text-[11px] font-mono flex items-center space-x-1.5 border ${
          aiRunning 
            ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-400 animate-pulse' 
            : 'bg-slate-800 border-slate-700 text-slate-400'
        }`}>
          <Cpu className={`w-3.5 h-3.5 ${aiRunning ? 'text-emerald-400' : 'text-slate-500'}`} />
          <span>AI AGENT: {aiRunning ? 'ACTIVE' : 'STANDBY'}</span>
        </div>

        <div className="px-2 py-1 bg-slate-800/90 rounded border border-slate-700/60 text-slate-300 font-mono text-[11px]">
          MODEL: <span className="text-yellow-400 font-semibold">{modelName.toUpperCase()}</span>
        </div>

        <div className="px-2 py-1 bg-slate-800/90 rounded border border-slate-700/60 text-slate-300 font-mono text-[11px]">
          SPEED: <span className="text-cyan-400 font-semibold">{gameSpeed}x</span>
        </div>
      </div>

      {/* Right: Reset & Controls */}
      <div className="flex items-center space-x-2">
        {onResetGame && (
          <button
            id="pygame-reset-btn"
            onClick={onResetGame}
            className="flex items-center space-x-1 text-slate-400 hover:text-white px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 transition-colors border border-slate-700/80 cursor-pointer"
            title="Reset Game Surface (pygame.event.post)"
          >
            <RefreshCw className="w-3 h-3" />
            <span className="font-mono text-[11px]">RESET</span>
          </button>
        )}
        
        <div className="hidden sm:flex items-center space-x-1 text-slate-500 pl-1 border-l border-slate-800">
          <Monitor className="w-3.5 h-3.5 text-slate-400" />
          <span className="font-mono text-[10px] text-slate-400">SDL2 / OpenGL</span>
        </div>
      </div>
    </div>
  );
};
