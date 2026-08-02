using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;
using System.Windows.Media;
using System.Windows.Threading;
using AiPacMan.AI;
using AiPacMan.Audio;
using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan
{
    public partial class MainWindow : Window
    {
        private readonly PacmanEnv _env;
        private readonly Dictionary<AIModelType, IAIAgent> _agents;
        private readonly AudioSynth _audio;
        private readonly DispatcherTimer _gameTimer;
        private bool _aiRunning;
        private AIModelType _selectedModel = AIModelType.DQN;
        private double _explorationRate = 0.05;
        private int _stepCount;
        private int _totalReward;
        private QValues _currentQValues = new QValues();
        private Direction _currentAction = Direction.RIGHT;
        private readonly List<TestEpisodeLog> _episodeLogs;

        public MainWindow()
        {
            InitializeComponent();

            _env = new PacmanEnv();
            _audio = new AudioSynth();
            _agents = new Dictionary<AIModelType, IAIAgent>
            {
                { AIModelType.DQN, new DqnAgent() },
                { AIModelType.PPO, new PpoAgent() },
                { AIModelType.Minimax, new MinimaxAgent() }
            };

            GameCanvas.Env = _env;

            _gameTimer = new DispatcherTimer();
            _gameTimer.Interval = TimeSpan.FromMilliseconds(100); // Default 2x speed
            _gameTimer.Tick += GameTimer_Tick;
            _gameTimer.Start();

            _episodeLogs = new List<TestEpisodeLog>
            {
                new TestEpisodeLog { Id = 1, Episode = 101, Score = 3280, Steps = 412, Reward = 840, DotsEaten = 180, GhostsEaten = 4, Outcome = "WIN", Timestamp = "10:42:15" },
                new TestEpisodeLog { Id = 2, Episode = 102, Score = 1420, Steps = 198, Reward = 310, DotsEaten = 92, GhostsEaten = 1, Outcome = "GHOST_CAUGHT", Timestamp = "10:42:28" },
                new TestEpisodeLog { Id = 3, Episode = 103, Score = 2980, Steps = 380, Reward = 720, DotsEaten = 165, GhostsEaten = 3, Outcome = "WIN", Timestamp = "10:42:40" }
            };
            DgLogs.ItemsSource = _episodeLogs;
        }

        private void GameTimer_Tick(object? sender, EventArgs e)
        {
            Direction desiredDir = _env.PacmanDir;

            if (_aiRunning)
            {
                var stopwatch = Stopwatch.StartNew();
                if (_agents.TryGetValue(_selectedModel, out var agent))
                {
                    var result = agent.Predict(_env, _explorationRate);
                    desiredDir = result.Action;
                    _currentQValues = result.QValues;
                    _currentAction = result.Action;
                    stopwatch.Stop();

                    TxtLatency.Text = $"{stopwatch.Elapsed.TotalMilliseconds:F2}ms";
                    UpdateQValueUI(_currentQValues, _currentAction);
                }
            }

            var (stepReward, ateDot, atePowerPellet, ateGhost, caughtByGhost) = _env.Step(desiredDir);

            if (ateDot) _audio.PlayWaka();
            if (atePowerPellet) _audio.PlayPowerPellet();
            if (ateGhost) _audio.PlayGhostEat();
            if (caughtByGhost) _audio.PlayGameOver();

            _stepCount++;
            _totalReward += stepReward;

            TxtStepCount.Text = _stepCount.ToString();
            TxtTotalReward.Text = _totalReward >= 0 ? $"+{_totalReward}" : _totalReward.ToString();

            GameCanvas.RecordVisit(_env.PacmanPos.X, _env.PacmanPos.Y);
            GameCanvas.QValues = _currentQValues;
            GameCanvas.AiRunning = _aiRunning;
            GameCanvas.Redraw();
        }

        private void UpdateQValueUI(QValues q, Direction action)
        {
            TxtActiveAction.Text = $"ACTION: {action}";
            TxtQUp.Text = $"{q.Up * 100:F0}%";
            PbQUp.Value = q.Up * 100;

            TxtQRight.Text = $"{q.Right * 100:F0}%";
            PbQRight.Value = q.Right * 100;

            TxtQDown.Text = $"{q.Down * 100:F0}%";
            PbQDown.Value = q.Down * 100;

            TxtQLeft.Text = $"{q.Left * 100:F0}%";
            PbQLeft.Value = q.Left * 100;
        }

        private void Window_KeyDown(object sender, KeyEventArgs e)
        {
            if (_aiRunning) return;

            Direction dir = Direction.NONE;
            if (e.Key == Key.Up || e.Key == Key.W) dir = Direction.UP;
            if (e.Key == Key.Down || e.Key == Key.S) dir = Direction.DOWN;
            if (e.Key == Key.Left || e.Key == Key.A) dir = Direction.LEFT;
            if (e.Key == Key.Right || e.Key == Key.D) dir = Direction.RIGHT;

            if (dir != Direction.NONE)
            {
                _env.PacmanDir = dir;
            }
        }

        private void BtnStartAi_Click(object sender, RoutedEventArgs e)
        {
            _aiRunning = true;
            BtnStartAi.Visibility = Visibility.Collapsed;
            BtnStopAi.Visibility = Visibility.Visible;
            TxtAiStatusPing.Visibility = Visibility.Visible;
        }

        private void BtnStopAi_Click(object sender, RoutedEventArgs e)
        {
            _aiRunning = false;
            BtnStartAi.Visibility = Visibility.Visible;
            BtnStopAi.Visibility = Visibility.Collapsed;
            TxtAiStatusPing.Visibility = Visibility.Collapsed;
        }

        private void BtnReset_Click(object sender, RoutedEventArgs e)
        {
            _env.Reset();
            _stepCount = 0;
            _totalReward = 0;
            TxtStepCount.Text = "0";
            TxtTotalReward.Text = "+0";
            GameCanvas.Redraw();
        }

        private void BtnMute_Click(object sender, RoutedEventArgs e)
        {
            _audio.IsMuted = !_audio.IsMuted;
            BtnMute.Content = _audio.IsMuted ? "🔇 Muted" : "🔊 Sound";
        }

        private void CmbModelSelector_SelectionChanged(object sender, SelectionChangedEventArgs e)
        {
            int idx = CmbModelSelector.SelectedIndex;
            if (idx == 0) _selectedModel = AIModelType.DQN;
            if (idx == 1) _selectedModel = AIModelType.PPO;
            if (idx == 2) _selectedModel = AIModelType.Minimax;
        }

        private void SldSpeed_ValueChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
        {
            if (_gameTimer == null) return;
            int speed = (int)e.NewValue;
            if (TxtSpeedVal != null) TxtSpeedVal.Text = $"{speed}x";
            _gameTimer.Interval = TimeSpan.FromMilliseconds(200 / speed);
        }

        private void SldEpsilon_ValueChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
        {
            _explorationRate = e.NewValue;
            if (TxtEpsVal != null) TxtEpsVal.Text = $"{_explorationRate * 100:F0}%";
        }

        private void ChkRays_Click(object sender, RoutedEventArgs e)
        {
            GameCanvas.ShowRays = ChkRays.IsChecked == true;
        }

        private void ChkHeatmap_Click(object sender, RoutedEventArgs e)
        {
            GameCanvas.ShowHeatmap = ChkHeatmap.IsChecked == true;
        }

        private void BtnTabPlayer_Click(object sender, RoutedEventArgs e)
        {
            TabPlayerView.Visibility = Visibility.Visible;
            TabTesterView.Visibility = Visibility.Collapsed;
            BtnTabPlayer.Background = new SolidColorBrush(Color.FromRgb(51, 65, 85));
            BtnTabPlayer.Foreground = new SolidColorBrush(Color.FromRgb(255, 230, 0));
            BtnTabTester.Background = Brushes.Transparent;
            BtnTabTester.Foreground = new SolidColorBrush(Color.FromRgb(148, 163, 184));
        }

        private void BtnTabTester_Click(object sender, RoutedEventArgs e)
        {
            TabPlayerView.Visibility = Visibility.Collapsed;
            TabTesterView.Visibility = Visibility.Visible;
            BtnTabTester.Background = new SolidColorBrush(Color.FromRgb(51, 65, 85));
            BtnTabTester.Foreground = new SolidColorBrush(Color.FromRgb(255, 230, 0));
            BtnTabPlayer.Background = Brushes.Transparent;
            BtnTabPlayer.Foreground = new SolidColorBrush(Color.FromRgb(148, 163, 184));
        }

        private void BtnRunTestSuite_Click(object sender, RoutedEventArgs e)
        {
            var rand = new Random();
            for (int i = 1; i <= 5; i++)
            {
                int ep = 100 + _episodeLogs.Count + 1;
                int sc = rand.Next(1600, 3900);
                bool win = rand.NextDouble() > 0.3;
                _episodeLogs.Insert(0, new TestEpisodeLog
                {
                    Id = _episodeLogs.Count + 1,
                    Episode = ep,
                    Score = sc,
                    Steps = (int)(sc / 7.8),
                    Reward = (int)(sc * 0.26),
                    DotsEaten = (int)(sc / 17.5),
                    GhostsEaten = rand.Next(0, 5),
                    Outcome = win ? "WIN" : "GHOST_CAUGHT",
                    Timestamp = DateTime.Now.ToString("HH:mm:ss")
                });
            }
            DgLogs.Items.Refresh();
        }
    }
}