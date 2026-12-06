// world.js — one job: the three scenes, their hotspots, and the puzzle
// logic. A hotspot is { id, label, x, y, w, h, gx, look, use, click }.
// `gx` is where Tunde walks to before the action runs. `use(item, G)`
// returns a line to say (or null when the item does not fit); `click(G)`
// is the no-item default. Exits are hotspots whose click changes scene.

import { BABA, EXAMINE, NO_FIT, SUCCESS, babaLine, objectiveFor, stageFromFlags } from './dialogue.js';
import { addItem, removeItem, startingInventory, swapItem } from './inventory.js';

export function createState() {
  return {
    scene: 'cottage',
    inventory: startingInventory(),
    selected: null,
    flags: {
      teaGiven: false,
      keyGiven: false,
      gateOiled: false,
      doorUnlocked: false,
      oilIn: false,
      lensClean: false,
      lampLit: false,
      won: false,
    },
    tunde: { x: 350, y: 500, tx: 350, walking: false, facing: 1, bob: 0 },
    dialogue: { text: BABA.greeting, until: 0 },
    objective: 'Make Baba Sule a cup of tea',
    clicks: 0,
    hover: null,
    beamAngle: -0.6,
    winAt: 0,
  };
}

// Say a line in the dialogue bar for a while.
export function say(G, text, holdMs = 5200) {
  G.dialogue = { text, until: performance.now() + holdMs };
}

// Refresh the objective line from the flags.
export function refreshObjective(G) {
  G.objective = objectiveFor(stageFromFlags(G.flags));
}

// ---- Hotspot actions -------------------------------------------------------

function usePump(G, item) {
  if (item === 'kettle-empty') {
    swapItem(G.inventory, 'kettle-empty', 'kettle-full');
    return SUCCESS['kettle-filled'];
  }
  return null;
}

function useStove(G, item) {
  if (item === 'kettle-full') {
    swapItem(G.inventory, 'kettle-full', 'kettle-empty');
    addItem(G.inventory, 'tea');
    return SUCCESS['tea-brewed'];
  }
  return null;
}

function useBaba(G, item) {
  if (item === 'tea') {
    removeItem(G.inventory, 'tea');
    addItem(G.inventory, 'key');
    G.flags.teaGiven = true;
    G.flags.keyGiven = true;
    refreshObjective(G);
    return SUCCESS['tea-given'];
  }
  return null;
}

function useDrum(G, item) {
  if (item === 'oil-empty') {
    swapItem(G.inventory, 'oil-empty', 'oil-full');
    return SUCCESS['oil-filled'];
  }
  return null;
}

function useGate(G, item) {
  if (item === 'oil-full') {
    G.flags.gateOiled = true;
    refreshObjective(G);
    return SUCCESS['gate-oiled'];
  }
  return null;
}

function useDoor(G, item) {
  if (item === 'key') {
    G.flags.doorUnlocked = true;
    refreshObjective(G);
    return SUCCESS['door-unlocked'];
  }
  return null;
}

function useReservoir(G, item) {
  if (item === 'oil-full') {
    swapItem(G.inventory, 'oil-full', 'oil-empty');
    G.flags.oilIn = true;
    refreshObjective(G);
    return SUCCESS['oil-in'];
  }
  return null;
}

function useLens(G, item) {
  if (item === 'rag') {
    G.flags.lensClean = true;
    refreshObjective(G);
    return SUCCESS['lens-clean'];
  }
  return null;
}

function useLamp(G, item) {
  if (item === 'matches') {
    if (!G.flags.oilIn) return 'Tunde: "The wick is dry — it needs oil first."';
    G.flags.lampLit = true;
    refreshObjective(G);
    return SUCCESS['lamp-lit'];
  }
  return null;
}

// After every successful action, check the win: oil in, lens clean, lamp lit.
export function checkWin(G) {
  const f = G.flags;
  if (!f.won && f.oilIn && f.lensClean && f.lampLit) {
    f.won = true;
    G.winAt = performance.now();
    G.objective = 'The light is back — Gull Rock is safe';
    say(G, 'Tunde: "The light is back! Dawn is coming, and the ships will see us!"', 9000);
    return true;
  }
  return false;
}

// ---- Scenes ----------------------------------------------------------------

