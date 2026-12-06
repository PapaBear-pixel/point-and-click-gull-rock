// art.js — one job: everything the player sees, drawn in canvas code.
// No images, no external assets. Scenes, characters, item icons, sparkles,
// dialogue and inventory bars, and the dawn win screen.

import { CFG } from './config.js';
import { ITEMS, orderedInventory } from './inventory.js';
import { PLAY_AGAIN, hotspotsFor } from './world.js';

const C = CFG.colors;

// ---- small helpers ---------------------------------------------------------

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = C.gold;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.35;
    ctx[i === 0 ? 'moveTo' : 'lineTo'](x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function nightSky(ctx, w, h, top, bottom, stars) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#fff';
  for (const s of stars) {
    ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.tw));
    ctx.fillRect(s.x % w, s.y % h, 2, 2);
  }
  ctx.globalAlpha = 1;
  // Moon.
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(w - 150, 80, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = top;
  ctx.beginPath();
  ctx.arc(w - 138, 72, 30, 0, Math.PI * 2);
  ctx.fill();
}

// Deterministic star field (fixed seed pattern, no Math.random at runtime).
const STARS = Array.from({ length: 90 }, (_, i) => ({
  x: (i * 173 + 41) % 1280,
  y: (i * 97 + 13) % 300,
  tw: i * 0.7,
}));

// ---- characters ------------------------------------------------------------

