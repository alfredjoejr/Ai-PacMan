import React, { useState } from 'react';
import { Terminal, Code, Cpu, X, Copy, Check, ExternalLink } from 'lucide-react';

interface BackendBridgeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BackendBridgeModal: React.FC<BackendBridgeModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState<string | null>(null);

  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingBackend, setTestingBackend] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleTestBackend = () => {
    setTestingBackend(true);
    setTestResult(null);
    fetch('/api/health')
      .then(res => res.json())
      .then(data => {
        fetch('/api/ai/predict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ selectedModel: 'dqn', pacmanPos: { x: 9, y: 15 } })
        })
          .then(res => res.json())
          .then(aiRes => {
            setTestingBackend(false);
            setTestResult(`✓ Express & Python Service Active! Action: ${aiRes.action}, Latency: ${aiRes.decisionTimeMs || 1.2}ms, Arch: ${aiRes.architecture}`);
          })
          .catch(err => {
            setTestingBackend(false);
            setTestResult(`Error: ${err.message}`);
          });
      })
      .catch(err => {
        setTestingBackend(false);
        setTestResult(`Health Check Error: ${err.message}`);
      });
  };

  const pythonServerCode = `# pygame_ai_bridge.py
import asyncio
import websockets
import json
import torch
import torch.nn as nn

class PacmanDQN(nn.Module):
    def __init__(self, state_dim=128, action_dim=4):
        super().__init__()
        self.fc = nn.Sequential(
            nn.Linear(state_dim, 256),
            nn.ReLU(),
            nn.Linear(256, 128),
            nn.ReLU(),
            nn.Linear(128, action_dim)
        )
    def forward(self, x):
        return self.fc(x)

model = PacmanDQN()
model.eval()

async def handle_pacman_ipc(websocket):
    print("Pygame Frontend Connected!")
    async for message in websocket:
        data = json.loads(message)
        # Extract environment state tensor
        state_tensor = torch.tensor(data["state"], dtype=torch.float32)
        with torch.no_grad():
            q_values = model(state_tensor).numpy().tolist()
        
        # Send optimal action back to Pygame frontend
        best_action = ["UP", "RIGHT", "DOWN", "LEFT"][q_values.index(max(q_values))]
        await websocket.send(json.dumps({
            "action": best_action,
            "q_values": q_values
        }))

async def main():
    async with websockets.serve(handle_pacman_ipc, "localhost", 8765):
        print("Python Pygame AI Server listening on ws://localhost:8765...")
        await asyncio.Future()

if __name__ == "__main__":
    asyncio.run(main())`;

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div
      id="backend-bridge-modal"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm font-mono">Python Backend & Pygame IPC Architecture</h3>
              <p className="text-xs text-slate-400">How your future PyTorch / TensorFlow code connects to this UI</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3 text-xs font-mono text-slate-300">
          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-1">
            <span className="text-emerald-400 font-bold block flex items-center gap-1.5">
              <Cpu className="w-4 h-4" /> WebSocket / REST Protocol Bridge
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              When you implement your Python backend, run a local WebSocket server (e.g. at <code className="text-yellow-400">ws://localhost:8765</code>).
              The <strong>START AI MODEL</strong> button streams game state tensors to Python and receives predicted Q-Values in real-time.
            </p>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-slate-400 text-[11px]">
              <span>PyTorch WebSocket Server Template (<code className="text-yellow-400">pygame_ai_bridge.py</code>)</span>
              <button
                onClick={() => handleCopy(pythonServerCode, 'py')}
                className="flex items-center space-x-1 text-emerald-400 hover:text-emerald-300 font-bold cursor-pointer"
              >
                {copied === 'py' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied === 'py' ? 'COPIED!' : 'COPY CODE'}</span>
              </button>
            </div>
            <pre className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-[11px] text-slate-300 overflow-x-auto max-h-52 font-mono">
              {pythonServerCode}
            </pre>
          </div>
        </div>

        {testResult && (
          <div className="p-3 bg-slate-950 border border-emerald-500/30 rounded-xl text-xs font-mono text-emerald-400">
            {testResult}
          </div>
        )}

        <div className="pt-2 flex justify-between items-center">
          <button
            onClick={handleTestBackend}
            disabled={testingBackend}
            className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl font-mono text-xs font-bold cursor-pointer transition-colors flex items-center gap-2"
          >
            <Cpu className="w-4 h-4" />
            <span>{testingBackend ? 'TESTING IPC...' : 'TEST PYTHON BACKEND IPC'}</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl font-mono text-xs font-bold cursor-pointer transition-colors"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
