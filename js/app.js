import cfg from '../config.js';
import { CityStage, greetingPaths, mountLanding } from './landing.js?v=20261224-viewfinder';
import * as hand from './hand.js';
import * as sound from './audio.js';
import { encode, decode, cleanName, cleanText, MAX_BURSTS, MAX_WORDS } from './card.js';
import { loadFonts } from './text.js';
import { count, counting } from './count.js';

const $ = id => document.getElementById(id), root = document.documentElement;
if (!$('dock')) try { // 浏览器还留着旧网页：取新的，只重开一次 The browser kept an old page: fetch the new one and reload once
  if (!sessionStorage.getItem('renewed')) { sessionStorage.setItem('renewed', '1'); fetch(location.pathname, { cache: 'reload' }).then(() => location.reload()); }
} catch { /* 不能存就算了 */ }
const preview = !!window.claude;                     // 在 Claude 里预览时，链接和下载不可用
const touch = matchMedia('(pointer: coarse)').matches;
const canCam = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
let lang = /^zh/i.test(navigator.language || '') ? 'zh' : 'en';

const T = {
  zh: {
    home: '伸出食指，指尖就是仙女棒，在夜空里写字。也可以敲字，让它替你写。', cam: '开摄像头写', plain: '不开摄像头',
    from: (n, to) => `${to ? to + '，' : ''}${n || '有人'}${/[\w.]$/.test(n) ? ' ' : ''}用仙女棒给你写了一句话`, card: '打开摄像头，火光会照亮你的脸。画面只留在你的设备上。', light: '点燃看看', noCam: '不开摄像头，直接看',
    say: '写出来', sayPh: '敲几个字，或直接用手写', scene: '换背景', undo: '撤销', clear: '清空', fire: '放烟花', done: '写完了', menu: '更多', toPh: '写给谁', namePh: '你的名字', again: '再看一次', preview2: '完整效果', video: '存视频', more: '继续写', send: '分享', restart: '重新开始', sure: '确定清空？', mail: '把这封信寄出去', oLink: '链接', oLinkB: '对方能看到字一笔一笔写出来，还能回一张', oVideo: '视频', oVideoB: '从头播一遍，录好就能发小红书、朋友圈', oImage: '图片', oImageB: '存下写好的这一张，最快', give: '发出去或存到相册', keep: '下载文件', gotVideo: '视频录好了。', gotImage: '图片做好了。', savedImage: '图片已保存', reply: n => n ? `给 ${n} 回一张` : '写一张回给 TA', repo: '开源，做一张你自己的',
    guide: '手势说明', talk: '反馈', ok: '知道了', close: '关闭',
    g1: '伸出食指：写字', g1b: '其他手指收起来，指尖亮起火花就能写，字跟着指尖走。收起食指或张开手就停笔。', g2: '张开手掌停住：放烟花', g2b: '一次一朵，会留在画面上。合上再张开，放下一朵。', g5: '张开手掌平移：换背景', g5b: '往左或往右滑一下，黑色背景和城市夜景轮流切换。', counted: '本站匿名统计使用次数，不记录你写的内容和画面。', g3: '不开摄像头也能玩：直接用手指在屏幕上写，或点「放烟花」「换背景」。', g4: '识别不准时：只伸一只手，离镜头半米左右，房间亮一点。',
    talkT: '说说你的感受', rate: '你觉得怎么样？', r3: '很喜欢', r2: '还不错', r1: '不太行', note: '哪里不顺手，或想要什么功能？', talkP: '只会发送你在这里填的内容，以及你用的是手机还是电脑、有没有开摄像头、界面语言。不会发送画面和贺卡内容。', sendT: '发送', need: '选一个评价，或写几个字', sending: '正在发送…', thanks: '收到了，谢谢你！', sendFail: '没发出去，请检查网络后再试一次。你写的内容还在。', talkPreview: '这是预览版，反馈不会真的发出。上线并填好接收邮箱后就能用。', noInbox: '还没有设置接收反馈的地方。',
    frame: '竖屏', frameOff: '横屏', soundOn: '声音开', soundOff: '声音关', lang: 'EN',
    hTouch: '在下面敲字，或直接在屏幕上写', hHand: '在下面敲字，或伸出食指隔空写\n张开手掌停住放烟花，左右平移换背景', hLoad: p => `正在准备手势识别 ${p}%，可以先敲字`, hPalm: '张开手掌停住放烟花，左右平移换背景', hFire: '点一次「放烟花」，放一朵', full: '画面写满了，先撤销或清空吧', hGift: '张开手掌，烟花会从你手里绽放', hTrackFail: '手势识别没加载出来，敲字和按钮照样能用',
    camPreview: 'Claude 的 App 里开不了摄像头，先敲字，再点「放烟花」。\n想用手势，请用电脑浏览器打开这一页；如果刚点了允许，再点一次就好。',
    camFail: '摄像头没打开，敲字和按钮照样能用。如果你在微信或小红书里，请用浏览器打开。', empty: '先敲几个字，或写点什么', copied: '链接已复制，发给朋友吧', copyFail: '复制不了，请长按选中：', rec: '正在录制，请等它写完', recFail: '这个浏览器存不了视频，可以用录屏', saved: '视频已保存', preview: '这是预览版，链接要等网站上线后才能发。朋友看到的和「完整效果」一样。', share: (n, to) => `${to ? to + '，' : ''}${n || '我'}${/[\w.]$/.test(n) ? ' ' : ''}用仙女棒给你写了一句话`, bad: '这个链接不完整，不过你可以自己写一张',
  },
  en: {
    home: 'Point a finger and write across the night like a sparkler. Or type, and it writes for you.', cam: 'Write with the camera', plain: 'Without the camera',
    from: (n, to) => `${to ? to + ', ' : ''}${n || (to ? 'someone' : 'Someone')} wrote you something with a sparkler`, card: 'With the camera on, its light falls on your face. The picture never leaves your device.', light: 'Light it', noCam: 'Watch without the camera',
    say: 'Write it', sayPh: 'Type, or write by hand', scene: 'Scene', undo: 'Undo', clear: 'Clear', fire: 'Firework', done: 'Done', menu: 'More', toPh: 'Their name', namePh: 'Your name', again: 'Watch again', preview2: 'Play it all', video: 'Save video', more: 'Edit', send: 'Share', restart: 'Start over', sure: 'Clear it all?', mail: 'Send your letter', oLink: 'Link', oLinkB: 'They watch it being written, and can write back', oVideo: 'Video', oVideoB: 'Plays from the start while it records', oImage: 'Picture', oImageB: 'The finished card, right away', give: 'Send it or save to Photos', keep: 'Download the file', gotVideo: 'Your video is ready.', gotImage: 'Your picture is ready.', savedImage: 'Picture saved', reply: n => n ? `Write back to ${n}` : 'Write one back', repo: 'Open source. Make your own',
    guide: 'Gestures', talk: 'Feedback', ok: 'Got it', close: 'Close',
    g1: 'Point one finger: write', g1b: 'Fold the others. When the fingertip lights up, the line follows it. Fold the finger or open your hand to stop.', g2: 'Hold an open palm: firework', g2b: 'One at a time, and it stays. Close your hand and open it again for the next.', g5: 'Slide an open palm: new scene', g5b: 'Move it left or right to go through the dark background and the city nightscapes.', counted: 'This site counts visits anonymously. It never records what you write or the camera.', g3: 'No camera? Draw on the screen with your finger, or tap Firework and Scene.', g4: 'If it misses you: show one hand, about half a metre away, in a brighter room.',
    talkT: 'Tell us what you think', rate: 'How was it?', r3: 'Loved it', r2: 'It was OK', r1: 'Not great', note: 'What felt awkward, or what would you add?', talkP: 'This sends only what you enter here, plus phone or computer, camera on or off, and the page language. Never the picture or your card.', sendT: 'Send', need: 'Pick a rating or write a few words', sending: 'Sending…', thanks: 'Got it. Thank you!', sendFail: 'That did not send. Check your connection and try again. Your words are still here.', talkPreview: 'This is a preview, so nothing is sent. It works once the site is live with an inbox set.', noInbox: 'No feedback inbox has been set up yet.',
    frame: 'Portrait', frameOff: 'Landscape', soundOn: 'Sound on', soundOff: 'Sound off', lang: '中文',
    hTouch: 'Type below, or write on the screen', hHand: 'Type below, or point a finger to write in the air\nHold your palm open for a firework, slide it to change the scene', hLoad: p => `Getting hand tracking ready ${p}%. You can type meanwhile`, hPalm: 'Hold your palm open for a firework, slide it to change the scene', hFire: 'Each tap sets off one firework', full: 'The picture is full. Undo or clear first', hGift: 'Open your palm. The fireworks bloom from your hand', hTrackFail: 'Hand tracking did not load. Typing and the buttons still work',
    camPreview: 'The Claude app cannot open the camera, so type and tap Firework for now.\nFor gestures, open this page in a desktop browser. If you just allowed the camera, try once more.',
    camFail: 'The camera is not available. Typing and the buttons still work. Inside another app? Open this page in your browser.', empty: 'Type or write something first', copied: 'Link copied', copyFail: 'Copy this link:', rec: 'Recording. Let it finish', recFail: 'This browser cannot save video. Try a screen recording', saved: 'Video saved', preview: 'This is a preview. Links work once the site is live. Your friend sees what Play it all shows.', share: (n, to) => `${to ? to + ', ' : ''}${n || 'I'} wrote you something with a sparkler`, bad: 'That link is incomplete, but you can write one yourself',
  },
};
const t = (k, ...a) => { const v = T[lang][k]; return typeof v === 'function' ? v(...a) : v; };

