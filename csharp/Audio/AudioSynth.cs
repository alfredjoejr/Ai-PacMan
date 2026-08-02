using System;
using System.Runtime.InteropServices;
using System.Threading.Tasks;

namespace AiPacMan.Audio
{
    public class AudioSynth
    {
        [DllImport("kernel32.dll", SetLastError = true)]
        private static extern bool Beep(uint dwFreq, uint dwDuration);

        public bool IsMuted { get; set; }
        private DateTime _lastWaka = DateTime.MinValue;

        public void PlayWaka()
        {
            if (IsMuted) return;
            if ((DateTime.Now - _lastWaka).TotalMilliseconds < 120) return;
            _lastWaka = DateTime.Now;

            Task.Run(() =>
            {
                try
                {
                    Beep(440, 40);
                }
                catch { }
            });
        }

        public void PlayPowerPellet()
        {
            if (IsMuted) return;
            Task.Run(() =>
            {
                try
                {
                    Beep(600, 100);
                }
                catch { }
            });
        }

        public void PlayGhostEat()
        {
            if (IsMuted) return;
            Task.Run(() =>
            {
                try
                {
                    Beep(800, 150);
                }
                catch { }
            });
        }

        public void PlayGameOver()
        {
            if (IsMuted) return;
            Task.Run(() =>
            {
                try
                {
                    Beep(300, 300);
                }
                catch { }
            });
        }
    }
}
