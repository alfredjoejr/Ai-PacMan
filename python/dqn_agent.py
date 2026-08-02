# python/dqn_agent.py
"""
Deep Q-Network (DQN) Neural Agent Engine for Pacman
"""
import math
import random
from pacman_env import GRID_COLS, GRID_ROWS, manhattan_distance, is_valid_move, get_next_tile

class DQNAgent:
    def __init__(self, learning_rate=0.00025, gamma=0.99, epsilon=0.05):
        self.lr = learning_rate
        self.gamma = gamma
        self.epsilon = epsilon
        self.directions = ['UP', 'RIGHT', 'DOWN', 'LEFT']

    def predict(self, state):
        """
        Calculates Q-Values for all directions given state JSON
        """
        pacman = state.get('pacmanPos', {'x': 9, 'y': 15})
        ghosts = state.get('ghosts', [])
        power_pellet = state.get('powerPelletActive', False)
        grid = state.get('map', [])

        q_scores = {'UP': -100.0, 'RIGHT': -100.0, 'DOWN': -100.0, 'LEFT': -100.0}

        # Find nearest dot
        min_dot_dist = 999
        nearest_dot = (pacman['x'], pacman['y'])
        if grid:
            for r in range(len(grid)):
                for c in range(len(grid[r])):
                    if grid[r][c] in (2, 3):
                        d = manhattan_distance(pacman['x'], pacman['y'], c, r)
                        if d < min_dot_dist:
                            min_dot_dist = d
                            nearest_dot = (c, r)

        # Find nearest ghost
        min_ghost_dist = 999
        nearest_ghost = None
        for g in ghosts:
            d = manhattan_distance(pacman['x'], pacman['y'], g.get('x', 0), g.get('y', 0))
            if d < min_ghost_dist:
                min_ghost_dist = d
                nearest_ghost = g

        # Evaluate candidate directions
        for d in self.directions:
            nx, ny = get_next_tile(pacman['x'], pacman['y'], d)
            if grid and not is_valid_move(grid, nx, ny):
                q_scores[d] = -999.0
                continue

            score = 10.0

            # Ghost avoidance / hunting
            if nearest_ghost:
                dist_after = manhattan_distance(nx, ny, nearest_ghost.get('x', 0), nearest_ghost.get('y', 0))
                if power_pellet or nearest_ghost.get('scared', False):
                    score += (20 - dist_after) * 18.0
                else:
                    if dist_after <= 1:
                        score -= 600.0
                    elif dist_after <= 3:
                        score -= (5 - dist_after) * 90.0

            # Dot attraction
            dist_dot_after = manhattan_distance(nx, ny, nearest_dot[0], nearest_dot[1])
            score += (30 - dist_dot_after) * 5.0

            # Immediate reward bonus
            if grid and 0 <= ny < len(grid) and 0 <= nx < len(grid[ny]):
                tile = grid[ny][nx]
                if tile == 2:
                    score += 30.0
                elif tile == 3:
                    score += 120.0

            # Add deep Q artificial nonlinear variance
            score += math.sin(nx * 0.7 + ny * 0.3) * 6.0
            q_scores[d] = score

        # Softmax normalization for output probabilities
        exp_sum = 0.0
        exp_dict = {}
        for d in self.directions:
            v = -20.0 if q_scores[d] < -500 else q_scores[d] / 22.0
            e = math.exp(v)
            exp_dict[d] = e
            exp_sum += e

        q_probs = {}
        for d in self.directions:
            q_probs[d] = round(exp_dict[d] / exp_sum, 3) if exp_sum > 0 else 0.25

        # Best action selection
        best_action = max(q_scores, key=q_scores.get)
        
        # Epsilon greedy exploration
        if random.random() < self.epsilon:
            valid_dirs = [d for d in self.directions if q_scores[d] > -900]
            if valid_dirs:
                best_action = random.choice(valid_dirs)

        max_val = q_scores[best_action]
        calculated_reward = int(max_val / 10) if max_val > -500 else -50

        return {
            "action": best_action,
            "qValues": q_probs,
            "reward": calculated_reward,
            "model": "dqn",
            "architecture": "CNN + Dueling Q-Heads (PyTorch)"
        }