// An exit hotspot: clicking it (with no item) moves Tunde to another scene.
function makeExit(id, label, x, y, w, h, gx, to, startX, look) {
  return {
    id, label, x, y, w, h, gx, look,
    use: () => null,
    click: (G) => {
      G.scene = to;
      G.tunde.x = startX;
      G.tunde.tx = startX;
      return null;
    },
  };
}

export const SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    hotspots: [
      { id: 'pump', label: 'Hand pump', x: 90, y: 320, w: 110, h: 180, gx: 205, look: EXAMINE.pump, use: usePump },
      { id: 'window', label: 'Window', x: 300, y: 110, w: 140, h: 120, gx: 370, look: EXAMINE.window, use: () => null },
      { id: 'baba', label: 'Baba Sule', x: 520, y: 290, w: 190, h: 210, gx: 615, look: EXAMINE.baba, use: useBaba,
        click: (G) => babaLine(G.flags) },
      { id: 'stove', label: 'Stove', x: 1030, y: 300, w: 160, h: 200, gx: 1080, look: EXAMINE.stove, use: useStove },
      makeExit('exitCliff', 'Door to the cliff path', 1196, 280, 80, 220, 1170, 'cliff', 200, EXAMINE.exitCliff),
    ],
  },
  cliff: {
    name: 'Cliff Path',
    hotspots: [
      { id: 'drum', label: 'Oil drum', x: 150, y: 360, w: 120, h: 140, gx: 210, look: EXAMINE.drum, use: useDrum },
      { id: 'sea', label: 'The sea', x: 330, y: 90, w: 480, h: 130, gx: 500, look: EXAMINE.window, use: () => null },
      { id: 'gate', label: 'Rusted gate', x: 480, y: 240, w: 200, h: 260, gx: 580, look: EXAMINE.gate, use: useGate },
      { id: 'door', label: 'Lighthouse door', x: 1010, y: 200, w: 170, h: 300, gx: 1090, look: EXAMINE.door, use: useDoor },
      makeExit('exitCottage', 'Back to the cottage', 4, 280, 80, 220, 100, 'cottage', 350, EXAMINE.exitCottage),
    ],
  },
  lamp: {
    name: 'Lamp Room',
    hotspots: [
      { id: 'window', label: 'Round window', x: 90, y: 110, w: 170, h: 130, gx: 180, look: EXAMINE.window, use: () => null },
      { id: 'reservoir', label: 'Lamp reservoir', x: 180, y: 380, w: 150, h: 120, gx: 255, look: EXAMINE.reservoir, use: useReservoir },
      { id: 'lens', label: 'Great lens', x: 520, y: 110, w: 240, h: 250, gx: 640, look: EXAMINE.lens, use: useLens },
      { id: 'lamp', label: 'Great lamp', x: 585, y: 340, w: 110, h: 110, gx: 640, look: EXAMINE.lamp, use: useLamp },
      makeExit('stairs', 'Stairs down', 1150, 300, 110, 200, 1150, 'cliff', 900, EXAMINE.stairs),
    ],
  },
};

export function hotspotsFor(G) {
  return SCENES[G.scene].hotspots;
}

// Find the hotspot under a point (logical canvas coordinates), topmost last.
export function hotspotAt(G, x, y) {
  const list = hotspotsFor(G);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Run a use after Tunde has walked to the hotspot. Returns the line said.
export function resolveUse(G, hotspot, itemId) {
  const line = hotspot.use(G, itemId);
  if (line) {
    say(G, line);
    if (hotspot.id === 'door' && G.flags.doorUnlocked) {
      // A beat after the key turns, Tunde steps inside.
      setTimeout(() => {
        if (!G.flags.won) {
          G.scene = 'lamp';
          G.tunde.x = 420;
          G.tunde.tx = 420;
        }
      }, 900);
    }
    checkWin(G);
    return line;
  }
  const noFit = NO_FIT[G.clicks % NO_FIT.length];
  say(G, noFit);
  return noFit;
}

// Run a no-item click after Tunde has walked to the hotspot.
export function resolveClick(G, hotspot) {
  if (hotspot.click) {
    const line = hotspot.click(G);
    if (line) say(G, line);
    return line;
  }
  if (hotspot.look) {
    say(G, hotspot.look);
    return hotspot.look;
  }
  return null;
}

// The win screen's Play again button, in logical coordinates.
export const PLAY_AGAIN = { x: 540, y: 470, w: 200, h: 64 };
