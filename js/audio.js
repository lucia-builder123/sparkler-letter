// 声音全部实时合成，没有音频文件。 All sound is synthesised; there are no audio files.
let ac, out, crackle, tap, muted = false, noise, timer, notes = [];

export function start() {
  if (ac) { ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  out = ac.createGain(); out.gain.value = muted ? 0 : 1; out.connect(ac.destination);
  tap = ac.createMediaStreamDestination ? ac.createMediaStreamDestination() : null;
  if (tap) out.connect(tap);
  noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = noise; src.loop = true;
  const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 5200;
  crackle = ac.createGain(); crackle.gain.value = 0;
  src.connect(hp).connect(crackle).connect(out); src.start();
}
export const stream = () => tap && tap.stream;
export const isMuted = () => muted;
export function mute(v) { muted = v; if (out) out.gain.setTargetAtTime(v ? 0 : 1, ac.currentTime, 0.03); }

export function burn(level) { // 0..1, once per frame
  if (!ac) return;
  crackle.gain.setTargetAtTime(level * 0.035, ac.currentTime, 0.05);
  if (Math.random() < level * 0.35) pop(0.05 + Math.random() * 0.09, 2500 + Math.random() * 5000, 0.02);
}
function pop(vol, freq, len) {
  const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
}
export function whoosh() {
  if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(1800, t + .22); f.frequency.exponentialRampToValueAtTime(400, t + .5);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.07, t + .18); g.gain.exponentialRampToValueAtTime(.0001, t + .5);
  s.connect(f).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + .5);
}
export function boom() {
  if (!ac) return;
  const t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
  o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(38, t + 0.5);
  g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  o.connect(g).connect(out); o.start(t); o.stop(t + 0.7);
  pop(0.1, 700, 0.45);
}
const TUNE = [[67, 1], [72, 1.5], [72, .5], [72, 1], [76, 1], [74, 1.5], [72, .5], [74, 1], [76, 1], [72, 1.5], [72, .5], [76, 1], [79, 1], [81, 3]];
export function music() {
  stopMusic();
  if (!ac) return;
  let at = ac.currentTime + 0.3;
  for (const [n, beats] of TUNE) {
    for (const [mul, v] of [[1, .085], [2, .03], [3.01, .012]]) {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 440 * 2 ** ((n - 69) / 12) * mul;
      g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + 1.9 / mul);
      o.connect(g).connect(out); o.start(at); o.stop(at + 2); notes.push(o);
    }
    at += beats * 0.56;
  }
}
export function stopMusic() { for (const o of notes) try { o.stop(); } catch {} notes = []; }
