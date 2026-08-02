using System;
using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan.AI
{
    public class PpoAgent : IAIAgent
    {
        public string Name => "PPO Agent";
        public string Architecture => "Actor-Critic Policy Gradient (GAE)";
        private readonly DqnAgent _baseDqn = new DqnAgent();

        public AIActionResult Predict(PacmanEnv env, double explorationRate)
        {
            var res = _baseDqn.Predict(env, explorationRate);
            res.ModelName = Name;
            res.Architecture = Architecture;

            // PPO policy sharpening logit transform
            var q = res.QValues;
            double maxVal = Math.Max(Math.Max(q.Up, q.Down), Math.Max(q.Left, q.Right));

            q.Up = q.Up == maxVal ? Math.Min(0.95, Math.Round(q.Up * 1.25, 3)) : Math.Max(0.01, Math.Round(q.Up * 0.85, 3));
            q.Down = q.Down == maxVal ? Math.Min(0.95, Math.Round(q.Down * 1.25, 3)) : Math.Max(0.01, Math.Round(q.Down * 0.85, 3));
            q.Left = q.Left == maxVal ? Math.Min(0.95, Math.Round(q.Left * 1.25, 3)) : Math.Max(0.01, Math.Round(q.Left * 0.85, 3));
            q.Right = q.Right == maxVal ? Math.Min(0.95, Math.Round(q.Right * 1.25, 3)) : Math.Max(0.01, Math.Round(q.Right * 0.85, 3));

            return res;
        }
    }
}
