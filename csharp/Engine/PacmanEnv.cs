using System;
using System.Collections.Generic;
using AiPacMan.Models;

namespace AiPacMan.Engine
{
    public class PacmanEnv
    {
        public const int GridCols = 19;
        public const int GridRows = 21;

        // 1: Wall, 2: Dot, 3: Power Pellet, 0: Empty path, 4: Ghost house
        public static readonly int[,] InitialMap = new int[GridRows, GridCols]
        {
            {1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1},
            {1,3,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,3,1},
            {1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1},
            {1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1},
            {1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1},
            {1,2,1,1,2,1,2,1,1,1,1,1,2,1,2,1,1,2,1},
            {1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1},
            {1,1,1,1,2,1,1,1,0,1,0,1,1,1,2,1,1,1,1},
            {0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0},
            {1,1,1,1,2,1,0,1,1,4,1,1,0,1,2,1,1,1,1},
            {0,0,0,0,2,0,0,1,4,4,4,1,0,0,2,0,0,0,0},
            {1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1},
            {0,0,0,1,2,1,0,0,0,0,0,0,0,1,2,1,0,0,0},
            {1,1,1,1,2,1,0,1,1,1,1,1,0,1,2,1,1,1,1},
            {1,2,2,2,2,2,2,2,2,1,2,2,2,2,2,2,2,2,1},
            {1,2,1,1,2,1,1,1,2,1,2,1,1,1,2,1,1,2,1},
            {1,3,2,1,2,2,2,2,2,0,2,2,2,2,2,1,2,3,1},
            {1,1,2,1,2,1,2,1,1,1,1,1,2,1,2,1,2,1,1},
            {1,2,2,2,2,1,2,2,2,1,2,2,2,1,2,2,2,2,1},
            {1,2,1,1,1,1,1,1,2,1,2,1,1,1,1,1,1,2,1},
            {1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1}
        };

        public int[,] CurrentMap { get; private set; }
        public (int X, int Y) PacmanPos { get; set; }
        public Direction PacmanDir { get; set; }
        public List<GhostState> Ghosts { get; private set; }
        public int Score { get; set; }
        public int HighScore { get; set; } = 12450;
        public int Lives { get; set; } = 3;
        public int DotsLeft { get; private set; }
        public bool PowerPelletActive { get; private set; }
        public int PowerPelletTimer { get; private set; }
        public Random Rand { get; } = new Random();

        public PacmanEnv()
        {
            CurrentMap = CloneMap(InitialMap);
            PacmanPos = (9, 15);
            PacmanDir = Direction.RIGHT;
            Ghosts = CreateInitialGhosts();
            DotsLeft = CountTotalDots(CurrentMap);
        }

        public void Reset()
        {
            CurrentMap = CloneMap(InitialMap);
            PacmanPos = (9, 15);
            PacmanDir = Direction.RIGHT;
            Ghosts = CreateInitialGhosts();
            Score = 0;
            Lives = 3;
            DotsLeft = CountTotalDots(CurrentMap);
            PowerPelletActive = false;
            PowerPelletTimer = 0;
        }

        public static int[,] CloneMap(int[,] source)
        {
            int[,] dest = new int[GridRows, GridCols];
            Array.Copy(source, dest, source.Length);
            return dest;
        }

        public static int CountTotalDots(int[,] map)
        {
            int count = 0;
            for (int r = 0; r < GridRows; r++)
            {
                for (int c = 0; c < GridCols; c++)
                {
                    if (map[r, c] == 2 || map[r, c] == 3) count++;
                }
            }
            return count;
        }

        public static List<GhostState> CreateInitialGhosts()
        {
            return new List<GhostState>
            {
                new GhostState { Id = "blinky", Name = "Blinky", Color = "#FF0000", X = 9, Y = 8, TargetX = 9, TargetY = 8, Scared = false },
                new GhostState { Id = "pinky", Name = "Pinky", Color = "#FFB8FF", X = 8, Y = 10, TargetX = 8, TargetY = 10, Scared = false },
                new GhostState { Id = "inky", Name = "Inky", Color = "#00FFFF", X = 9, Y = 10, TargetX = 9, TargetY = 10, Scared = false },
                new GhostState { Id = "clyde", Name = "Clyde", Color = "#FFB852", X = 10, Y = 10, TargetX = 10, TargetY = 10, Scared = false }
            };
        }

        public static bool IsValidMove(int[,] map, int x, int y)
        {
            if (x < 0 || x >= GridCols) return true; // Tunnel wrap
            if (y < 0 || y >= GridRows) return false;
            return map[y, x] != 1;
        }

