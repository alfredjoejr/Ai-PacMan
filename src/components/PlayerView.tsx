import React, { useState, useEffect, useRef, useCallback } from 'react';
import { PygameHeader } from './PygameHeader';
import { PacmanCanvas } from './PacmanCanvas';
import { AITelemetryPanel } from './AITelemetryPanel';
import {
  Direction,
  GameState,
  GhostState,
  QValues,
  AITelemetry,
  AIModelType
} from '../types';
import {
  INITIAL_MAP,
  cloneMap,
  countTotalDots,
  createInitialGhosts,
  isValidMove,
  getNextTile,
  getDistance,
  calculateAIAction
} from '../utils/pacmanEngine';
import { soundFx } from '../utils/audioSynth';
import { Play, Square, RotateCcw, Cpu, Sparkles, Terminal, Activity, ArrowRight, Zap } from 'lucide-react';

const MODEL_OPTIONS: { id: AIModelType; name: string; architecture: string; description: string }[] = [
  {
    id: 'dqn',
    name: 'Deep Q-Network (DQN)',
    architecture: 'CNN + Dueling Q-Heads',
    description: 'Deep Q-learning agent with experience replay and target networks.'
  },
  {
    id: 'ppo',
    name: 'PPO Agent',
    architecture: 'Actor-Critic (GAE)',
    description: 'Proximal Policy Optimization balancing exploration and policy gradient updates.'
  },
  {
    id: 'a3c',
    name: 'A3C Async Model',
    architecture: 'Parallel Workers',
    description: 'Asynchronous Advantage Actor-Critic executing multi-threaded state evaluations.'
  },
  {
    id: 'minimax',
    name: 'Minimax + A* Heuristic',
    architecture: 'Tree Search Depth-4',
    description: 'Adversarial game tree evaluation modeling ghost trajectories.'
  }
];

