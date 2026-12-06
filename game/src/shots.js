// shots.js — one job: stage the game for screenshots.
// The maker passes ?shot=start|play|lamp|end in the page URL; each one
// puts the game in the state its screenshot shows. Playing normally
// (no query) starts the story at the beginning. Nothing here changes how
// the game plays — it only sets flags and positions.

import { addItem, removeItem } from './inventory.js';
import { BABA, babaLine } from './dialogue.js';
import { refreshObjective, say } from './world.js';

export function applyShot(G) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return null;

  if (shot === 'start') {
    // The cover: the cottage, Tunde and Baba Sule, a dialogue line up, and
    // four objects already in the inventory strip.
    G.scene = 'cottage';
    G.tunde.x = 350;
    G.tunde.tx = 350;
    G.dialogue = { text: BABA.greeting, until: performance.now() + 60000 };
    return 'start';
  }

  if (shot === 'play') {
    // Mid-game on the cliff path: tea given, key in hand, oil can full,
    // the rusted gate still shut.
    G.scene = 'cliff';
    G.flags.teaGiven = true;
    G.flags.keyGiven = true;
    removeItem(G.inventory, 'tea');
    removeItem(G.inventory, 'kettle-empty');
    removeItem(G.inventory, 'oil-empty');
    addItem(G.inventory, 'oil-full');
    addItem(G.inventory, 'key');
    G.tunde.x = 300;
    G.tunde.tx = 300;
    refreshObjective(G);
    say(G, 'Tunde: "The gate is rusted shut. A squirt of oil should free it."', 60000);
    return 'play';
  }

  if (shot === 'lamp') {
    // The lamp room: door unlocked, oil in the reservoir, lens still dull.
    G.scene = 'lamp';
    G.flags.teaGiven = true;
    G.flags.keyGiven = true;
    G.flags.gateOiled = true;
    G.flags.doorUnlocked = true;
    G.flags.oilIn = true;
    removeItem(G.inventory, 'tea');
    removeItem(G.inventory, 'kettle-empty');
    removeItem(G.inventory, 'oil-empty');
    removeItem(G.inventory, 'oil-full');
    addItem(G.inventory, 'key');
    G.tunde.x = 420;
    G.tunde.tx = 420;
    refreshObjective(G);
    say(G, 'Tunde: "The lens is dulled with salt. Clean it, then light her."', 60000);
    return 'lamp';
  }

  if (shot === 'end') {
    // The win screen: lamp lit, lens clean, oil in, dawn breaking.
    G.flags.teaGiven = true;
    G.flags.keyGiven = true;
    G.flags.gateOiled = true;
    G.flags.doorUnlocked = true;
    G.flags.oilIn = true;
    G.flags.lensClean = true;
    G.flags.lampLit = true;
    G.flags.won = true;
    G.winAt = performance.now();
    G.clicks = 23;
    G.objective = 'The light is back — Gull Rock is safe';
    say(G, babaLine(G.flags), 60000);
    return 'end';
  }

  return null;
}
