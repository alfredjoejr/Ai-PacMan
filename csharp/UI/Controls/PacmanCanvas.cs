using System;
using System.Collections.Generic;
using System.Globalization;
using System.Windows;
using System.Windows.Media;
using AiPacMan.Engine;
using AiPacMan.Models;

namespace AiPacMan.UI.Controls
{
    public class PacmanCanvas : FrameworkElement
    {
        public static readonly DependencyProperty EnvProperty =
            DependencyProperty.Register(nameof(Env), typeof(PacmanEnv), typeof(PacmanCanvas),
                new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender));

        public static readonly DependencyProperty QValuesProperty =
            DependencyProperty.Register(nameof(QValues), typeof(QValues), typeof(PacmanCanvas),
                new FrameworkPropertyMetadata(null, FrameworkPropertyMetadataOptions.AffectsRender));

        public static readonly DependencyProperty ShowRaysProperty =
            DependencyProperty.Register(nameof(ShowRays), typeof(bool), typeof(PacmanCanvas),
                new FrameworkPropertyMetadata(true, FrameworkPropertyMetadataOptions.AffectsRender));

        public static readonly DependencyProperty ShowHeatmapProperty =
            DependencyProperty.Register(nameof(ShowHeatmap), typeof(bool), typeof(PacmanCanvas),
                new FrameworkPropertyMetadata(false, FrameworkPropertyMetadataOptions.AffectsRender));

        public static readonly DependencyProperty AiRunningProperty =
            DependencyProperty.Register(nameof(AiRunning), typeof(bool), typeof(PacmanCanvas),
                new FrameworkPropertyMetadata(false, FrameworkPropertyMetadataOptions.AffectsRender));

        public PacmanEnv? Env
        {
            get => (PacmanEnv?)GetValue(EnvProperty);
            set => SetValue(EnvProperty, value);
        }

        public QValues? QValues
        {
            get => (QValues?)GetValue(QValuesProperty);
            set => SetValue(QValuesProperty, value);
        }

        public bool ShowRays
        {
            get => (bool)GetValue(ShowRaysProperty);
            set => SetValue(ShowRaysProperty, value);
        }

        public bool ShowHeatmap
        {
            get => (bool)GetValue(ShowHeatmapProperty);
            set => SetValue(ShowHeatmapProperty, value);
        }

        public bool AiRunning
        {
            get => (bool)GetValue(AiRunningProperty);
            set => SetValue(AiRunningProperty, value);
        }

        private readonly Dictionary<string, int> _visitCounts = new Dictionary<string, int>();
        private double _mouthAngle = 0.2;
        private double _mouthDelta = 0.04;
        private readonly System.Windows.Threading.DispatcherTimer _animTimer;

        public PacmanCanvas()
        {
            _animTimer = new System.Windows.Threading.DispatcherTimer
            {
                Interval = TimeSpan.FromMilliseconds(40)
            };
            _animTimer.Tick += (s, e) =>
            {
                _mouthAngle += _mouthDelta;
                if (_mouthAngle >= 0.45) { _mouthDelta = -0.04; _mouthAngle = 0.45; }
                else if (_mouthAngle <= 0.05) { _mouthDelta = 0.04; _mouthAngle = 0.05; }
                InvalidateVisual();
            };
            _animTimer.Start();
        }

        public void RecordVisit(int x, int y)
        {
            string key = $"{x},{y}";
            if (_visitCounts.ContainsKey(key)) _visitCounts[key]++;
            else _visitCounts[key] = 1;
        }

        public void Redraw()
        {
            InvalidateVisual();
        }

