// 判断是不是伸出食指在写字：食指伸直，其余三根收起来。手掌掠过、侧过来、握拳都不算。
// Is the hand writing with its index finger? Index straight, the other three folded. A passing palm, a hand seen side-on or a fist is not.
import cfg from '../config.js';

const LOOK = 100; // 看最近多少毫秒的移动速度 Window for measuring speed (ms)

export class Point {
  constructor() { this.reset(); }
  reset() { this.on = false; this.since = 0; this.off = 0; this.count = 0; this.path = []; this.rushing = false; }

  // p：画面坐标 [x, y]，已按宽高比换算；w：以米为单位的 3D 坐标；s：手的大小；now：毫秒
  update(p, w, s, now, inside = true) {
    const d = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]), m = (a, b) => Math.hypot(w[a].x - w[b].x, w[a].y - w[b].y, w[a].z - w[b].z);
    const mid = [0, 5, 9, 17].reduce((q, i) => [q[0] + p[i][0] / 4, q[1] + p[i][1] / 4], [0, 0]);
    this.path.push([mid[0], mid[1], now]); while (this.path.length > 2 && now - this.path[1][2] >= LOOK) this.path.shift();
    const o = this.path[0], span = now - o[2], speed = span > 20 ? Math.hypot(mid[0] - o[0], mid[1] - o[1]) / s / span * 1000 : 99;  // 每秒移动几个手掌 palms per second

    const straight = m(5, 8) / (m(5, 6) + m(6, 7) + m(7, 8));                        // 1 = 食指完全伸直 index fully straight
    const reach = (tip, knuckle) => m(0, tip) / m(0, knuckle);                       // 指尖离手腕有多远 how far a tip is from the wrist
    const index = reach(8, 5), rest = [reach(12, 9), reach(16, 13), reach(20, 17)];
    const flat = [[12, 10], [16, 14], [20, 18]].filter(([t, j]) => d(t, 0) > d(j, 0) * 1.12).length;   // 画面里还伸着几根 fingers that still look extended

    if (this.on) { // 已经在写：放宽，免得断笔 Already writing: be forgiving, so strokes do not break
      const open = rest[0] > index * 0.88 && rest[1] > index * 0.82, folded = index < 1.25 || straight < 0.8;
      if (!open && !folded) this.off = 0; else { this.off ||= now; if (now - this.off > 70) { this.on = false; this.since = 0; this.count = 0; } }
      return this.on;
    }
    const pointing = inside && straight > 0.93 && index > 1.5
      && Math.max(rest[0], rest[1]) < 1.4 && rest[2] < 1.45                          // 3D 里其余手指都收着 the others are folded in 3D
      && rest[0] < index * 0.8 && flat === 0;                                       // 画面里也收着 and in the picture as well
    if (!pointing) { this.since = 0; this.count = 0; return false; }
    this.since ||= now; this.count++;
    this.rushing = speed > cfg.pointSpeed; if (this.rushing) { this.since = now; this.count = 0; return false; }   // 手在快速移动，先不算 moving too fast to be a start
    if (this.count >= 3 && now - this.since >= cfg.pointHoldMs) { this.on = true; this.off = 0; }
    return this.on;
  }
}