const stage = new CityStage($('cv'));
const landing = mountLanding(stage, home, canCam, () => count('github','点了 GitHub'));
let generation = 0;
// items：依次写下的内容，{ text } 是打的字，{ pts } 是手写的一笔。只有撤销和清空会拿走它们。
// items holds everything written, in order. Only Undo and Clear ever remove anything.
let mode = 'home', items = [], bursts = [], log = [], cur = null;
let tracker = '', card = null, received = false, play = null, hintUntil = 0, busy = false, pointer = null, named = false, waiting = false, wantDone = false, timers = [];
const later = (f, ms) => timers.push(setTimeout(f, ms)), stopTimers = () => { timers.forEach(clearTimeout); timers = []; };
const ratio = () => [stage.W / stage.S / 2, stage.H / stage.S / 2];

// ---------- 笔迹 strokes ----------
const smooth = s => { // 过中点的曲线，等距取点 A curve through midpoints, sampled evenly
  if (s.length < 3) return s.length === 1 ? [s[0], [s[0][0] + .004, s[0][1]]] : dense(s);
  const o = [s[0]]; let a = s[0];
  for (let i = 1; i < s.length - 1; i++) { const m = i === s.length - 2 ? s[i + 1] : [(s[i][0] + s[i + 1][0]) / 2, (s[i][1] + s[i + 1][1]) / 2]; for (let k = 1; k <= 12; k++) { const q = k / 12, w = 1 - q; o.push([w * w * a[0] + 2 * w * q * s[i][0] + q * q * m[0], w * w * a[1] + 2 * w * q * s[i][1] + q * q * m[1]]); } a = m; }
  return dense(o);
};
const dense = s => { const o = [s[0]], step = .006; let left = step; for (let i = 1; i < s.length; i++) { let [ax, ay] = s[i - 1]; const [bx, by] = s[i]; let d = Math.hypot(bx - ax, by - ay); while (d >= left) { const k = left / d; ax += (bx - ax) * k; ay += (by - ay) * k; d -= left; left = step; o.push([ax, ay]); } left -= d; } o.push(s[s.length - 1]); return o; };
function fit(list, w, h, cy) { // 放进对方的屏幕 Fit into whatever screen it is opened on
  const xs = list.flat().map(p => p[0]), ys = list.flat().map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  const k = Math.min(w * stage.W / stage.S / Math.max(x1 - x0, .001), h * stage.H / stage.S / Math.max(y1 - y0, .001), 1.6 / Math.max(x1 - x0, y1 - y0, .001));
  return list.map(s => s.map(([x, y]) => [(x - (x0 + x1) / 2) * k, (y - (y0 + y1) / 2) * k + (cy - .5) * stage.H / stage.S]));
}
const cyOf = cam => cam ? .54 : .43;
function placed() { // 按当前屏幕摆放 Arrange for this screen
  if (!received) return items;
  const S = items.filter(it => it.pts), [w, h] = ratio();
  if (!S.length) return items;
  if (S.length === items.length) { const f = fit(S.map(it => it.pts), .8, .36, .45); return f.map(pts => ({ pts })); }
  const v = card.view, k = Math.min(w / v.w, h / v.h), dy = (cyOf(hand.cameraOn()) * 2 - 1) * h - (cyOf(v.cam) * 2 - 1) * v.h * k;
  return items.map(it => it.pts ? { pts: it.pts.map(([x, y]) => [x * k, y * k + dy]) } : it);
}
let taken = null;                                      // 已经写了字的上下边界 The band already written on
const grow = (a, b) => { taken = taken ? [Math.min(taken[0], a), Math.max(taken[1], b)] : [a, b]; };
function lay(it, whole) { // 摆好一项，返回要走的笔画 Place one item and return its pen strokes
  if (it.text) {
    const p = stage.addText(it.text, taken, whole), l = stage.lays.at(-1), n = [...it.text].reduce((k, c) => k + (/[\u2e80-\uffef]/.test(c) ? .5 : /\s/.test(c) ? 0 : .27), .5);
    const sec = Math.min(7, Math.max(1.6, n)), v = p.reduce((s, q) => s + q.length, 0) / sec; for (const q of p) { q.v = v; q.hop = Math.min(.16, sec * .32 / p.length); }
    grow(l.top, l.bottom); return p;
  }
  const s = smooth(it.pts), ys = s.map(q => stage.px(q)[1]); grow(Math.min(...ys) - 20 * stage.u, Math.max(...ys) + 30 * stage.u);
  if (whole) for (let i = 0; i < s.length; i++) stage.bake(s[i ? i - 1 : 0], s[i]);
  s.v = 230; s.hop = .3; return [s];
}

