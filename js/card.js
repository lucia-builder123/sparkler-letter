// 笔迹 <-> 链接。没有服务器，字都在链接里。
// Strokes <-> URL. There is no server: the handwriting lives in the link itself.
const MAX_STROKES = 150, MAX_POINTS = 4000, MAX_NAME = 20;

function simplify(p, eps) {
  if (p.length < 3) return p;
  const keep = new Uint8Array(p.length);
  keep[0] = keep[p.length - 1] = 1;
  const todo = [[0, p.length - 1]];
  while (todo.length) {
    const [a, b] = todo.pop();
    const [ax, ay] = p[a], dx = p[b][0] - ax, dy = p[b][1] - ay, len = Math.hypot(dx, dy);
    let far = 0, at = -1;
    for (let i = a + 1; i < b; i++) {
      const ex = p[i][0] - ax, ey = p[i][1] - ay;
      const d = len ? Math.abs(ex * dy - ey * dx) / len : Math.hypot(ex, ey);
      if (d > far) { far = d; at = i; }
    }
    if (far > eps) { keep[at] = 1; todo.push([a, at], [at, b]); }
  }
  return p.filter((_, i) => keep[i]);
}

export function cleanName(s) {
  return [...String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim()].slice(0, MAX_NAME).join('');
}

// 一张贺卡 = From 和 To + 依次写下的字和笔迹 + 每一朵烟花 A card = both names + words and strokes in order + every firework
const MAX_TEXT = 40, U = 600;
export const MAX_BURSTS = 24, MAX_WORDS = 4;
export const cleanText = s => [...String(s || '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, MAX_TEXT).join('');

export function encode({ name, to, items, bursts, view }) {
  for (let eps = .0016; ; eps *= 1.5) {
    const out = [5], put = v => { while (v > 127) { out.push((v & 127) | 128); v >>>= 7; } out.push(v); }, signed = v => put(v < 0 ? -v * 2 - 1 : v * 2);
    const str = s => { const b = new TextEncoder().encode(s); put(b.length); out.push(...b); };
    str(cleanName(name)); str(cleanName(to)); put(Math.round(view.w * 100)); put(Math.round(view.h * 100)); put(view.cam ? 1 : 0); put(view.bg || 0);
    const fire = bursts.slice(0, MAX_BURSTS);
    put(fire.length); for (const b of fire) { signed(Math.round(b.x * 100)); signed(Math.round(b.y * 100)); put(Math.round(b.r * 100)); put(b.seed & 16383); }
    const list = items.slice(0, MAX_STROKES); put(list.length);
    for (const it of list) {
      if (it.text) { put(0); str(cleanText(it.text)); continue; }
      const s = simplify(it.pts, eps); put(s.length); let px = 0, py = 0;
      for (const [x, y] of s) { const qx = Math.round(x * U), qy = Math.round(y * U); signed(qx - px); signed(qy - py); px = qx; py = qy; }
    }
    if (out.length < 4000 || eps > .02) return btoa(String.fromCharCode(...out)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

// 链接可能被改过，所以每一步都检查。 A link can be tampered with, so every read is checked.
export function decode(code) {
  try {
    const b = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    let i = 0;
    const get = () => { let v = 0, sh = 0, c; do { if (i >= b.length || sh > 21) throw 0; c = b[i++]; v |= (c & 127) << sh; sh += 7; } while (c & 128); return v; };
    const signed = () => { const v = get(); return v & 1 ? -(v + 1) / 2 : v / 2; };
    const str = max => { const n = get(); if (n > max * 4 || i + n > b.length) throw 0; i += n; return new TextDecoder().decode(b.slice(i - n, i)); };
    const version = get(); if (version < 3 || version > 5) return null;               // 旧链接照样能打开 Older links still open
    const name = cleanName(str(MAX_NAME)), to = version > 4 ? cleanName(str(MAX_NAME)) : '', view = { w: get() / 100, h: get() / 100, cam: !!get(), bg: version > 3 ? get() : 0 }, nb = get(), bursts = [], items = [];
    if (view.w < .3 || view.h < .3 || view.w > 4 || view.h > 4 || nb > MAX_BURSTS) return null;
    for (let k = 0; k < nb; k++) { const f = { x: signed() / 100, y: signed() / 100, r: get() / 100, seed: get() }; if (Math.abs(f.x) > 4 || Math.abs(f.y) > 4 || f.r < .05 || f.r > 1) return null; bursts.push(f); }
    const count = get(); let total = 0, words = 0;
    if (!count || count > MAX_STROKES) return null;
    for (let s = 0; s < count; s++) {
      const n = get();
      if (!n) { const text = cleanText(str(MAX_TEXT)); if (!text || ++words > MAX_WORDS) return null; items.push({ text }); continue; }
      if ((total += n) > MAX_POINTS) return null;
      const pts = []; let x = 0, y = 0;
      for (let j = 0; j < n; j++) { x += signed(); y += signed(); if (Math.abs(x) > 4 * U || Math.abs(y) > 4 * U) return null; pts.push([x / U, y / U]); }
      items.push({ pts });
    }
    return { name, to, view, items, bursts };
  } catch { return null; }
}
