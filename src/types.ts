export type ActiveTab = 'player' | 'tester';

export type AIModelType = 'dqn' | 'ppo' | 'a3c' | 'minimax' | 'heuristic';

export interface AIModelConfig {
  id: AIModelType;
  name: string;
  architecture: string;
  description: string;
  defaultEpsilon: number;
  learningRate: number;
  gamma: number;
}

export type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' | 'NONE';

export interface QValues {
  UP: number;
  DOWN: number;
  LEFT: number;
  RIGHT: number;
}

export interface GhostState {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  scared: boolean;
  distanceToPacman: number;
}

export interface GameState {
  score: number;
  highScore: number;
  lives: number;
  level: number;
  dotsLeft: number;
  totalDots: number;
  isGameOver: boolean;
  isGameWon: boolean;
  pacmanPos: { x: number; y: number };
  pacmanDir: Direction;
  ghosts: GhostState[];
  powerPelletActive: boolean;
  powerPelletTimer: number;
}

export interface AITelemetry {
  isRunning: boolean;
  selectedModel: AIModelType;
  currentAction: Direction;
  qValues: QValues;
  stepCount: number;
  totalReward: number;
  currentReward: number;
  decisionTimeMs: number;
  fps: number;
  gameSpeed: number;
  manualOverride: boolean;
  explorationRate: number; // Epsilon
}

export interface TestEpisodeLog {
  id: number;
  episode: number;
  score: number;
  steps: number;
  reward: number;
  dotsEaten: number;
  ghostsEaten: number;
  outcome: 'WIN' | 'GHOST_CAUGHT' | 'TIMEOUT';
  timestamp: string;
}

export interface BenchmarkMetrics {
  avgScore: number;
  winRate: number;
  avgSurvivalSteps: number;
  pelletEfficiency: number;
  ghostAvoidanceScore: number;
  totalEpisodesTested: number;
}

export interface Hyperparameters {
  learningRate: number;
  gamma: number;
  epsilonStart: number;
  epsilonMin: number;
  epsilonDecay: number;
  batchSize: number;
  hiddenLayers: string;
  mazeLayout: 'classic' | 'tunnel_heavy' | 'open_arena' | 'ghost_trap';
}