// ---------- 仙女棒自己写 the sparkler writes by itself ----------
function animate(paths, { loop = null, end = null } = {}) {
  const long = paths.reduce((n, p) => n + p.length / p.v, 0), k = Math.max(1, long / 9); for (const p of paths) p.v *= k;
  play = { paths, i: -1, j: 0, gap: 0, acc: 0, from: [ratio()[0] * .5, ratio()[1] + .2], tail: 0, loop, end };
}
const put = (q, a) => { const [x, y] = stage.px(q); stage.tip = [x, y, x + 46 * stage.u, y + 270 * stage.u, a, stage.intro]; };
function stepPlay(dt) {
  const p = play;
  if (p.tail) { // 写完，仙女棒退场 The stick leaves
    p.tail += dt; const q = p.last, e = Math.min(1, p.tail / 1); put(stage.intro ? q : [q[0] + .14 * e, q[1] + e * e], 1 - e); stage.want = e < .4 ? .6 : 0;
    if (p.tail > .35 && p.end) { const f = p.end; p.end = null; f(); }
    if (e >= 1 && play === p) { if (!p.loop) { stage.tip = null; play = null; } else { stage.tip = null; if (p.tail > p.loop.hold) stage.fade = Math.max(0, 1 - (p.tail - p.loop.hold) / .9); if (p.tail > p.loop.hold + 1) p.loop.again(); } }
    return;
  }
  const next = p.paths[p.i + 1];
  if (p.i < 0 || p.j >= p.paths[p.i].length) { // 笔与笔之间，抬笔划一道小弧 Between strokes the pen lifts in a small arc
    if (!next) { p.last = p.paths[p.i].at(-1); p.tail = .001; if (stage.lays.length) stage.finishInk(); return; }
    const a = p.i < 0 ? p.from : p.paths[p.i].at(-1), b = next[0], d = Math.hypot(b[0] - a[0], b[1] - a[1]), len = p.i < 0 ? .7 : Math.min(next.hop + .1, next.hop * .5 + d * .35);
    p.gap += dt; const k = Math.min(1, p.gap / Math.max(len, .001)), e = k * k * (3 - 2 * k);
    put([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(k * 3.14) * Math.min(.05, d * .25)], 1); stage.want = .5;
    if (k >= 1) { p.i++; p.j = 0; p.gap = 0; p.acc = 0; }
    return;
  }
  const s = p.paths[p.i], k = p.j / s.length; stage.want = 1;
  p.acc += dt * s.v * (.62 + Math.sin(Math.min(1, k) * 3.14) * .72);   // 起笔收笔慢，中间快 Slow at both ends, quick in the middle
  while (p.acc >= 1 && p.j < s.length) { const a = s[Math.max(0, p.j - 1)], b = s[p.j]; if (s.text) stage.reveal(a, b); else stage.bake(a, b); p.j++; p.acc--; }
  if (p.j >= s.length && s.ends) stage.finishGlyph(s.glyph);
  put(s[Math.min(p.j, s.length - 1)], 1);
}