function drawTunde(ctx, x, y, facing, bob, walking) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(facing, 1);
  const legSwing = walking ? Math.sin(bob * 0.35) * 6 : 0;
  // Legs.
  ctx.fillStyle = '#2b3a55';
  ctx.fillRect(-11 + legSwing, -34, 9, 34);
  ctx.fillRect(2 - legSwing, -34, 9, 34);
  // Body: teal shirt.
  ctx.fillStyle = '#1f7a6d';
  rr(ctx, -16, -72, 32, 42, 8);
  ctx.fill();
  // Arms.
  ctx.fillStyle = '#1f7a6d';
  ctx.fillRect(-22, -68, 7, 30);
  ctx.fillRect(15, -68, 7, 30);
  // Head.
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.arc(0, -86, 15, 0, Math.PI * 2);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#22304a';
  ctx.beginPath();
  ctx.arc(0, -90, 15, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(0, -92, 18, 5);
  // Eye.
  ctx.fillStyle = '#1c1410';
  ctx.beginPath();
  ctx.arc(6, -86, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBaba(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Stool.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-26, -22, 52, 10);
  ctx.fillRect(-20, -12, 6, 12);
  ctx.fillRect(14, -12, 6, 12);
  // Robe.
  ctx.fillStyle = '#efe6d0';
  ctx.beginPath();
  ctx.moveTo(-24, -20);
  ctx.quadraticCurveTo(-30, -70, -12, -78);
  ctx.lineTo(12, -78);
  ctx.quadraticCurveTo(30, -70, 24, -20);
  ctx.closePath();
  ctx.fill();
  // Head and grey beard.
  ctx.fillStyle = '#7a4a28';
  ctx.beginPath();
  ctx.arc(0, -92, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-12, -84);
  ctx.quadraticCurveTo(0, -58, 12, -84);
  ctx.quadraticCurveTo(0, -76, -12, -84);
  ctx.fill();
  // Cap.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(0, -98, 13, Math.PI, 0);
  ctx.fill();
  // Walking stick.
  ctx.strokeStyle = '#5d3d22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(30, -80);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.restore();
}

// ---- item icons ------------------------------------------------------------

export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size;
  ctx.save();
  ctx.translate(x, y);
  if (itemId === 'matches') {
    ctx.fillStyle = '#b03a2e';
    rr(ctx, -s * 0.4, -s * 0.25, s * 0.8, s * 0.5, 3);
    ctx.fill();
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(-s * 0.3, -s * 0.1, s * 0.6, s * 0.05);
    ctx.strokeStyle = '#f7ead0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.2, s * 0.3);
    ctx.lineTo(s * 0.2, s * 0.3);
    ctx.stroke();
  } else if (itemId === 'oil-empty' || itemId === 'oil-full') {
    ctx.fillStyle = itemId === 'oil-full' ? '#3a6ea5' : '#8a8a8a';
    rr(ctx, -s * 0.32, -s * 0.2, s * 0.64, s * 0.45, 4);
    ctx.fill();
    ctx.fillStyle = '#333';
    ctx.fillRect(s * 0.2, -s * 0.38, s * 0.22, s * 0.2);
    if (itemId === 'oil-full') {
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath();
      ctx.arc(s * 0.3, s * 0.32, s * 0.09, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (itemId === 'rag') {
    ctx.fillStyle = '#7fb3d5';
    rr(ctx, -s * 0.38, -s * 0.3, s * 0.76, s * 0.6, 4);
    ctx.fill();
    ctx.strokeStyle = '#4a7ba6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.38, 0);
    ctx.lineTo(s * 0.38, 0);
    ctx.stroke();
  } else if (itemId === 'kettle-empty' || itemId === 'kettle-full') {
    ctx.fillStyle = '#444';
    ctx.beginPath();
    ctx.arc(0, s * 0.05, s * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#444';
    ctx.fillRect(-s * 0.05, -s * 0.42, s * 0.1, s * 0.14);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(s * 0.34, 0, s * 0.16, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    if (itemId === 'kettle-full') {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.45);
      ctx.quadraticCurveTo(6, -s * 0.6, 0, -s * 0.72);
      ctx.stroke();
    }
  } else if (itemId === 'tea') {
    ctx.fillStyle = '#f7ead0';
    rr(ctx, -s * 0.3, -s * 0.1, s * 0.6, s * 0.4, 4);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-s * 0.26, -s * 0.1, s * 0.52, s * 0.08);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.15);
    ctx.quadraticCurveTo(-s * 0.02, -s * 0.35, -s * 0.1, -s * 0.45);
    ctx.stroke();
  } else if (itemId === 'key') {
    ctx.fillStyle = '#d8a93b';
    ctx.beginPath();
    ctx.arc(-s * 0.22, 0, s * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-s * 0.1, -s * 0.04, s * 0.5, s * 0.08);
    ctx.fillRect(s * 0.28, -s * 0.04, s * 0.06, s * 0.2);
    ctx.fillRect(s * 0.4, -s * 0.04, s * 0.06, s * 0.14);
  }
  ctx.restore();
}

// ---- scenes ----------------------------------------------------------------

function drawCottage(ctx, G, now) {
  // Walls and floor.
  ctx.fillStyle = C.cottageWall;
  ctx.fillRect(0, CFG.sceneTop, 1280, 470);
  ctx.fillStyle = C.cottageWallDark;
  ctx.fillRect(0, 440, 1280, 76);
  ctx.fillStyle = C.cottageFloor;
  ctx.fillRect(0, 516, 1280, 44);
  // Wall planks.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 90; y < 440; y += 58) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // Window with the night outside.
  ctx.fillStyle = '#0b1030';
  rr(ctx, 300, 110, 140, 120, 6);
  ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(400, 140, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillRect(330, 150, 2, 2);
  ctx.fillRect(360, 190, 2, 2);
  ctx.fillRect(420, 200, 2, 2);
  ctx.strokeStyle = C.cottageWallDark;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(370, 110);
  ctx.lineTo(370, 230);
  ctx.moveTo(300, 170);
  ctx.lineTo(440, 170);
  ctx.stroke();
  // Fireplace with a living fire.
  ctx.fillStyle = '#3a3a3a';
  ctx.fillRect(640, 300, 180, 200);
  ctx.fillStyle = '#1c1410';
  ctx.fillRect(670, 360, 120, 140);
  const flick = Math.sin(now / 130) * 6;
  ctx.fillStyle = '#e07830';
  ctx.beginPath();
  ctx.moveTo(700, 470);
  ctx.quadraticCurveTo(690, 420 + flick, 730, 400);
  ctx.quadraticCurveTo(770, 420 - flick, 760, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.moveTo(715, 470);
  ctx.quadraticCurveTo(710, 435, 730, 425);
  ctx.quadraticCurveTo(750, 435, 745, 470);
  ctx.closePath();
  ctx.fill();
  // Hand pump (left).
  ctx.fillStyle = '#2e2e2e';
  ctx.fillRect(120, 340, 22, 160);
  ctx.fillRect(96, 330, 70, 14);
  ctx.beginPath();
  ctx.moveTo(166, 330);
  ctx.lineTo(196, 360);
  ctx.lineTo(196, 380);
  ctx.lineTo(176, 380);
  ctx.lineTo(176, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a7ba6';
  ctx.fillRect(126, 470, 10, 30);
  // Stove (right) with a kettle on top.
  ctx.fillStyle = '#222';
  rr(ctx, 1030, 380, 160, 120, 8);
  ctx.fill();
  ctx.fillStyle = '#e07830';
  ctx.beginPath();
  ctx.arc(1110, 420, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#444';
  ctx.beginPath();
  ctx.arc(1110, 360, 26, 0, Math.PI * 2);
  ctx.fill();
  // Exit door (right edge).
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(1196, 280, 84, 236);
  ctx.fillStyle = '#d8a93b';
  ctx.beginPath();
  ctx.arc(1214, 400, 5, 0, Math.PI * 2);
  ctx.fill();
  // Baba Sule by the fire.
  drawBaba(ctx, 610, 500);
}

function drawCliff(ctx, G, now) {
  nightSky(ctx, 1280, 330, C.nightSkyTop, C.nightSkyBottom, STARS);
  // Sea.
  ctx.fillStyle = C.sea;
  ctx.fillRect(0, 300, 1280, 120);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const y = 320 + i * 24;
    ctx.beginPath();
    for (let x = 0; x <= 1280; x += 40) {
      ctx.lineTo(x, y + Math.sin(x / 90 + now / 900 + i) * 4);
    }
    ctx.stroke();
  }
  // Cliff rock and grass.
  ctx.fillStyle = C.cliffRock;
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(1280, 400);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.cliffRockLight;
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(300, 430);
  ctx.lineTo(260, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = C.cliffGrass;
  ctx.fillRect(0, 410, 1280, 16);
  // Path.
  ctx.fillStyle = '#7a6a55';
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(1220, 560);
  ctx.lineTo(1180, 500);
  ctx.lineTo(120, 500);
  ctx.closePath();
  ctx.fill();
  // Lighthouse tower (right).
  ctx.fillStyle = C.lighthouseWhite;
  ctx.fillRect(1050, 120, 110, 380);
  ctx.fillStyle = C.lighthouseRed;
  ctx.fillRect(1050, 170, 110, 40);
  ctx.fillRect(1050, 280, 110, 40);
  ctx.fillStyle = '#22304a';
  ctx.fillRect(1040, 90, 130, 34);
  ctx.fillStyle = C.lensGold;
  ctx.fillRect(1058, 98, 94, 18);
  // Lighthouse door.
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(1078, 380, 54, 120);
  ctx.fillStyle = G.flags.doorUnlocked ? '#d8a93b' : '#8a8a8a';
  ctx.beginPath();
  ctx.arc(1124, 440, 5, 0, Math.PI * 2);
  ctx.fill();
  // Oil drum (left).
  ctx.fillStyle = '#3a6ea5';
  rr(ctx, 150, 390, 110, 110, 8);
  ctx.fill();
  ctx.fillStyle = '#2a4e75';
  ctx.fillRect(150, 420, 110, 8);
  ctx.fillRect(150, 460, 110, 8);
  // Rusted gate (centre). Swings open once oiled.
  ctx.save();
  ctx.translate(580, 240);
  if (G.flags.gateOiled) ctx.rotate(-0.9);
  ctx.strokeStyle = '#6e4a22';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, 200, 240);
  ctx.lineWidth = 5;
  for (let x = 30; x < 200; x += 34) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 240);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.lineTo(200, 120);
  ctx.stroke();
  ctx.restore();
  if (!G.flags.gateOiled) {
    ctx.fillStyle = '#8a5a2b';
    ctx.beginPath();
    ctx.arc(690, 360, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Back-to-cottage door (left edge).
  ctx.fillStyle = '#5d3d22';
  ctx.fillRect(4, 280, 76, 236);
  ctx.fillStyle = '#d8a93b';
  ctx.beginPath();
  ctx.arc(66, 400, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawLampRoom(ctx, G, now) {
  // Round room: dark metal walls, floor.
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(0, CFG.sceneTop, 1280, 516);
  ctx.fillStyle = '#3a3d4a';
  ctx.fillRect(0, 500, 1280, 60);
  // Round window with the sea.
  ctx.fillStyle = C.sea;
  ctx.beginPath();
  ctx.arc(175, 175, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4ead0';
  ctx.beginPath();
  ctx.arc(200, 150, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#565a68';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(175, 175, 70, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(105, 175);
  ctx.lineTo(245, 175);
  ctx.moveTo(175, 105);
  ctx.lineTo(175, 245);
  ctx.stroke();
  // Reservoir tank (left).
  ctx.fillStyle = '#4a6b8a';
  rr(ctx, 180, 380, 150, 120, 10);
  ctx.fill();
  ctx.fillStyle = G.flags.oilIn ? '#2a4e75' : '#22303f';
  ctx.fillRect(195, 400, 120, 60);
  ctx.fillStyle = '#d8d8d8';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('OIL', 232, 445);
  // The great lens: concentric glass, dull with salt until cleaned.
  const cx = 640;
  const cy = 230;
  const clean = G.flags.lensClean;
  const lit = G.flags.lampLit;
  ctx.save();
  ctx.translate(cx, cy);
  for (let r = 120; r > 0; r -= 24) {
    ctx.fillStyle = clean ? `rgba(255, 217, 77, ${0.25 + (120 - r) / 240})` : `rgba(150, 150, 140, ${0.3 + (120 - r) / 300})`;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2);
  ctx.stroke();
  if (lit) {
    ctx.fillStyle = 'rgba(255, 240, 170, 0.9)';
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Lamp burner under the lens, in lighter metal so it reads against the wall.
  ctx.fillStyle = '#6a6a72';
  rr(ctx, 598, 348, 84, 52, 6);
  ctx.fill();
  ctx.fillStyle = '#2c2f3a';
  ctx.fillRect(612, 360, 56, 10);
  if (lit) {
    const flick = Math.sin(now / 110) * 5;
    ctx.fillStyle = '#ff9e3d';
    ctx.beginPath();
    ctx.moveTo(620, 350);
    ctx.quadraticCurveTo(615, 310 + flick, 640, 300);
    ctx.quadraticCurveTo(665, 310 - flick, 660, 350);
    ctx.closePath();
    ctx.fill();
  }
  // Stairs down (right edge).
  ctx.fillStyle = '#4a4a4a';
  for (let i = 0; i < 5; i++) {
    ctx.fillRect(1150 + i * 4, 480 - i * 28, 130 - i * 4, 22);
  }
  // Light spill when the lamp is lit.
  if (lit) {
    const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, 320);
    g.addColorStop(0, 'rgba(255, 230, 140, 0.35)');
    g.addColorStop(1, 'rgba(255, 230, 140, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, CFG.sceneTop, 1280, 516);
  }
}

// ---- win screen ------------------------------------------------------------

function drawWin(ctx, G, now) {
  // Dawn sky and sea.
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, C.dawnSkyTop);
  g.addColorStop(1, C.dawnSkyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 560);
  // Rising sun, clear of the title panel.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(1060, 300, 52, 0, Math.PI * 2);
  ctx.fill();
  // Sea with the sweeping beam.
  ctx.fillStyle = C.seaDawn;
  ctx.fillRect(0, 380, 1280, 180);
  const angle = -0.9 + 0.9 * Math.sin(now / 1600);
  ctx.save();
  ctx.translate(640, 380);
  ctx.rotate(angle);
  const beam = ctx.createLinearGradient(0, 0, 900, 0);
  beam.addColorStop(0, 'rgba(255, 250, 200, 0.75)');
  beam.addColorStop(1, 'rgba(255, 250, 200, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(900, -90);
  ctx.lineTo(900, 90);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Lighthouse silhouette on the left.
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(120, 180, 70, 200);
  ctx.fillRect(110, 150, 90, 34);
  // The light is back.
  ctx.fillStyle = 'rgba(12, 10, 24, 0.72)';
  rr(ctx, 340, 130, 600, 210, 16);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is back!', 640, 200);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('Dawn breaks over Gull Rock. The ships will see us.', 640, 250);
  ctx.font = '20px Georgia, serif';
  ctx.fillText(`Finished in ${G.clicks} clicks.`, 640, 292);
  ctx.textAlign = 'left';
  // Play again button.
  ctx.fillStyle = '#d8a93b';
  rr(ctx, PLAY_AGAIN.x, PLAY_AGAIN.y, PLAY_AGAIN.w, PLAY_AGAIN.h, 12);
  ctx.fill();
  ctx.fillStyle = '#1c1410';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Play again', 640, 511);
  ctx.textAlign = 'left';
}

// ---- UI chrome -------------------------------------------------------------

function drawObjectiveBar(ctx, G) {
  ctx.fillStyle = C.objectiveBg;
  ctx.fillRect(0, 0, 1280, 44);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(`★ ${G.objective}`, 20, 29);
  const sceneName = G.flags.won ? 'Dawn' : { cottage: "Keeper's Cottage", cliff: 'Cliff Path', lamp: 'Lamp Room' }[G.scene];
  ctx.fillStyle = '#c9c2ae';
  ctx.font = '18px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(sceneName, 1260, 29);
  ctx.textAlign = 'left';
}

function drawDialogueBar(ctx, G) {
  const bar = CFG.dialogueBar;
  ctx.fillStyle = C.dialogueBg;
  rr(ctx, bar.x, bar.y, bar.w, bar.h, 10);
  ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.font = '20px Georgia, serif';
  const lines = wrapText(ctx, G.dialogue.text, bar.w - 32);
  lines.slice(0, 2).forEach((line, i) => ctx.fillText(line, bar.x + 16, bar.y + 28 + i * 24));
}

function drawInventoryBar(ctx, G) {
  const bar = CFG.inventoryBar;
  ctx.fillStyle = 'rgba(12, 10, 24, 0.72)';
  rr(ctx, bar.x, bar.y, bar.w, bar.h, 10);
  ctx.fill();
  const items = orderedInventory(G.inventory);
  items.forEach((id, i) => {
    const x = bar.x + 14 + i * (CFG.inventorySlot.w + CFG.inventorySlot.gap);
    const y = bar.y + 6;
    const selected = G.selected === id;
    ctx.fillStyle = selected ? '#3a2f10' : '#241f16';
    rr(ctx, x, y, CFG.inventorySlot.w, CFG.inventorySlot.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? C.gold : '#6b5a3a';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, id, x + CFG.inventorySlot.w / 2, y + 24, 34);
    ctx.fillStyle = selected ? '#ffe9a8' : '#c9c2ae';
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[id].name, x + CFG.inventorySlot.w / 2, y + 50);
    ctx.textAlign = 'left';
    // Number-key hint.
    ctx.fillStyle = '#8a7a5a';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(String(i + 1), x + 5, y + 13);
  });
  // Hint reminder on the right.
  ctx.fillStyle = '#8a7a5a';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('H — hint', bar.x + bar.w - 14, bar.y + 40);
  ctx.textAlign = 'left';
}

// Gold sparkles over every usable hotspot, so the player can see them.
function drawSparkles(ctx, G, now) {
  for (const h of hotspotsFor(G)) {
    const pulse = 0.45 + 0.55 * Math.abs(Math.sin(now / 500 + h.x));
    star(ctx, h.x + 12, h.y + 12, 9, pulse);
    star(ctx, h.x + h.w - 12, h.y + h.h - 12, 7, 1 - pulse * 0.6);
  }
}

// Labelled cursor: a small tag follows the mouse over a hotspot.
function drawHoverTag(ctx, G) {
  if (!G.hover || !G.mouse) return;
  const h = G.hover;
  const label = G.selected
    ? `Use ${ITEMS[G.selected].name} on ${h.label}`
    : h.label;
  ctx.font = '16px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  const x = Math.min(G.mouse.x + 14, 1280 - w - 8);
  const y = Math.max(G.mouse.y - 34, 48);
  ctx.fillStyle = 'rgba(12, 10, 24, 0.9)';
  rr(ctx, x, y, w, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x + 10, y + 18);
}

// ---- top-level draw ----------------------------------------------------------

export function draw(ctx, G, now) {
  ctx.clearRect(0, 0, CFG.width, CFG.height);
  if (G.flags.won) {
    drawWin(ctx, G, now);
    drawObjectiveBar(ctx, G);
    drawDialogueBar(ctx, G);
    drawInventoryBar(ctx, G);
    return;
  }
  if (G.scene === 'cottage') drawCottage(ctx, G, now);
  else if (G.scene === 'cliff') drawCliff(ctx, G, now);
  else drawLampRoom(ctx, G, now);
  // Tunde walks on the ground of the current scene.
  const t = G.tunde;
  const bob = t.walking ? Math.abs(Math.sin(now / 90)) * 3 : 0;
  drawTunde(ctx, t.x, CFG.groundY, t.facing, bob, t.walking);
  drawSparkles(ctx, G, now);
  drawObjectiveBar(ctx, G);
  drawDialogueBar(ctx, G);
  drawInventoryBar(ctx, G);
  drawHoverTag(ctx, G);
}
