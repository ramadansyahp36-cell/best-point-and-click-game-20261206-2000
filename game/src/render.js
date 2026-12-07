// The Lantern Keeper's Last Light — every brush stroke. This module paints the
// whole scene procedurally on a 2D canvas: dusk sky, sea, cliff, cottage,
// fireplace, chest, Bram, telescope, lighthouse, Wren, the inventory strip,
// dialogue and the win banner. No image files are used anywhere.
import { CANVAS_W, CANVAS_H, INVENTORY_Y, INVENTORY_H, PALETTE, HOTSPOTS, DIALOGUE_BOX } from './config.js';
import { HOTSPOT_INFO, ITEMS } from './world.js';

// Decorative points fixed at load from the seeded random generator, so the
// same seed always paints the same stars, fireflies and wave crests.
export function buildDecor(rand) {
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({ x: rand() * CANVAS_W, y: rand() * 300, r: 0.6 + rand() * 1.4, tw: rand() * 6.28 });
  }
  const fireflies = [];
  for (let i = 0; i < 14; i++) {
    fireflies.push({ x: 60 + rand() * 900, y: 520 + rand() * 130, ph: rand() * 6.28 });
  }
  const crests = [];
  for (let i = 0; i < 26; i++) {
    crests.push({ x: rand() * CANVAS_W, y: 408 + rand() * 52, len: 20 + rand() * 60, ph: rand() * 6.28 });
  }
  return { stars, fireflies, crests };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function flame(ctx, x, y, s, time, seed) {
  const flick = 1 + 0.14 * Math.sin(time * 7 + seed) + 0.08 * Math.sin(time * 13 + seed * 2);
  const h = 34 * s * flick;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = PALETTE.fireMid;
  ctx.beginPath();
  ctx.ellipse(x, y - h * 0.45, 13 * s, h * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.fireCore;
  ctx.beginPath();
  ctx.ellipse(x, y - h * 0.3, 7 * s, h * 0.38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintSky(ctx, decor, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 430);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(0.9, PALETTE.skyLow);
  g.addColorStop(1, PALETTE.horizon);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 430);
  // Stars, twinkling slowly.
  for (const s of decor.stars) {
    const a = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(time * 0.8 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low moon, upper left.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(150, 92, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210, 190, 150, 0.5)';
  ctx.beginPath();
  ctx.arc(140, 84, 7, 0, Math.PI * 2);
  ctx.arc(162, 102, 5, 0, Math.PI * 2);
  ctx.fill();
  // Thin dusk clouds.
  ctx.fillStyle = 'rgba(60, 44, 80, 0.35)';
  ctx.beginPath();
  ctx.ellipse(420, 150, 150, 16, 0, 0, Math.PI * 2);
  ctx.ellipse(880, 110, 190, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(700, 230, 220, 18, 0, 0, Math.PI * 2);
  ctx.fill();
}

function paintSea(ctx, decor, time, lampLit) {
  const g = ctx.createLinearGradient(0, 400, 0, 500);
  g.addColorStop(0, PALETTE.horizon);
  g.addColorStop(0.25, PALETTE.seaLight);
  g.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 400, CANVAS_W, 100);
  // The ship in the fog, a small dark silhouette with one brave light.
  ctx.fillStyle = '#101826';
  ctx.beginPath();
  ctx.moveTo(636, 452); ctx.lineTo(708, 452); ctx.lineTo(692, 430);
  ctx.lineTo(654, 430); ctx.closePath();
  ctx.fill();
  ctx.fillRect(664, 400, 5, 32);
  ctx.fillStyle = lampLit ? '#ffe9a8' : '#e8b25e';
  ctx.beginPath();
  ctx.arc(666, 396, 5, 0, Math.PI * 2);
  ctx.fill();
  // Fog bank drifting over the water.
  ctx.fillStyle = 'rgba(232, 210, 180, 0.16)';
  ctx.beginPath();
  ctx.ellipse(560 + 12 * Math.sin(time * 0.12), 452, 260, 26, 0, 0, Math.PI * 2);
  ctx.ellipse(900, 462, 300, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wave crests catching the last light.
  ctx.strokeStyle = 'rgba(255, 205, 140, 0.35)';
  ctx.lineWidth = 2;
  for (const c of decor.crests) {
    const wob = Math.sin(time * 0.9 + c.ph) * 4;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y + wob);
    ctx.quadraticCurveTo(c.x + c.len / 2, c.y - 4 + wob, c.x + c.len, c.y + wob);
    ctx.stroke();
  }
  // Far headlands framing the sea.
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(0, 500); ctx.lineTo(0, 420); ctx.lineTo(120, 438); ctx.lineTo(210, 470); ctx.lineTo(190, 500);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(CANVAS_W, 500); ctx.lineTo(CANVAS_W, 428); ctx.lineTo(1150, 452); ctx.lineTo(1090, 500);
  ctx.closePath();
  ctx.fill();
}

function paintGround(ctx, decor, time) {
  const g = ctx.createLinearGradient(0, 470, 0, INVENTORY_Y);
  g.addColorStop(0, PALETTE.grass);
  g.addColorStop(1, PALETTE.grassDark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 500);
  ctx.quadraticCurveTo(320, 470, 640, 492);
  ctx.quadraticCurveTo(960, 512, CANVAS_W, 486);
  ctx.lineTo(CANVAS_W, INVENTORY_Y);
  ctx.lineTo(0, INVENTORY_Y);
  ctx.closePath();
  ctx.fill();
  // The worn path Wren walks on.
  ctx.fillStyle = '#5d4a33';
  ctx.beginPath();
  ctx.ellipse(640, 668, 560, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6d5a40';
  ctx.beginPath();
  ctx.ellipse(640, 664, 540, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  // Tufts of grass and small stones.
  ctx.strokeStyle = '#3d5a34';
  ctx.lineWidth = 2;
  for (let i = 0; i < 40; i++) {
    const x = (i * 137) % CANVAS_W;
    const y = 510 + ((i * 89) % 170);
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x - 3, y - 9); ctx.moveTo(x + 3, y); ctx.lineTo(x + 6, y - 8);
    ctx.stroke();
  }
  // Fireflies drifting over the grass.
  for (const f of decor.fireflies) {
    const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * 1.4 + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(f.x + 8 * Math.sin(time * 0.5 + f.ph), f.y, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function paintCottage(ctx, time, lampLit) {
  // Walls.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(64, 430, 380, 236);
  ctx.fillStyle = PALETTE.cottageWallDark;
  ctx.fillRect(64, 430, 380, 10);
  // Timber framing.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(64, 430, 14, 236);
  ctx.fillRect(430, 430, 14, 236);
  ctx.fillRect(64, 540, 380, 12);
  // Roof with a chimney.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(40, 436); ctx.lineTo(254, 330); ctx.lineTo(468, 436); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roofDark;
  ctx.beginPath();
  ctx.moveTo(40, 436); ctx.lineTo(254, 330); ctx.lineTo(300, 352); ctx.lineTo(90, 436); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a6a62';
  ctx.fillRect(386, 322, 34, 84);
  ctx.fillStyle = '#5d514b';
  ctx.fillRect(380, 314, 46, 12);
  // Chimney smoke, drifting.
  ctx.fillStyle = 'rgba(220, 215, 205, 0.16)';
  for (let i = 0; i < 3; i++) {
    const s = ((time * 0.25 + i / 3) % 1);
    ctx.beginPath();
    ctx.arc(403 + s * 26, 300 - s * 70, 6 + s * 10, 0, Math.PI * 2);
    ctx.fill();
  }
  // Round window, warm inside.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(392, 486, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.doorGlow;
  ctx.beginPath();
  ctx.arc(392, 486, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(392, 463); ctx.lineTo(392, 509); ctx.moveTo(369, 486); ctx.lineTo(415, 486);
  ctx.stroke();
  // Door, slightly ajar with firelight spilling out, ending above the mat.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(148, 448, 84, 172);
  ctx.fillStyle = PALETTE.doorGlow;
  ctx.fillRect(156, 456, 68, 164);
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(156, 456, 26, 164);
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(214, 566, 5, 0, Math.PI * 2);
  ctx.fill();
}

function paintFireplace(ctx, time) {
  // Stone hearth built against the cottage wall, kettle over the fire.
  ctx.fillStyle = '#6f6a66';
  roundRect(ctx, 244, 470, 112, 150, 8);
  ctx.fill();
  ctx.fillStyle = '#8b8580';
  for (const [sx, sy, sw, sh] of [[252, 478, 34, 22], [292, 478, 34, 22], [330, 478, 18, 22], [252, 506, 20, 22], [278, 506, 40, 22], [324, 506, 24, 22]]) {
    ctx.fillRect(sx, sy, sw, sh);
  }
  // Firebox mouth and the fire itself.
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 262, 540, 76, 80, 6);
  ctx.fill();
  flame(ctx, 300, 616, 1.1, time, 1.7);
  flame(ctx, 284, 618, 0.8, time, 4.2);
  // Kettle hanging on a hook above the flames.
  ctx.strokeStyle = '#2c2c2c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 478); ctx.lineTo(300, 520);
  ctx.stroke();
  ctx.fillStyle = '#3d3d3d';
  ctx.beginPath();
  ctx.moveTo(276, 548); ctx.lineTo(324, 548); ctx.lineTo(316, 516); ctx.lineTo(284, 516); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#555';
  ctx.fillRect(292, 510, 16, 6);
  // Warm glow spilling onto the ground.
  const glow = ctx.createRadialGradient(300, 600, 8, 300, 600, 130);
  glow.addColorStop(0, 'rgba(255, 150, 50, 0.28)');
  glow.addColorStop(1, 'rgba(255, 150, 50, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(170, 470, 260, 200);
}

function paintChest(ctx, state, time) {
  const { x, y } = { x: 448, y: 576 };
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 66, y + 82, 70, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y + 18, 132, 64, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x, y + 44, 132, 8);
  // Lid: closed, or open when Wren has the oil.
  ctx.fillStyle = state.chestOpen ? '#7d5535' : PALETTE.wood;
  if (state.chestOpen) {
    ctx.save();
    ctx.translate(x + 8, y + 20);
    ctx.rotate(-0.55);
    roundRect(ctx, 0, -18, 118, 20, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 66, y + 34, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A low curved lid, not a dome.
    ctx.beginPath();
    ctx.ellipse(x + 66, y + 22, 66, 24, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    // Brass bands and lock.
    ctx.fillStyle = PALETTE.brassDark;
    ctx.fillRect(x + 18, y + 2, 10, 66);
    ctx.fillRect(x + 104, y + 2, 10, 66);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 58, y + 30, 16, 22);
    ctx.beginPath();
    ctx.arc(x + 66, y + 30, 8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2c1c10';
    ctx.beginPath();
    ctx.arc(x + 66, y + 40, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function paintBram(ctx, time) {
  const x = 612;
  const y = 500;
  // Barrel stool.
  ctx.fillStyle = PALETTE.woodDark;
  roundRect(ctx, x + 22, y + 108, 66, 50, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + 22, y + 122, 66, 8);
  ctx.fillRect(x + 22, y + 140, 66, 8);
  // Seated body: navy coat, white beard, sailor's cap.
  ctx.fillStyle = '#2c3e57';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + 116);
  ctx.quadraticCurveTo(x + 10, y + 60, x + 40, y + 52);
  ctx.lineTo(x + 78, y + 52);
  ctx.quadraticCurveTo(x + 104, y + 64, x + 96, y + 116);
  ctx.closePath();
  ctx.fill();
  // Arm stretched toward the fire.
  ctx.strokeStyle = '#2c3e57';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 26, y + 66);
  ctx.quadraticCurveTo(x - 6, y + 86, x - 26, y + 96);
  ctx.stroke();
  // Head and beard.
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(x + 58, y + 34, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2f2f2';
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 38);
  ctx.quadraticCurveTo(x + 58, y + 84, x + 80, y + 36);
  ctx.quadraticCurveTo(x + 58, y + 52, x + 38, y + 38);
  ctx.fill();
  // Cap and pipe.
  ctx.fillStyle = '#1d2c40';
  ctx.beginPath();
  ctx.arc(x + 58, y + 18, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x + 34, y + 14, 48, 6);
  ctx.strokeStyle = '#5d3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 78, y + 42); ctx.lineTo(x + 92, y + 48);
  ctx.stroke();
  // Pipe smoke.
  ctx.fillStyle = 'rgba(220, 215, 205, 0.35)';
  const s = (time * 0.3) % 1;
  ctx.beginPath();
  ctx.arc(706 + s * 14, 542 - s * 40, 3 + s * 6, 0, Math.PI * 2);
  ctx.fill();
  // Eyes, looking at Wren.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(x + 50, y + 32, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 66, y + 32, 2.4, 0, Math.PI * 2);
  ctx.fill();
}

function paintTelescope(ctx) {
  const x = 762;
  const y = 470;
  // Tripod legs.
  ctx.strokeStyle = '#7d5a35';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 59, y + 60); ctx.lineTo(x + 20, y + 188);
  ctx.moveTo(x + 59, y + 60); ctx.lineTo(x + 98, y + 188);
  ctx.moveTo(x + 59, y + 60); ctx.lineTo(x + 59, y + 188);
  ctx.stroke();
  ctx.strokeStyle = '#7d5a35';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 150); ctx.lineTo(x + 86, y + 150);
  ctx.stroke();
  // Brass tube, tilted up toward the sea, pivoting on the tripod's head.
  ctx.save();
  ctx.translate(x + 59, y + 58);
  ctx.rotate(-0.5);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(-58, -11, 116, 22);
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(46, -15, 14, 30);
  ctx.fillStyle = '#1d2c40';
  ctx.beginPath();
  ctx.arc(58, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9fc4d8';
  ctx.beginPath();
  ctx.arc(58, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintLighthouse(ctx, state, time) {
  const x = 1012;
  // Rocky outcrop the lighthouse stands on.
  ctx.fillStyle = PALETTE.cliff;
  ctx.beginPath();
  ctx.moveTo(990, 700);
  ctx.lineTo(1000, 560); ctx.lineTo(1030, 520); ctx.lineTo(1080, 500);
  ctx.lineTo(1150, 520); ctx.lineTo(1180, 580); ctx.lineTo(1190, 700);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.cliffLight;
  ctx.beginPath();
  ctx.moveTo(1030, 520); ctx.lineTo(1080, 500); ctx.lineTo(1150, 520); ctx.lineTo(1120, 560); ctx.lineTo(1050, 560);
  ctx.closePath();
  ctx.fill();
  // Tower, cream with a red band.
  ctx.fillStyle = PALETTE.lighthouse;
  ctx.beginPath();
  ctx.moveTo(1036, 520); ctx.lineTo(1052, 230); ctx.lineTo(1118, 230); ctx.lineTo(1134, 520);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.fillRect(1042, 380, 86, 34);
  ctx.fillStyle = '#5d3a34';
  ctx.fillRect(1076, 440, 18, 80);
  // Gallery rail under the lantern room.
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(1036, 222, 98, 10);
  for (let i = 0; i < 7; i++) ctx.fillRect(1042 + i * 14, 204, 3, 18);
  // Lantern room: glass, glowing when lit.
  const lit = state.lampLit;
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(1044, 140, 82, 66);
  ctx.fillStyle = lit ? PALETTE.lanternGlass : '#3d4a5a';
  ctx.fillRect(1050, 146, 70, 54);
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(1082, 146, 6, 54);
  // Dome cap.
  ctx.fillStyle = PALETTE.lighthouseBand;
  ctx.beginPath();
  ctx.moveTo(1040, 142); ctx.quadraticCurveTo(1085, 96, 1130, 142); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(1085, 98, 5, 0, Math.PI * 2);
  ctx.fill();
  if (lit) {
    // The great lamp's glow and its turning beam.
    const glow = ctx.createRadialGradient(1085, 173, 6, 1085, 173, 120);
    glow.addColorStop(0, 'rgba(255, 220, 130, 0.75)');
    glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(965, 53, 240, 240);
    const angle = -0.5 + 0.9 * Math.sin(time * 0.45);
    ctx.save();
    ctx.translate(1085, 173);
    ctx.rotate(angle);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 225, 140, 0.44)');
    beam.addColorStop(1, 'rgba(255, 225, 140, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-560, -90); ctx.lineTo(-560, 90); ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.rotate(Math.PI);
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(-560, -90); ctx.lineTo(-560, 90); ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function paintWren(ctx, wren, time) {
  const { x, y, facing, walking, phase } = wren;
  const bob = walking ? Math.sin(phase * 10) * 2.5 : Math.sin(time * 1.6) * 1;
  const step = walking ? Math.sin(phase * 10) * 6 : 0;
  ctx.save();
  ctx.translate(x, y + bob * 0.2);
  ctx.scale(facing * 1.15, 1.15);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs and boots.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(-9 + step * 0.4, -24, 8, 24);
  ctx.fillRect(1 - step * 0.4, -24, 8, 24);
  // Teal cloak, flaring as she walks.
  ctx.fillStyle = '#2e6b62';
  ctx.beginPath();
  ctx.moveTo(-6, -66);
  ctx.quadraticCurveTo(-22, -40, -20 - Math.abs(step) * 0.4, -4);
  ctx.lineTo(20 + Math.abs(step) * 0.4, -4);
  ctx.quadraticCurveTo(22, -40, 6, -66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#25584f';
  ctx.beginPath();
  ctx.moveTo(-6, -66); ctx.lineTo(6, -66); ctx.lineTo(4, -30); ctx.lineTo(-4, -30); ctx.closePath();
  ctx.fill();
  // Amber scarf.
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-8, -62, 16, 7);
  ctx.fillRect(6, -58, 6, 16);
  // Hooded head.
  ctx.fillStyle = '#2e6b62';
  ctx.beginPath();
  ctx.arc(0, -76, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(4, -75, 9, 0, Math.PI * 2);
  ctx.fill();
  // A small hand lantern, glowing.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(14, -44, 10, 14);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(16, -42, 6, 10);
  const glow = ctx.createRadialGradient(19, -37, 2, 19, -37, 26);
  glow.addColorStop(0, 'rgba(255, 220, 130, 0.4)');
  glow.addColorStop(1, 'rgba(255, 220, 130, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(-7, -63, 52, 52);
  ctx.restore();
}

function paintDoormat(ctx, state) {
  // The worn mat in front of the cottage door.
  const r = HOTSPOTS.doormat;
  ctx.fillStyle = '#8a6f3f';
  roundRect(ctx, r.x, r.y, r.w, r.h, 4);
  ctx.fill();
  ctx.strokeStyle = '#6b5430';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 6, r.y + 6 + i * 5); ctx.lineTo(r.x + r.w - 6, r.y + 6 + i * 5);
    ctx.stroke();
  }
  if (!state.hasKey) {
    // A corner of the mat is lifted, hinting something is under it.
    ctx.fillStyle = '#a8874f';
    ctx.beginPath();
    ctx.moveTo(r.x, r.y); ctx.lineTo(r.x + 22, r.y); ctx.lineTo(r.x, r.y + 18);
    ctx.closePath();
    ctx.fill();
  }
}

function paintHotspotMarkers(ctx, state, hoverId, showLabels, time) {
  // Small brass dots mark the hotspots that matter most; in staged shots
  // their name tags are always visible so the scene reads at a glance.
  const shown = ['lantern', 'chest', 'fireplace'];
  for (const id of shown) {
    const r = HOTSPOTS[id];
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h + 14;
    const pulse = 0.6 + 0.4 * Math.sin(time * 2.4);
    ctx.globalAlpha = 0.55 + 0.45 * pulse;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (showLabels || hoverId === id) {
      const label = HOTSPOT_INFO[id].name;
      ctx.font = '600 15px Georgia, serif';
      const w = ctx.measureText(label).width + 18;
      ctx.fillStyle = 'rgba(16, 14, 26, 0.85)';
      roundRect(ctx, cx - w / 2, cy, w, 24, 12);
      ctx.fill();
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, cx, cy + 13);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    }
  }
}

function paintInventory(ctx, state, hoverSlot) {
  ctx.fillStyle = '#14101e';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, INVENTORY_H);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, INVENTORY_Y, CANVAS_W, 3);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('INVENTORY', 24, INVENTORY_Y + 22);
  const slotW = 64;
  const gap = 10;
  for (let i = 0; i < 2; i++) {
    const sx = 24 + i * (slotW + gap);
    const sy = INVENTORY_Y + 24;
    const itemId = state.inventory[i] || null;
    const selected = state.selectedItem && itemId === state.selectedItem;
    ctx.fillStyle = selected ? '#3a2f14' : '#221c30';
    roundRect(ctx, sx, sy, slotW, 40, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brass : '#5a4f6e';
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, sx + 17, sy + 5, 30);
      ctx.fillStyle = PALETTE.textDim;
      ctx.font = '12px Georgia, serif';
      ctx.fillText(ITEMS[itemId].name, sx, sy + 52);
    } else {
      ctx.fillStyle = '#6a5f80';
      ctx.font = '12px Georgia, serif';
      ctx.fillText('— empty —', sx, sy + 52);
    }
    if (hoverSlot === i && itemId) {
      ctx.fillStyle = PALETTE.text;
      ctx.font = '12px Georgia, serif';
      ctx.fillText(ITEMS[itemId].blurb, 220, INVENTORY_Y + 66);
    }
  }
  // Objective and the selected item's hint, on the right of the strip.
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  const hint = state.selectedItem
    ? `${ITEMS[state.selectedItem].name} selected — click a hotspot to use it.`
    : state.objective;
  ctx.fillText(hint, CANVAS_W - 24, INVENTORY_Y + 40);
  ctx.textAlign = 'left';
}

export function drawItemIcon(ctx, itemId, x, y, size) {
  const s = size / 36;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (itemId === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.fillStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(9, 9, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(13, 13); ctx.lineTo(30, 30);
    ctx.stroke();
    ctx.fillRect(24, 24, 4, 8);
    ctx.fillRect(28, 28, 4, 6);
  } else if (itemId === 'oil') {
    ctx.fillStyle = '#7fae9e';
    ctx.beginPath();
    ctx.arc(18, 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a5a50';
    ctx.fillRect(15, 6, 6, 8);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(14, 3, 8, 5);
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(14, 18, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintDialogue(ctx, state) {
  if (!state.dialogue) return;
  // The dialogue sits under the top bar, so the characters and hotspots
  // below it stay visible while Bram talks.
  const { x, y, w } = DIALOGUE_BOX;
  const h = DIALOGUE_BOX.h;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(state.dialogue.speaker, x + 24, y + 30);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '17px Georgia, serif';
  wrapText(ctx, state.dialogue.text, x + 24, y + 56, w - 48, 22);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 13px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue  ·  Esc to close', x + w - 20, y + 92);
  ctx.textAlign = 'left';
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

function paintNarration(ctx, state) {
  if (!state.narration) return;
  // The narration sits in the clean lane just above the inventory strip,
  // never over a character or a hotspot.
  ctx.font = 'italic 16px Georgia, serif';
  const w = ctx.measureText(state.narration).width + 28;
  const x = (CANVAS_W - w) / 2;
  const y = 678;
  ctx.fillStyle = 'rgba(16, 14, 26, 0.7)';
  roundRect(ctx, x, y, w, 28, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.narration, CANVAS_W / 2, y + 15);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function paintWinBanner(ctx, time) {
  ctx.fillStyle = 'rgba(10, 8, 18, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const w = 640;
  const h = 190;
  const x = (CANVAS_W - w) / 2;
  const y = 240;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('The light is lit!', CANVAS_W / 2, y + 56);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The ship sees the beam through the fog. The coast is safe.', CANVAS_W / 2, y + 96);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 16px Georgia, serif';
  const blink = 0.55 + 0.45 * Math.sin(time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('Click anywhere or press R to play again', CANVAS_W / 2, y + 140);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function paintTopBar(ctx, state, muted, hoverMute) {
  ctx.fillStyle = 'rgba(16, 14, 26, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, 64);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '700 22px Georgia, serif';
  ctx.fillText("The Lantern Keeper's Last Light", 24, 30);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillText(state.objective, 24, 54);
  // Mute button, top right.
  ctx.fillStyle = hoverMute ? '#3a2f14' : 'rgba(34, 28, 48, 0.9)';
  roundRect(ctx, CANVAS_W - 64, 16, 48, 44, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = muted ? '#8a7a5a' : PALETTE.text;
  ctx.font = '20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(muted ? '✕' : '♪', CANVAS_W - 40, 40);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

function paintTooltip(ctx, input) {
  const label = input.hotspotLabel ? input.hotspotLabel() : null;
  if (!label || !input.mouse.inside) return;
  ctx.font = '600 14px Georgia, serif';
  const w = ctx.measureText(label).width + 20;
  let tx = input.mouse.x + 18;
  let ty = input.mouse.y - 34;
  if (tx + w > CANVAS_W - 8) tx = input.mouse.x - w - 12;
  if (ty < 70) ty = input.mouse.y + 20;
  ctx.fillStyle = 'rgba(16, 14, 26, 0.92)';
  roundRect(ctx, tx, ty, w, 28, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, tx + 10, ty + 15);
  ctx.textBaseline = 'alphabetic';
}

// The whole frame, in paint order: sky, sea, ground, cottage, hotspots,
// characters, markers, overlays.
export function render(ctx, view) {
  const { state, wren, input, decor, time, showLabels } = view;
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  paintSky(ctx, decor, time);
  paintSea(ctx, decor, time, state.lampLit);
  paintGround(ctx, decor, time);
  paintCottage(ctx, time, state.lampLit);
  paintFireplace(ctx, time);
  paintChest(ctx, state, time);
  paintTelescope(ctx);
  paintDoormat(ctx, state);
  paintBram(ctx, time);
  paintLighthouse(ctx, state, time);
  paintWren(ctx, wren, time);
  paintHotspotMarkers(ctx, state, input.hoverHotspot, showLabels, time);
  if (state.dialogue) paintDialogue(ctx, state);
  else if (!state.won) paintNarration(ctx, state);
  paintInventory(ctx, state, input.hoverSlot);
  paintTopBar(ctx, state, view.muted, input.hoverMute);
  if (!state.won) paintTooltip(ctx, input);
  if (state.won) paintWinBanner(ctx, time);
  // A soft vignette to hold the painting together.
  const v = ctx.createRadialGradient(640, 380, 320, 640, 400, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}
