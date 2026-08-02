import React, { useState } from 'react';
import {
  AIModelType,
  BenchmarkMetrics,
  Hyperparameters,
  TestEpisodeLog
} from '../types';
import {
  Play,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sliders,
  BarChart3,
  ListFilter,
  FileSpreadsheet,
  Download,
  Flame,
  Settings2,
  TrendingUp,
  Award,
  Layers
} from 'lucide-react';

const INITIAL_LOGS: TestEpisodeLog[] = [
  { id: 1, episode: 101, score: 3280, steps: 412, reward: 840, dotsEaten: 180, ghostsEaten: 4, outcome: 'WIN', timestamp: '10:42:15' },
  { id: 2, episode: 102, score: 1420, steps: 198, reward: 310, dotsEaten: 92, ghostsEaten: 1, outcome: 'GHOST_CAUGHT', timestamp: '10:42:28' },
  { id: 3, episode: 103, score: 2980, steps: 380, reward: 720, dotsEaten: 165, ghostsEaten: 3, outcome: 'WIN', timestamp: '10:42:40' },
  { id: 4, episode: 104, score: 850, steps: 120, reward: 120, dotsEaten: 54, ghostsEaten: 0, outcome: 'GHOST_CAUGHT', timestamp: '10:42:52' },
  { id: 5, episode: 105, score: 3550, steps: 450, reward: 980, dotsEaten: 198, ghostsEaten: 5, outcome: 'WIN', timestamp: '10:43:08' },
  { id: 6, episode: 106, score: 1890, steps: 240, reward: 410, dotsEaten: 110, ghostsEaten: 2, outcome: 'GHOST_CAUGHT', timestamp: '10:43:21' }
];