        protected override void OnRender(DrawingContext dc)
        {
            base.OnRender(dc);

            double width = ActualWidth > 0 ? ActualWidth : 570;
            double height = ActualHeight > 0 ? ActualHeight : 630;

            // Background (Arcade Dark)
            dc.DrawRectangle(new SolidColorBrush(Color.FromRgb(5, 7, 15)), null, new Rect(0, 0, width, height));

            if (Env == null) return;

            double cellW = width / PacmanEnv.GridCols;
            double cellH = (height - 40) / PacmanEnv.GridRows;
            double offsetY = 40;

            // 1. Top Arcade Score Bar
            dc.DrawRectangle(new SolidColorBrush(Color.FromRgb(17, 24, 39)),
                new Pen(new SolidColorBrush(Color.FromRgb(31, 41, 55)), 1),
                new Rect(0, 0, width, 40));

            var typeface = new Typeface(new FontFamily("Consolas, Courier New"), FontStyles.Normal, FontWeights.Bold, FontStretches.Normal);

            // 1UP
            var text1Up = new FormattedText("1UP", CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 12, new SolidColorBrush(Color.FromRgb(156, 163, 175)), 1.2);
            dc.DrawText(text1Up, new Point(20, 4));

            var textScore = new FormattedText(Env.Score.ToString("D6"), CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 16, Brushes.White, 1.2);
            dc.DrawText(textScore, new Point(20, 18));

            // High Score
            var textHs = new FormattedText("HIGH SCORE", CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 12, new SolidColorBrush(Color.FromRgb(156, 163, 175)), 1.2);
            dc.DrawText(textHs, new Point(width / 2 - 40, 4));

            var textHsVal = new FormattedText(Env.HighScore.ToString("D6"), CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 16, new SolidColorBrush(Color.FromRgb(255, 230, 0)), 1.2);
            dc.DrawText(textHsVal, new Point(width / 2 - 40, 18));

            // Lives
            var textLives = new FormattedText("LIVES", CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 12, new SolidColorBrush(Color.FromRgb(156, 163, 175)), 1.2);
            dc.DrawText(textLives, new Point(width - 80, 4));

            for (int l = 0; l < Env.Lives; l++)
            {
                double lx = width - 75 + l * 18;
                double ly = 26;
                dc.DrawEllipse(new SolidColorBrush(Color.FromRgb(255, 230, 0)), null, new Point(lx, ly), 5, 5);
            }

            // 2. Heatmap Layer
            if (ShowHeatmap && _visitCounts.Count > 0)
            {
                int maxVisits = 1;
                foreach (var v in _visitCounts.Values) if (v > maxVisits) maxVisits = v;

                for (int r = 0; r < PacmanEnv.GridRows; r++)
                {
                    for (int c = 0; c < PacmanEnv.GridCols; c++)
                    {
                        string key = $"{c},{r}";
                        if (_visitCounts.TryGetValue(key, out int visits) && visits > 0)
                        {
                            byte alpha = (byte)(Math.Min(0.7, (double)visits / maxVisits) * 255);
                            dc.DrawRectangle(new SolidColorBrush(Color.FromArgb(alpha, 239, 68, 68)), null,
                                new Rect(c * cellW, offsetY + r * cellH, cellW, cellH));
                        }
                    }
                }
            }

            // 3. Draw Maze Map
            var wallBrush = new SolidColorBrush(Color.FromRgb(15, 23, 42));
            var wallPen = new Pen(new SolidColorBrush(Color.FromRgb(33, 33, 222)), 2.5);
            var dotBrush = new SolidColorBrush(Color.FromRgb(255, 184, 82));
            var pelletBrush = Brushes.White;
            var gateBrush = new SolidColorBrush(Color.FromRgb(30, 27, 75));
            var gatePen = new Pen(new SolidColorBrush(Color.FromRgb(67, 56, 202)), 1);

            for (int r = 0; r < PacmanEnv.GridRows; r++)
            {
                for (int c = 0; c < PacmanEnv.GridCols; c++)
                {
                    int tile = Env.CurrentMap[r, c];
                    double x = c * cellW;
                    double y = offsetY + r * cellH;

                    if (tile == 1) // Wall
                    {
                        dc.DrawRectangle(wallBrush, wallPen, new Rect(x + 2, y + 2, cellW - 4, cellH - 4));
                    }
                    else if (tile == 2) // Dot
                    {
                        dc.DrawEllipse(dotBrush, null, new Point(x + cellW / 2, y + cellH / 2), cellW * 0.12, cellH * 0.12);
                    }
                    else if (tile == 3) // Power Pellet
                    {
                        dc.DrawEllipse(pelletBrush, null, new Point(x + cellW / 2, y + cellH / 2), cellW * 0.3, cellH * 0.3);
                    }
                    else if (tile == 4) // Ghost house gate
                    {
                        dc.DrawRectangle(gateBrush, gatePen, new Rect(x, y, cellW, cellH));
                    }
                }
            }

            // 4. AI Rays
            if (ShowRays && QValues != null)
            {
                double px = Env.PacmanPos.X * cellW + cellW / 2;
                double py = offsetY + Env.PacmanPos.Y * cellH + cellH / 2;

                var dirs = new[]
                {
                    (Direction.UP, 0.0, -cellH * 2, QValues.Up),
                    (Direction.DOWN, 0.0, cellH * 2, QValues.Down),
                    (Direction.LEFT, -cellW * 2, 0.0, QValues.Left),
                    (Direction.RIGHT, cellW * 2, 0.0, QValues.Right)
                };

                foreach (var d in dirs)
                {
                    if (d.Item4 > 0.02)
                    {
                        Color rayColor = d.Item4 > 0.5 ? Color.FromRgb(16, 185, 129) : d.Item4 > 0.2 ? Color.FromRgb(245, 158, 11) : Color.FromRgb(239, 68, 68);
                        var pen = new Pen(new SolidColorBrush(rayColor), Math.Max(1, d.Item4 * 5));
                        dc.DrawLine(pen, new Point(px, py), new Point(px + d.Item2 * d.Item4 * 1.5, py + d.Item3 * d.Item4 * 1.5));
                    }
                }

                // Ghost radar lines
                foreach (var g in Env.Ghosts)
                {
                    double gx = g.X * cellW + cellW / 2;
                    double gy = offsetY + g.Y * cellH + cellH / 2;
                    Color gColor = g.Scared ? Color.FromArgb(100, 59, 130, 246) : Color.FromArgb(100, 239, 68, 68);
                    dc.DrawLine(new Pen(new SolidColorBrush(gColor), 1), new Point(px, py), new Point(gx, gy));
                }
            }

            // 5. Draw Pac-Man
            double pmX = Env.PacmanPos.X * cellW + cellW / 2;
            double pmY = offsetY + Env.PacmanPos.Y * cellH + cellH / 2;
            double radius = Math.Min(cellW, cellH) * 0.42;

            dc.DrawEllipse(new SolidColorBrush(Color.FromRgb(255, 230, 0)), null, new Point(pmX, pmY), radius, radius);

            // Pacman eye
            dc.DrawEllipse(Brushes.Black, null, new Point(pmX + radius * 0.1, pmY - radius * 0.5), radius * 0.15, radius * 0.15);

            // 6. Draw Ghosts
            foreach (var g in Env.Ghosts)
            {
                double gx = g.X * cellW + cellW / 2;
                double gy = offsetY + g.Y * cellH + cellH / 2;
                double gr = Math.Min(cellW, cellH) * 0.42;

                Color gColor;
                try { gColor = (Color)ColorConverter.ConvertFromString(g.Color); }
                catch { gColor = Colors.Red; }

                if (Env.PowerPelletActive || g.Scared) gColor = Color.FromRgb(37, 99, 235);

                dc.DrawEllipse(new SolidColorBrush(gColor), null, new Point(gx, gy), gr, gr);

                // Ghost Eyes
                dc.DrawEllipse(Brushes.White, null, new Point(gx - gr * 0.35, gy - gr * 0.2), gr * 0.25, gr * 0.25);
                dc.DrawEllipse(Brushes.White, null, new Point(gx + gr * 0.35, gy - gr * 0.2), gr * 0.25, gr * 0.25);

                dc.DrawEllipse(new SolidColorBrush(Color.FromRgb(30, 64, 175)), null, new Point(gx - gr * 0.3, gy - gr * 0.2), gr * 0.12, gr * 0.12);
                dc.DrawEllipse(new SolidColorBrush(Color.FromRgb(30, 64, 175)), null, new Point(gx + gr * 0.35, gy - gr * 0.2), gr * 0.12, gr * 0.12);
            }

            // 7. Bottom Status Bar Overlay
            dc.DrawRectangle(new SolidColorBrush(Color.FromArgb(215, 15, 23, 42)), null, new Rect(0, height - 24, width, 24));

            var statusText = new FormattedText($"PACMAN: ({Env.PacmanPos.X}, {Env.PacmanPos.Y}) | DIR: {Env.PacmanDir}",
                CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 10, new SolidColorBrush(Color.FromRgb(148, 163, 184)), 1.2);
            dc.DrawText(statusText, new Point(10, height - 18));

            if (AiRunning && QValues != null)
            {
                double bestQ = Math.Max(Math.Max(QValues.Up, QValues.Down), Math.Max(QValues.Left, QValues.Right));
                var qText = new FormattedText($"BEST Q: {bestQ:F3}", CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 10, new SolidColorBrush(Color.FromRgb(52, 211, 153)), 1.2);
                dc.DrawText(qText, new Point(width - 120, height - 18));
            }
            else
            {
                var manualText = new FormattedText("MANUAL CONTROLS: [W A S D / ARROWS]", CultureInfo.InvariantCulture, FlowDirection.LeftToRight, typeface, 10, new SolidColorBrush(Color.FromRgb(251, 191, 36)), 1.2);
                dc.DrawText(manualText, new Point(width - 240, height - 18));
            }
        }
    }
}
