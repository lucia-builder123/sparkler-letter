// 张开的手掌有两种意思：停住 = 放烟花，左右平移 = 换背景。
// An open palm means one of two things: held still it sets off a firework, slid sideways it changes the background.
import cfg from '../config.js';

export class Palm {
  constructor() { this.reset(); }
  reset() { this.path = []; this.still = 0; this.cool = 0; this.dir = 0; this.shut = 0; this.used = false; }

  // x、y、s 以画面高为 1；open：四指伸直；spread：手指张开。返回 { slide: -1 | 0 | 1, hold: 0..1 }
  update(x, y, s, open, spread, now) {
    const out = { slide: 0, hold: 0 };
    if (!open) { this.shut ||= now; this.still = 0; if (now - this.shut > 160) this.path = []; if (now - this.shut > 400) this.used = false; return out; }
    this.shut = 0;
    this.path.push([x, y, now]); while (this.path.length && now - this.path[0][2] > 520) this.path.shift();
    const near = this.path.find(q => now - q[2] <= 130) || this.path[0], span = Math.max(1, now - near[2]), speed = Math.hypot(x - near[0], y - near[1]) / s / span * 1000;

    // 平移：半秒内横着走得够远，而且基本是水平的 A slide: far enough sideways within half a second, and mostly level
    if (now > this.cool) for (const q of this.path) {
      const dx = x - q[0], dy = y - q[1], t = now - q[2];
      if (t < 60 || Math.abs(dx) < Math.max(cfg.slideBy * s, .22) || Math.abs(dy) > Math.abs(dx) * .45) continue;
      const dir = Math.sign(dx); if (dir === -this.dir && now < this.back) continue;      // 手收回来不算 Bringing the hand back does not count
      out.slide = this.dir = dir; this.cool = now + 700; this.back = now + 1500; this.path = []; this.still = 0; this.used = true; return out;
    }
    // 停住：张开并且几乎不动 Held still: open and hardly moving
    if (!spread || speed > 1.5 || this.path.length < 2 || now < this.cool) { this.still = 0; return out; }
    this.still ||= now;
    if (!this.used) { out.hold = Math.min(1, (now - this.still) / cfg.palmMs); if (out.hold >= 1) { this.used = true; this.cool = now + 350; this.path = []; } }
    return out;
  }
  gone() { this.path = []; this.still = 0; this.used = false; this.shut = 0; }
}
