// config.js — one job: every constant the game shares.
// The Last Light of Gull Rock — a point and click adventure.

export const CFG = {
  // Logical canvas size. The page scales the canvas to the window; all
  // hotspot and drawing coordinates are in this space.
  width: 1280,
  height: 720,

  // Layout bands.
  objectiveBar: { x: 0, y: 0, w: 1280, h: 44 },
  sceneTop: 44,
  sceneBottom: 560,
  dialogueBar: { x: 24, y: 568, w: 1232, h: 64 },
  inventoryBar: { x: 24, y: 640, w: 1232, h: 68 },
  inventorySlot: { w: 96, h: 56, gap: 10 },

  // Tunde's walk.
  walkSpeedPxPerSec: 260,
  groundY: 500,

  // Scenes in the order the story visits them.
  scenes: ['cottage', 'cliff', 'lamp'],

  // Palette: warm cottage amber, night cliff blues, dawn gold.
  colors: {
    nightSkyTop: '#0b1030',
    nightSkyBottom: '#233a63',
    dawnSkyTop: '#ff9e5e',
    dawnSkyBottom: '#ffe9a8',
    sea: '#123a5c',
    seaDawn: '#e8a34c',
    cottageWall: '#8a5a33',
    cottageWallDark: '#6e4525',
    cottageFloor: '#5d3d22',
    cliffRock: '#4a3f55',
    cliffRockLight: '#6b5a78',
    cliffGrass: '#2e5d3a',
    lighthouseWhite: '#f2ead8',
    lighthouseRed: '#b03a2e',
    lensGold: '#ffd94d',
    gold: '#ffd94d',
    goldDim: '#b89b2e',
    ink: '#1c1410',
    paper: '#f7ead0',
    dialogueBg: 'rgba(12, 10, 24, 0.82)',
    objectiveBg: 'rgba(12, 10, 24, 0.72)',
  },

  // How long (ms) a hint or a spoken line stays before it fades back to the
  // standing line for the scene.
  lineHoldMs: 5200,
};

// Stage order for the objective line and the hint system. Each stage is
// finished by the puzzle action named in `doneBy`.
export const STAGES = [
  { id: 'tea', objective: 'Make Baba Sule a cup of tea', doneBy: 'tea-given' },
  { id: 'gate', objective: 'Oil the rusted gate on the cliff path', doneBy: 'gate-oiled' },
  { id: 'door', objective: 'Unlock the lighthouse door with the brass key', doneBy: 'door-unlocked' },
  { id: 'oil', objective: 'Pour oil into the lamp reservoir', doneBy: 'oil-in' },
  { id: 'lens', objective: 'Clean the great lens with the rag', doneBy: 'lens-clean' },
  { id: 'light', objective: 'Light the great lamp with a match', doneBy: 'lamp-lit' },
  { id: 'done', objective: 'The light is back — Gull Rock is safe', doneBy: 'won' },
];
