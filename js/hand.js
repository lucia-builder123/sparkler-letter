// 摄像头 + 手势。画面只在本机处理，不会上传。
// Camera and gestures. Frames are processed on this device and never uploaded.
import cfg from '../config.js';
import { Point } from './point.js';
import { Palm } from './palm.js';

export const video = document.createElement('video');
video.playsInline = true; video.muted = true;
let stream, marker, lastTime = -1, loading, misses = 0;

export async function openCamera() {
  if (stream && stream.active) return;
  stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }, audio: false });
  video.srcObject = stream;
  await video.play();
}
export function closeCamera() {
  if (stream) for (const t of stream.getTracks()) t.stop();
  stream = null; video.srcObject = null; lastTime = -1;
}
export const cameraOn = () => !!(stream && stream.active && video.videoWidth);
export const ready = () => !!marker;

export function loadTracker(onProgress) {
  return loading ||= (async () => {
    const base = new URL('../vendor/', import.meta.url).href;
    const [{ HandLandmarker, ImageSegmenter, FilesetResolver }, model] = await Promise.all([import(base + 'vision_bundle.mjs'), download(base + 'hand_landmarker.task', onProgress)]);
    const files = await FilesetResolver.forVisionTasks(base + 'wasm');
    const make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetBuffer: model.slice(), delegate }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    try { marker = await make('GPU'); } catch { marker = await make('CPU'); }
    // 换背景时把人抠出来。加载不了也不影响其他功能 Cuts the person out for the backgrounds; everything else works without it
    const cut = delegate => ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: base + 'selfie_segmenter.tflite', delegate }, runningMode: 'VIDEO', outputConfidenceMasks: true, outputCategoryMask: false });
    try { cutter = await cut('GPU').catch(() => cut('CPU')); } catch { cutter = null; }
  })().catch(e => { loading = null; throw e; });
}
async function download(url, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw new Error('model ' + r.status);
  const total = +r.headers.get('content-length') || 7819105, rd = r.body.getReader(), parts = [];
  let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; onProgress && onProgress(Math.min(1, n / total)); }
  const all = new Uint8Array(n); let o = 0;
  for (const p of parts) { all.set(p, o); o += p.length; }
  return all;
}

// One Euro 滤波：慢的时候稳，快的时候跟手。 Steady when slow, responsive when fast.
class Euro {
  constructor() { this.x = null; this.d = 0; }
  next(v, dt) {
    if (this.x === null) { this.x = v; return v; }
    const a = f => 1 / (1 + 1 / (2 * Math.PI * f * dt));
    const d = (v - this.x) / dt; this.d += a(1) * (d - this.d);
    this.x += a(1.6 + 5 * Math.abs(this.d)) * (v - this.x);
    return this.x;
  }
}
let fx = new Euro(), fy = new Euro(), size = 0, point = false, judge = new Point(), palm = new Palm(), tick = 0, cutter, mask = null, maskAt = -1, trail = [], seen = 0, stamp = 0, result = null, bones = null;

