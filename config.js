// 想改成自己的版本，改这个文件就够了。
// Everything you are likely to change lives here.
export default {
  // 收集反馈：去 web3forms.com 填邮箱拿一个免费的 Access Key，贴在这里，反馈就会发到你的邮箱。
  // 这个 key 可以公开。留空时，会改成打开 GitHub issue（需要填好 repoUrl）。
  // Feedback: get a free access key at web3forms.com and paste it here; it is safe to publish.
  // Leave it empty to open a GitHub issue instead (needs repoUrl).
  feedback: { key: '48cac17d-f29e-4d34-96fe-725dc28d87e7', url: 'https://api.web3forms.com/submit' },

  // 匿名统计有多少人用：去 goatcounter.com 注册，把网址里你自己的那一段填进来（abc.goatcounter.com 就填 abc）。留空就不统计。
  // host 是你的网站域名，只有在这个域名下才统计。Fork 之后请换成你自己的。
  // Anonymous usage counts: sign up at goatcounter.com and put your code here. Empty turns it off. Only counts on this host.
  analytics: { goatcounter: '', host: 'lucia-builder123.github.io' },

  // 你的仓库地址，会显示在结尾。留空就不显示。 Shown at the end of a card. Empty hides it.
  repoUrl: 'https://github.com/lucia-builder123/sparkler-letter',

  title: { zh: '仙女棒来信', en: 'Sparkler Letter' },

  // 火花颜色，从中心到边缘 Spark colours, hot core to cool edge [r, g, b]
  spark: { core: [255, 240, 208], warm: [255, 178, 84], ember: [226, 104, 34] },

  // 房间有多暗：0 全黑，1 不变暗 How dark the room gets: 0 black, 1 untouched
  ambient: [0.13, 0.15, 0.23],

  // 开摄像头时仙女棒有多亮：0 不发光，1 很亮 How bright the sparkler is on camera: 0 off, 1 very bright
  brightness: 0.45,

  // 火光照得多远（相对画面短边）How far the light reaches, relative to the short side
  lightRadius: 0.9,

  // 食指要伸出多久才开始写（毫秒）。还会误触就调大，觉得慢就调小 How long to point before writing starts (ms). Raise it if it misfires
  pointHoldMs: 110,
  // 手移动得比这快就不算起笔（每秒几个手掌）A hand moving faster than this cannot start a stroke (palms per second)
  pointSpeed: 6,

  // 烟花有多大（半径，相对画面短边）Firework radius, relative to the short side
  fireworkSize: 0.22,

  // 背景，手掌平移时按顺序切换。第一个留空 = 原来的黑色背景。
  // focus：竖屏裁切时保留哪一段（0 左，1 右）；water：水面从图的哪个高度开始，有水才写，会映出字的倒影
  // Backgrounds, in the order a sliding palm cycles through them. The empty one is the original dark background.
  backgrounds: [
    {},
    { src: 'backgrounds/newyork.jpg', focus: 0.11 },
    { src: 'backgrounds/harbour.jpg', focus: 0.3, water: 0.885 },
  ],

  // 手掌要平移多远才换背景（几个手掌的距离）How far the palm slides to change the background (in palms)
  slideBy: 1.5,

  // 手掌张开、停住多久放烟花（毫秒）How long an open palm is held still before the firework (ms)
  palmMs: 480,

  // 手写字体，文件在 fonts/，在 style.css 里登记 Handwriting fonts, registered in style.css
  fonts: { latin: 'Vujahday Script', cjk: 'Zhi Mang Xing' },

  // 打字最多多少个字 Longest typed message
  maxText: 40,

  // 结尾的音乐 Closing music
  music: true, // 《友谊地久天长》，公版旋律 Auld Lang Syne, public domain
};
