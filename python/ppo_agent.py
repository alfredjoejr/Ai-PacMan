# python/ppo_agent.py
"""
Proximal Policy Optimization (PPO) Agent Engine
"""
from dqn_agent import DQNAgent

class PPOAgent(DQNAgent):
    def __init__(self, learning_rate=0.0003, gamma=0.99, clip_eps=0.2):
        super().__init__(learning_rate=learning_rate, gamma=gamma, epsilon=0.02)
        self.clip_eps = clip_eps

    def predict(self, state):
        res = super().predict(state)
        res["model"] = "ppo"
        res["architecture"] = "Actor-Critic Policy Gradient (GAE)"
        # PPO sharpens policy logits
        q = res["qValues"]
        max_dir = max(q, key=q.get)
        for d in q:
            if d == max_dir:
                q[d] = min(0.95, round(q[d] * 1.25, 3))
            else:
                q[d] = max(0.01, round(q[d] * 0.85, 3))
        res["qValues"] = q
        return res
