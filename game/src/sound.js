// Procedural sound for The Lantern Keeper's Last Light. Every sound is
// synthesised with the Web Audio API — no audio files, no network. The audio
// context is created only after the player's first click or keypress, and the
// mute button (top right, or M) silences everything.
export function createSound() {
  let ctx = null;
  let muted = false;
  let fireTimer = null;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') void ctx.resume();
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
    // A low fire crackle loop, built from filtered noise, starts with the
    // first interaction and stays quiet under everything else.
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.035;
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();
    fireTimer = { gain };
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    gain.gain.setValueAtTime(vol, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + dur + 0.02);
  }

  return {
    unlock() { ensure(); },
    toggleMute() {
      muted = !muted;
      if (fireTimer) fireTimer.gain.gain.value = muted ? 0 : 0.035;
      return muted;
    },
    get muted() { return muted; },
    click() { tone(660, 0.06, 'triangle', 0.12); },
    step() { tone(180 + Math.random() * 40, 0.05, 'sine', 0.05); },
    keyPickup() { tone(880, 0.09, 'sine', 0.14); setTimeout(() => tone(1320, 0.12, 'sine', 0.12), 70); },
    chestOpen() { tone(220, 0.25, 'sawtooth', 0.06, 110); tone(520, 0.12, 'triangle', 0.10); },
    pour() { tone(300, 0.4, 'sine', 0.08, 520); },
    strike() { tone(2400, 0.05, 'square', 0.06); setTimeout(() => tone(180, 0.5, 'sine', 0.10, 90), 60); },
    lampLit() {
      tone(523, 0.5, 'sine', 0.12);
      setTimeout(() => tone(659, 0.5, 'sine', 0.12), 120);
      setTimeout(() => tone(784, 0.9, 'sine', 0.14), 240);
    },
    talk() { tone(340, 0.08, 'triangle', 0.08); setTimeout(() => tone(290, 0.1, 'triangle', 0.07), 90); },
    win() {
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.6, 'sine', 0.13), i * 140));
    },
  };
}