// ---------- 烟花 fireworks ----------
const seed = () => 1 + Math.random() * 16000 | 0;
function clearOf(f) { // 给左上的 To 和右下的 From 留出位置 Leave room for To at the top left and From at the bottom right
  const [w, h] = ratio(), R = f.r * .9;
  for (const [x0, y0, x1, y1] of [[-w, -h, Math.min(-w + .44, 0), -h + .16], [Math.max(w - .5, 0), h - .13, w, h]]) {
    const nx = Math.max(x0, Math.min(x1, f.x)), ny = Math.max(y0, Math.min(y1, f.y)); if (Math.hypot(f.x - nx, f.y - ny) >= R) continue;
    const top = y0 === -h, side = top ? x1 + R - f.x : f.x - (x0 - R), up = top ? y1 + R - f.y : f.y - (y0 - R);   // 往近的一边挪 Move out the shorter way
    if (side < up) f.x += top ? side : -side; else f.y += top ? up : -up;
  }
  f.x = Math.max(-w, Math.min(w, f.x)); f.y = Math.max(-h, Math.min(h, f.y)); return f;
}
function usual(left) { // 没放过烟花就补一朵 One, if nobody set any off
  const [w, h] = ratio(), tall = h > w; return [{ x: (tall ? .4 : .55) * (left ? -1 : 1) * w, y: (tall ? -.56 : -.4) * h, r: cfg.fireworkSize * 1.15, seed: 101 }];
}
function add(list, opt = {}) { list.forEach((b, i) => { const [w, h] = ratio(), f = { ...b, x: Math.max(-w, Math.min(w, b.x)), y: Math.max(-h, Math.min(h, b.y)) }; if (mode !== 'home') clearOf(f); stage.bloom(f, { delay: i * (opt.step ?? .38), rise: opt.rise }); }); }
function openPalm(q) { // 一次一朵，放了就留下 One at a time, and it stays
  if (stage.bursts.length >= MAX_BURSTS) return hint(t('full'), 3000);
  const f = { x: q[0], y: q[1], r: cfg.fireworkSize * (.88 + Math.random() * .24), seed: seed() }, [w, h] = ratio();
  for (let i = 0; i < 12 && bursts.some(b => Math.hypot(b.x - f.x, b.y - f.y) < cfg.fireworkSize * .7); i++) { const a = Math.random() * 6.283; f.x = Math.max(-w, Math.min(w, q[0] + Math.cos(a) * cfg.fireworkSize * (.7 + i * .12))); f.y = Math.max(-h, Math.min(h, q[1] + Math.sin(a) * cfg.fireworkSize * (.7 + i * .12))); } // 别叠在同一点上 Do not pile up on one spot
  clearOf(f);
  count('firework', '放烟花'); add([f]); if (mode === 'write') { bursts.push(f); log.push('fire'); }
}

