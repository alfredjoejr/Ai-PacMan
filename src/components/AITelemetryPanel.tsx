import React from 'react';
import { AITelemetry, AIModelType, GhostState } from '../types';
import { Cpu, Zap, Activity, ShieldAlert, Eye, Volume2, VolumeX, BarChart2, Flame, Sliders } from 'lucide-react';
import { soundFx } from '../utils/audioSynth';

interface AITelemetryPanelProps {
  telemetry: AITelemetry;
  ghosts: GhostState[];
  modelOptions: { id: AIModelType; name: string; architecture: string }[];
  onModelChange: (model: AIModelType) => void;
  onGameSpeedChange: (speed: number) => void;
  onEpsilonChange: (eps: number) => void;
  showRays: boolean;
  setShowRays: (v: boolean) => void;
  showHeatmap: boolean;
  setShowHeatmap: (v: boolean) => void;
  soundMuted: boolean;
  setSoundMuted: (v: boolean) => void;
}

export const AITelemetryPanel: React.FC<AITelemetryPanelProps> = ({
  telemetry,
  ghosts,
  modelOptions,
  onModelChange,
  onGameSpeedChange,
  onEpsilonChange,
  showRays,
  setShowRays,
  showHeatmap,
  setShowHeatmap,
  soundMuted,
  setSoundMuted
}) => {
  const { qValues, currentAction, stepCount, totalReward, currentReward, decisionTimeMs, isRunning, selectedModel, gameSpeed, explorationRate } = telemetry;

  const handleMuteToggle = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    soundFx.setMuted(next);
  };

  return (
    <div id="ai-telemetry-panel" className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col space-y-4 text-slate-200 shadow-xl h-full font-sans">
      {/* 1. Header & Model Selection */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-sm text-slate-100 flex items-center gap-1.5">
              AI Decision Matrix
              {isRunning && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block" />}
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">PyTorch / TensorFlow IPC Stream</p>
          </div>
        </div>

        <button
          onClick={handleMuteToggle}
          className={`p-2 rounded-lg border transition-colors ${
            soundMuted 
              ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white' 
              : 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/20'
          }`}
          title={soundMuted ? 'Unmute Sound FX' : 'Mute Sound FX'}
        >
          {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* 2. Model Selection Dropdown */}
      <div className="space-y-1.5">
        <label className="text-xs font-mono text-slate-400 flex items-center justify-between">
          <span>NEURAL NETWORK MODEL</span>
          <span className="text-emerald-400 text-[10px]">INFERENCE: {decisionTimeMs}ms</span>
        </label>
        <select
          id="ai-model-selector"
          value={selectedModel}
          onChange={(e) => onModelChange(e.target.value as AIModelType)}
          className="w-full bg-slate-950 border border-slate-700/80 rounded-lg px-3 py-2 text-xs font-mono text-yellow-400 focus:outline-none focus:border-yellow-500 cursor-pointer"
        >
          {modelOptions.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.architecture})
            </option>
          ))}
        </select>
      </div>

      {/* 3. Action Q-Values Distribution Bars */}
      <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-slate-300 flex items-center gap-1">
            <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
            Q-VALUE PROBABILITIES
          </span>
          <span className="text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/30">
            ACTION: {currentAction}
          </span>
        </div>

        {(['UP', 'RIGHT', 'DOWN', 'LEFT'] as const).map((dir) => {
          const val = qValues[dir] || 0;
          const pct = Math.round(val * 100);
          const isChosen = currentAction === dir;

          return (
            <div key={dir} className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className={isChosen ? 'text-yellow-400 font-bold' : 'text-slate-400'}>
                  {dir} {isChosen && '◀ ACTIVE'}
                </span>
                <span className={isChosen ? 'text-emerald-400 font-bold' : 'text-slate-400'}>
                  {pct}% ({val.toFixed(3)})
                </span>
              </div>
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-150 rounded-full ${
                    isChosen 
                      ? 'bg-gradient-to-r from-emerald-500 to-yellow-400 shadow-[0_0_8px_rgba(16,185,129,0.5)]' 
                      : 'bg-slate-700'
                  }`}
                  style={{ width: `${Math.max(3, pct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Live Agent Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs font-mono">
        <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <span className="text-slate-400 text-[10px] block">TOTAL REWARD</span>
          <div className="text-emerald-400 font-bold text-base flex items-center gap-1">
            <Zap className="w-4 h-4 text-emerald-400" />
            +{totalReward}
          </div>
          <span className="text-[10px] text-slate-500">Last step: {currentReward >= 0 ? `+${currentReward}` : currentReward}</span>
        </div>

        <div className="bg-slate-950/80 p-2.5 rounded-lg border border-slate-800/80 space-y-1">
          <span className="text-slate-400 text-[10px] block">ENV STEPS</span>
          <div className="text-cyan-400 font-bold text-base flex items-center gap-1">
            <Activity className="w-4 h-4 text-cyan-400" />
            {stepCount}
          </div>
          <span className="text-[10px] text-slate-500">Ticks elapsed</span>
        </div>
      </div>

      {/* 5. Ghost Distance Radar */}
      <div className="bg-slate-950/80 p-3 rounded-lg border border-slate-800/80 space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span className="flex items-center gap-1">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            GHOST THREAT RADAR
          </span>
          <span className="text-[10px] text-slate-500">Dist to Pacman</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {ghosts.map((g) => {
            const isDanger = g.distanceToPacman <= 3 && !g.scared;
            return (
              <div
                key={g.id}
                className={`flex items-center justify-between px-2 py-1.5 rounded border text-[11px] font-mono ${
                  isDanger 
                    ? 'bg-red-950/60 border-red-500/50 text-red-300 animate-pulse' 
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center space-x-1.5">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: g.color }} />
                  <span>{g.name}</span>
                </div>
                <span className={g.scared ? 'text-blue-400 font-bold' : isDanger ? 'text-red-400 font-bold' : 'text-slate-400'}>
                  {g.scared ? 'SCARED' : `${g.distanceToPacman} cells`}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Controls & Visual Toggles */}
      <div className="space-y-3 pt-1 border-t border-slate-800">
        {/* Speed Slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-yellow-400" />
              SIMULATION SPEED
            </span>
            <span className="text-yellow-400 font-bold">{gameSpeed}x</span>
          </div>
          <div className="flex items-center space-x-2">
            {[1, 2, 4, 8].map((s) => (
              <button
                key={s}
                onClick={() => onGameSpeedChange(s)}
                className={`flex-1 py-1 rounded text-xs font-mono border transition-colors ${
                  gameSpeed === s
                    ? 'bg-yellow-500/20 border-yellow-500/50 text-yellow-400 font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>

        {/* Epsilon Slider */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span>EXPLORATION RATE (ε)</span>
            <span className="text-cyan-400 font-bold">{(explorationRate * 100).toFixed(0)}%</span>
          </div>
          <input
            id="ai-epsilon-slider"
            type="range"
            min="0"
            max="0.5"
            step="0.01"
            value={explorationRate}
            onChange={(e) => onEpsilonChange(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
          />
        </div>

        {/* Canvas Visual Layer Switches */}
        <div className="flex items-center justify-between pt-1 text-xs font-mono text-slate-400">
          <label className="flex items-center space-x-2 cursor-pointer hover:text-slate-200">
            <input
              type="checkbox"
              checked={showRays}
              onChange={(e) => setShowRays(e.target.checked)}
              className="rounded bg-slate-950 border-slate-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
            <Eye className="w-3.5 h-3.5 text-emerald-400" />
            <span>AI Rays</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer hover:text-slate-200">
            <input
              type="checkbox"
              checked={showHeatmap}
              onChange={(e) => setShowHeatmap(e.target.checked)}
              className="rounded bg-slate-950 border-slate-700 text-red-500 focus:ring-0 cursor-pointer"
            />
            <Flame className="w-3.5 h-3.5 text-red-400" />
            <span>Path Heatmap</span>
          </label>
        </div>
      </div>
    </div>
  );
};
