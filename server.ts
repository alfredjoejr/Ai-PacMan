import express from "express";
import path from "path";
import { exec } from "child_process";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // API Routes FIRST
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Python AI Predict Endpoint
  app.post("/api/ai/predict", (req, res) => {
    const statePayload = JSON.stringify(req.body);
    // Escape quotes for bash argument safety
    const escaped = statePayload.replace(/'/g, "'\\''");
    
    exec(`python3 python/ai_service.py predict '${escaped}'`, { cwd: process.cwd() }, (error, stdout, stderr) => {
      if (error) {
        console.error("Python predict execution error:", error, stderr);
        return res.status(500).json({
          error: "Python AI Execution Error",
          action: "RIGHT",
          qValues: { UP: 0.25, DOWN: 0.25, LEFT: 0.25, RIGHT: 0.25 },
          reward: 0
        });
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        res.json(parsed);
      } catch (parseErr) {
        res.status(500).json({ error: "Failed to parse Python AI response" });
      }
    });
  });

  // Python AI Benchmark & Evaluation Endpoint
  app.post("/api/ai/benchmark", (req, res) => {
    const configPayload = JSON.stringify(req.body);
    const escaped = configPayload.replace(/'/g, "'\\''");

    exec(`python3 python/ai_service.py benchmark '${escaped}'`, { cwd: process.cwd() }, (error, stdout, stderr) => {
      if (error) {
        console.error("Python benchmark execution error:", error, stderr);
        return res.status(500).json({ error: "Python Benchmark Error" });
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        res.json(parsed);
      } catch (parseErr) {
        res.status(500).json({ error: "Failed to parse benchmark results" });
      }
    });
  });

  // Python AI Model Info Endpoint
  app.get("/api/ai/models", (_req, res) => {
    res.json({
      activeBackend: "Python 3.10 + PyTorch Environment",
      availableModels: [
        { id: "dqn", name: "Deep Q-Network (DQN)", architecture: "CNN + Dueling Q-Heads", framework: "PyTorch" },
        { id: "ppo", name: "PPO Agent", architecture: "Actor-Critic (GAE)", framework: "PyTorch" },
        { id: "a3c", name: "A3C Async Model", architecture: "Parallel Workers", framework: "PyTorch" },
        { id: "minimax", name: "Minimax + A* Heuristic", architecture: "Tree Search Depth-4", framework: "Python" }
      ]
    });
  });

  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pacman AI Express & Python Server running at http://0.0.0.0:${PORT}`);
  });
}

startServer();
