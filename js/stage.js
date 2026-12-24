// 画面：变暗的房间、火光、笔迹、火花、烟花。
// The picture: a darkened room, the light, the written line, sparks and fireworks.
import cfg from '../config.js';
import { video, cameraOn, person } from './hand.js';
import { layout, penPaths, captionFont } from './text.js';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const { core, warm, ember } = cfg.spark;
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const R = (a, b) => a + Math.random() * (b - a);
const make = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };

const glow = make(128, 128);
{ const g = glow.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, rgba(core, 1)); r.addColorStop(0.16, rgba(warm, 0.55)); r.addColorStop(0.45, rgba(ember, 0.13)); r.addColorStop(1, rgba(ember, 0));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
const haze = make(128, 128);
{ const g = haze.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(176,72,34,1)'); r.addColorStop(.5, 'rgba(120,48,28,.42)'); r.addColorStop(1, 'rgba(70,30,24,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); }
const lamp = make(256, 256);
{ const g = lamp.getContext('2d'), r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (const [s, a] of [[0, 1], [.12, .86], [.3, .5], [.5, .24], [.75, .07], [1, 0]]) r.addColorStop(s, `rgba(255,${196 - s * 40 | 0},${128 - s * 50 | 0},${a})`);
  g.fillStyle = r; g.fillRect(0, 0, 256, 256); }