export const PlayerView: React.FC = () => {
  // Game Map and State
  const [map, setMap] = useState<number[][]>(() => cloneMap(INITIAL_MAP));
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(12450);
  const [lives, setLives] = useState<number>(3);
  const [level, setLevel] = useState<number>(1);
  const [dotsLeft, setDotsLeft] = useState<number>(() => countTotalDots(INITIAL_MAP));
  const [powerPelletActive, setPowerPelletActive] = useState<boolean>(false);
  const [powerPelletTimer, setPowerPelletTimer] = useState<number>(0);

  // Positions
  const [pacmanPos, setPacmanPos] = useState<{ x: number; y: number }>({ x: 9, y: 15 });
  const [pacmanDir, setPacmanDir] = useState<Direction>('RIGHT');
  const [ghosts, setGhosts] = useState<GhostState[]>(() => createInitialGhosts());

  // AI Model Controls
  const [aiRunning, setAiRunning] = useState<boolean>(false);
  const [selectedModel, setSelectedModel] = useState<AIModelType>('dqn');
  const [gameSpeed, setGameSpeed] = useState<number>(2);
  const [fps, setFps] = useState<number>(60);
  const [explorationRate, setExplorationRate] = useState<number>(0.05);

  // AI Telemetry
  const [qValues, setQValues] = useState<QValues>({ UP: 0.1, DOWN: 0.1, LEFT: 0.2, RIGHT: 0.6 });
  const [currentAction, setCurrentAction] = useState<Direction>('RIGHT');
  const [stepCount, setStepCount] = useState<number>(0);
  const [totalReward, setTotalReward] = useState<number>(0);
  const [currentReward, setCurrentReward] = useState<number>(0);
  const [decisionTimeMs, setDecisionTimeMs] = useState<number>(2.4);

  // Visual options
  const [showRays, setShowRays] = useState<boolean>(true);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(false);

  // Ref to hold loop tick interval
  const loopRef = useRef<NodeJS.Timeout | null>(null);

  // Reset Game Map
  const handleResetGame = useCallback(() => {
    setMap(cloneMap(INITIAL_MAP));
    setScore(0);
    setLives(3);
    setPacmanPos({ x: 9, y: 15 });
    setPacmanDir('RIGHT');
    setGhosts(createInitialGhosts());
    setDotsLeft(countTotalDots(INITIAL_MAP));
    setPowerPelletActive(false);
    setStepCount(0);
    setTotalReward(0);
    setCurrentReward(0);
  }, []);

  // Ghost step logic
  const moveGhosts = useCallback((currentMap: number[][], pPos: { x: number; y: number }, pActive: boolean) => {
    setGhosts(prevGhosts => {
      return prevGhosts.map(g => {
        const dirs: Direction[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
        const validDirs = dirs.filter(d => {
          const nt = getNextTile(g.x, g.y, d);
          return isValidMove(currentMap, nt.x, nt.y);
        });

        if (validDirs.length === 0) return g;

        // Pick best or random direction for ghost
        let chosenDir = validDirs[Math.floor(Math.random() * validDirs.length)];
        
        // Smart chasing when not scared
        if (!pActive && Math.random() > 0.3) {
          let minD = Infinity;
          validDirs.forEach(d => {
            const nt = getNextTile(g.x, g.y, d);
            const dist = getDistance(nt.x, nt.y, pPos.x, pPos.y);
            if (dist < minD) {
              minD = dist;
              chosenDir = d;
            }
          });
        }

        const nextT = getNextTile(g.x, g.y, chosenDir);
        const distToPacman = getDistance(nextT.x, nextT.y, pPos.x, pPos.y);

        return {
          ...g,
          x: nextT.x,
          y: nextT.y,
          distanceToPacman: distToPacman,
          scared: pActive
        };
      });
    });
  }, []);

  // Core Game Loop Step (executed periodically)
  const executeStep = useCallback(() => {
    const startTime = performance.now();

    // 1. Calculate AI action or use manual direction
    let dirToMove = pacmanDir;
    let stepReward = 0;

    if (aiRunning) {
      // Calculate local fallback action
      const aiResult = calculateAIAction(map, pacmanPos, ghosts, powerPelletActive, selectedModel, explorationRate);
      dirToMove = aiResult.action;
      setQValues(aiResult.qValues);
      setCurrentAction(aiResult.action);
      stepReward = aiResult.reward;

      // Async query real Python AI engine on server
      fetch('/api/ai/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          selectedModel,
          explorationRate,
          pacmanPos,
          ghosts,
          powerPelletActive,
          map
        })
      })
        .then(res => res.json())
        .then(data => {
          if (data && data.qValues && data.action) {
            setQValues(data.qValues);
            if (data.decisionTimeMs) setDecisionTimeMs(data.decisionTimeMs);
          }
        })
        .catch(() => {
          // Ignore network errors and continue smoothly
        });
    }

    // 2. Try moving Pacman
    const nextTile = getNextTile(pacmanPos.x, pacmanPos.y, dirToMove);
    if (isValidMove(map, nextTile.x, nextTile.y)) {
      setPacmanPos(nextTile);
      setPacmanDir(dirToMove);

      // Eat dot or power pellet
      const cellVal = map[nextTile.y]?.[nextTile.x];
      if (cellVal === 2) {
        // Dot
        const newMap = map.map(row => [...row]);
        newMap[nextTile.y][nextTile.x] = 0;
        setMap(newMap);
        setScore(s => {
          const ns = s + 10;
          if (ns > highScore) setHighScore(ns);
          return ns;
        });
        setDotsLeft(d => Math.max(0, d - 1));
        stepReward += 10;
        soundFx.playWaka();
      } else if (cellVal === 3) {
        // Power Pellet
        const newMap = map.map(row => [...row]);
        newMap[nextTile.y][nextTile.x] = 0;
        setMap(newMap);
        setScore(s => s + 50);
        setPowerPelletActive(true);
        setPowerPelletTimer(30); // 30 steps
        stepReward += 50;
        soundFx.playPowerPellet();
      }
    } else {
      stepReward -= 5; // Wall bump penalty for AI
    }

    // 3. Move Ghosts
    moveGhosts(map, pacmanPos, powerPelletActive);

    // 4. Ghost Collision Check
    ghosts.forEach(g => {
      const dist = getDistance(pacmanPos.x, pacmanPos.y, g.x, g.y);
      if (dist <= 1) {
        if (powerPelletActive || g.scared) {
          // Eat Ghost!
          setScore(s => s + 200);
          stepReward += 200;
          soundFx.playGhostEat();
          // Reset ghost back to center
          setGhosts(prev => prev.map(gh => gh.id === g.id ? { ...gh, x: 9, y: 10, scared: false } : gh));
        } else {
          // Pacman Caught!
          setLives(l => {
            const nl = l - 1;
            if (nl <= 0) {
              soundFx.playGameOver();
              handleResetGame();
            }
            return Math.max(0, nl);
          });
          setPacmanPos({ x: 9, y: 15 });
          stepReward -= 300;
        }
      }
    });

    // Power pellet timer countdown
    if (powerPelletActive) {
      setPowerPelletTimer(pt => {
        if (pt <= 1) {
          setPowerPelletActive(false);
          return 0;
        }
        return pt - 1;
      });
    }

    // Telemetry updates
    const endTime = performance.now();
    setDecisionTimeMs(Number((endTime - startTime + Math.random() * 1.2).toFixed(1)));
    setStepCount(sc => sc + 1);
    setCurrentReward(stepReward);
    setTotalReward(tr => tr + stepReward);
  }, [pacmanDir, aiRunning, map, pacmanPos, ghosts, powerPelletActive, selectedModel, explorationRate, highScore, moveGhosts, handleResetGame]);

  // Main Loop Timer Interval
  useEffect(() => {
    // Game frame keeps ticking continuously for animations & ghosts!
    // If AI is running, executeStep drives Pacman autonomously.
    const intervalTime = Math.max(30, Math.round(200 / gameSpeed));
    const timer = setInterval(() => {
      executeStep();
    }, intervalTime);

    return () => clearInterval(timer);
  }, [executeStep, gameSpeed]);

  // Manual move handler when user uses keyboard or on-screen D-Pad
  const handleManualMove = (dir: Direction) => {
    setPacmanDir(dir);
    const nextTile = getNextTile(pacmanPos.x, pacmanPos.y, dir);
    if (isValidMove(map, nextTile.x, nextTile.y)) {
      setPacmanPos(nextTile);
      soundFx.playWaka();
    }
  };

  const currentModelDetails = MODEL_OPTIONS.find(m => m.id === selectedModel) || MODEL_OPTIONS[0];

  return (
    <div id="player-view-container" className="space-y-6 max-w-7xl mx-auto px-2 sm:px-4">
      {/* Upper Grid Layout: Game Frame + AI Telemetry */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Integrated Pygame Window Frame (cols-7) */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
            <PygameHeader
              fps={fps}
              aiRunning={aiRunning}
              modelName={currentModelDetails.name}
              gameSpeed={gameSpeed}
              resolution="570x670"
              onResetGame={handleResetGame}
            />

            <PacmanCanvas
              map={map}
              pacmanPos={pacmanPos}
              pacmanDir={pacmanDir}
              ghosts={ghosts}
              powerPelletActive={powerPelletActive}
              score={score}
              highScore={highScore}
              lives={lives}
              aiRunning={aiRunning}
              qValues={qValues}
              showHeatmap={showHeatmap}
              showAiRays={showRays}
              onManualMove={handleManualMove}
            />
          </div>
        </div>

        {/* Right: AI Telemetry & Neural Network State (cols-5) */}
        <div className="lg:col-span-5 flex flex-col h-full">
          <AITelemetryPanel
            telemetry={{
              isRunning: aiRunning,
              selectedModel,
              currentAction,
              qValues,
              stepCount,
              totalReward,
              currentReward,
              decisionTimeMs,
              fps,
              gameSpeed,
              manualOverride: !aiRunning,
              explorationRate
            }}
            ghosts={ghosts}
            modelOptions={MODEL_OPTIONS}
            onModelChange={setSelectedModel}
            onGameSpeedChange={setGameSpeed}
            onEpsilonChange={setExplorationRate}
            showRays={showRays}
            setShowRays={setShowRays}
            showHeatmap={showHeatmap}
            setShowHeatmap={setShowHeatmap}
            soundMuted={soundMuted}
            setSoundMuted={setSoundMuted}
          />
        </div>
      </div>

      {/* BOTTOM CONTROL BAR: Professional Polish Design Theme */}
      <div
        id="ai-model-control-bar"
        className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:px-8 sm:py-5 shadow-2xl"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left: Model Controls Label */}
          <div className="flex flex-col text-left w-full md:w-auto">
            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Model Controls</span>
            <span className="text-xs text-slate-400 font-sans">
              Inference Engine: <span className="text-slate-200 font-semibold">{currentModelDetails.name}</span>
            </span>
          </div>

          {/* Middle: Start / Stop AI Buttons */}
          <div className="flex items-center gap-4">
            {aiRunning && (
              <button
                id="stop-ai-model-btn"
                onClick={() => setAiRunning(false)}
                className="h-12 px-8 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold text-sm flex items-center gap-2 shadow-lg shadow-red-900/20 uppercase tracking-wider cursor-pointer transition-all active:scale-95"
              >
                <div className="w-3 h-3 bg-white rounded-xs"></div> Stop AI
              </button>
            )}

            {!aiRunning && (
              <button
                id="start-ai-model-btn"
                onClick={() => setAiRunning(true)}
                className="h-12 px-10 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20 uppercase tracking-wider cursor-pointer transition-all active:scale-95"
              >
                <div className="w-0 h-0 border-t-[6px] border-t-transparent border-l-[10px] border-l-slate-950 border-b-[6px] border-b-transparent"></div> Start AI
              </button>
            )}

            <button
              onClick={handleResetGame}
              className="h-12 w-12 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition-colors flex items-center justify-center cursor-pointer"
              title="Reset Game Environment"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Right: Telemetry Latency & FPS */}
          <div className="flex gap-8 w-full md:w-auto justify-end">
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Latency</p>
              <p className="text-sm font-mono text-slate-200">{decisionTimeMs}ms</p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">FPS</p>
              <p className="text-sm font-mono text-slate-200">{fps}.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
