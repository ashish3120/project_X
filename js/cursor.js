// Licence CC BY-NC-SA 4.0
// Attribution — You must give appropriate credit.
// Non Commercial — You may not use the material for commercial purposes.

import TubesCursor from "https://cdn.jsdelivr.net/npm/threejs-components@0.0.19/build/cursors/tubes1.min.js";

/* Accessibility check */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (!reducedMotion) {
  const canvas = document.getElementById('cursor-canvas');
  if (canvas) {
    try {
      const app = TubesCursor(canvas, {
        tubes: {
          colors: ["#d4a94c", "#f0cc7a", "#ff9f43"],
          lights: {
            intensity: 200,
            colors: ["#fdf6e3", "#d4a94c", "#e84393", "#ffbe76"]
          }
        }
      });

      /* Change colors on click to rich luxury palettes */
      document.body.addEventListener('click', (e) => {
        // Avoid changing colors if user clicks interactive inputs
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
        
        const colors = randomColors(3);
        const lightsColors = randomColors(4);
        if (app && app.tubes) {
          app.tubes.setColors(colors);
          app.tubes.setLightsColors(lightsColors);
        }
      });

      function randomColors(count) {
        // Luxury warm palette generator: gold, amber, rose, berry, champagne
        const luxuryHueBases = [35, 45, 15, 330, 25, 200];
        return new Array(count).fill(0).map(() => {
          const baseHue = luxuryHueBases[Math.floor(Math.random() * luxuryHueBases.length)];
          const hue = (baseHue + Math.floor(Math.random() * 30 - 15) + 360) % 360;
          const sat = 70 + Math.floor(Math.random() * 30); // 70%-100%
          const light = 50 + Math.floor(Math.random() * 30); // 50%-80%
          return hslToHex(hue, sat, light);
        });
      }

      function hslToHex(h, s, l) {
        l /= 100;
        const a = s * Math.min(l, 1 - l) / 100;
        const f = n => {
          const k = (n + h / 30) % 12;
          const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
          return Math.round(255 * color).toString(16).padStart(2, '0');
        };
        return `#${f(0)}${f(8)}${f(4)}`;
      }
    } catch (err) {
      console.warn("TubesCursor initialization failed:", err);
    }
  }
}
