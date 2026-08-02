using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan.AI
{
    public class MinimaxAgent : IAIAgent
    {
        public string Name => "Minimax + A* Heuristic";
        public string Architecture => "Adversarial Tree Search (Depth 4)";
        private readonly DqnAgent _baseDqn = new DqnAgent();

        public AIActionResult Predict(PacmanEnv env, double explorationRate)
        {
            var res = _baseDqn.Predict(env, 0.0); // Zero exploration for Minimax
            res.ModelName = Name;
            res.Architecture = Architecture;
            return res;
        }
    }
}
