// 把打出来的字变成一笔一笔的笔画。
// Turns typed text into pen strokes: draw the glyph, thin it to its centre line, then follow the line.
import cfg from '../config.js';

const CJK = /[\u2e80-\u9fff\u3040-\u30ff\uac00-\ud7af\uf900-\ufaff\uff00-\uffef]/;
const fam = ch => CJK.test(ch) ? `"${cfg.fonts.cjk}","${cfg.fonts.latin}",cursive` : `"${cfg.fonts.latin}","${cfg.fonts.cjk}",cursive`;
const scale = ch => CJK.test(ch) ? 1 : /[A-Z]/.test(ch) ? 1.62 : /[0-9]/.test(ch) ? 1.4 : 1.24;
const probe = document.createElement('canvas').getContext('2d');
const wide = ch => { probe.font = `100px ${fam(ch)}`; return probe.measureText(ch).width / 100 * scale(ch) * (/[A-Z]/.test(ch) ? .9 : 1); };

export async function loadFonts(text) {
  const jobs = [];
  if (/[^\u2e80-\uffef]/.test(text)) jobs.push(document.fonts.load(`80px "${cfg.fonts.latin}"`, 'A'));
  if (CJK.test(text)) jobs.push(document.fonts.load(`80px "${cfg.fonts.cjk}"`, '年'));
  await Promise.race([Promise.all(jobs).catch(() => {}), new Promise(r => setTimeout(r, 9000))]);
}
export const captionFont = `"${cfg.fonts.latin}","${cfg.fonts.cjk}",cursive`;

// 自动分行：试 1–4 行，选字最大的那种 Try 1 to 4 lines and keep whichever gives the largest letters
export function layout(text, W, H, cy, maxH = H * .44, cap = 1) {
  const words = /\s/.test(text.trim()) ? text.trim().split(/\s+/) : CJK.test(text) ? [...text.trim()] : [text.trim()];
  const gap = /\s/.test(text.trim()) ? .3 : 0, len = w => [...w].reduce((n, c) => n + wide(c), 0), ws = words.map(len);
  let best = null;
  for (let n = 1; n <= Math.min(4, words.length); n++) {
    let lo = Math.max(...ws), hi = ws.reduce((a, b) => a + b + gap, 0), lines;
    const wrap = m => { const o = [[]]; let x = 0; words.forEach((w, i) => { if (x && x + gap + ws[i] > m) { o.push([]); x = 0; } o.at(-1).push(w); x += (x ? gap : 0) + ws[i]; }); return o; };
    for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (wrap(m).length <= n) hi = m; else lo = m; }
    lines = wrap(hi + 1e-6); if (lines.length !== n) continue;
    const size = Math.min(W * (n > 1 ? .8 : .88) / hi, maxH / (n * 1.12 + .3), Math.min(W, H) * .36 * cap);
    if (!best || size > best.size * 1.5) best = { size, lines, hi };
  }
  const { size, lines } = best, lh = size * 1.14, out = [], mid = (lines.length - 1) / 2;
  lines.forEach((ln, i) => {
    const s = ln.join(gap ? ' ' : ''), w = [...s].reduce((n, c) => n + (c === ' ' ? gap : wide(c)), 0) * size;
    const slack = Math.max(0, W * .9 - w) / 2, shift = lines.length > 1 ? Math.min(slack, size * .34) * (i % 2 ? 1 : -1) : 0;
    let x = W / 2 - w / 2 + shift;
    for (const ch of s) {
      if (ch === ' ') { x += gap * size; continue; }
      const px = size * scale(ch), wob = CJK.test(ch) ? Math.sin(out.length * 2.4) * .03 * size : 0;
      out.push({ ch, x, y: H * cy + (i - mid) * lh + size * .34 + wob - (x - W / 2) * .05, px, font: `${px}px ${fam(ch)}`, line: i });
      x += wide(ch) * size;
    }
  });
  return { glyphs: out, top: H * cy - mid * lh - size * .75, bottom: H * cy + mid * lh + size * .8, size };
}

