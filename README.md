# 🕹️ Pac-Man AI Studio

A multi-platform suite featuring a React/TypeScript Arcade UI, Python AI Model Engines (DQN, PPO, Minimax), and a native Windows C# WPF application.

## System Architecture

```
Pac-Man AI Studio
├── Web & Python Stack (Web App / Cloud / Docker)
│   ├── React 19 + Vite + Canvas (Frontend UI & Arcade Canvas)
│   ├── Express.js (REST API Server)
│   └── Python 3.10 AI Engines (DQN, PPO, Minimax Agents)
└── Native C# Desktop Stack (Windows Executable)
    ├── .NET 10 WPF Dark Arcade UI
    ├── Native C# AI Agents & Game Matrix Engine (< 0.1ms tick)
    └── Compiled Single File Exe (dist/csharp/AiPacMan.exe)
```

---

## 🐳 Docker Setup (Web App + Python AI Backend)

The Web Application (React + Express + Python AI Engines) is fully containerized and deployable to any server or cloud platform using Docker.

### 1. Run with Docker Compose (Recommended)

```bash
# Build and start the containerized Web + Python AI stack
docker compose up -d
```
Access the application at `http://localhost:3000`.

### 2. Run with Docker CLI

```bash
# Build Docker image
docker build -t pacman-ai-studio .

# Run container on port 3000
docker run -d -p 3000:3000 --name pacman-ai-studio pacman-ai-studio
```

---

## 🖥️ Native C# Windows Desktop Application

The C# desktop app compiles into a self-contained single `.exe` binary with zero external runtime dependencies.

### Run Pre-built Binary
Execute `dist/csharp/AiPacMan.exe` directly on any 64-bit Windows machine.

### Build C# Executable from Source
```powershell
# Run from source
dotnet run --project csharp/AiPacMan.csproj

# Compile standalone single-file EXE
dotnet publish csharp/AiPacMan.csproj -c Release -r win-x64 --self-contained -p:PublishSingleFile=true -o dist/csharp
```

---

## 🚀 Local Development (Web Stack)

```bash
# Install dependencies
npm install

# Start Express + Vite dev server
npm run dev
```

---

## Project Directory Layout

```
├── Dockerfile              # Docker container build for Web + Python AI
├── docker-compose.yml      # Docker Compose configuration
├── .dockerignore           # Docker build context exclusions
├── server.ts               # Express.js API server
├── index.html              # Frontend entry HTML
├── package.json            # Node.js configuration
├── src/                    # React 19 + Canvas frontend UI
├── python/                 # Python AI Service & Agents (DQN, PPO, Minimax)
├── csharp/                 # Native .NET 10 C# WPF Application
│   ├── Engine/             # C# Pacman Matrix Engine (PacmanEnv.cs)
│   ├── AI/                 # C# AI Agents (DqnAgent, PpoAgent, MinimaxAgent)
│   ├── UI/Controls/        # WPF Custom Canvas Control (PacmanCanvas.cs)
│   └── MainWindow.xaml     # WPF Dark Arcade Interface
└── dist/csharp/
    └── AiPacMan.exe        # 🚀 Standalone Windows 64-bit Executable
```

## License

MIT
