using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan.AI
{
    public interface IAIAgent
    {
        string Name { get; }
        string Architecture { get; }
        AIActionResult Predict(PacmanEnv env, double explorationRate);
    }
}
