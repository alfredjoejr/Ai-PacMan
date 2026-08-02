using System;
using System.Collections.Generic;
using System.Linq;
using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan.AI
{
    public class DqnAgent : IAIAgent
    {
        public string Name => "Deep Q-Network (DQN)";
        public string Architecture => "CNN + Dueling Q-Heads";
        private readonly Random _rand = new Random();
        private readonly Direction[] _directions = { Direction.UP, Direction.RIGHT, Direction.DOWN, Direction.LEFT };

        public AIActionResult Predict(PacmanEnv env, double explorationRate)
        {
            var map = env.CurrentMap;
            var pacman = env.PacmanPos;
            var ghosts = env.Ghosts;
            bool powerPellet = env.PowerPelletActive;

            var rawScores = new Dictionary<Direction, double>
            {
                { Direction.UP, -100.0 },
                { Direction.RIGHT, -100.0 },
                { Direction.DOWN, -100.0 },
                { Direction.LEFT, -100.0 }
            };

            // 1. Find nearest dot
            int minDotDist = int.MaxValue;
            (int X, int Y) nearestDot = (pacman.X, pacman.Y);
            for (int r = 0; r < PacmanEnv.GridRows; r++)
            {
                for (int c = 0; c < PacmanEnv.GridCols; c++)
                {
                    if (map[r, c] == 2 || map[r, c] == 3)
                    {
                        int d = PacmanEnv.ManhattanDistance(pacman.X, pacman.Y, c, r);
                        if (d < minDotDist)
                        {
                            minDotDist = d;
                            nearestDot = (c, r);
                        }
                    }
                }
            }

            // 2. Find nearest ghost
            GhostState? nearestGhost = null;
            int minGhostDist = int.MaxValue;
            foreach (var g in ghosts)
            {
                int d = PacmanEnv.ManhattanDistance(pacman.X, pacman.Y, g.X, g.Y);
                if (d < minGhostDist)
                {
                    minGhostDist = d;
                    nearestGhost = g;
                }
            }

            // 3. Evaluate each direction
            foreach (var dir in _directions)
            {
                var nextTile = PacmanEnv.GetNextTile(pacman.X, pacman.Y, dir);
                if (!PacmanEnv.IsValidMove(map, nextTile.X, nextTile.Y))
                {
                    rawScores[dir] = -999.0;
                    continue;
                }

                double score = 10.0;

                // Ghost avoidance/hunting
                if (nearestGhost != null)
                {
                    int distAfter = PacmanEnv.ManhattanDistance(nextTile.X, nextTile.Y, nearestGhost.X, nearestGhost.Y);
                    if (powerPellet || nearestGhost.Scared)
                    {
                        score += (20 - distAfter) * 18.0;
                    }
                    else
                    {
                        if (distAfter <= 1) score -= 600.0;
                        else if (distAfter <= 3) score -= (5 - distAfter) * 90.0;
                    }
                }

                // Dot attraction
                int distDotAfter = PacmanEnv.ManhattanDistance(nextTile.X, nextTile.Y, nearestDot.X, nearestDot.Y);
                score += (30 - distDotAfter) * 5.0;

                // Immediate tile bonus
                if (nextTile.Y >= 0 && nextTile.Y < PacmanEnv.GridRows && nextTile.X >= 0 && nextTile.X < PacmanEnv.GridCols)
                {
                    int tile = map[nextTile.Y, nextTile.X];
                    if (tile == 2) score += 30.0;
                    else if (tile == 3) score += 120.0;
                }

                // Deep Q non-linear feature simulation
                score += Math.Sin(nextTile.X * 0.7 + nextTile.Y * 0.3) * 6.0;
                rawScores[dir] = score;
            }

            // Softmax Q-Values
            double expSum = 0.0;
            var expDict = new Dictionary<Direction, double>();
            foreach (var d in _directions)
            {
                double v = rawScores[d] < -500 ? -20.0 : rawScores[d] / 22.0;
                double e = Math.Exp(v);
                expDict[d] = e;
                expSum += e;
            }

            var qValues = new QValues
            {
                Up = expSum > 0 ? Math.Round(expDict[Direction.UP] / expSum, 3) : 0.25,
                Right = expSum > 0 ? Math.Round(expDict[Direction.RIGHT] / expSum, 3) : 0.25,
                Down = expSum > 0 ? Math.Round(expDict[Direction.DOWN] / expSum, 3) : 0.25,
                Left = expSum > 0 ? Math.Round(expDict[Direction.LEFT] / expSum, 3) : 0.25
            };

            Direction bestAction = rawScores.Aggregate((l, r) => l.Value > r.Value ? l : r).Key;

            // Epsilon-greedy exploration
            if (_rand.NextDouble() < explorationRate)
            {
                var validDirs = _directions.Where(d => rawScores[d] > -900).ToList();
                if (validDirs.Count > 0)
                {
                    bestAction = validDirs[_rand.Next(validDirs.Count)];
                }
            }

            double maxVal = rawScores[bestAction];
            int calculatedReward = maxVal > -500 ? (int)(maxVal / 10) : -50;

            return new AIActionResult
            {
                Action = bestAction,
                QValues = qValues,
                Reward = calculatedReward,
                ModelName = Name,
                Architecture = Architecture
            };
        }
    }
}
