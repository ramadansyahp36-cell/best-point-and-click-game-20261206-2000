// Input for The Lantern Keeper's Last Light: mouse (click to walk, click a
// hotspot to use it, hover shows a tooltip and a pointer cursor) and keyboard
// (arrows/WASD to walk, E/Enter to use the nearest hotspot, I to focus the
// inventory, Esc to close dialogue, M to mute, R to restart after winning).
// This module only reports what the player did; main.js decides what it means.
import { HOTSPOTS, INVENTORY_Y, INVENTORY_H, CANVAS_W, CANVAS_H } from './config.js';
import { HOTSPOT_INFO } from './world.js';

export function createInput(canvas, onEvent) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    hoverHotspot: null,   // hotspot id under the cursor, or null
    hoverSlot: -1,        // inventory slot index under the cursor, or -1
    hoverMute: false,
    keys: new Set(),
  };

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function hotspotAt(x, y) {
    for (const id of Object.keys(HOTSPOTS)) {
      const r = HOTSPOTS[id];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return id;
    }
    return null;
  }

  function slotAt(x, y) {
    if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + INVENTORY_H - 8) return -1;
    const slotW = 64;
    const gap = 10;
    const startX = 24;
    for (let i = 0; i < 2; i++) {
      const sx = startX + i * (slotW + gap);
      if (x >= sx && x <= sx + slotW) return i;
    }
    return -1;
  }

  function muteAt(x, y) {
    return x >= CANVAS_W - 64 && x <= CANVAS_W - 16 && y >= 16 && y <= 60;
  }

  function updateHover(x, y) {
    input.mouse.x = x;
    input.mouse.y = y;
    input.hoverHotspot = hotspotAt(x, y);
    input.hoverSlot = slotAt(x, y);
    input.hoverMute = muteAt(x, y);
    const overSomething = input.hoverHotspot || input.hoverSlot >= 0 || input.hoverMute;
    canvas.style.cursor = overSomething ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = toCanvas(event);
    input.mouse.inside = true;
    updateHover(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => {
    input.mouse.inside = false;
    input.hoverHotspot = null;
    input.hoverSlot = -1;
    input.hoverMute = false;
    canvas.style.cursor = 'default';
  });
  canvas.addEventListener('click', (event) => {
    const p = toCanvas(event);
    updateHover(p.x, p.y);
    if (input.hoverMute) { onEvent({ type: 'mute' }); return; }
    if (input.hoverSlot >= 0) { onEvent({ type: 'slot', slot: input.hoverSlot }); return; }
    if (input.hoverHotspot) { onEvent({ type: 'hotspot', id: input.hoverHotspot }); return; }
    onEvent({ type: 'walk', x: p.x, y: p.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const k = event.key.toLowerCase();
    input.keys.add(k);
    if (k === 'escape') onEvent({ type: 'escape' });
    else if (k === 'e' || k === 'enter') onEvent({ type: 'use-nearest' });
    else if (k === 'i') onEvent({ type: 'inventory-focus' });
    else if (k === 'm') onEvent({ type: 'mute' });
    else if (k === 'r') onEvent({ type: 'restart' });
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.key.toLowerCase());
  });

  // The hotspot nearest to Wren, for the E key. Distance is measured to the
  // spot Wren stands on to use it, so the tall lighthouse counts too.
  input.nearestHotspot = function (wx, wy) {
    let best = null;
    let bestD = Infinity;
    for (const id of Object.keys(HOTSPOTS)) {
      const s = HOTSPOTS[id].stand;
      const d = Math.hypot(s.x - wx, s.y - wy);
      if (d < bestD) { bestD = d; best = id; }
    }
    return bestD < 420 ? best : null;
  };

  input.hotspotLabel = function () {
    if (!input.hoverHotspot) return null;
    const info = HOTSPOT_INFO[input.hoverHotspot];
    return `${info.name} — ${info.verb}`;
  };

  return input;
}