// ---------- 界面 screens ----------
function show(m) {
  if (m !== 'home') $('cv').setAttribute('aria-label', lang === 'zh' ? '夜色里的一根仙女棒' : 'Sparkler canvas');
  mode = m; closeMenu(); root.classList.toggle('writing', m === 'write'); root.classList.toggle('framed', m !== 'home'); root.classList.toggle('got', received && m !== 'home'); root.classList.toggle('named', m === 'done');
  $('home').hidden = m !== 'home'; $('write').classList.toggle('off', m !== 'write'); $('done').classList.toggle('off', m !== 'done');
  if (stage.resize() && (m === 'write' || m === 'done') && (items.length || bursts.length)) redraw();      // 卡片大小变了就立刻重画 Repaint at once if the card changed size
  hint(''); words();
}
function words() {
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  for (const e of document.querySelectorAll('[data-t]')) e.textContent = t(e.dataset.t);
  $('say').placeholder = t('sayPh'); $('say').setAttribute('aria-label', t('sayPh')); $('say').maxLength = cfg.maxText;
  $('bLang').textContent = t('lang'); $('bSound').textContent = t(sound.isMuted() ? 'soundOff' : 'soundOn');
  $('bFrame').hidden = touch || mode === 'play';
  if (received) { $('hTitle').textContent = t('from', card.name, card.to); $('hText').textContent = t('card'); $('bA').textContent = canCam ? t('light') : t('noCam'); $('bB').textContent = t('noCam'); }
  else { $('hTitle').textContent = cfg.title[lang]; $('hText').textContent = t('home'); $('bA').textContent = t(canCam ? 'cam' : 'plain'); $('bB').textContent = t('plain'); }
  $('bB').hidden = !canCam; $('bMore').hidden = received; $('bShare').textContent = received ? t('reply', card.name) : t('send'); $('to').placeholder = t('toPh'); $('name').placeholder = t('namePh'); $('bFrame').textContent = t(root.classList.contains('portrait') ? 'frameOff' : 'frame'); $('bAgain').textContent = t(received ? 'again' : 'preview2');
  $('bVideo').hidden = preview; $('repo').hidden = !/^https:\/\//.test(cfg.repoUrl); if (cfg.repoUrl) $('repo').href = cfg.repoUrl;
  landing.update(mode === 'home' && !received, lang, sound.isMuted());
}
function closeMenu() { $('top').classList.remove('open'); for (const b of document.querySelectorAll('.menu')) b.setAttribute('aria-expanded', 'false'); }
function setNames() { stage.names = received ? { to: card.to, from: card.name } : { to: cleanName($('to').value), from: cleanName($('name').value) }; }
function hint(s, ms = 0) { if ($('hint').textContent !== s) $('hint').textContent = s; hintUntil = ms ? performance.now() + ms : 0; }
async function camera() { try { await hand.openCamera(); count('camera-on', '开了摄像头'); return true; } catch { count('camera-failed', '摄像头没打开（拒绝或没有）'); return false; } }
function loadHands() {
  if (hand.ready()) return; tracker = t('hLoad', 0);
  hand.loadTracker(p => { tracker = t('hLoad', Math.round(p * 100)); }).then(() => { tracker = ''; hand.resetHand(); }, () => { tracker = ''; if (mode === 'write') hint(t('hTrackFail'), 6000); });
}
function wipe() { generation++; play = null; taken = null; stopTimers(); sound.stopMusic(); stage.clear(); stage.calm(); stage.fade = 1; stage.tip = null; stage.want = 0; cur = null; }
async function startWrite(cam) {
  if (received) { $('to').value = card.name; $('name').value = card.to; }                                 // 回信时两个名字对调 Names swap places in a reply
  count(received ? 'reply-start' : 'write-start', received ? '收到后回一张' : '开始写'); sound.start(); received = false; card = null; items = []; bursts = []; log = []; named = false; wipe(); $('say').value = '';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  show('write');
  if (cam && !hand.cameraOn() && !(await camera())) return hint(t(preview ? 'camPreview' : 'camFail'), 12000);
  if (cam) loadHands();
}
async function startCard(cam) {
  count('card-play', '点开看了收到的卡片'); sound.start(); wipe(); show('play');
  const ok = !cam || await camera(); if (cam && ok) loadHands();
  ({ items, bursts } = card); await stage.setBg(card.view.bg, 1, true); await perform();
  if (!ok) hint(t(preview ? 'camPreview' : 'camFail'), 6000);
}
async function say() { // 打字 -> 仙女棒写。之前写的都留着 Typed words, written by the sparkler; earlier ones stay
  const s = cleanText($('say').value); if (!s) return hint(t('empty'), 2500); if (waiting) return;
  if (items.filter(it => it.text).length >= MAX_WORDS) return hint(t('full'), 3000);
  $('say').blur(); sound.start(); settle(); cur = null; waiting = true; await loadFonts(s); waiting = false; if (mode !== 'write') return;
  const it = { text: s }; count('typed', '敲字'); items.push(it); log.push('item'); $('say').value = '';
  animate(lay(it), wantDone ? { end: finish } : {}); wantDone = false;
}
function settle() { if (!play) return; play = null; stage.tip = null; if (stage.lays.length) stage.finishInk(); } // 没写完的立刻写完 Finish at once whatever is mid-way
async function perform(end) { // 完整演一遍：写字、烟花、署名 The whole show: words, fireworks, name
  wipe(); show('play'); if (busy) hint(t('rec'), 3000);
  setNames(); await loadFonts(items.map(it => it.text || '').join('') + stage.names.to + stage.names.from);
  if (cfg.music) sound.music();
  const list = bursts.length ? bursts : usual(), step = Math.min(.45, 2.6 / list.length);
  animate(placed().flatMap(it => lay(it)), { end: () => { add(list, { rise: true, step }); named = true; later(() => { show('done'); if (received && hand.ready()) hint(t('hGift'), 7000); end && later(end, 900); }, 2400 + step * 1000 * list.length); } });
}
function finish() {
  cur = null; if (!items.length && !waiting) return hint(t('empty'), 2500);
  if (waiting) { wantDone = true; return; }
  if (play && !play.tail) { play.end = finish; return; }
  if (!bursts.length) { bursts = usual().map(clearOf); log.push('fire'); add(bursts, { rise: true }); }
  setNames(); named = true; show('done'); count('finished', '写完一张');
}
function redraw() { // 尺寸变了或撤销之后，原样重画 Repaint everything as it was
  stage.clear(); taken = null; for (const it of placed()) lay(it, true); stage.refire();
}
function undo() { // 每次拿走最后一样 Takes away the last thing only
  const e = log.pop(); cur = null; if (!e) return; const was = play; play = null; if (was) stage.tip = null;
  if (e === 'item') { items.pop(); redraw(); return; }
  bursts.pop(); stage.calm(); for (const b of bursts) { stage.bloom(b); Object.assign(stage.bursts.at(-1), { t: 9, s: 1 }); } if (was && stage.lays.length) stage.finishInk(); stage.refire();
}

