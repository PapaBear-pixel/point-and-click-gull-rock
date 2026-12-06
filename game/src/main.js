// main.js — one job: boot the game and run its loop.
// Wires the canvas, the state, the input and the art together, keeps the
// canvas fitted to the window, and exposes a small test hook on
// window.__game so an autopilot can read the state and find hotspots.

import { CFG } from './config.js';
import { draw } from './art.js';
import { attachInput, currentHotspots, currentInventorySlots } from './input.js';
import { applyShot } from './shots.js';
import { createState } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let G = createState();
const input = attachInput(canvas, G);
applyShot(G);

// Fit the 1280x720 canvas into the window, letterboxed.
function fit() {
  const scale = Math.min(window.innerWidth / CFG.width, window.innerHeight / CFG.height);
  canvas.width = CFG.width;
  canvas.height = CFG.height;
  canvas.style.width = `${Math.floor(CFG.width * scale)}px`;
  canvas.style.height = `${Math.floor(CFG.height * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

let last = performance.now();
function frame(now) {
  const dt = Math.min(now - last, 100);
  last = now;
  input.tick(dt);
  draw(ctx, G, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Test hook: state for the autopilot, never used by the game itself.
window.__game = {
  get state() {
    return {
      scene: G.scene,
      inventory: [...G.inventory],
      selected: G.selected,
      flags: { ...G.flags },
      tunde: { x: G.tunde.x, walking: G.tunde.walking },
      dialogue: G.dialogue.text,
      objective: G.objective,
      clicks: G.clicks,
      won: G.flags.won,
    };
  },
  hotspots() {
    return currentHotspots(G);
  },
  inventorySlots() {
    return currentInventorySlots(G);
  },
  restart() {
    // Replace the state's contents in place (never reassign G): the input
    // handlers closed over this same object.
    Object.assign(G, createState());
    applyShot(G);
  },
};
