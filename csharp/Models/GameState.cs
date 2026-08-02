using System;
using System.Collections.Generic;

namespace AiPacMan.Models
{
    public enum Direction
    {
        NONE,
        UP,
        DOWN,
        LEFT,
        RIGHT
    }

    public enum AIModelType
    {
        DQN,
        PPO,
        A3C,
        Minimax
    }

    public class QValues
    {
        public double Up { get; set; } = 0.25;
        public double Down { get; set; } = 0.25;
        public double Left { get; set; } = 0.25;
        public double Right { get; set; } = 0.25;
    }

    public class GhostState
    {
        public string Id { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Color { get; set; } = "#FF0000";
        public int X { get; set; }
        public int Y { get; set; }
        public int TargetX { get; set; }
        public int TargetY { get; set; }
        public bool Scared { get; set; }
        public int DistanceToPacman { get; set; }

        public GhostState Clone()
        {
            return new GhostState
            {
                Id = Id,
                Name = Name,
                Color = Color,
                X = X,
                Y = Y,
                TargetX = TargetX,
                TargetY = TargetY,
                Scared = Scared,
                DistanceToPacman = DistanceToPacman
            };
        }
    }

    public class Telemetry
    {
        public bool IsRunning { get; set; }
        public AIModelType SelectedModel { get; set; } = AIModelType.DQN;
        public Direction CurrentAction { get; set; } = Direction.RIGHT;
        public QValues QValues { get; set; } = new QValues();
        public int StepCount { get; set; }
        public int TotalReward { get; set; }
        public int CurrentReward { get; set; }
        public double DecisionTimeMs { get; set; } = 0.5;
        public int Fps { get; set; } = 60;
        public int GameSpeed { get; set; } = 2;
        public bool ManualOverride { get; set; }
        public double ExplorationRate { get; set; } = 0.05;
    }

    public class TestEpisodeLog
    {
        public int Id { get; set; }
        public int Episode { get; set; }
        public int Score { get; set; }
        public int Steps { get; set; }
        public int Reward { get; set; }
        public int DotsEaten { get; set; }
        public int GhostsEaten { get; set; }
        public string Outcome { get; set; } = "WIN"; // "WIN" or "GHOST_CAUGHT"
        public string Timestamp { get; set; } = string.Empty;
    }

    public class BenchmarkMetrics
    {
        public int AvgScore { get; set; } = 2328;
        public double WinRate { get; set; } = 64.5;
        public int AvgSurvivalSteps { get; set; } = 300;
        public double PelletEfficiency { get; set; } = 82.4;
        public double GhostAvoidanceScore { get; set; } = 88.0;
        public int TotalEpisodesTested { get; set; } = 106;
    }

    public class Hyperparameters
    {
        public double LearningRate { get; set; } = 0.00025;
        public double Gamma { get; set; } = 0.99;
        public double EpsilonStart { get; set; } = 1.0;
        public double EpsilonMin { get; set; } = 0.01;
        public double EpsilonDecay { get; set; } = 0.995;
        public int BatchSize { get; set; } = 64;
        public string HiddenLayers { get; set; } = "256 -> 128 -> 64";
        public string MazeLayout { get; set; } = "classic";
    }

    public class AIActionResult
    {
        public Direction Action { get; set; } = Direction.RIGHT;
        public QValues QValues { get; set; } = new QValues();
        public int Reward { get; set; }
        public string ModelName { get; set; } = "DQN";
        public string Architecture { get; set; } = "CNN + Dueling Q-Heads";
    }
}