// ---------- 手写 writing by hand ----------
function addPoint(q) {
  if (cur && Math.hypot(q[0] - cur.at(-1)[0], q[1] - cur.at(-1)[1]) > (pointer === null ? .24 : 9)) cur = null;
  if (!cur) { cur = []; items.push({ pts: cur }); log.push('item'); }
  const l = cur.at(-1); if (l && Math.hypot(q[0] - l[0], q[1] - l[1]) < .004) return;
  if (!l || items.reduce((n, it) => n + (it.pts ? it.pts.length : 0), 0) < 3500) { cur.push(q); stage.bake(l || q, q); const y = stage.px(q)[1]; grow(y - 20 * stage.u, y + 30 * stage.u); }
}
$('cv').addEventListener('pointerdown', e => { if (mode !== 'write' || pointer !== null || play) return; e.preventDefault(); $('say').blur(); sound.start(); count('screen-write', '在屏幕上写'); pointer = e.pointerId; $('cv').setPointerCapture(pointer); movePointer(e); });
$('cv').addEventListener('pointermove', e => { if (e.pointerId === pointer) for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) movePointer(q); });
for (const n of ['pointerup', 'pointercancel']) $('cv').addEventListener(n, e => { if (e.pointerId !== pointer) return; pointer = null; cur = null; });
function movePointer(e) { if (mode !== 'write') return; const r = $('cv').getBoundingClientRect(), k = stage.W / r.width, x = (e.clientX - r.left) * k, y = (e.clientY - r.top) * k; stage.tip = [x, y, x + 46 * stage.u, y + 270 * stage.u, 1]; addPoint(stage.un(x, y)); }

function slide(dir) { count('scene', '换背景'); sound.start(); sound.whoosh(); stage.setBg((stage.want2 ?? stage.bg) + 1, dir); }
function stepHand(now) { // 手势：伸食指写字，张开停住放烟花，张开平移换背景 A pointing finger writes, a still palm blooms, a sliding palm changes the scene
  const h = hand.cameraOn() && hand.ready() ? hand.track(now) : null, pen = mode === 'write' && !play; stage.ring = 0;
  if (document.querySelector('dialog[open]')) { cur = null; if (pen) { stage.tip = null; stage.want = 0; } return; } // 看说明时手势先暂停 Gestures pause while a dialog is open
  if (pointer !== null) { stage.want = 1; return; }
  if (!h) { if (pen) { cur = null; stage.want = 0; if (hand.cameraOn() || stage.power < .03) stage.tip = null; } }
  else {
    const vw = hand.video.videoWidth, vh = hand.video.videoHeight, k = Math.max(stage.W / vw, stage.H / vh), X = v => stage.W / 2 - (v - .5) * vw * k, Y = v => stage.H / 2 + (v - .5) * vh * k, m = h.move;
    if (m) { // 每帧的判断只用一次 Each reading is acted on once
      h.move = m.slide || m.hold >= 1 ? null : m;
      if (m.slide) slide(-m.slide);                     // 画面是镜像的，方向反过来 The picture is mirrored
      else if (m.hold > 0) { stage.palm = [X(h.palmX), Y(h.palmY)]; if (m.hold >= 1) openPalm(stage.un(...stage.palm)); else stage.ring = m.hold; }
    }
    if (pen) { // 只有伸出食指时才有火花 The spark exists only while pointing
      stage.want = h.point ? 1 : 0; if (!h.point) { stage.power = 0; stage.tip = null; cur = null; }
      else { const x = X(h.tipX), y = Y(h.tipY); stage.tip = [x, y, x, y, 1, true]; count('finger-write', '伸食指写字'); if (h.early) { for (const e of h.early) addPoint(stage.un(X(e.tipX), Y(e.tipY))); h.early = null; } addPoint(stage.un(x, y)); }
    }
  }
  if (mode === 'write' && !hintUntil) { const hands = hand.cameraOn() && hand.ready(); hint(tracker || (play || bursts.length ? '' : items.length ? t(hands ? 'hPalm' : 'hFire') : t(hands ? 'hHand' : 'hTouch'))); }
}