const Q = 130, OX = 80, OY = 190, N = 320, cache = new Map();
function bones(ch) { // 一个字的骨架：{ paths: [[x, y, 半径]...] } The centre lines of one glyph
  if (cache.has(ch)) return cache.get(ch);
  const cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d', { willReadFrequently: true }); c.font = `${Q}px ${fam(ch)}`; c.fillStyle = '#fff'; c.fillText(ch, OX, OY);
  const d = c.getImageData(0, 0, N, N).data, a = new Uint8Array(N * N), r = new Float32Array(N * N);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 110 ? 1 : 0;
  for (let i = 0; i < N; i++) a[i] = a[i * N] = a[i * N + N - 1] = a[(N - 1) * N + i] = 0;
  // 到边缘的距离，也就是笔画粗细 Distance to the edge gives the stroke width
  for (let i = N + 1; i < r.length - N; i++) if (a[i]) r[i] = Math.min(r[i - 1] + 1, r[i - N] + 1, r[i - N - 1] + 1.41, r[i - N + 1] + 1.41);
  for (let i = r.length - N - 2; i > N; i--) if (a[i]) r[i] = Math.min(r[i], r[i + 1] + 1, r[i + N] + 1, r[i + N + 1] + 1.41, r[i + N - 1] + 1.41);
  // Zhang–Suen thinning
  const nb = [-N, -N + 1, 1, N + 1, N, N - 1, -1, -N - 1]; let on = []; for (let i = 0; i < a.length; i++) if (a[i]) on.push(i);
  for (let changed = true; changed;) {
    changed = false;
    for (let step = 0; step < 2; step++) {
      const kill = [];
      for (const i of on) { const p = nb.map(k => a[i + k]); let b = 0, t = 0; for (let k = 0; k < 8; k++) { b += p[k]; if (!p[k] && p[(k + 1) & 7]) t++; } if (b < 2 || b > 6 || t !== 1) continue; if (step ? p[0] && p[2] && p[6] || p[0] && p[4] && p[6] : p[0] && p[2] && p[4] || p[2] && p[4] && p[6]) continue; kill.push(i); }
      if (kill.length) { changed = true; for (const i of kill) a[i] = 0; on = on.filter(i => a[i]); }
    }
  }
  // 从端点出发，遇到岔路走最直的那条 Start at the ends; at a crossing, keep going straight
  const cjk = CJK.test(ch), left = new Set(on), key = i => cjk ? (i / N | 0) + (i % N) * .45 : (i / N | 0) * .55 + i % N, ends = on.filter(i => nb.reduce((n, k) => n + a[i + k], 0) === 1).sort((p, q) => key(p) - key(q));
  const paths = [], walk = s => {
    const o = [s]; left.delete(s);
    for (let i = s; ;) {
      const f = o[Math.max(0, o.length - 7)], hx = i % N - f % N, hy = (i / N | 0) - (f / N | 0); let pick = -1, top = -9;
      for (const k of nb) { const j = i + k; if (!left.has(j)) continue; const dx = j % N - i % N, dy = (j / N | 0) - (i / N | 0), v = (dx * hx + dy * hy) / (Math.hypot(dx, dy) * (Math.hypot(hx, hy) || 1)); if (v > top) { top = v; pick = j; } }
      if (pick < 0) break;
      o.push(pick); left.delete(pick); i = pick;
    }
    if (o.length > 6 || !paths.length) paths.push(o.map(i => [i % N, i / N | 0, r[i]]));
  };
  for (const e of ends) if (left.has(e)) walk(e);
  for (const i of on) if (left.has(i)) walk(i);
  for (const p of paths) for (let k = 0; k < 2; k++) for (let i = 1; i < p.length - 1; i++) { p[i][0] = (p[i - 1][0] + p[i][0] * 2 + p[i + 1][0]) / 4; p[i][1] = (p[i - 1][1] + p[i][1] * 2 + p[i + 1][1]) / 4; }
  cache.set(ch, paths);
  return paths;
}

// 返回画面像素坐标的笔画：[[x, y, 半径]...]，glyph 标记属于第几个字
export function penPaths(lay) {
  const out = [];
  lay.glyphs.forEach(g => {
    const k = g.px / Q, ps = bones(g.ch);
    ps.forEach((p, i) => { const o = p.filter((_, j) => j % 2 === 0 || j === p.length - 1).map(([x, y, r]) => [g.x + (x - OX) * k, g.y + (y - OY) * k, r * k]); o.glyph = g; o.ends = i === ps.length - 1; out.push(o); });
  });
  return out;
}
