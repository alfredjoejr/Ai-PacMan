import React, { useEffect, useRef, useState } from 'react';
import { Direction, GhostState, QValues } from '../types';
import { GRID_COLS, GRID_ROWS } from '../utils/pacmanEngine';

interface PacmanCanvasProps {
  map: number[][];
  pacmanPos: { x: number; y: number };
  pacmanDir: Direction;
  ghosts: GhostState[];
  powerPelletActive: boolean;
  score: number;
  highScore: number;
  lives: number;
  aiRunning: boolean;
  qValues?: QValues;
  showHeatmap?: boolean;
  showAiRays?: boolean;
  onManualMove?: (dir: Direction) => void;
}

export const PacmanCanvas: React.FC<PacmanCanvasProps> = ({
  map,
  pacmanPos,
  pacmanDir,
  ghosts,
  powerPelletActive,
  score,
  highScore,
  lives,
  aiRunning,
  qValues,
  showHeatmap = false,
  showAiRays = true,
  onManualMove
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [mouthAngle, setMouthAngle] = useState<number>(0.2); // Mouth opening state
  const mouthDirRef = useRef<number>(0.03); // Mouth animation speed delta
  const visitCountsRef = useRef<Map<string, number>>(new Map());

  // Record visit heatmap
  useEffect(() => {
    const key = `${pacmanPos.x},${pacmanPos.y}`;
    const cur = visitCountsRef.current.get(key) || 0;
    visitCountsRef.current.set(key, cur + 1);
  }, [pacmanPos]);

  // Mouth animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setMouthAngle(prev => {
        let next = prev + mouthDirRef.current;
        if (next >= 0.45) {
          mouthDirRef.current = -0.04;
          next = 0.45;
        } else if (next <= 0.05) {
          mouthDirRef.current = 0.04;
          next = 0.05;
        }
        return next;
      });
    }, 40);
    return () => clearInterval(interval);
  }, []);

  // Keyboard controls for manual play
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (aiRunning) return; // Ignore keyboard if AI is actively controlling

      let dir: Direction | null = null;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') dir = 'UP';
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') dir = 'DOWN';
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') dir = 'LEFT';
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') dir = 'RIGHT';

      if (dir && onManualMove) {
        e.preventDefault();
        onManualMove(dir);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aiRunning, onManualMove]);

  // Render Canvas Game Surface
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const cellW = width / GRID_COLS;
    const cellH = (height - 40) / GRID_ROWS; // Reserve 40px top bar for Arcade score display

    // Clear Screen (Arcade Black)
    ctx.fillStyle = '#05070F';
    ctx.fillRect(0, 0, width, height);

    // 1. Top Arcade Score Header Banner
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 0, width, 40);
    ctx.strokeStyle = '#1F2937';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, width, 40);

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('1UP', 20, 16);
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(`${score.toString().padStart(6, '0')}`, 20, 32);

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('HIGH SCORE', width / 2 - 40, 16);
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#FFE600';
    ctx.fillText(`${highScore.toString().padStart(6, '0')}`, width / 2 - 40, 32);

    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillStyle = '#9CA3AF';
    ctx.fillText('LIVES', width - 80, 16);

    // Draw Lives Pacman icons
    for (let l = 0; l < lives; l++) {
      const lx = width - 75 + l * 18;
      const ly = 28;
      ctx.beginPath();
      ctx.arc(lx, ly, 6, 0.2 * Math.PI, 1.8 * Math.PI);
      ctx.lineTo(lx, ly);
      ctx.fillStyle = '#FFE600';
      ctx.fill();
    }

    const offsetY = 40;

    // 2. Draw Heatmap Layer (if enabled)
    if (showHeatmap) {
      let maxVisits = 1;
      visitCountsRef.current.forEach(v => { if (v > maxVisits) maxVisits = v; });

      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          const visits = visitCountsRef.current.get(`${c},${r}`) || 0;
          if (visits > 0) {
            const alpha = Math.min(0.7, visits / maxVisits);
            ctx.fillStyle = `rgba(239, 68, 68, ${alpha})`;
            ctx.fillRect(c * cellW, offsetY + r * cellH, cellW, cellH);
          }
        }
      }
    }

    // 3. Draw Maze Map
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        const tile = map[r]?.[c];
        const x = c * cellW;
        const y = offsetY + r * cellH;

        if (tile === 1) {
          // Wall - Classic Arcade Double Line Neon Blue
          ctx.fillStyle = '#0F172A';
          ctx.fillRect(x, y, cellW, cellH);
          ctx.strokeStyle = '#2121DE';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);
        } else if (tile === 2) {
          // Dot (Pellet)
          ctx.beginPath();
          ctx.arc(x + cellW / 2, y + cellH / 2, Math.min(cellW, cellH) * 0.12, 0, Math.PI * 2);
          ctx.fillStyle = '#FFB852';
          ctx.fill();
        } else if (tile === 3) {
          // Power Pellet (Pulsing)
          const pulse = (Math.sin(Date.now() / 150) + 1) / 2;
          const radius = Math.min(cellW, cellH) * (0.28 + pulse * 0.08);
          ctx.beginPath();
          ctx.arc(x + cellW / 2, y + cellH / 2, radius, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = '#FFE600';
          ctx.shadowBlur = 8;
          ctx.fill();
          ctx.shadowBlur = 0; // Reset
        } else if (tile === 4) {
          // Ghost Gate / House
          ctx.fillStyle = '#1E1B4B';
          ctx.fillRect(x, y, cellW, cellH);
          ctx.strokeStyle = '#4338CA';
          ctx.lineWidth = 1;
          ctx.strokeRect(x, y, cellW, cellH);
        }
      }
    }

    // 4. AI Rays & Target Vectors (if AI running or rays enabled)
    if (showAiRays && qValues) {
      const px = pacmanPos.x * cellW + cellW / 2;
      const py = offsetY + pacmanPos.y * cellH + cellH / 2;

      // Draw vector rays for directions
      const dirs: { dir: Direction; dx: number; dy: number; val: number }[] = [
        { dir: 'UP', dx: 0, dy: -cellH * 2, val: qValues.UP },
        { dir: 'DOWN', dx: 0, dy: cellH * 2, val: qValues.DOWN },
        { dir: 'LEFT', dx: -cellW * 2, dy: 0, val: qValues.LEFT },
        { dir: 'RIGHT', dx: cellW * 2, dy: 0, val: qValues.RIGHT }
      ];

      dirs.forEach(d => {
        if (d.val > 0.02) {
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px + d.dx * (d.val * 1.5), py + d.dy * (d.val * 1.5));
          ctx.strokeStyle = d.val > 0.5 ? '#10B981' : d.val > 0.2 ? '#F59E0B' : '#EF4444';
          ctx.lineWidth = Math.max(1, d.val * 5);
          ctx.setLineDash([4, 2]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      });

      // Draw ghost danger distance lines
      ghosts.forEach(g => {
        const gx = g.x * cellW + cellW / 2;
        const gy = offsetY + g.y * cellH + cellH / 2;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(gx, gy);
        ctx.strokeStyle = g.scared ? 'rgba(59, 130, 246, 0.4)' : 'rgba(239, 68, 68, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([2, 4]);
        ctx.stroke();
        ctx.setLineDash([]);
      });
    }

    // 5. Draw Pac-Man
    const pmX = pacmanPos.x * cellW + cellW / 2;
    const pmY = offsetY + pacmanPos.y * cellH + cellH / 2;
    const radius = Math.min(cellW, cellH) * 0.42;

    let rotation = 0;
    if (pacmanDir === 'RIGHT') rotation = 0;
    if (pacmanDir === 'DOWN') rotation = Math.PI / 2;
    if (pacmanDir === 'LEFT') rotation = Math.PI;
    if (pacmanDir === 'UP') rotation = (3 * Math.PI) / 2;

    ctx.save();
    ctx.translate(pmX, pmY);
    ctx.rotate(rotation);

    ctx.beginPath();
    ctx.arc(0, 0, radius, mouthAngle * Math.PI, (2 - mouthAngle) * Math.PI);
    ctx.lineTo(0, 0);
    ctx.fillStyle = '#FFE600';
    ctx.shadowColor = aiRunning ? '#10B981' : '#FFE600';
    ctx.shadowBlur = aiRunning ? 12 : 6;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Pacman eye
    ctx.beginPath();
    ctx.arc(radius * 0.1, -radius * 0.5, radius * 0.15, 0, Math.PI * 2);
    ctx.fillStyle = '#000000';
    ctx.fill();

    ctx.restore();

    // 6. Draw Ghosts
    ghosts.forEach(ghost => {
      const gx = ghost.x * cellW + cellW / 2;
      const gy = offsetY + ghost.y * cellH + cellH / 2;
      const gr = Math.min(cellW, cellH) * 0.42;

      ctx.save();
      ctx.translate(gx, gy);

      // Ghost Head & Body
      ctx.beginPath();
      ctx.arc(0, -gr * 0.1, gr, Math.PI, 0, false);
      // Tentacles / Skirt at bottom
      ctx.lineTo(gr, gr);
      ctx.lineTo(gr * 0.5, gr * 0.6);
      ctx.lineTo(0, gr);
      ctx.lineTo(-gr * 0.5, gr * 0.6);
      ctx.lineTo(-gr, gr);
      ctx.closePath();

      if (powerPelletActive || ghost.scared) {
        // Scared Ghost (Flashing Blue/White)
        const flash = Math.floor(Date.now() / 200) % 2 === 0;
        ctx.fillStyle = flash ? '#1D4ED8' : '#2563EB';
        ctx.shadowColor = '#3B82F6';
        ctx.shadowBlur = 8;
      } else {
        ctx.fillStyle = ghost.color;
        ctx.shadowColor = ghost.color;
        ctx.shadowBlur = 6;
      }
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ghost Eyes
      if (!powerPelletActive && !ghost.scared) {
        // White sclera
        ctx.beginPath();
        ctx.arc(-gr * 0.35, -gr * 0.2, gr * 0.28, 0, Math.PI * 2);
        ctx.arc(gr * 0.35, -gr * 0.2, gr * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();

        // Blue pupils
        ctx.beginPath();
        ctx.arc(-gr * 0.3, -gr * 0.2, gr * 0.14, 0, Math.PI * 2);
        ctx.arc(gr * 0.4, -gr * 0.2, gr * 0.14, 0, Math.PI * 2);
        ctx.fillStyle = '#1E40AF';
        ctx.fill();
      } else {
        // Scared Eyes (small dots / wavy expression)
        ctx.beginPath();
        ctx.arc(-gr * 0.35, -gr * 0.2, gr * 0.12, 0, Math.PI * 2);
        ctx.arc(gr * 0.35, -gr * 0.2, gr * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = '#FFB852';
        ctx.fill();
      }

      ctx.restore();
    });

    // 7. Bottom Canvas Pygame Status Overlay Bar
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, height - 24, width, 24);
    ctx.font = '10px "Courier New", monospace';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(`PACMAN: (${pacmanPos.x}, ${pacmanPos.y}) | DIR: ${pacmanDir}`, 10, height - 8);

    if (aiRunning && qValues) {
      ctx.fillStyle = '#34D399';
      ctx.fillText(`BEST Q: ${Math.max(qValues.UP, qValues.DOWN, qValues.LEFT, qValues.RIGHT)}`, width - 150, height - 8);
    } else {
      ctx.fillStyle = '#FBBF24';
      ctx.fillText('MANUAL KEYBOARD: [W A S D / ARROWS]', width - 260, height - 8);
    }

  }, [map, pacmanPos, pacmanDir, ghosts, powerPelletActive, score, highScore, lives, aiRunning, qValues, showHeatmap, showAiRays, mouthAngle]);

  return (
    <div id="pacman-canvas-container" className="relative flex flex-col items-center bg-slate-950 p-2 sm:p-4 rounded-b-xl border-x border-b border-slate-800 shadow-2xl overflow-hidden">
      <canvas
        id="pacman-game-canvas"
        ref={canvasRef}
        width={570}
        height={630}
        className="w-full max-w-[570px] h-auto rounded-lg border border-slate-800 shadow-inner bg-slate-950 cursor-crosshair touch-none"
      />

      {/* Manual Touch D-Pad for Mobile or On-Screen Click Controls */}
      {!aiRunning && onManualMove && (
        <div id="manual-dpad-overlay" className="mt-3 flex flex-col items-center sm:hidden bg-slate-900/90 p-2 rounded-xl border border-slate-800">
          <span className="text-[10px] font-mono text-slate-400 mb-1">MANUAL TOUCH CONTROLS</span>
          <div className="grid grid-cols-3 gap-1.5 w-32">
            <div />
            <button
              onClick={() => onManualMove('UP')}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-yellow-400 font-bold rounded text-xs active:bg-yellow-500 active:text-black"
            >
              ▲
            </button>
            <div />
            <button
              onClick={() => onManualMove('LEFT')}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-yellow-400 font-bold rounded text-xs active:bg-yellow-500 active:text-black"
            >
              ◄
            </button>
            <button
              onClick={() => onManualMove('DOWN')}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-yellow-400 font-bold rounded text-xs active:bg-yellow-500 active:text-black"
            >
              ▼
            </button>
            <button
              onClick={() => onManualMove('RIGHT')}
              className="py-2 bg-slate-800 hover:bg-slate-700 text-yellow-400 font-bold rounded text-xs active:bg-yellow-500 active:text-black"
            >
              ►
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