// ---------- 分享 sharing ----------
const view = () => { const [w, h] = ratio(); return { w, h, cam: hand.cameraOn(), bg: stage.bg }; };
function openSend() { // 选怎么寄出去 Choose how to send it
  if (received) return startWrite(hand.cameraOn());
  $('ways').hidden = false; $('ready').hidden = true; count('share-open', '打开了分享'); $('send').showModal();
}
let parcel = null;                                     // 做好了、等着发出去的文件 A finished file waiting to be sent
function download(file) { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); hint(t(/^image/.test(file.type) ? 'savedImage' : 'saved'), 4000); }
async function give(file, fresh) { // 手机上打开系统的分享菜单，电脑上直接下载 The share sheet on a phone, a download on a computer
  if (!touch || !navigator.canShare?.({ files: [file] })) return download(file);
  if (fresh) try { await navigator.share({ files: [file] }); if ($('send').open && !$('ready').hidden) $('send').close(); return; } catch (e) { if (e.name === 'AbortError') return; }
  // 录完视频时，手机不允许网页自己弹菜单，要再点一下 After a recording the phone wants one more tap before it opens the sheet
  parcel = file; $('ways').hidden = true; $('ready').hidden = false; $('readyT').textContent = t(/^image/.test(file.type) ? 'gotImage' : 'gotVideo'); if (!$('send').open) $('send').showModal();
}
function picture() { // 把写好的样子存成图片 The finished card as a picture
  stage.settle(); $('cv').toBlob(b => { if (!b) return hint(t('recFail'), 4000); count('image-saved', '存了图片'); give(new File([b], 'sparkler-letter.jpg', { type: 'image/jpeg' }), true); }, 'image/jpeg', .93);
}
async function share() {
  if (preview) return hint(t('preview'), 7000);
  const name = cleanName($('name').value), to = cleanName($('to').value), url = location.origin + location.pathname + '#c=' + encode({ name, to, items, bursts, view: view() }), msg = t('share', name, to);
  if (touch && navigator.share) { try { await navigator.share({ text: msg, url }); count('link-sent', '发出或复制了链接'); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(msg + '\n' + url); count('link-sent', '发出或复制了链接'); hint(t('copied'), 4000); }
  catch { hint(t('copyFail') + '\n' + url, 15000); $('hint').style.pointerEvents = 'auto'; }
}
function record() {
  const type = ['video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm'].find(x => window.MediaRecorder && MediaRecorder.isTypeSupported(x));
  if (!type || !$('cv').captureStream) return hint(t('recFail'), 5000);
  sound.start();
  const st = $('cv').captureStream(30), au = sound.stream(); if (au) for (const a of au.getAudioTracks()) st.addTrack(a);
  const rec = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 9e6 }), parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  rec.onstop = async () => {
    busy = false; count('video-saved', '存了视频'); st.getVideoTracks().forEach(v => v.stop());
    const ext = type.includes('mp4') ? 'mp4' : 'webm', file = new File([new Blob(parts, { type: type.split(';')[0] })], 'sparkler-letter.' + ext, { type: type.split(';')[0] });
    give(file);
  };
  busy = true; rec.start(1000); perform(() => rec.stop());
}

$('bA').onclick = () => received ? startCard(canCam) : startWrite(canCam);
$('bB').onclick = () => received ? startCard(false) : startWrite(false);
$('sayRow').onsubmit = e => { e.preventDefault(); say(); };
$('bUndo').onclick = undo;
$('bClear').onclick = () => { items = []; bursts = []; log = []; $('say').value = ''; wipe(); };
$('bFire').onclick = () => { sound.start(); const [w, h] = ratio(), a = bursts.length % 2 ? 1 : -1; openPalm([a * w * (.2 + Math.random() * .35), -h * (.25 + Math.random() * .3)]); };
$('bDone').onclick = finish;
$('bScene').onclick = () => slide(1);
$('bShare').onclick = openSend;
for (const [id, go] of [['oLink', share], ['oVideo', () => { if (!busy) record(); }], ['oImage', picture]]) $(id).onclick = () => { $('send').close(); if (preview) return hint(t('preview'), 7000); go(); };
$('bGive').onclick = () => parcel && give(parcel, true);
$('bKeep').onclick = () => { if (parcel) download(parcel); $('send').close(); };
let sure = 0;
const unsure = () => { clearTimeout(sure); sure = 0; $('bRestart').textContent = t('restart'); };
$('bRestart').onclick = () => { // 点两次才清空；From 和背景留着，方便写给下一个人 Two taps to clear; From and the background stay for the next letter
  if (!sure) { $('bRestart').textContent = t('sure'); sure = setTimeout(unsure, 4000); return; }
  unsure(); items = []; bursts = []; log = []; named = false; $('to').value = $('say').value = ''; wipe(); count('restart', '重新开始'); show('write');
};
$('bRestart').onblur = () => sure && unsure();
$('bAgain').onclick = () => { if (!busy) perform(); };
$('bVideo').onclick = () => { if (!busy) record(); };
$('bMore').onclick = () => { if (busy) return; named = false; stopTimers(); show('write'); };
$('bSound').onclick = () => { sound.start(); sound.mute(!sound.isMuted()); words(); };
$('bLang').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; hint(''); words(); };
$('bFrame').onclick = () => { root.classList.toggle('portrait'); words(); resized(); };
// ---------- 手势说明和反馈 guide and feedback ----------
if ($('counted')) $('counted').hidden = !counting; $('repo').addEventListener('click', () => count('github', '点了 GitHub'));
$('bGuide').onclick = () => $('guide').showModal();
$('bTalk').onclick = () => { $('talkMsg').textContent = ''; $('talk').showModal(); };
for (const d of document.querySelectorAll('dialog')) { d.addEventListener('click', e => { if (e.target === d) d.close(); }); for (const b of d.querySelectorAll('.close')) b.onclick = () => d.close(); }
$('talkForm').oninput = () => { $('talkMsg').textContent = ''; };
$('talkForm').onsubmit = async e => {
  e.preventDefault();
  const rate = new FormData(e.target).get('rate') || '', note = $('note').value.trim(), say = s => { $('talkMsg').textContent = s; };
  if (!rate && !note) return say(t('need'));
  if (preview) return say(t('talkPreview'));
  const body = { rating: rate, message: note || '-', device: touch ? 'phone' : 'computer', camera: hand.cameraOn() ? 'on' : 'off', language: lang };
  if (cfg.feedback.key) {
    $('bSend').disabled = true; say(t('sending'));
    try {
      const r = await fetch(cfg.feedback.url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: cfg.feedback.key, subject: `${cfg.title[lang]} feedback: ${rate || 'note'}`, ...body }) });
      if (!r.ok) throw 0; e.target.reset(); say(t('thanks'));
    } catch { say(t('sendFail')); }
    $('bSend').disabled = false; return;
  }
  if (/^https:\/\/github\.com\//.test(cfg.repoUrl)) { window.open(cfg.repoUrl.replace(/\/$/, '') + '/issues/new?title=' + encodeURIComponent('Feedback: ' + (rate || 'note')) + '&body=' + encodeURIComponent(Object.entries(body).map(([k, v]) => `${k}: ${v}`).join('\n')), '_blank', 'noopener'); return $('talk').close(); }
  say(t('noInbox'));
};
for (const id of ['to', 'name']) $(id).oninput = () => { setNames(); loadFonts(stage.names.to + stage.names.from); };
$('to').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) $('name').focus(); };
$('name').onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) e.target.blur(); };
$('bAgain2').onclick = () => $('bAgain').click();
for (const b of document.querySelectorAll('.menu')) b.onclick = e => { e.stopPropagation(); const open = $('top').classList.toggle('open'); b.setAttribute('aria-expanded', open); if (open) $('top').querySelector('.ghost:not(.only-narrow)').focus({ preventScroll: true }); };
addEventListener('click', closeMenu);
addEventListener('keydown', e => { if (e.key === 'Escape' && $('top').classList.contains('open')) { closeMenu(); [...document.querySelectorAll('.menu')].find(b => b.offsetParent && !b.closest('.off'))?.focus(); } });
addEventListener('keydown', e => { if (mode !== 'write' || /INPUT|TEXTAREA/.test(e.target.tagName) || document.querySelector('dialog[open]')) return; if (e.key === 'Backspace' || (e.key === 'z' && (e.metaKey || e.ctrlKey))) { e.preventDefault(); undo(); } });
addEventListener('pagehide', hand.closeCamera);
addEventListener('hashchange', open);

