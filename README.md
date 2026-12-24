# 仙女棒来信 · Sparkler Letter

🔗 **在线体验 / Live demo →** https://lucia-builder123.github.io/sparkler-letter/

> 要用手势请允许摄像头，推荐电脑上的 Chrome / Edge。不开摄像头也能玩。
> *Allow the camera for gestures; desktop Chrome or Edge works best. It also works without one.*

伸出食指，指尖就是仙女棒，字跟着指尖写在夜空里；也可以敲字，它会用手写体替你写。张开手掌停一下，手心绽开一朵烟花；手掌一滑，背后换一座城市。朋友打开链接，会看到这一切重新发生一遍。

*Point a finger and it becomes a sparkler: the line follows your fingertip. Or type, and it writes for you in brush script. Hold your palm open for a firework, slide it to change the city behind you. Send the link and it all happens again for your friend.*

![demo](docs/demo.gif)

## 怎么玩

| 动作 | 效果 |
| --- | --- |
| 伸出食指，其他手指收起来 | 指尖亮起火花，字跟着指尖写。收起食指或张开手就停笔 |
| 张开手掌，停住 | 放一朵烟花，停在画面上。合上再张开放下一朵 |
| 张开手掌，左右平移 | 换背景：黑色 → 纽约 → 港湾 → 黑色 |
| 填 To 和 From | 像一封信：To 在左上角，From 在右下角。两个都可以不填 |
| 敲字，点「写出来」 | 仙女棒一笔一笔写成手写体，中英文都行 |
| 撤销 / 清空 | 写的字和烟花会一直留着，只有这两个按钮会拿走 |
| 不开摄像头 | 用「放烟花」「换背景」按钮，也可以直接在屏幕上写 |

写完可以填上 To 和 From，点「分享」复制链接，或者存成视频、图片。朋友看完可以写一张回给你。

- **不用注册，没有服务器**：字、笔迹和烟花的位置都压缩在链接里。
- **画面不上传**：摄像头只在本机处理。
- **不依赖外部 CDN**：手势识别和字体文件都在仓库里。

## 做一张你自己的

1. 点右上角 **Fork**（或 Use this template）。
2. 打开 `config.js`，改标题、字体、火花颜色、仙女棒亮度、房间亮度、手势灵敏度，关掉音乐也在这里。
3. 仓库的 **Settings → Pages → Deploy from a branch → main / (root)**，过一两分钟就有网址。

### 换成你自己的背景

把图片放进 `backgrounds/`（横图，1600 像素宽左右，压到 300 KB 以内），再改 `config.js` 里的 `backgrounds`。想加几张都行，手掌会按顺序切换。开着摄像头时，会把人从房间里抠出来放到背景前面。

*Drop images into `backgrounds/` and list them in `config.js`. With the camera on, you are cut out of your room and placed in front.*

### 收集反馈

页面右上角和结尾都有「反馈」入口。要收到内容，去 [web3forms.com](https://web3forms.com) 填邮箱拿一个免费的 Access Key，贴到 `config.js` 的 `feedback.key`，反馈就会发到你的邮箱。留空时会改成打开 GitHub issue。

**Fork 之后请换成你自己的 key**，否则反馈会发到原作者那里。

*Feedback goes to your inbox once you paste a free Web3Forms key into `feedback.key`. If you fork this, use your own key.*

### 看有多少人用

去 [goatcounter.com](https://www.goatcounter.com) 免费注册，把你的代号填到 `config.js` 的 `analytics.goatcounter`，`host` 换成你的域名。会统计打开、开摄像头、写字、放烟花、换背景、写完、发链接、存视频、存图片的次数。不用 cookie，不记录写的内容、名字和摄像头画面。留空就完全不统计。自己测试时打开 `网址?count=off`，这台设备就不再计入。

*Optional anonymous counts through GoatCounter: no cookies, and never what people write or what the camera sees. Leave it empty to turn it off.*

本地运行（摄像头需要 `localhost` 或 `https`，直接双击 `index.html` 不行）：

```bash
python3 -m http.server 8000
# 然后打开 http://localhost:8000
```

## 代码在哪

| 文件 | 内容 |
| --- | --- |
| `config.js` | 所有可调的参数 |
| `js/stage.js` | 画面：火光、字、火花、停住的烟花、倒影 |
| `js/text.js` | 把打出来的字拆成笔画，让仙女棒沿着写 |
| `js/hand.js` | 摄像头、手势识别、人像抠图 |
| `js/point.js` | 判断是不是伸出食指在写字，避免手掠过时误触 |
| `js/palm.js` | 分清手掌是停住（烟花）还是平移（换背景） |
| `js/card.js` | 笔迹和链接互相转换 |
| `js/count.js` | 匿名统计，默认关闭 |
| `js/audio.js` | 声音，全部实时合成 |
| `js/app.js` | 界面和流程 |

没有框架，也不用打包。

## English

**Point one finger** to write in the air, or **type** and the sparkler writes for you. **Hold an open palm** for one firework at a time. **Slide an open palm** to change the background. Everything stays until you undo or clear. No camera? Use the buttons and draw on the screen. Everything is packed into the link itself, so there is no server and no account, and camera frames never leave the device. Fork it, edit `config.js`, turn on GitHub Pages, done.

## License

MIT. Hand tracking and person segmentation by [MediaPipe](https://github.com/google-ai-edge/mediapipe) (Apache-2.0, see `vendor/LICENSE-mediapipe.txt`). Fonts: Vujahday Script and Zhi Mang Xing (SIL OFL, see `fonts/`). The closing tune is *Auld Lang Syne*, in the public domain.