// 返回 null，或者 { tipX, tipY, early, size, point, move, palmX, palmY }，坐标是视频里的 0..1（未镜像），size 以视频高为 1
export function track(now) {
  if (!marker || !cameraOn()) return null;
  if (video.currentTime === lastTime) return result;
  lastTime = video.currentTime;
  tick = Math.max(tick + 1, now);
  const out = marker.detectForVideo(video, tick), found = out.landmarks[0];
  if (!found) {
    if (++misses > 2 && now - seen > 150) { point = false; judge.reset(); palm.gone(); trail = []; fx = new Euro(); fy = new Euro(); result = null; bones = null; }
    return result;
  }
  const dt = Math.min(0.1, Math.max(0.008, (now - stamp) / 1000)); stamp = now; seen = now; misses = 0;
  const ar = video.videoWidth / video.videoHeight, p = found.map(q => [q.x * ar, q.y]);
  bones = found;
  const dist = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]);
  const s = Math.max(dist(0, 9), dist(5, 17) * 1.3, 0.02);
  size = size ? size + (s - size) * 0.15 : s;
  const gap = dist(4, 8) / s, was = point, inside = found[8].x > 0.01 && found[8].x < 0.99 && found[8].y > 0.01 && found[8].y < 0.99;
  point = judge.update(p, out.worldLandmarks[0], s, now, inside);
  // 火花在指尖稍微往前一点 The spark sits just past the fingertip
  const at = { tipX: fx.next(p[8][0] + (p[8][0] - p[7][0]) * 0.3, dt) / ar, tipY: fy.next(p[8][1] + (p[8][1] - p[7][1]) * 0.3, dt) };
  if (!judge.since || judge.rushing) trail = []; else if (!point) trail.push(at);   // 还在判断时先记下位置，确认后补上，起笔不缺 Kept while deciding, so the start of the stroke is not lost
  const early = point && !was ? trail.slice(-12) : null;
  const straight = [[8, 6], [12, 10], [16, 14], [20, 18]].every(([t, j]) => dist(t, 0) > dist(j, 0) * 1.18);
  return result = { ...at, early, size, point, move: palm.update((p[0][0] + p[9][0] * 2) / 3, (p[0][1] + p[9][1] * 2) / 3, size, straight && !point, gap > 0.7 && dist(8, 20) > s * 0.62, now), open: straight, palmX: (p[0][0] + p[9][0] * 2) / 3 / ar, palmY: (p[0][1] + p[9][1] * 2) / 3 };
}
export function resetHand() { point = false; judge.reset(); palm.reset(); trail = []; result = null; fx = new Euro(); fy = new Euro(); }

// 人像蒙版：一张小画布，人是不透明的 The person mask: a small canvas, opaque where the person is
const small = document.createElement('canvas'); let soft = null, cutTick = 0, rest = 0;
export function person() {
  if (!cutter || !cameraOn()) return null;
  if (video.currentTime === maskAt || performance.now() < rest) return mask;
  maskAt = video.currentTime;
  const w = 256, h = Math.max(2, Math.round(256 * video.videoHeight / video.videoWidth));
  if (small.width !== w || small.height !== h) { small.width = w; small.height = h; soft = null; }
  const g = small.getContext('2d', { willReadFrequently: true }); g.drawImage(video, 0, 0, w, h);
  cutTick = Math.max(cutTick + 1, performance.now());
  try {
    cutter.segmentForVideo(small, cutTick, r => {
      const m = r.confidenceMasks[r.confidenceMasks.length - 1], a = m.getAsFloat32Array(), n = a.length;
      if (!mask || mask.width !== m.width || mask.height !== m.height) { mask = document.createElement('canvas'); mask.width = m.width; mask.height = m.height; soft = null; }
      const k = mask.getContext('2d'), im = k.createImageData(m.width, m.height); soft ||= Float32Array.from(a);
      for (let i = 0; i < n; i++) { soft[i] += (a[i] - soft[i]) * .55; const v = Math.min(1, Math.max(0, (soft[i] - .3) / .45)); im.data[i * 4 + 3] = v * v * (3 - 2 * v) * 255; }
      k.putImageData(im, 0, 0);
      if (bones) { // 举起来的手有时会被漏掉，按骨架补上 A raised hand is sometimes missed, so it is filled in from its joints
        const X = i => bones[i].x * m.width, Y = i => bones[i].y * m.height, s = Math.hypot(X(0) - X(9), Y(0) - Y(9));
        k.lineCap = k.lineJoin = 'round'; k.strokeStyle = k.fillStyle = '#000'; k.shadowColor = '#000'; k.shadowBlur = 2; k.lineWidth = s * .2;
        for (const f of [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [13, 14, 15, 16], [17, 18, 19, 20]]) { k.beginPath(); f.forEach(i => k.lineTo(X(i), Y(i))); k.stroke(); }
        k.beginPath(); [0, 1, 2, 5, 9, 13, 17].forEach(i => k.lineTo(X(i), Y(i))); k.closePath(); k.fill(); k.stroke(); k.shadowBlur = 0;
      }
    });
    const cost = performance.now() - cutTick; rest = cost > 14 ? performance.now() + cost * 1.5 : 0;   // 手机慢就隔几帧抠一次 On slow phones, cut every few frames
  } catch { cutter = null; mask = null; }
  return mask;
}