function resized() {
  if (!stage.resize()) return;
  if (mode === 'home') { if (received) idle(); else home(); }
  else if (mode === 'play') { if (!busy) perform(); }
  else { const e = play && play.end; settle(); redraw(); if (e) e(); }
}
new ResizeObserver(resized).observe($('cv'));

function idle() { play = null; stage.clear(); put([0, -.12 * stage.H / stage.S], 1); stage.want = .55; }
// Keep a background change, font load or resize from restarting an older demo.
async function home(manual = false, direction = 1) {
  const id = ++generation;
  const active = () => id === generation && mode === 'home' && !received;
  play = null; stage.clear(); stage.calm(); stage.tip = null; stage.want = 0;
  stage.fade = 1; stage.captionA = 0; taken = null;
  let city = landing.city();
  if (await stage.setBg(city.index, direction, stage.bg === 0 || stage.bg === city.index) !== city.index && active()) {
    landing.fallback();
    city = landing.city();
    await stage.setBg(city.index, 1, true);
  }
  if (!active()) return;
  const message = city.message;
  $('cv').setAttribute('aria-label', city[lang] + ' · ' + message);
  const english = message === 'Happy New Year';
  if (english) await loadFonts(message);
  if (!active()) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const paths = greetingPaths(stage,message,smooth);
  if (!manual && still) { stage.rebuild(paths); return; }
  if (paths.length) animate(paths, {loop: still ? null : {hold:6, again:home}});
}
function open() {
  const m = location.hash.match(/^#c=([\w-]+)$/); card = m ? decode(m[1]) : null; received = !!card; named = false; wipe();
  if (received) stage.setBg(0, 1, true);
  show('home'); count(received ? '/card' : '/', received ? '打开了朋友的卡片' : '首页', true);
  if (received) { loadFonts(card.items.map(it => it.text || '').join('') + card.name + card.to); idle(); } else { home(); if (/^#c=/.test(location.hash)) hint(t('bad'), 6000); }
}

let last = performance.now(), slow = 0;
function tick(now) {
  const dt = Math.min(.05, Math.max(.001, (now - last) / 1000)); last = now;
  // 电脑跑不动就降一点分辨率 Drop the resolution when the machine cannot keep up
  slow = Math.max(0, slow + (dt > .03 ? 1 : -1));
  if (slow > 90 && mode === 'write' && !cur && !play && (stage.cap || 1600) > 800) { slow = 0; stage.cap = Math.round(Math.min(stage.cap || 1600, Math.max(stage.W, stage.H)) * .75); resized(); }
  if (hintUntil && now > hintUntil) { hint(''); $('hint').style.pointerEvents = ''; }
  if (play) stepPlay(dt);
  if (mode === 'write' || (mode === 'done' && received)) stepHand(now); else stage.ring = 0;
  stage.captionA += ((named && mode !== 'home' ? 1 : 0) - stage.captionA) * Math.min(1, dt * 2.5);
  sound.burn(mode === 'home' ? 0 : stage.power);
  stage.frame(dt, mode === 'home' ? null : sound.boom);
  requestAnimationFrame(tick);
}
open(); requestAnimationFrame(tick);
if (new URLSearchParams(location.search).has('test')) window.__app = { stage, hand, get s() { return { mode, items, bursts, log, play: !!play }; }, encode, decode, view };
