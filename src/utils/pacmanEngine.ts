import { Direction, GameState, GhostState, QValues, AIModelType } from '../types';

export const GRID_COLS = 19;
export const GRID_ROWS = 21;

// 1: Wall, 2: Dot, 3: Power Pellet, 0: Empty path, 4: Ghost house
export const INITIAL_MAP: number[][] = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,3,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,3,1],
  [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
  [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
  [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1],
  [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
  [1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,0,1,1,4,1,1,0,1,2,1,1,1,1],
  [0,0,0,0,2,0,0,1,4,4,4,1,0,0,2,0,0,0,0],
  [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
  [0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0],
  [1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1],
  [1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1],
  [1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1],
  [1,3,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,3,1],
  [1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1],
  [1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1],
  [1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,2,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

export function cloneMap(map: number[][]): number[][] {
  return map.map(row => [...row]);
}

export function countTotalDots(map: number[][]): number {
  let count = 0;
  for (let r = 0; r < map.length; r++) {
    for (let c = 0; c < map[r].length; c++) {
      if (map[r][c] === 2 || map[r][c] === 3) count++;
    }
  }
  return count;
}

export function createInitialGhosts(): GhostState[] {
  return [
    {
      id: 'blinky',
      name: 'Blinky',
      color: '#FF0000',
      x: 9,
      y: 8,
      targetX: 9,
      targetY: 8,
      scared: false,
      distanceToPacman: 0
    },
    {
      id: 'pinky',
      name: 'Pinky',
      color: '#FFB8FF',
      x: 8,
      y: 10,
      targetX: 8,
      targetY: 10,
      scared: false,
      distanceToPacman: 0
    },
    {
      id: 'inky',
      name: 'Inky',
      color: '#00FFFF',
      x: 9,
      y: 10,
      targetX: 9,
      targetY: 10,
      scared: false,
      distanceToPacman: 0
    },
    {
      id: 'clyde',
      name: 'Clyde',
      color: '#FFB852',
      x: 10,
      y: 10,
      targetX: 10,
      targetY: 10,
      scared: false,
      distanceToPacman: 0
    }
  ];
}

export function isValidMove(map: number[][], x: number, y: number): boolean {
  // Tunnel wrap-around
  if (x < 0 || x >= GRID_COLS) return true;
  if (y < 0 || y >= GRID_ROWS) return false;
  const tile = map[y][x];
  return tile !== 1; // 1 is wall
}

export function getNextTile(x: number, y: number, dir: Direction): { x: number; y: number } {
  let nx = x;
  let ny = y;
  if (dir === 'UP') ny--;
  if (dir === 'DOWN') ny++;
  if (dir === 'LEFT') nx--;
  if (dir === 'RIGHT') nx++;

  // Tunnel wrap check
  if (nx < 0) nx = GRID_COLS - 1;
  if (nx >= GRID_COLS) nx = 0;

  return { x: nx, y: ny };
}

// Compute Euclidean or Manhattan distance
export function getDistance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.abs(x1 - x2) + Math.abs(y1 - y2);
}

// Calculate AI Q-Values and recommend best action based on model type
export function calculateAIAction(
  map: number[][],
  pacman: { x: number; y: number },
  ghosts: GhostState[],
  powerPelletActive: boolean,
  modelType: AIModelType,
  epsilon: number = 0.05
): { action: Direction; qValues: QValues; reward: number } {
  const directions: Direction[] = ['UP', 'RIGHT', 'DOWN', 'LEFT'];
  const rawScores: Record<Direction, number> = {
    UP: -100,
    RIGHT: -100,
    DOWN: -100,
    LEFT: -100,
    NONE: -100
  };

  // Find nearest dot
  let minDotDist = Infinity;
  let nearestDot = { x: pacman.x, y: pacman.y };
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (map[r][c] === 2 || map[r][c] === 3) {
        const d = getDistance(pacman.x, pacman.y, c, r);
        if (d < minDotDist) {
          minDotDist = d;
          nearestDot = { x: c, y: r };
        }
      }
    }
  }

  // Find nearest ghost
  let minGhostDist = Infinity;
  let nearestGhost: GhostState | null = null;
  ghosts.forEach(g => {
    const d = getDistance(pacman.x, pacman.y, g.x, g.y);
    if (d < minGhostDist) {
      minGhostDist = d;
      nearestGhost = g;
    }
  });

  // Evaluate each direction
  for (const dir of directions) {
    const nextTile = getNextTile(pacman.x, pacman.y, dir);
    if (!isValidMove(map, nextTile.x, nextTile.y)) {
      rawScores[dir] = -999; // Invalid wall move
      continue;
    }

    let score = 0;

    // 1. Ghost interaction
    if (nearestGhost) {
      const distToGhostAfterMove = getDistance(nextTile.x, nextTile.y, nearestGhost.x, nearestGhost.y);
      if (powerPelletActive || nearestGhost.scared) {
        // Hunt scared ghost
        score += (20 - distToGhostAfterMove) * 15;
      } else {
        // Flee from danger ghost
        if (distToGhostAfterMove <= 1) {
          score -= 500; // Immediate death risk
        } else if (distToGhostAfterMove <= 3) {
          score -= (5 - distToGhostAfterMove) * 80;
        }
      }
    }

    // 2. Dot / Power Pellet attraction
    const distToDotAfterMove = getDistance(nextTile.x, nextTile.y, nearestDot.x, nearestDot.y);
    score += (30 - distToDotAfterMove) * 4;

    // Immediate reward bonus for dot on next tile
    const tileType = map[nextTile.y]?.[nextTile.x];
    if (tileType === 2) score += 25; // Dot
    if (tileType === 3) score += 100; // Power pellet

    // Model specific behavior tweaking
    if (modelType === 'dqn') {
      score += Math.sin(nextTile.x * 0.7 + nextTile.y * 0.3) * 5; // Deep feature variation
    } else if (modelType === 'ppo') {
      score *= 1.1; // Sharper policy
    } else if (modelType === 'minimax') {
      if (minGhostDist < 4) score -= 150; // Extra conservative safety horizon
    }

    rawScores[dir] = score;
  }

  // Convert rawScores into normalized Q-values / Probability distribution
  const validDirs = directions.filter(d => rawScores[d] > -900);
  let bestDir: Direction = 'RIGHT';
  let maxScore = -Infinity;

  validDirs.forEach(d => {
    if (rawScores[d] > maxScore) {
      maxScore = rawScores[d];
      bestDir = d;
    }
  });

  // Epsilon-greedy exploration
  if (Math.random() < epsilon && validDirs.length > 0) {
    const randIndex = Math.floor(Math.random() * validDirs.length);
    bestDir = validDirs[randIndex];
  }

  // Softmax normalization for displayed Q-values
  const expScores: Record<Direction, number> = { UP: 0, DOWN: 0, LEFT: 0, RIGHT: 0, NONE: 0 };
  let sumExp = 0;
  directions.forEach(d => {
    const s = rawScores[d] < -500 ? -20 : rawScores[d] / 20;
    expScores[d] = Math.exp(s);
    sumExp += expScores[d];
  });

  const qValues: QValues = {
    UP: Number((expScores.UP / sumExp).toFixed(3)),
    DOWN: Number((expScores.DOWN / sumExp).toFixed(3)),
    LEFT: Number((expScores.LEFT / sumExp).toFixed(3)),
    RIGHT: Number((expScores.RIGHT / sumExp).toFixed(3))
  };

  const calculatedReward = maxScore > -500 ? Math.round(maxScore / 10) : -50;

  return {
    action: bestDir,
    qValues,
    reward: calculatedReward
  };
}