        public static (int X, int Y) GetNextTile(int x, int y, Direction dir)
        {
            int nx = x;
            int ny = y;
            if (dir == Direction.UP) ny--;
            if (dir == Direction.DOWN) ny++;
            if (dir == Direction.LEFT) nx--;
            if (dir == Direction.RIGHT) nx++;

            if (nx < 0) nx = GridCols - 1;
            if (nx >= GridCols) nx = 0;

            return (nx, ny);
        }

        public static int ManhattanDistance(int x1, int y1, int x2, int y2)
        {
            return Math.Abs(x1 - x2) + Math.Abs(y1 - y2);
        }

        public (int StepReward, bool AteDot, bool AtePowerPellet, bool AteGhost, bool CaughtByGhost) Step(Direction desiredDir)
        {
            int stepReward = 0;
            bool ateDot = false;
            bool atePowerPellet = false;
            bool ateGhost = false;
            bool caughtByGhost = false;

            // 1. Move Pacman
            var nextTile = GetNextTile(PacmanPos.X, PacmanPos.Y, desiredDir);
            if (IsValidMove(CurrentMap, nextTile.X, nextTile.Y))
            {
                PacmanPos = nextTile;
                PacmanDir = desiredDir;

                int cell = CurrentMap[nextTile.Y, nextTile.X];
                if (cell == 2)
                {
                    // Regular Dot
                    CurrentMap[nextTile.Y, nextTile.X] = 0;
                    Score += 10;
                    if (Score > HighScore) HighScore = Score;
                    DotsLeft = Math.Max(0, DotsLeft - 1);
                    stepReward += 10;
                    ateDot = true;
                }
                else if (cell == 3)
                {
                    // Power Pellet
                    CurrentMap[nextTile.Y, nextTile.X] = 0;
                    Score += 50;
                    PowerPelletActive = true;
                    PowerPelletTimer = 30;
                    stepReward += 50;
                    atePowerPellet = true;
                }
            }
            else
            {
                stepReward -= 5; // Wall bump penalty
            }

            // 2. Move Ghosts
            MoveGhosts();

            // 3. Collision Checks
            foreach (var g in Ghosts)
            {
                int dist = ManhattanDistance(PacmanPos.X, PacmanPos.Y, g.X, g.Y);
                g.DistanceToPacman = dist;

                if (dist <= 1)
                {
                    if (PowerPelletActive || g.Scared)
                    {
                        // Eat Ghost
                        Score += 200;
                        stepReward += 200;
                        g.X = 9;
                        g.Y = 10;
                        g.Scared = false;
                        ateGhost = true;
                    }
                    else
                    {
                        // Pacman Caught
                        Lives--;
                        PacmanPos = (9, 15);
                        stepReward -= 300;
                        caughtByGhost = true;
                        if (Lives <= 0)
                        {
                            Reset();
                        }
                        break;
                    }
                }
            }

            // Power pellet timer countdown
            if (PowerPelletActive)
            {
                PowerPelletTimer--;
                if (PowerPelletTimer <= 0)
                {
                    PowerPelletActive = false;
                }
            }

            return (stepReward, ateDot, atePowerPellet, ateGhost, caughtByGhost);
        }

        private void MoveGhosts()
        {
            var directions = new[] { Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT };

            foreach (var g in Ghosts)
            {
                g.Scared = PowerPelletActive;

                var validDirs = new List<Direction>();
                foreach (var d in directions)
                {
                    var nt = GetNextTile(g.X, g.Y, d);
                    if (IsValidMove(CurrentMap, nt.X, nt.Y))
                    {
                        validDirs.Add(d);
                    }
                }

                if (validDirs.Count == 0) continue;

                Direction chosenDir = validDirs[Rand.Next(validDirs.Count)];

                // Smart chase when not scared
                if (!PowerPelletActive && Rand.NextDouble() > 0.3)
                {
                    int minD = int.MaxValue;
                    foreach (var d in validDirs)
                    {
                        var nt = GetNextTile(g.X, g.Y, d);
                        int dist = ManhattanDistance(nt.X, nt.Y, PacmanPos.X, PacmanPos.Y);
                        if (dist < minD)
                        {
                            minD = dist;
                            chosenDir = d;
                        }
                    }
                }

                var nextT = GetNextTile(g.X, g.Y, chosenDir);
                g.X = nextT.X;
                g.Y = nextT.Y;
                g.DistanceToPacman = ManhattanDistance(g.X, g.Y, PacmanPos.X, PacmanPos.Y);
            }
        }
    }
}
