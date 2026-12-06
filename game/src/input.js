// input.js — one job: mouse and keyboard, and Tunde's walk.
// Clicking a hotspot sends Tunde walking to it first; the action only runs
// once he arrives, so the answer is never instant. Hovering a hotspot
// shows its label next to the cursor. Number keys pick inventory items,
// H asks for a hint.

import { CFG } from './config.js';
import { ITEMS, orderedInventory } from './inventory.js';
import { HINTS, NO_FIT, stageFromFlags } from './dialogue.js';
import { PLAY_AGAIN, checkWin, hotspotAt, hotspotsFor, resolveClick, resolveUse, say } from './world.js';
import { sfx } from './audio.js';

// Convert a pointer event to logical canvas coordinates.
function toLogical(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * CFG.width,
    y: ((e.clientY - r.top) / r.height) * CFG.height,
  };
}

function inventorySlotAt(G, x, y) {
  const bar = CFG.inventoryBar;
  if (y < bar.y || y > bar.y + bar.h) return null;
  const items = orderedInventory(G.inventory);
  for (let i = 0; i < items.length; i++) {
    const sx = bar.x + 14 + i * (CFG.inventorySlot.w + CFG.inventorySlot.gap);
    if (x >= sx && x <= sx + CFG.inventorySlot.w && y >= bar.y + 6 && y <= bar.y + 6 + CFG.inventorySlot.h) {
      return items[i];
    }
  }
  return null;
}

export function attachInput(canvas, G) {
  let pending = null; // { hotspot, itemId } waiting for Tunde to arrive.

  function startWalkTo(gx, done) {
    const t = G.tunde;
    t.tx = gx;
    t.facing = gx >= t.x ? 1 : -1;
    t.walking = true;
    pending = done;
  }

  // Called every frame from main.js: move Tunde, fire the pending action
  // when he arrives.
  function tick(dtMs) {
    const t = G.tunde;
    if (!t.walking) return;
    const step = (CFG.walkSpeedPxPerSec * dtMs) / 1000;
    const dx = t.tx - t.x;
    if (Math.abs(dx) <= step) {
      t.x = t.tx;
      t.walking = false;
      const done = pending;
      pending = null;
      if (done) done();
      return;
    }
    t.x += Math.sign(dx) * step;
    t.facing = Math.sign(dx);
  }

  canvas.addEventListener('pointermove', (e) => {
    const p = toLogical(canvas, e);
    G.mouse = p;
    const h = hotspotAt(G, p.x, p.y);
    G.hover = h;
    canvas.style.cursor = h || inventorySlotAt(G, p.x, p.y) ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    sfx.unlock();
    const p = toLogical(canvas, e);
    G.mouse = p;
    G.clicks += 1;

    // The win screen's Play again button.
    if (G.flags.won) {
      if (p.x >= PLAY_AGAIN.x && p.x <= PLAY_AGAIN.x + PLAY_AGAIN.w &&
          p.y >= PLAY_AGAIN.y && p.y <= PLAY_AGAIN.y + PLAY_AGAIN.h) {
        sfx.click();
        window.__game.restart();
      }
      return;
    }

    // Inventory slots select items.
    const itemId = inventorySlotAt(G, p.x, p.y);
    if (itemId) {
      G.selected = G.selected === itemId ? null : itemId;
      sfx.select();
      return;
    }

    // A hotspot click: walk there first, then act.
    const h = hotspotAt(G, p.x, p.y);
    if (!h) {
      G.selected = null;
      return;
    }
    if (G.tunde.walking) return; // one errand at a time.
    sfx.click();
    const selected = G.selected;
    startWalkTo(h.gx, () => {
      if (selected) {
        const line = resolveUse(G, h, selected);
        if (G.flags.won) sfx.win();
        else if (line && NO_FIT.includes(line)) sfx.wrong();
        else sfx.step();
        G.selected = null;
      } else {
        resolveClick(G, h);
        sfx.step();
      }
      checkWin(G);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (G.flags.won && (e.key === 'r' || e.key === 'R')) {
      window.__game.restart();
      return;
    }
    if (e.key >= '1' && e.key <= '9') {
      const items = orderedInventory(G.inventory);
      const idx = Number(e.key) - 1;
      if (items[idx]) {
        G.selected = G.selected === items[idx] ? null : items[idx];
        sfx.select();
      }
      return;
    }
    if (e.key === 'h' || e.key === 'H') {
      const stage = stageFromFlags(G.flags);
      say(G, HINTS[stage] || HINTS.tea, 6000);
    }
    if (e.key === 'Escape') G.selected = null;
  });

  return { tick };
}

// The current hotspots, for the test hook in main.js.
export function currentHotspots(G) {
  return hotspotsFor(G).map((h) => ({
    id: h.id,
    label: h.label,
    x: h.x + h.w / 2,
    y: h.y + h.h / 2,
    w: h.w,
    h: h.h,
  }));
}

export function currentInventorySlots(G) {
  const bar = CFG.inventoryBar;
  return orderedInventory(G.inventory).map((id, i) => {
    const x = bar.x + 14 + i * (CFG.inventorySlot.w + CFG.inventorySlot.gap);
    return { id, name: ITEMS[id].name, x: x + CFG.inventorySlot.w / 2, y: bar.y + 6 + CFG.inventorySlot.h / 2 };
  });
}