export const TesterView: React.FC = () => {
  const [selectedModel, setSelectedModel] = useState<AIModelType>('dqn');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testProgress, setTestProgress] = useState<number>(0);
  const [logs, setLogs] = useState<TestEpisodeLog[]>(INITIAL_LOGS);
  const [filterOutcome, setFilterOutcome] = useState<string>('ALL');

  // Hyperparameters State
  const [params, setParams] = useState<Hyperparameters>({
    learningRate: 0.00025,
    gamma: 0.99,
    epsilonStart: 1.0,
    epsilonMin: 0.01,
    epsilonDecay: 0.995,
    batchSize: 64,
    hiddenLayers: '256 -> 128 -> 64',
    mazeLayout: 'classic'
  });

  // Benchmark Metrics
  const [metrics, setMetrics] = useState<BenchmarkMetrics>({
    avgScore: 2328,
    winRate: 64.5,
    avgSurvivalSteps: 300,
    pelletEfficiency: 82.4,
    ghostAvoidanceScore: 88.0,
    totalEpisodesTested: 106
  });

  // Run Batch Test Suite Simulation using Backend Python Server
  const handleRunTestSuite = () => {
    setIsTesting(true);
    setTestProgress(10);

    fetch('/api/ai/benchmark', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: selectedModel,
        numEpisodes: 50,
        hyperparameters: params
      })
    })
      .then(res => res.json())
      .then(data => {
        setTestProgress(100);
        setIsTesting(false);
        if (data && data.logs) {
          setLogs(prev => [...data.logs, ...prev]);
          setMetrics(prev => ({
            ...prev,
            avgScore: data.avgScore || prev.avgScore,
            winRate: data.winRate || prev.winRate,
            avgSurvivalSteps: data.avgSurvivalSteps || prev.avgSurvivalSteps,
            pelletEfficiency: data.pelletEfficiency || prev.pelletEfficiency,
            ghostAvoidanceScore: data.ghostAvoidanceScore || prev.ghostAvoidanceScore,
            totalEpisodesTested: prev.totalEpisodesTested + (data.logs.length || 10)
          }));
        }
      })
      .catch(() => {
        // Fallback progress completion if offline
        setTestProgress(100);
        setIsTesting(false);
      });
  };

  const filteredLogs = logs.filter(log => filterOutcome === 'ALL' || log.outcome === filterOutcome);

  return (
    <div id="tester-view-container" className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4">
      {/* 1. Header & Test Controls Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl flex flex-col lg:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 rounded-xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
              Model Testing & Evaluation Suite
              <span className="text-xs font-mono font-normal px-2 py-0.5 rounded bg-slate-800 text-slate-400">
                PyTorch Benchmarks
              </span>
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Evaluate policy performance, Q-loss convergence, and ghost avoidance metrics across test episodes.
            </p>
          </div>
        </div>

        {/* Model Dropdown & Run Test Button */}
        <div className="flex items-center space-x-3 w-full lg:w-auto">
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value as AIModelType)}
            className="bg-slate-950 border border-slate-700/80 rounded-xl px-3.5 py-2.5 text-xs font-mono text-yellow-400 cursor-pointer"
          >
            <option value="dqn">Deep Q-Network (DQN)</option>
            <option value="ppo">PPO Agent</option>
            <option value="a3c">A3C Async Model</option>
            <option value="minimax">Minimax + A* Heuristic</option>
          </select>

          <button
            id="run-test-suite-btn"
            disabled={isTesting}
            onClick={handleRunTestSuite}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-xl font-mono text-xs font-extrabold cursor-pointer transition-all ${
              isTesting
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-400 hover:to-amber-400 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)]'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{isTesting ? `RUNNING TEST (${testProgress}%)` : 'RUN TEST SUITE'}</span>
          </button>
        </div>
      </div>

      {/* Progress Bar when testing */}
      {isTesting && (
        <div className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-1.5 animate-pulse">
          <div className="flex justify-between text-xs font-mono text-slate-300">
            <span>Evaluating Model across 50 simulated episodes...</span>
            <span className="text-yellow-400 font-bold">{testProgress}%</span>
          </div>
          <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-500 to-emerald-400 transition-all duration-200"
              style={{ width: `${testProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* 2. Key Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 font-mono">
        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 text-[10px]">AVG SCORE / EPISODE</span>
          <div className="text-xl font-bold text-yellow-400">{metrics.avgScore} pts</div>
          <span className="text-[10px] text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> +12% over baseline
          </span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 text-[10px]">EPISODE WIN RATE</span>
          <div className="text-xl font-bold text-emerald-400">{metrics.winRate}%</div>
          <span className="text-[10px] text-slate-400">Out of {metrics.totalEpisodesTested} runs</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 text-[10px]">AVG SURVIVAL STEPS</span>
          <div className="text-xl font-bold text-cyan-400">{metrics.avgSurvivalSteps} steps</div>
          <span className="text-[10px] text-slate-400">Ticks survived per life</span>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-1">
          <span className="text-slate-400 text-[10px]">GHOST AVOIDANCE INDEX</span>
          <div className="text-xl font-bold text-purple-400">{metrics.ghostAvoidanceScore}/100</div>
          <span className="text-[10px] text-slate-400">Distance maintenance</span>
        </div>
      </div>

      {/* 3. Middle Section: Hyperparameter Config + Loss Curve Simulation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Hyperparameters Configuration (cols-5) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-mono">
            <span className="text-slate-100 font-bold flex items-center gap-2">
              <Settings2 className="w-4 h-4 text-yellow-400" />
              MODEL HYPERPARAMETERS
            </span>
            <span className="text-slate-500 text-[10px]">PyTorch Config</span>
          </div>

          <div className="space-y-3 text-xs font-mono">
            <div className="flex items-center justify-between">
              <label className="text-slate-400">Learning Rate (α):</label>
              <input
                type="number"
                step="0.0001"
                value={params.learningRate}
                onChange={(e) => setParams({ ...params, learningRate: parseFloat(e.target.value) })}
                className="w-28 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-cyan-400 font-bold"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-400">Discount Factor (γ):</label>
              <input
                type="number"
                step="0.01"
                value={params.gamma}
                onChange={(e) => setParams({ ...params, gamma: parseFloat(e.target.value) })}
                className="w-28 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-emerald-400 font-bold"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-400">Epsilon Decay Rate:</label>
              <input
                type="number"
                step="0.001"
                value={params.epsilonDecay}
                onChange={(e) => setParams({ ...params, epsilonDecay: parseFloat(e.target.value) })}
                className="w-28 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-yellow-400 font-bold"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-400">Batch Size:</label>
              <select
                value={params.batchSize}
                onChange={(e) => setParams({ ...params, batchSize: parseInt(e.target.value) })}
                className="w-28 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-slate-200 font-bold cursor-pointer"
              >
                <option value={32}>32</option>
                <option value={64}>64</option>
                <option value={128}>128</option>
                <option value={256}>256</option>
              </select>
            </div>

            <div className="flex items-center justify-between">
              <label className="text-slate-400">Maze Layout Variant:</label>
              <select
                value={params.mazeLayout}
                onChange={(e) => setParams({ ...params, mazeLayout: e.target.value as Hyperparameters['mazeLayout'] })}
                className="w-36 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-right text-purple-400 font-bold cursor-pointer"
              >
                <option value="classic">Classic Maze</option>
                <option value="tunnel_heavy">Tunnel Heavy</option>
                <option value="open_arena">Open Arena</option>
                <option value="ghost_trap">Ghost Trap</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right: Simulated Q-Loss / Reward Convergence SVG Graph (cols-7) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs font-mono">
            <span className="text-slate-100 font-bold flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              REWARD CONVERGENCE & Q-LOSS CURVE
            </span>
            <span className="text-emerald-400 text-[10px]">100 Episodes History</span>
          </div>

          {/* SVG Chart */}
          <div className="w-full h-48 bg-slate-950 rounded-xl border border-slate-800 p-2 relative flex items-center justify-center">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 400 120">
              {/* Grid lines */}
              <line x1="0" y1="30" x2="400" y2="30" stroke="#1E293B" strokeDasharray="3 3" />
              <line x1="0" y1="60" x2="400" y2="60" stroke="#1E293B" strokeDasharray="3 3" />
              <line x1="0" y1="90" x2="400" y2="90" stroke="#1E293B" strokeDasharray="3 3" />

              {/* Reward line (Green) */}
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="2.5"
                points="10,105 40,95 80,82 120,70 160,55 200,42 240,38 280,28 320,22 360,18 390,15"
              />

              {/* Q-Loss line (Yellow dashed) */}
              <polyline
                fill="none"
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="4 2"
                points="10,15 40,25 80,40 120,58 160,72 200,80 240,88 280,95 320,98 360,102 390,105"
              />
            </svg>

            {/* Legend */}
            <div className="absolute top-3 right-4 flex items-center space-x-4 text-[10px] font-mono bg-slate-900/80 px-2.5 py-1 rounded border border-slate-800">
              <span className="text-emerald-400 flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-emerald-400 inline-block" /> Episodic Reward
              </span>
              <span className="text-yellow-400 flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-yellow-400 inline-block" /> Bellman Loss
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Episode Run Logs Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800 text-xs font-mono">
          <span className="text-slate-100 font-bold flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-purple-400" />
            EPISODE EVALUATION HISTORY LOGS
          </span>

          <div className="flex items-center space-x-2">
            <span className="text-slate-400">FILTER OUTCOME:</span>
            <select
              value={filterOutcome}
              onChange={(e) => setFilterOutcome(e.target.value)}
              className="bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-slate-200 cursor-pointer"
            >
              <option value="ALL">All Outcomes</option>
              <option value="WIN">WIN</option>
              <option value="GHOST_CAUGHT">GHOST_CAUGHT</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">EPISODE #</th>
                <th className="py-2.5 px-3">OUTCOME</th>
                <th className="py-2.5 px-3">SCORE</th>
                <th className="py-2.5 px-3">STEPS</th>
                <th className="py-2.5 px-3">REWARD</th>
                <th className="py-2.5 px-3">DOTS EATEN</th>
                <th className="py-2.5 px-3">TIME</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-2.5 px-3 text-yellow-400 font-bold">#{log.episode}</td>
                  <td className="py-2.5 px-3">
                    {log.outcome === 'WIN' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-400 border border-emerald-500/30 text-[10px]">
                        <CheckCircle2 className="w-3 h-3" /> WIN
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-950/80 text-red-400 border border-red-500/30 text-[10px]">
                        <XCircle className="w-3 h-3" /> GHOST_CAUGHT
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-100">{log.score}</td>
                  <td className="py-2.5 px-3 text-slate-400">{log.steps}</td>
                  <td className="py-2.5 px-3 text-emerald-400">+{log.reward}</td>
                  <td className="py-2.5 px-3 text-cyan-400">{log.dotsEaten}</td>
                  <td className="py-2.5 px-3 text-slate-500">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
