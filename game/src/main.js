// The Lantern Keeper's Last Light — the game itself: a fixed-timestep loop,
// Wren's click-to-walk movement, the story puzzle chain, dialogue and the win
// state. Rendering lives in render.js, input in input.js, story data in
// world.js; this file wires them together.
import { CANVAS_W, CANVAS_H, WALK_TOP, WALK_BOTTOM, WALK_SPEED, WREN_START, HOTSPOTS } from './config.js';
import { mulberry32, seedFromUrl } from './random.js';
import { freshState, bramLine, NARRATION, HOTSPOT_INFO } from './world.js';
import { createInput } from './input.js';
import { render, buildDecor } from './render.js';
import { createSound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = seedFromUrl();
const rand = mulberry32(seed);
const decor = buildDecor(rand);
const sound = createSound();

// Wren: where she stands, where she is walking to, and what she will do
// when she gets there (a pending hotspot use).
const wren = {
  x: WREN_START.x,
  y: WREN_START.y,
  facing: -1,
  walking: false,
  phase: 0,
  target: null,
  pendingUse: null,
};

let state = freshState();
let muted = false;
let time = 0;
let showLabels = false;
let staged = false;

const input = createInput(canvas, handleEvent);

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = CANVAS_W * dpr;
  canvas.height = CANVAS_H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

// ---- story actions -------------------------------------------------------

function say(speaker, text) {
  state.dialogue = { speaker, text };
}

function narrate(text) {
  state.narration = text;
  state.dialogue = null;
}

function giveItem(id) {
  if (!state.inventory.includes(id)) state.inventory.push(id);
  if (id === 'key') state.hasKey = true;
  if (id === 'oil') state.hasOil = true;
}

function advanceStage(to) {
  if (to > state.stage) state.stage = to;
}

function useHotspot(id) {
  const selected = state.selectedItem;
  state.selectedItem = null;
  switch (id) {
    case 'bram': {
      say('Bram', bramLine(state));
      sound.talk();
      return;
    }
    case 'doormat': {
      if (!state.hasKey) {
        giveItem('key');
        advanceStage(1);
        narrate(NARRATION.keyFound);
        sound.keyPickup();
      } else {
        narrate(NARRATION.doormatEmpty);
      }
      return;
    }
    case 'chest': {
      if (state.chestOpen) {
        narrate('The chest stands open, empty but for straw and salt.');
        return;
      }
      if (selected === 'key' || state.hasKey) {
        state.chestOpen = true;
        giveItem('oil');
        advanceStage(2);
        narrate(NARRATION.chestOpen);
        sound.chestOpen();
      } else {
        narrate(NARRATION.needKeyFirst);
      }
      return;
    }
    case 'lantern': {
      if (state.lampLit) {
        narrate(NARRATION.alreadyLit);
        return;
      }
      if (selected === 'oil' || (state.hasOil && !state.lampFuelled)) {
        state.lampFuelled = true;
        advanceStage(3);
        narrate(NARRATION.lanternFuelled);
        sound.pour();
        return;
      }
      if (!state.lampFuelled) {
        narrate(state.hasOil ? NARRATION.lanternDry : NARRATION.needOilFirst);
        return;
      }
      // Fuelled: strike the light.
      state.lampLit = true;
      state.won = true;
      advanceStage(4);
      narrate(NARRATION.lanternLit);
      sound.strike();
      sound.lampLit();
      sound.win();
      return;
    }
    case 'fireplace': {
      narrate(NARRATION.fireplace);
      return;
    }
    case 'telescope': {
      narrate(NARRATION.telescope);
      return;
    }
    case 'door': {
      narrate(NARRATION.door);
      return;
    }
    default: {
      if (selected) narrate(NARRATION.wrongItem);
    }
  }
}

function walkTo(x, y, pendingUse) {
  const cy = Math.max(WALK_TOP, Math.min(WALK_BOTTOM, y));
  wren.target = { x: Math.max(40, Math.min(CANVAS_W - 40, x)), y: cy };
  wren.pendingUse = pendingUse || null;
}

function nearestHotspotId() {
  return input.nearestHotspot(wren.x, wren.y);
}

// ---- input events --------------------------------------------------------

function handleEvent(event) {
  sound.unlock();
  if (event.type === 'mute') {
    muted = sound.toggleMute();
    return;
  }
  if (state.won) {
    if (event.type === 'restart' || event.type === 'walk' || event.type === 'hotspot') restart();
    return;
  }
  if (event.type === 'escape') {
    state.dialogue = null;
    state.selectedItem = null;
    return;
  }
  if (event.type === 'restart') { restart(); return; }
  if (event.type === 'inventory-focus') {
    if (state.inventory.length > 0) {
      const cur = state.inventory.indexOf(state.selectedItem);
      state.selectedItem = state.inventory[(cur + 1) % state.inventory.length];
      sound.click();
    }
    return;
  }
  if (state.dialogue) {
    // Any click or key while dialogue is open closes it first.
    if (event.type === 'walk' || event.type === 'hotspot' || event.type === 'slot' || event.type === 'use-nearest') {
      state.dialogue = null;
    }
    return;
  }
  if (event.type === 'slot') {
    const itemId = state.inventory[event.slot] || null;
    if (itemId) {
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      sound.click();
    }
    return;
  }
  if (event.type === 'use-nearest') {
    const id = nearestHotspotId();
    if (id) {
      const r = HOTSPOTS[id];
      walkTo(r.stand.x, r.stand.y, id);
    }
    return;
  }
  if (event.type === 'hotspot') {
    const r = HOTSPOTS[event.id];
    walkTo(r.stand.x, r.stand.y, event.id);
    return;
  }
  if (event.type === 'walk') {
    walkTo(event.x, event.y, null);
  }
}

function restart() {
  state = freshState();
  wren.x = WREN_START.x;
  wren.y = WREN_START.y;
  wren.target = null;
  wren.pendingUse = null;
  wren.facing = -1;
  narrate('Light the lantern before the ship reaches the fog.');
  sound.click();
}

// ---- movement ------------------------------------------------------------

function update(dt) {
  // Keyboard walking: arrows/WASD move Wren directly.
  const k = input.keys;
  let kx = 0;
  let ky = 0;
  if (k.has('arrowleft') || k.has('a')) kx -= 1;
  if (k.has('arrowright') || k.has('d')) kx += 1;
  if (k.has('arrowup') || k.has('w')) ky -= 1;
  if (k.has('arrowdown') || k.has('s')) ky += 1;
  if (kx !== 0 || ky !== 0) {
    wren.target = null;
    wren.pendingUse = null;
    const len = Math.hypot(kx, ky);
    wren.x = Math.max(40, Math.min(CANVAS_W - 40, wren.x + (kx / len) * WALK_SPEED * dt));
    wren.y = Math.max(WALK_TOP, Math.min(WALK_BOTTOM, wren.y + (ky / len) * WALK_SPEED * dt));
    wren.facing = kx !== 0 ? Math.sign(kx) : wren.facing;
    wren.walking = true;
    wren.phase += dt;
    return;
  }
  if (!wren.target) {
    wren.walking = false;
    return;
  }
  const dx = wren.target.x - wren.x;
  const dy = wren.target.y - wren.y;
  const dist = Math.hypot(dx, dy);
  const step = WALK_SPEED * dt;
  if (dist <= step) {
    wren.x = wren.target.x;
    wren.y = wren.target.y;
    wren.target = null;
    wren.walking = false;
    if (wren.pendingUse) {
      const id = wren.pendingUse;
      wren.pendingUse = null;
      useHotspot(id);
    }
    return;
  }
  wren.x += (dx / dist) * step;
  wren.y += (dy / dist) * step;
  wren.facing = dx !== 0 ? Math.sign(dx) : wren.facing;
  wren.walking = true;
  wren.phase += dt;
  if (Math.floor(wren.phase * 10) !== Math.floor((wren.phase - dt) * 10)) sound.step();
}

// ---- staged screenshots --------------------------------------------------
// ?shot=start|play|end&seed=1 renders a fixed moment with a fixed clock, so
// screenshots are reproducible. Live play passes no ?shot at all.
function applyShot() {
  const shot = params.get('shot');
  if (!shot) return;
  staged = true;
  showLabels = true;
  time = 2.0;
  if (shot === 'start') {
    // Mid-quest: Wren holds both objects, Bram is mid-sentence, every
    // hotspot is labelled — the game's fullest single frame.
    state.hasKey = true;
    state.hasOil = true;
    state.chestOpen = true;
    state.inventory = ['key', 'oil'];
    state.stage = 2;
    wren.x = 598;
    wren.y = 648;
    wren.facing = 1;
    say('Bram', bramLine(state));
  } else if (shot === 'play') {
    // Wren has just found the key and is talking to Bram.
    state.hasKey = true;
    state.inventory = ['key'];
    state.stage = 1;
    wren.x = 640;
    wren.y = 648;
    wren.facing = -1;
    say('Bram', bramLine(state));
  } else if (shot === 'end') {
    // The lamp is lit, the beam turns, the ship is safe.
    state.hasKey = true;
    state.hasOil = true;
    state.inventory = ['key', 'oil'];
    state.chestOpen = true;
    state.lampFuelled = true;
    state.lampLit = true;
    state.won = true;
    state.stage = 4;
    wren.x = 880;
    wren.y = 648;
    wren.facing = 1;
    narrate(NARRATION.lanternLit);
  }
}

// ---- main loop: fixed timestep, 60 updates a second ----------------------

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (!staged) {
    time += elapsed;
    acc += elapsed;
    while (acc >= STEP) {
      update(STEP);
      acc -= STEP;
    }
  }
  render(ctx, {
    state,
    wren,
    input,
    decor,
    time,
    showLabels,
    muted,
  });
  // Signal screenshot tooling that the first frame is painted.
  window.__shotReady = true;
}

applyShot();
document.getElementById('status').textContent =
  "The Lantern Keeper's Last Light. Click to walk, click a hotspot to use it.";
// A small handle for automated play-testing (read-only from the outside).
window.__game = {
  get state() { return state; },
  get wren() { return { x: wren.x, y: wren.y, walking: wren.walking }; },
};
requestAnimationFrame(frame);
