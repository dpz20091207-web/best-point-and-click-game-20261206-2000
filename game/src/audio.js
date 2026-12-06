// Tiny WebAudio synth: sea wash, gulls, clicks, a match strike. No files.
let ctx = null, master = null;
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    seaWash();
  } catch { /* silent is fine */ }
}
function seaWash() {
  const len = ctx.sampleRate * 3, buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0); let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; d[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520;
  const g = ctx.createGain(); g.gain.value = 0.10;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lg = ctx.createGain(); lg.gain.value = 0.05;
  lfo.connect(lg); lg.connect(g.gain);
  src.connect(f); f.connect(g); g.connect(master); src.start(); lfo.start();
}
function tone(freq, dur, type = 'sine', vol = 0.16, slide = 0) {
  if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur);
}
export const sfx = {
  click: () => tone(720, 0.07, 'triangle', 0.10),
  pickup: () => { tone(660, 0.12, 'sine', 0.14); setTimeout(() => tone(990, 0.16, 'sine', 0.14), 80); },
  unlock: () => { tone(300, 0.1, 'square', 0.07); setTimeout(() => tone(520, 0.18, 'triangle', 0.14), 110); },
  match: () => tone(1800, 0.25, 'sawtooth', 0.05, -1400),
  lit: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'sine', 0.13), i * 130)),
  gull: () => tone(1150, 0.28, 'sine', 0.05, -420),
};
