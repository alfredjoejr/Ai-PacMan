# 🕹️ Pac-Man AI Studio

A front-end suite and Pygame-styled arcade canvas for Pac-Man AI model testing and active gameplay execution. Features multiple AI agents (DQN, PPO, A3C, Minimax) with real-time telemetry, Q-value visualization, and batch benchmarking.

## Features

- **Arcade Canvas** — Classic Pac-Man rendered via HTML5 Canvas with retro styling
- **AI Agent Control** — Start/stop AI models that autonomously play the game
- **Multiple AI Models** — DQN, PPO, A3C, and Minimax agents with configurable hyperparameters
- **Live Telemetry** — Q-value probability bars, ghost threat radar, reward tracking
- **Tester Suite** — Batch benchmarking with episode logs, convergence charts, and metrics
- **Python Backend** — Express server bridging to Python AI agents via CLI IPC
- **Sound FX** — Retro arcade sounds synthesized with Web Audio API

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Vite, Lucide Icons, Motion
- **Backend:** Express.js, tsx
- **AI Agents:** Python 3.10+ (DQN, PPO, Minimax heuristic agents)

## Getting Started

### Prerequisites

- Node.js 18+
- Python 3.10+ (for AI backend agents)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/Ai-PacMan.git
cd Ai-PacMan

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY (if using Gemini API features)
```

### Running

```bash
# Development mode (starts Express + Vite dev server)
npm run dev

# Production build
npm run build
npm start
```

The app will be available at `http://localhost:3000`.

### Environment Variables

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Google Gemini API key (optional, for AI API features) |
| `APP_URL` | Application URL for self-referential links |

## Project Structure

```
├── index.html              # Entry HTML
├── server.ts               # Express server (API routes + Vite middleware)
├── src/
│   ├── App.tsx             # Root component
│   ├── main.tsx            # React entry point
│   ├── types.ts            # TypeScript interfaces
│   ├── index.css           # Tailwind CSS import
│   ├── components/
│   │   ├── PacmanCanvas.tsx       # HTML5 Canvas game renderer
│   │   ├── PlayerView.tsx         # Main gameplay + AI control view
│   │   ├── TesterView.tsx         # Batch testing & benchmark UI
│   │   ├── AITelemetryPanel.tsx   # Live Q-values & agent metrics
│   │   ├── Navbar.tsx             # Top navigation bar
│   │   ├── PygameHeader.tsx       # Pygame-styled window title bar
│   │   └── BackendBridgeModal.tsx # Python IPC setup guide modal
│   └── utils/
│       ├── pacmanEngine.ts  # Game logic, map, movement, AI action calc
│       └── audioSynth.ts    # Web Audio API retro sound effects
├── python/
│   ├── ai_service.py        # CLI bridge for Python AI predict/benchmark
│   ├── dqn_agent.py         # Deep Q-Network agent
│   ├── ppo_agent.py         # PPO agent
│   ├── minimax_agent.py     # Minimax + A* heuristic agent
│   └── pacman_env.py        # Game environment matrix & helpers
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

## License

MIT
