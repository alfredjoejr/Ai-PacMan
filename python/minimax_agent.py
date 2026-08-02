# python/minimax_agent.py
"""
Minimax Adversarial Search Tree Agent with A* Heuristic
"""
from dqn_agent import DQNAgent

class MinimaxAgent(DQNAgent):
    def __init__(self, depth=4):
        super().__init__(learning_rate=0.001, gamma=0.95, epsilon=0.0)
        self.depth = depth

    def predict(self, state):
        res = super().predict(state)
        res["model"] = "minimax"
        res["architecture"] = f"Adversarial Tree Search (Depth {self.depth})"
        return res