export class Stage {
  constructor(canvas) {
    this.cv = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.tip = null; this.power = 0; this.want = 0; this.sparks = []; this.embers = []; this.bursts = []; this.glints = []; this.flash = 0; this.lays = []; this.shineAt = 0;
    this.line = []; this.t = 0; this.fade = 1; this.bg = 0; this.swap = null; this.pics = cfg.backgrounds.map(() => null); this.names = { to: '', from: '' }; this.captionA = 0; this.resize();
  }
  resize() {
    const r = this.cv.getBoundingClientRect(), long = Math.max(r.width, r.height, 1), cap = this.cap || 1600;
    const k = Math.max(Math.min(devicePixelRatio || 1, 2, cap / long), Math.min(cap, 1280) / long);      // 长边至少 1280，存下来的视频才清楚 At least 1280 on the long side, so saved videos look sharp
    const w = Math.round(r.width * k) & ~1, h = Math.round(r.height * k) & ~1;
    if (!w || !h || (w === this.W && h === this.H)) return false;
    this.W = this.cv.width = w; this.H = this.cv.height = h; this.S = Math.min(w, h); this.u = this.S / 720;
    this.trail = make(w, h); this.tc = this.trail.getContext('2d');
    this.lit = make(w / 2, h / 2); this.lm = make(w / 10, h / 10); this.blur = [2, 4, 8, 16, 32, 64].map(k => make(Math.ceil(w / k), Math.ceil(h / k))); this.dirty = true;
    this.fire = make(w, h); this.fc = this.fire.getContext('2d');
    this.glyphs = make(w, h); this.mask = make(w, h); this.ink = make(w, h); this.shine = make(w / 2, h / 2);
    this.scene = null;
    return true;
  }
  // ---------- 背景 backgrounds ----------
  load(i) { // 用到时才下载 Fetched when first needed
    const b = cfg.backgrounds[i]; if (!b || !b.src) return Promise.resolve(true);
    return this.pics[i] ||= new Promise(ok => { const im = new Image(); im.onload = () => { b.img = im; ok(true); }; im.onerror = () => { this.pics[i] = null; ok(false); }; im.src = new URL('../' + b.src, import.meta.url).href; });
  }
  async setBg(i, dir = 1, quick) { // 新背景顺着手的方向滑进来 The new one glides in the way the hand moved
    i = ((i % cfg.backgrounds.length) + cfg.backgrounds.length) % cfg.backgrounds.length; const id = this.want2 = i;
    if (!(await this.load(i)) || this.want2 !== id || (i === this.bg && !this.swap)) return this.bg;
    this.swap = quick || still ? null : { from: this.bg, dir, k: 0 }; this.bg = i; return i;
  }
  crop(b) { const { W, H } = this, im = b.img, k = Math.max(W / im.width, H / im.height), sw = W / k, sh = H / k; return [(im.width - sw) * (b.focus ?? .5), im.height - sh, sw, sh, k]; }
  waterline() { // 倒影从哪里开始，没有水就是 null Where reflections begin, or null
    const b = cfg.backgrounds[this.bg]; if (!b || !b.img) return cameraOn() ? null : this.H * .72; if (!b.water || cameraOn()) return null;
    const [, sy, , , k] = this.crop(b); return (b.img.height * b.water - sy) * k;
  }
  backdrop(c, i, dx) { const { W, H } = this, b = cfg.backgrounds[i]; if (b && b.img) { const [sx, sy, sw, sh] = this.crop(b); c.drawImage(b.img, sx, sy, sw, sh, dx, 0, W, H); } else c.drawImage(this.scene ||= this.paintScene(), dx, 0); }
  room(c, i, dx) { // 开着摄像头时，把人放到背景前面 With the camera on, the person stands in front
    const { W, H } = this, b = cfg.backgrounds[i], vw = video.videoWidth, vh = video.videoHeight, k = Math.max(W / vw, H / vh);
    const put = (g, src, w, h) => { const q = w / W; g.save(); g.translate(w, 0); g.scale(-1, 1); g.drawImage(src, (W - vw * k) / 2 * q, (H - vh * k) / 2 * q, vw * k * q, vh * k * q); g.restore(); };
    const br = cfg.brightness, lit = this.lit, l = lit.getContext('2d');
    if (this.litAt !== this.t) { this.litAt = this.t; l.globalCompositeOperation = 'source-over'; put(l, video, lit.width, lit.height); l.globalCompositeOperation = 'multiply'; l.drawImage(this.lm, 0, 0, lit.width, lit.height); }
    const shade = (g, w, h, up) => { put(g, video, w, h); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${cfg.ambient.map(v => Math.min(255, v * up * 255) | 0)})`; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; g.drawImage(lit, 0, 0, w, h); g.globalAlpha = .35 * br * br; g.drawImage(lit, 0, 0, w, h); g.globalAlpha = 1; };
    if (!b || !b.img) { c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); shade(c, W, H, 1); c.restore(); return; }
    this.backdrop(c, i, dx);
    const m = person(), me = this.me && this.me.width === W && this.me.height === H ? this.me : (this.me = make(W, H)), g = me.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    if (m) { shade(g, W, H, 2.3); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; put(g, m, W, H); c.drawImage(me, 0, 0); }
    else { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; c.drawImage(lit, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  }

  // 笔迹坐标：以画面中心为原点，短边为 1。 Line units: origin at the centre, short side = 1.
  px([x, y]) { return [this.W / 2 + x * this.S, this.H / 2 + y * this.S]; }
  un(x, y) { return [(x - this.W / 2) / this.S, (y - this.H / 2) / this.S]; }

  clear() { this.tc.clearRect(0, 0, this.W, this.H); this.line = []; this.lays = []; this.inkDone = false; for (const k of [this.glyphs, this.mask, this.ink]) k.getContext('2d').clearRect(0, 0, this.W, this.H); this.dirty = true; }
  soften() { // 逐级缩小就是模糊，只在笔迹变化时重算 Halving step by step is a cheap blur
    if (!this.dirty) return; this.dirty = false; let from = this.trail;
    for (const b of this.blur) { const g = b.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingEnabled = true; g.drawImage(from, 0, 0, b.width, b.height); if (from === this.trail && this.lays.length) { g.globalCompositeOperation = 'lighter'; g.drawImage(this.ink, 0, 0, b.width, b.height); } from = b; }
    for (let i = this.blur.length - 2; i >= 3; i--) { const g = this.blur[i].getContext('2d'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; g.drawImage(this.blur[i + 1], 0, 0, this.blur[i].width, this.blur[i].height); g.globalAlpha = 1; }
  }
  rebuild(strokes) { this.clear(); for (const s of strokes) for (let i = 0; i < s.length; i++) this.bake(s[i ? i - 1 : 0], s[i]); }

  // 把一小段火光烧进画面，像长曝光照片 Burn one short piece into the picture, like a long exposure
  bake(a, b) {
    const c = this.tc, u = this.u, [ax, ay] = this.px(a), [bx, by] = this.px(b), len = Math.hypot(bx - ax, by - ay);
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const n = Math.max(1, Math.round(len / (3 * u)));
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n, x = ax + (bx - ax) * k, y = ay + (by - ay) * k;
      c.globalAlpha = 0.055; c.drawImage(glow, x - 34 * u, y - 34 * u, 68 * u, 68 * u);
      c.globalAlpha = 1;
      for (let j = 0; j < 3; j++) {
        const an = R(0, 6.283), l = (4 - Math.log(1 - Math.random()) * 9) * u, ex = x + Math.cos(an) * l, ey = y + Math.sin(an) * l + l * 0.12;
        c.strokeStyle = rgba(Math.random() < 0.5 ? warm : ember, R(0.18, 0.6)); c.lineWidth = R(0.6, 1.3) * u;
        c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey);
        if (l > 22 * u && Math.random() < 0.6) for (let q = 0; q < 5; q++) { const f = R(0, 6.283), m = R(3, 9) * u; c.moveTo(ex, ey); c.lineTo(ex + Math.cos(f) * m, ey + Math.sin(f) * m); }
        c.stroke();
      }
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    this.dirty = true; this.wob = (this.wob ?? .5) * .7 + Math.random() * .3; const z = .55 + this.wob * .9;
    for (const [w, col, al] of [[8.5 * z, ember, .5], [5.2 * z, warm, 0.85], [2.5 * z, core, 1]]) { c.strokeStyle = rgba(col, al); c.lineWidth = w * u; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx + 0.01, by); c.stroke(); }
    this.line.push(b);
  }

  // ---------- 打出来的字 typed text ----------
addText(text, taken, whole) { // 加一段字，返回笔画；taken = 已经占用的上下边界 Add words and return the pen strokes; earlier words stay
    const { W, H, u } = this;
    let lay;
    if (!taken) lay = layout(text, W, H, cameraOn() ? .54 : .43);
    else { // 放在空位更大的那一边 Use whichever side has more room
      const up = [H * .16, taken[0] - 12 * u], down = [taken[1] + 12 * u, H * .84], [a, b] = down[1] - down[0] >= up[1] - up[0] ? down : up, room = Math.max(b - a, H * .1);
      lay = layout(text, W, H, (a + Math.min(room, H * .3) / 2) / H, Math.min(room, H * .3), .8);
      if (a === up[0]) { const d = b - lay.bottom; for (const g of lay.glyphs) g.y += d; lay.top += d; lay.bottom += d; }
    }
    this.lays.push(lay);
    const tmp = this.tmp && this.tmp.width === W && this.tmp.height === H ? this.tmp : (this.tmp = make(W, H)), g = tmp.getContext('2d');
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = '#fff6df';
    for (const q of lay.glyphs) { g.font = q.font; g.fillText(q.ch, q.x, q.y); }
    // 笔刷质感：中间略透，边缘亮 A brushed look: slightly hollow inside, bright at the rim
    g.globalCompositeOperation = 'source-atop';
    const { top, bottom } = lay, f = g.createLinearGradient(0, top, 0, bottom); f.addColorStop(0, 'rgba(255,255,250,.5)'); f.addColorStop(1, 'rgba(255,196,112,.42)'); g.fillStyle = f; g.fillRect(0, 0, W, H);
    g.lineWidth = Math.max(1, lay.size * .012); for (let k = 0, x = -H * .3; x < W; x += lay.size * (.045 + .03 * Math.sin(k++ * 5.1))) { g.strokeStyle = `rgba(90,52,24,${.045 + .04 * Math.sin(k * 3.7)})`; g.beginPath(); g.moveTo(x + (bottom - top) * .22, top); g.lineTo(x, bottom); g.stroke(); }
    this.glyphs.getContext('2d').drawImage(tmp, 0, 0);
    this.shineAt = 1.4; this.inkDone = this.shaded = false;
    const paths = penPaths(lay);
    if (whole) { for (const p of paths) for (const q of p) this.line.push(this.un(q[0], q[1])); this.finishInk(); }
    return paths.map(p => Object.assign(p.map(([x, y, r]) => [...this.un(x, y), r]), { glyph: p.glyph, ends: p.ends, text: true }));
  }
  reveal(a, b) { // 笔走到哪里，字显到哪里 The letter appears where the pen has been
    const m = this.mask.getContext('2d'), c = this.tc, u = this.u, [ax, ay] = this.px(a), [bx, by] = this.px(b);
    m.strokeStyle = '#fff'; m.lineCap = 'round'; m.lineWidth = Math.max(a[2], b[2]) * 2.5 + 3 * u; m.beginPath(); m.moveTo(ax, ay); m.lineTo(bx + .01, by); m.stroke();
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (let j = 0; j < 2; j++) if (Math.random() < .55) { const an = R(0, 6.283), r0 = b[2], l = r0 + (3 - Math.log(1 - Math.random()) * 8) * u; c.strokeStyle = rgba(Math.random() < .5 ? warm : ember, R(.15, .5)); c.lineWidth = R(.6, 1.2) * u; c.beginPath(); c.moveTo(bx + Math.cos(an) * r0, by + Math.sin(an) * r0); c.lineTo(bx + Math.cos(an) * l, by + Math.sin(an) * l + l * .1); c.stroke(); }
    c.globalCompositeOperation = 'source-over';
    this.line.push(b); this.inkMoved = this.dirty = true;
  }
  finishGlyph(g) { if (g) { const m = this.mask.getContext('2d'); m.font = g.font; m.fillStyle = m.strokeStyle = '#fff'; m.lineWidth = 2; m.fillText(g.ch, g.x, g.y); m.strokeText(g.ch, g.x, g.y); this.inkMoved = this.dirty = true; } }
  finishInk() { const m = this.mask.getContext('2d'); m.drawImage(this.glyphs, 0, 0); for (const l of this.lays) for (const g of l.glyphs) this.finishGlyph(g); this.inkDone = this.inkMoved = this.dirty = true; this.shaded = false; }

  // ---------- 停在画面上的烟花 fireworks that stay ----------
  bloom({ x, y, r, seed }, { delay = 0, rise = false, at = 0 } = {}) {
    let s = seed % 2147483646 + 1; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, n = r < .32 ? 66 : 92, rays = [];
    for (let i = 0; i < n; i++) rays.push({ a: (i + rnd() * .8) / n * 6.283, l: .62 + rnd() * .38, w: .7 + rnd() * 1.5, k: 5 + rnd() * 7, f: rnd() * 9, on: .3 + rnd() * .5, hot: rnd(), from: .13 + rnd() * .2 });
    const dust = Array.from({ length: r < .32 ? 170 : 330 }, () => ({ a: rnd() * 6.283, d: Math.sqrt(rnd()) * 1.12, q: .4 + rnd() * 1.1, b: .15 + rnd() * .7, hot: rnd() }));
    const smoke = Array.from({ length: 9 }, () => ({ a: rnd() * 6.283, d: rnd() * .7, r: .4 + rnd() * .5, b: .05 + rnd() * .08 }));
    this.bursts.push({ x, y, r, seed, rays, dust, smoke, t: at || -delay - (rise ? .55 : 0), rise, s: 0 });
  }
  settle() { // 立刻变成写好的样子：烟花开完，名字全亮，没有火花 At once as it looks when finished
    for (const b of this.bursts) { b.t = Math.max(b.t, 9); if (b.s < 1) this.paint(b, 1); }
    if (this.lays.length) this.finishInk(); const { tip, power, ring } = this; this.tip = null; this.power = this.want = this.ring = 0; this.sparks = []; this.captionA = 1; this.fade = 1; this.shineAt = Math.max(this.shineAt, .5); this.frame(.001); this.tip = tip; this.power = power; this.ring = ring;
  }
  calm() { this.bursts = []; this.glints = []; this.fc.clearRect(0, 0, this.W, this.H); this.captionA = 0; }
  refire() { this.fc.clearRect(0, 0, this.W, this.H); for (const b of this.bursts) { const s = b.s; b.s = 0; if (s) this.paint(b, s); } }
  ray(b, q, s) { const d = b.r * this.S * q.l * s, [x, y] = this.px([b.x, b.y]); return [x + Math.cos(q.a) * d, y + Math.sin(q.a) * d + b.r * this.S * .17 * s * s]; }
  paint(b, to) { // 从上次的位置继续往外画，画过的就留下 Paint outward from where it stopped; what is painted stays
    const c = this.fc, u = this.u, S = this.S, [cx, cy] = this.px([b.x, b.y]), from = b.s; b.s = to;
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    const st = .012;
    for (const q of b.rays) for (let s = Math.ceil(Math.max(from, q.from) / st) * st; s < to; s += st) {
      if ((s * q.k + q.f) % 1 > q.on + s * .25) continue; // 断续的光轨 broken streaks
      const [x0, y0] = this.ray(b, q, s), [x1, y1] = this.ray(b, q, s + st), k = Math.min(1, (s - q.from) * 2.6 + .08) * (1 - Math.max(0, s - .82) * 3.2), mix = Math.min(1, q.hot * .9 + s * .35);
      c.strokeStyle = `rgba(255,${244 - mix * 92 | 0},${218 - mix * 146 | 0},${Math.max(0, k) * .85})`; c.lineWidth = q.w * (.7 + s * 1.5) * u * (.7 + b.r); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    }
    for (const q of b.dust) if (q.d >= from * 1.12 && q.d < to * 1.12) { const d = q.d * b.r * S; c.fillStyle = `rgba(255,${236 - q.hot * 80 | 0},${200 - q.hot * 120 | 0},${q.b})`; c.beginPath(); c.arc(cx + Math.cos(q.a) * d, cy + Math.sin(q.a) * d + b.r * S * .17 * q.d * q.d, q.q * u, 0, 7); c.fill(); }
    c.globalCompositeOperation = 'source-over';
  }

  frame(dt, onBoom) {
    const { c, W, H, u, S } = this, cam = cameraOn(), br = cam ? cfg.brightness : 1, crowd = 1 / Math.sqrt(Math.max(1, this.bursts.length / 2)); this.t += dt;
    this.power += (this.want - this.power) * (1 - Math.exp(-dt * 9));
    const p = this.power, flick = still ? 1 : 0.9 + Math.sin(this.t * 37) * 0.04 + Math.random() * 0.08, tip = this.tip;

    // 1 光照图 Light map: the tip, the written line, and firework flashes
    const m = this.lm.getContext('2d'), lw = this.lm.width, lh = this.lm.height;
    m.globalCompositeOperation = 'source-over'; m.fillStyle = '#000'; m.fillRect(0, 0, lw, lh); m.globalCompositeOperation = 'lighter';
    if (tip && p > 0.01) { const r = cfg.lightRadius * S / 10 * (0.75 + 0.25 * p); m.globalAlpha = Math.min(1, p * flick * (cam ? .3 + br * .7 : 1)); m.drawImage(lamp, tip[0] / 10 - r, tip[1] / 10 - r, r * 2, r * 2); }
    this.soften(); m.globalAlpha = (cam ? 0.12 + br * 0.4 : 0.9) * this.fade; m.drawImage(this.blur[4], 0, 0, lw, lh); m.drawImage(this.blur[5], 0, 0, lw, lh);
    for (const b of this.bursts) if (b.s > 0) { const [x, y] = this.px([b.x, b.y]), r = b.r * S / 10 * 2.6; m.globalAlpha = (cam ? .45 : 1) * Math.min(1, (.16 * crowd + .7 * Math.exp(-Math.max(0, b.t) * 1.5)) * Math.min(1, b.s * 3)); m.drawImage(lamp, x / 10 - r, y / 10 - r, r * 2, r * 2); }
    m.globalAlpha = 1;

    // 2 房间 The room
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    const paint = (i, dx) => cam ? this.room(c, i, dx) : this.backdrop(c, i, dx);
    if (this.swap && (this.swap.k += dt / .6) >= 1) this.swap = null;
    if (this.swap) { // 旧的在下面，新的从手来的方向擦进来 Old one underneath, the new one wiped in behind the hand
      const { from, dir, k } = this.swap, e = 1 - (1 - k) ** 3, over = this.over && this.over.width === W && this.over.height === H ? this.over : (this.over = make(W, H)), o = over.getContext('2d');
      paint(from, dir * e * W * .06);
      o.globalCompositeOperation = 'source-over'; o.globalAlpha = 1; if (cam) this.room(o, this.bg, -dir * (1 - e) * W * .06); else { o.clearRect(0, 0, W, H); this.backdrop(o, this.bg, -dir * (1 - e) * W * .06); }
      const edge = dir > 0 ? e * W * 1.3 : W - e * W * 1.3, g = o.createLinearGradient(edge - dir * W * .3, 0, edge, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      o.globalCompositeOperation = 'destination-in'; o.fillStyle = g; o.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(over, 0, 0);
    } else paint(this.bg, 0);
    if (!cam || (cfg.backgrounds[this.bg] || {}).img) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = cam ? 0.1 : 0.16; c.drawImage(this.lm, 0, 0, W, H); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';

    // 3 烟花 Fireworks
    c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
    for (const b of this.bursts) {
      const was = b.t; b.t += dt;
      if (b.rise && b.t < 0 && b.t > -.55) { const k = 1 + b.t / .55, [x, y] = this.px([b.x, b.y]), y0 = H * 1.02, e = 1 - (1 - k) ** 2, yy = y0 + (y - y0) * e; c.strokeStyle = rgba(warm, .75 * (1 - k * .5)); c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + Math.sin(yy * .05) * 2 * u, yy + (1 - k) * 170 * u + 8 * u); c.stroke(); c.globalAlpha = .8; c.drawImage(glow, x - 16 * u, yy - 16 * u, 32 * u, 32 * u); c.globalAlpha = 1; }
      if (was < 0 && b.t >= 0) { onBoom && onBoom(); }
      if (b.t > 0 && b.s < 1) {
        const k = Math.min(1, b.t / (still ? .1 : 1.7)), s = k >= 1 ? 1 : 1 - (1 - k) ** 3.2; this.paint(b, s);
        const f = Math.max(0, 1 - b.t / .5), [x, y] = this.px([b.x, b.y]), q = b.r * S * (.25 + .55 * f); if (f > 0) { c.globalAlpha = f; c.drawImage(glow, x - q, y - q, q * 2, q * 2); }
        c.globalAlpha = Math.max(0, 1 - k) * .9; for (const y2 of b.rays) if (y2.hot > .35) { const [hx, hy] = this.ray(b, y2, s), g = 9 * u; c.drawImage(glow, hx - g, hy - g, g * 2, g * 2); }
        c.globalAlpha = 1;
      } else if (b.s >= 1 && !still && Math.random() < dt * 5) { const q = b.rays[Math.random() * b.rays.length | 0], [x, y] = this.ray(b, q, R(.45, .95)); this.glints.push({ x, y, l: 0, m: R(.5, 1.1), z: R(4, 11) * u }); }
    }
    if (this.bursts.length) { for (const b of this.bursts) if (b.s > 0) for (const m of b.smoke) { const [x, y] = this.px([b.x, b.y]), S2 = b.r * S, r = m.r * S2 * (.7 + .3 * b.s), dr = still ? 0 : Math.sin(this.t * .25 + m.a) * 6 * u; c.globalAlpha = m.b * Math.min(1, b.s * 1.4) * (cam ? .4 : 1.6) * crowd; c.drawImage(haze, x + Math.cos(m.a) * m.d * S2 - r + dr, y + Math.sin(m.a) * m.d * S2 - r, r * 2, r * 2); }
      c.globalAlpha = still ? 1 : .95 + Math.sin(this.t * 1.7) * .05; c.drawImage(this.fire, 0, 0); c.globalAlpha = 1; }
    this.glints = this.glints.filter(g => { g.l += dt; const k = g.l / g.m; if (k >= 1) return false; const z = g.z * Math.sin(k * 3.14); c.strokeStyle = rgba(core, Math.sin(k * 3.14)); c.lineWidth = 1.1 * u; c.beginPath(); c.moveTo(g.x - z, g.y); c.lineTo(g.x + z, g.y); c.moveTo(g.x, g.y - z); c.lineTo(g.x, g.y + z); c.stroke(); return true; });

    // 4 笔迹 The written line, its glow, and its reflection in the water
    if (this.lays.length && this.bursts.length) { // 字后面压暗一圈，烟花再亮也读得清 A soft shade behind the words keeps them readable
      const b = this.blur[3], z = this.shade ||= make(b.width, b.height), g = z.getContext('2d');
      if (z.width !== b.width || z.height !== b.height) { z.width = b.width; z.height = b.height; this.shaded = false; }
      if (!this.shaded) { this.dirty = true; this.soften(); g.globalCompositeOperation = 'copy'; g.drawImage(b, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#080a14'; g.fillRect(0, 0, z.width, z.height); this.shaded = this.inkDone; }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = .85; c.drawImage(z, 0, 0, W, H); c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true;
    c.globalAlpha = (cam ? 0.1 + br * 0.16 : 0.42) * this.fade * flick; c.drawImage(this.blur[3], 0, 0, W, H);
    c.globalAlpha = this.fade; c.drawImage(this.trail, 0, 0);
    if (this.lays.length) {
      if (this.inkMoved) { const k = this.ink.getContext('2d'); k.globalCompositeOperation = 'copy'; k.drawImage(this.glyphs, 0, 0); k.globalCompositeOperation = 'destination-in'; k.drawImage(this.mask, 0, 0); this.inkMoved = false; }
      c.globalCompositeOperation = 'source-over'; c.drawImage(this.ink, 0, 0); c.globalCompositeOperation = 'lighter';
      if (this.inkDone && !still && (this.shineAt -= dt) < 0) { // 一道光扫过整行字 A gleam passes over the words
        const k = -this.shineAt / 1.5, z = this.shine.getContext('2d'), sw = this.shine.width, sh = this.shine.height;
        if (k > 1) this.shineAt = 4.5; else { z.globalCompositeOperation = 'copy'; z.drawImage(this.ink, 0, 0, sw, sh); z.globalCompositeOperation = 'source-in'; const x = -sw * .3 + sw * 1.6 * k, f = z.createLinearGradient(x - sw * .16, 0, x + sw * .16, sh * .1); f.addColorStop(0, 'rgba(255,190,100,0)'); f.addColorStop(.5, 'rgba(255,220,160,.95)'); f.addColorStop(1, 'rgba(255,190,100,0)'); z.fillStyle = f; z.fillRect(0, 0, sw, sh); c.drawImage(this.shine, 0, 0, W, H); }
      }
    }
    const y0 = this.waterline(); if (y0 !== null && y0 < H - 8) { const h = H - y0, n = Math.min(150, h / 1.6 | 0), st = h / n; for (let i = 0; i < n; i++) { const k = i / n, sy = y0 - (i + 1) * st * 2.1; if (sy < 0) break; const o = still ? 0 : Math.sin(i * .55 + this.t * 2.4) * (1 + k * 7) * u; c.globalAlpha = .4 * (1 - k) * this.fade; c.drawImage(this.trail, 0, sy, W, st * 2.1, o, y0 + i * st, W, st + 1); if (this.lays.length) c.drawImage(this.ink, 0, sy, W, st * 2.1, o, y0 + i * st, W, st + 1); if (this.bursts.length) c.drawImage(this.fire, 0, sy, W, st * 2.1, o, y0 + i * st, W, st + 1); } }
    c.globalAlpha = 1;

    // 5 火花 Sparks
    if (this.line.length && !still && Math.random() < dt * 26 * this.fade) { const [x, y] = this.px(this.line[Math.random() * this.line.length | 0]); this.embers.push({ x, y, vx: R(-14, 14) * u, vy: R(-10, 30) * u, l: 0, m: R(.6, 1.5) }); }
    if (tip && p > 0.03) {
      const n = (still ? 60 : 360) * p * dt * (cam ? .35 + br * .65 : 1);
      for (let i = 0; i < n || Math.random() < n - i; i++) { const a = R(0, 6.283), q = R(120, 470) * u * (0.45 + 0.55 * p); this.sparks.push({ x: tip[0], y: tip[1], vx: Math.cos(a) * q, vy: Math.sin(a) * q, l: 0, m: R(.1, .4), f: Math.random() > .7, r: R(0, 6) }); }
      if (!still && Math.random() < dt * 24 * p) this.embers.push({ x: tip[0], y: tip[1], vx: R(-70, 70) * u, vy: R(-90, 20) * u, l: 0, m: R(.6, 1.4) });
    }
    c.lineCap = 'round';
    this.sparks = this.sparks.filter(q => { q.l += dt; const k = q.l / q.m; if (k >= 1) return false; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 300 * u * dt; c.strokeStyle = k < .4 ? rgba(core, .95) : rgba(warm, 1.15 - k); c.lineWidth = 1.7 * u; c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * .045, q.y - q.vy * .045); if (q.f && k > .5) for (let i = 0; i < 6; i++) { const a = i * 1.047 + q.r, r = (7 + (q.r * 53 % 13)) * u; c.moveTo(q.x, q.y); c.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r); } c.stroke(); return true; });
    this.embers = this.embers.filter(q => { q.l += dt; const k = q.l / q.m; if (k >= 1) return false; q.vy += 190 * u * dt; q.x += q.vx * dt; q.y += q.vy * dt; c.fillStyle = rgba(k < .4 ? warm : ember, (1 - k) * .9); c.beginPath(); c.arc(q.x, q.y, 1.5 * u, 0, 7); c.fill(); return true; });

    // 6 仙女棒 The stick
    if (tip) {
      const [x, y] = tip, bx = tip[2] ?? x + 40 * u, by = tip[3] ?? y + 250 * u, L = Math.hypot(bx - x, by - y) || 1, hx = (bx - x) / L, hy = (by - y) / L, a = tip[4] ?? 1;
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = a;
      const bare = tip[5];                               // 用手指写时没有棒子，火花直接在指尖 No stick when a finger writes
      if (!bare) { c.strokeStyle = '#4b3a31'; c.lineWidth = 3.4 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(bx + hx * 26 * u, by + hy * 26 * u); c.stroke();
      c.strokeStyle = '#7d5a40'; c.lineWidth = 6 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + hx * Math.min(L * .6, 110 * u), y + hy * Math.min(L * .6, 110 * u)); c.stroke(); }
      c.globalCompositeOperation = 'lighter';
      if (!bare) { c.strokeStyle = rgba(ember, .9 * Math.max(.35, p)); c.lineWidth = 5 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + hx * 18 * u, y + hy * 18 * u); c.stroke(); }
      for (const [r, al] of [[150, .5], [46, 1], [20, 1]]) { const q = r * u * (.55 + .45 * p) * flick * (cam ? .45 + br * .55 : 1); c.globalAlpha = al * Math.max(.25, p) * a * (cam ? .35 + br * .65 : 1); c.drawImage(glow, x - q, y - q, q * 2, q * 2); }
    }
    if (this.ring > 0 && this.palm) { const [x, y] = this.palm, k = this.ring, r = (150 - 90 * k) * u; c.globalCompositeOperation = 'lighter'; c.globalAlpha = k; c.drawImage(glow, x - r, y - r, r * 2, r * 2); for (let i = 0; i < 9; i++) { const an = i * .698 + this.t * 5, d = (1 - k) * 120 * u + 10 * u; c.drawImage(glow, x + Math.cos(an) * d - 8 * u, y + Math.sin(an) * d - 8 * u, 16 * u, 16 * u); } }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (this.captionA > 0.01) { // 像一封信：To 在左上，From 在右下 Like a letter: To at the top left, From at the bottom right
      const put = (s, size, a, right) => {
        const f = z => { c.font = `${z * u}px ${captionFont}`; return c.measureText(s).width; }, max = W * (right ? .62 : .56), wide = f(size); if (wide > max) f(size * max / wide);
        c.textAlign = right ? 'right' : 'left'; c.textBaseline = right ? 'alphabetic' : 'top'; c.shadowColor = 'rgba(4,7,16,.95)'; c.fillStyle = rgba(core, this.captionA * a);
        const x = right ? W - 54 * u : 54 * u, y = right ? H - 42 * u : 42 * u; for (const b of [18, 5]) { c.shadowBlur = b * u; c.fillText(s, x, y); }
      };
      c.save(); if (this.names.to) put('To ' + this.names.to, 70, .96); if (this.names.from) put('From ' + this.names.from, 58, .8, true); c.restore();
    }
  }

  paintScene() { // 没有摄像头时的夜景 The night view used when there is no camera
    const { W, H, u } = this, k = make(W, H), g = k.getContext('2d'), hz = H * .72; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    let f = g.createLinearGradient(0, 0, 0, hz); f.addColorStop(0, '#060a15'); f.addColorStop(.65, '#101b31'); f.addColorStop(1, '#33272b'); g.fillStyle = f; g.fillRect(0, 0, W, hz);
    f = g.createLinearGradient(0, hz, 0, H); f.addColorStop(0, '#191922'); f.addColorStop(1, '#04070e'); g.fillStyle = f; g.fillRect(0, hz, W, H - hz);
    for (let l = 0; l < 2; l++) { let x = -10 * u; while (x < W) { const w = (28 + r() * 46) * u, h = ((l ? 34 : 70) + r() * (l ? 70 : 130)) * u; g.fillStyle = l ? '#0a0d16' : '#151a28'; g.fillRect(x, hz - h, w, h); if (r() > .78) g.fillRect(x + w / 2, hz - h - 22 * u, 2.5 * u, 22 * u); for (let a = x + 5 * u; a < x + w - 5 * u; a += 7 * u) for (let b = hz - h + 7 * u; b < hz - 5 * u; b += 9 * u) if (r() > .62) { const al = .15 + r() * .6; g.fillStyle = `rgba(255,${175 + r() * 45 | 0},100,${al})`; g.fillRect(a, b, 3 * u, 4 * u); g.fillStyle = `rgba(255,180,95,${al * .2})`; g.fillRect(a - 2 * u, hz + (hz - b) * .8, 6 * u, 3 * u); } x += w + r() * 5 * u; } }
    g.fillStyle = 'rgba(255,184,100,.45)'; g.fillRect(0, hz - 1.5 * u, W, 2 * u);
    g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const q = (9 + r() * 24) * u, x = r() * W, y = hz * (.72 + r() * .4), blue = r() > .72; const al = blue ? .02 + r() * .04 : .05 + r() * .15, co = blue ? '110,150,200' : '255,168,82', gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(${co},${al * .7})`); gr.addColorStop(.8, `rgba(${co},${al})`); gr.addColorStop(1, `rgba(${co},0)`); g.fillStyle = gr; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }
    return k;
  }
}
