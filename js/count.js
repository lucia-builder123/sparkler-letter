// 匿名统计：只数「多少人做了什么」。不用 cookie，不发送写的字、名字、链接内容或摄像头画面。
// Anonymous counting of how many people did what. No cookies; never sends the words, the name, the link's contents or the camera picture.
// 用的是 goatcounter.com 的接口 Talks to goatcounter.com
import cfg from '../config.js';

const { goatcounter: code, host } = cfg.analytics || {}, done = new Set();
export const counting = /^[\w-]+$/.test(code || '') && location.hostname === host && window === window.parent && !skipped();   // 别人 fork 之后网址不同，不会数到你这里 A fork lives at another address, so it is not counted here

function skipped() { // 自己测试不想被算进去：打开 网址?count=off，想恢复就 ?count=on
  try { const v = new URLSearchParams(location.search).get('count'); if (v) localStorage.setItem('count', v); return localStorage.getItem('count') === 'off'; } catch { return false; }
}
// 同一件事每次打开只数一次，数字更接近人数 Each thing counts once per visit, so the numbers stay close to people
export function count(name, title, page = false) {
  if (!counting || done.has(name)) return; done.add(name);
  const q = new URLSearchParams({ p: name, t: title, s: screen.width, rnd: Math.random().toString(36).slice(2, 7) });
  if (page) { if (document.referrer) q.set('r', document.referrer); } else q.set('e', 'true');
  if (navigator.webdriver) q.set('b', 153);
  const url = `https://${code}.goatcounter.com/count?${q}`;
  try { if (!navigator.sendBeacon || !navigator.sendBeacon(url)) new Image().src = url; } catch { /* 统计失败不影响使用 Never gets in the way */ }
}
