// dialogue.js — one job: every word anyone says, and what the objective
// line and the hint key show at each stage of the night.
// Baba Sule remembers: his greeting changes once he has his tea, and again
// once he has handed over the brass key.

import { STAGES } from './config.js';

export const BABA = {
  // First thing he says when Tunde clicks him, before any tea.
  greeting:
    'Baba Sule: "Ah, Tunde. My throat is dry as harmattan. A cup of tea, and this old man will tell you where the key is."',
  // After the tea is given, before the key is taken.
  afterTea:
    'Baba Sule: "Ahh! Proper tea. You will make a fine keeper. The brass key — take it. The lamp room is yours to mind now."',
  // Once the key has changed hands.
  afterKey:
    'Baba Sule: "Go on, boy. Oil the gate, mind the lens, and light her up before dawn. Gull Rock is counting on you."',
  // Clicking him again after the lamp is lit.
  afterWin:
    'Baba Sule: "There she is! The light is back. Your grandfather would be proud, Tunde."',
};

// What Tunde says when he looks at a hotspot with nothing selected.
export const EXAMINE = {
  pump: 'Tunde: "The hand pump. Cold water, straight from the well."',
  stove: 'Tunde: "The stove is warm. A kettle of water would brew nicely here."',
  baba: 'Tunde: "Baba Sule, keeper of this rock for forty years. He knows every bolt of her."',
  exitCliff: 'Tunde: "The door to the cliff path. The night is cold out there."',
  drum: 'Tunde: "An oil drum. Lamp oil — the lamp drinks a lot of it."',
  gate: 'Tunde: "The rusted gate. It has not moved in a year. It needs oil."',
  door: 'Tunde: "The lighthouse door. Locked tight."',
  exitCottage: 'Tunde: "Back to the cottage, where it is warm."',
  reservoir: 'Tunde: "The lamp reservoir. Empty as a dry well."',
  lens: 'Tunde: "The great lens. Salt and soot have dulled her."',
  lamp: 'Tunde: "The great lamp. Dark, cold, waiting."',
  stairs: 'Tunde: "The stairs down to the cliff path."',
  window: 'Tunde: "The sea, black as ink. Somewhere out there, ships are waiting for our light."',
};

// What Tunde says when a use does not fit.
export const NO_FIT = [
  'Tunde: "That will not work here."',
  'Tunde: "No — wrong tool for this."',
  'Tunde: "Hmm. That does nothing."',
];

// What each successful action says, keyed by the flag it sets.
export const SUCCESS = {
  'kettle-filled': 'Tunde: "The kettle gurgles full. Now, the stove."',
  'tea-brewed': 'Tunde: "Steam rises. The tea is ready — hot and strong."',
  'tea-given': 'Baba Sule: "Ahh! Proper tea. You will make a fine keeper."',
  'oil-filled': 'Tunde: "Glug, glug. The can is heavy with oil now."',
  'gate-oiled': 'Tunde: "The gate swings open, smooth as a song. The way is clear."',
  'door-unlocked': 'Tunde: "The key turns. The lighthouse door is open!"',
  'oil-in': 'Tunde: "Oil in the reservoir. The wick drinks it up."',
  'lens-clean': 'Tunde: "The lens shines like a new coin. She will throw the light far tonight."',
  'lamp-lit': 'Tunde: "The lamp catches! Light floods the room!"',
};

// Hints for the H key, one per stage. Never just "click the thing" — each
// hint names the next concrete step.
export const HINTS = {
  tea: 'Hint: Fill the kettle at the hand pump, brew it on the stove, then give the tea to Baba Sule.',
  gate: 'Hint: Fill the oil can at the drum on the cliff path, then use the full can on the rusted gate.',
  door: 'Hint: Baba Sule gave you the brass key. Select it, then click the lighthouse door.',
  oil: 'Hint: The lamp reservoir is empty. Pour in the oil from your full can.',
  lens: 'Hint: The great lens is dulled with salt and soot. Clean it with the rag.',
  light: 'Hint: Oil is in and the lens is clean. Strike a match on the great lamp.',
  done: 'Hint: The light is back. Enjoy the dawn.',
};

// The objective line for each stage id.
export function objectiveFor(stageId) {
  const stage = STAGES.find((s) => s.id === stageId);
  return stage ? stage.objective : STAGES[0].objective;
}

// The stage Tunde is on, from the flags. The first unfinished stage wins.
export function stageFromFlags(flags) {
  if (flags.won) return 'done';
  if (flags.lampLit) return 'done';
  if (flags.lensClean) return 'light';
  if (flags.oilIn) return 'lens';
  if (flags.doorUnlocked) return 'oil';
  if (flags.gateOiled) return 'door';
  if (flags.keyGiven) return 'gate';
  return 'tea';
}

// Baba's current line, from what he remembers.
export function babaLine(flags) {
  if (flags.won || flags.lampLit) return BABA.afterWin;
  if (flags.keyGiven) return BABA.afterKey;
  if (flags.teaGiven) return BABA.afterTea;
  return BABA.greeting;
}
