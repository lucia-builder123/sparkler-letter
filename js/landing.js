/* ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
 */
const icons = {
  "Keyboard": "<path d=\"M10 8h.01\"/><path d=\"M12 12h.01\"/><path d=\"M14 8h.01\"/><path d=\"M16 12h.01\"/><path d=\"M18 8h.01\"/><path d=\"M6 8h.01\"/><path d=\"M7 16h10\"/><path d=\"M8 12h.01\"/><rect width=\"20\" height=\"16\" x=\"2\" y=\"4\" rx=\"2\"/>",
  "Camera": "<path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\"/><circle cx=\"12\" cy=\"13\" r=\"3\"/>",
  "RotateCcw": "<path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\"/><path d=\"M3 3v5h5\"/>",
  "ChevronLeft": "<path d=\"m15 18-6-6 6-6\"/>",
  "ChevronRight": "<path d=\"m9 18 6-6-6-6\"/>",
  "Volume2": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><path d=\"M16 9a5 5 0 0 1 0 6\"/><path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\"/>",
  "VolumeX": "<path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\"/><line x1=\"22\" x2=\"16\" y1=\"9\" y2=\"15\"/><line x1=\"16\" x2=\"22\" y1=\"9\" y2=\"15\"/>",
  "Smartphone": "<rect width=\"14\" height=\"20\" x=\"5\" y=\"2\" rx=\"2\" ry=\"2\"/><path d=\"M12 18h.01\"/>",
  "Monitor": "<rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\"/><line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\"/><line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\"/>",
  "Menu": "<path d=\"M4 5h16\"/><path d=\"M4 12h16\"/><path d=\"M4 19h16\"/>",
  "Star": "<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>",
  "Scan": "<path d=\"M3 7V5a2 2 0 0 1 2-2h2\"/><path d=\"M17 3h2a2 2 0 0 1 2 2v2\"/><path d=\"M21 17v2a2 2 0 0 1-2 2h-2\"/><path d=\"M7 21H5a2 2 0 0 1-2-2v-2\"/>",
  "Maximize": "<path d=\"M8 3H5a2 2 0 0 0-2 2v3\"/><path d=\"M21 8V5a2 2 0 0 0-2-2h-3\"/><path d=\"M3 16v3a2 2 0 0 0 2 2h3\"/><path d=\"M16 21h3a2 2 0 0 0 2-2v-3\"/>"
};
/* GitHub Octicons
MIT License

Copyright (c) 2026 GitHub Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
const github = `<svg aria-hidden="true" fill="currentColor" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656"/></svg>`;

import cfg from '../config.js';
import { layout, penPaths } from './text.js';
import { Stage } from './stage.js';

// Never reorder existing background indices. They are stored in shared links.
const cities = [
  ['shanghai', 'Shanghai', '上海', '新年快乐', .10, .85],
  ['beijing', 'Beijing', '北京', '新年快乐', .13, .82],
  ['hongkong', 'Hong Kong', '香港', '新年快樂', .95, .85],
  ['tokyo', 'Tokyo', '东京', 'あけましておめでとう', .91],
  ['london', 'London', '伦敦', 'Happy New Year', .15, .84],
  ['sydney', 'Sydney', '悉尼', 'Happy New Year', .93, .76]
].map(([asset,en,zh,message,focus,water]) => {
  const index = cfg.backgrounds.push({asset,focus,water}) - 1;
  return {index,en,zh,message};
});
cities.push({index:2, en:'New York', zh:'纽约', message:'Happy New Year'});

// The compressed WebP bundle is separate from the app. Decode only requested views.
let bundle;
function photos() {
  return bundle ||= fetch(new URL('../backgrounds/cities.json', import.meta.url))
    .then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .catch(error => { bundle = null; throw error; });
}
export class CityStage extends Stage {
  load(i) {
    const scene = cfg.backgrounds[i];
    if (!scene?.asset) return super.load(i);
    return this.pics[i] ||= photos().then(data => new Promise((resolve,reject) => {
      const image = new Image();
      image.onload = () => { scene.img = image; resolve(true); };
      image.onerror = reject;
      image.src = 'data:image/webp;base64,' + data[scene.asset].join('');
    })).catch(() => { this.pics[i] = null; return false; });
  }
  backdrop(c,i,dx) {
    if (!this.intro) return super.backdrop(c,i,dx);
    const b = cfg.backgrounds[i], im = b?.img;
    const {W,H} = this;
    if (!im) { c.fillStyle = '#070c1a'; c.fillRect(dx,0,W,H); return; }
    // Show both sides of each skyline on desktop. On mobile, keep the landmark
    // off center and extend the top sliver of dark sky above the greeting.
    const h = Math.min(H, Math.max(.62*H, W*im.height/im.width));
    const sw = Math.min(im.width, W*im.height/h);
    const x = (im.width-sw) * (b.focus ?? .5);
    const y = H-h;
    if (y>0) c.drawImage(im,x,0,sw,2,dx,0,W,y+1);
    c.drawImage(im,x,0,sw,im.height,dx,y,W,h);
  }
  // Keep the close strokes of complex lettering legible against the dark sky.
  bake(a,b) {
    if (!this.intro) return super.bake(a,b);
    const c = this.tc, u = this.u, [x,y] = this.px(a), [X,Y] = this.px(b);
    c.lineCap = 'round';
    const z = (.81 + Math.random()*.38)*u;
    for (const [width,color] of [[9,'#ff752b24'],[5,'#ff9c51af'],[2.15,'#fff7d9']]) {
      c.strokeStyle=color; c.lineWidth=width*z;
      c.beginPath(); c.moveTo(x,y); c.lineTo(X+.01,Y); c.stroke();
    }
    const n = Math.hypot(X-x,Y-y)/(2.4*u);
    for(let i=Math.random();i<n;i++) {
      const t=i/n, sx=x+t*(X-x), sy=y+t*(Y-y);
      const angle=Math.random()*Math.PI*2, r=(1+Math.random()**3*16)*u;
      const ex=sx+Math.cos(angle)*r, ey=sy+Math.sin(angle)*r;
      c.strokeStyle='#ffb35388'; c.lineWidth=.75*u;
      c.beginPath(); c.moveTo(sx,sy); c.lineTo(ex,ey); c.stroke();
      c.fillStyle=Math.random()<.45?'#fff5cb':'#ff9c49'; c.fillRect(ex,ey,u*1.3,u*1.3);
    }
    this.dirty=true;
    this.line.push(b);
  }
  waterline() { return this.intro ? null : super.waterline(); }
}

// Original pen samples, grouped by stroke. Same drawing engine as a handwritten
// card, independent of the installed CJK fonts or the interface language.
const strokes = {
  新: ['22 5 30 15','7 27 27 22 51 17','13 30 20 40','42 22 30 44','4 50 23 44 53 38','8 63 26 57 47 52','28 45 27 76 24 92 14 84','16 67 4 82','33 65 47 73','89 6 72 17 57 21','57 20 58 41 53 69 42 88','56 46 78 38 96 34','76 41 75 66 72 98'],
  年: ['33 4 21 25 6 40','26 23 56 18 89 12','22 49 55 42 79 38','24 48 23 67','4 72 37 65 71 60 97 58','55 22 54 61 53 97'],
  快: ['12 33 8 48 3 52','25 30 34 38','21 8 19 52 17 93','35 35 78 25 79 27 76 51','29 60 66 50 95 47','56 4 57 40 53 64 43 81 29 94','56 54 67 70 84 85 97 89'],
  乐: ['79 7 58 16 25 22','24 21 17 49 17 50 55 44 91 39','55 24 54 58 52 94 49 94 35 82','31 60 21 73 5 84','69 59 82 65 96 79'],
  樂: ['26 4 11 25 24 22','32 14 7 47 26 42','23 34 30 46','53 3 45 14','36 16 36 47','36 16 62 12 62 44','37 31 60 27','37 46 62 42','82 3 70 23 82 20','92 14 67 44 87 38','84 30 95 44','6 63 52 56 94 52','51 46 50 96','45 59 26 80 3 91','56 58 75 77 96 83'],
  あ: ['13 31 37 32 72 22','42 5 32 46 34 70 44 88','67 32 55 57 33 80 12 84 11 67 31 47 61 41 85 48 91 68 82 83 61 92'],
  け: ['21 13 14 40 12 65 18 82 24 65','39 38 62 35 91 30','65 8 68 34 69 70 53 93'],
  ま: ['13 26 47 26 81 20','21 47 48 46 77 41','49 6 51 37 56 70 48 87 26 87 17 76 26 67 55 69 85 84'],
  し: ['32 8 32 26 24 71 31 88 54 89 78 73 88 58'],
  て: ['7 29 36 24 92 13 64 23 46 44 44 67 57 80 80 86'],
  お: ['9 33 36 30 55 21','34 5 32 47 34 87 17 80 7 71 34 54 66 45 88 54 88 72 74 84 55 80','69 19 87 32'],
  め: ['18 19 26 50 40 73 52 81','65 7 59 34 43 67 18 87 8 74 15 50 39 31 70 28 88 43 92 68 77 86 62 91'],
  で: ['7 29 35 24 88 13 64 23 45 46 44 66 58 80 81 86','72 33 79 44','84 27 92 37'],
  と: ['27 9 36 32 43 46','78 27 37 49 19 68 22 82 48 88 83 83'],
  う: ['36 7 61 14 47 21','17 43 50 30 70 34 75 54 63 77 44 94']
};

export function greetingPaths(stage, message, smooth) {
  const {W,H} = stage, jp = message.startsWith('あ');
  if (message === 'Happy New Year') {
    const w = W * (W < H ? .95 : .635);
    const glyphs = layout(message,w,H,W<H ? .31 : .35,H*.31);
    const paths = penPaths(glyphs).map(p=>p.map(([x,y])=>stage.un(x+(W-w)/2,y)));
    const v = paths.reduce((sum,p)=>sum+p.length,0)/3.3;
    return paths.map(p=>Object.assign(p,{v,hop:.04}));
  }
  const rows = jp ? [message.slice(0,5),message.slice(5)] : [message];
  const unit = Math.min((W/H<1 ? .84 : jp ? .59 : .51)*W / rows[0].length, H*(jp ? .155 : .22));
  const cx = W*.5, cy = H*(W<H ? .36 : .38);
  const paths = [];
  rows.forEach((line,r) => {
    [...line].forEach((letter,j) => {
      const left = (j-line.length/2)+(jp ? (r-.5)*.45 : 0);
      const top = (r-(rows.length-1)/2)*1.14 - .5 + .026*Math.sin(j*2.2);
      for (const stroke of strokes[letter]) {
        const p = stroke.split(' ').map(Number), points = [];
        for(let k=0;k<p.length;k+=2) {
          const y=p[k+1]/100, x=left+.055+.89*p[k]/100+.085*(.5-y);
          points.push(stage.un(cx+x*unit,cy+(top+.06+.88*y-.04*x)*unit));
        }
        paths.push(smooth(points));
      }
    });
  });
  const speed = paths.reduce((n,p)=>n+p.length,0) / (jp?3.6:2.7);
  return paths.map(p=>Object.assign(p,{v:speed,hop:.037}));
}

const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
const $ = id => document.getElementById(id);

export function mountLanding(stage, replay, canCam, onStar) {
  const el = document.createElement('section');
  el.id = 'landing';
  el.hidden = true;
  el.innerHTML = `
    <h1>Sparkler Letter</h1>
    <nav>
      <button id="gestures"></button>
      <button id="volume"></button>
      <button id="orient"></button>
      <button id="language"></button>
      <button id="options" aria-controls="optionsList" aria-expanded="false">${icon('Menu')}</button>
      <div id="optionsList" hidden>
        <button id="helpMobile"></button><button id="feedback"></button>
      </div>
    </nav>
    <div class="finder" aria-hidden="true">${icon('Maximize').repeat(4)}</div>
    <div class="cities"><button id="prevCity">${icon('ChevronLeft')}</button>
      <span id="cityName" aria-live="polite"></span>
      <button id="nextCity">${icon('ChevronRight')}</button>
    </div>
    <div class="controls">
      <button id="typeNow">${icon('Keyboard')}<span></span></button>
      <button id="shoot"><i>${icon('Camera')}</i><span></span></button>
      <button id="replay">${icon('RotateCcw')}<span></span></button>
    </div>
    <a id="starLink" target="_blank" rel="noopener">${github}<span>Star on GitHub</span></a>`;
  $('stage').append(el);
  const star = $('starLink');
  star.setAttribute('aria-label','Star on GitHub');
  star.hidden = !/^https:\/\//.test(cfg.repoUrl);
  if (!star.hidden) star.href = cfg.repoUrl;
  star.onclick = onStar;
  let current = 0, lang = 'en';
  function menu(open) {
    $('optionsList').hidden = !open;
    $('options').setAttribute('aria-expanded', String(open));
  }
  $('options').onclick = () => menu($('optionsList').hidden);
  document.addEventListener('click', e => { if (!$('options').contains(e.target)) menu(false); });
  el.addEventListener('keydown', e => {
    if (e.key==='Escape' && !$('optionsList').hidden) { menu(false); $('options').focus(); }
    if (e.key==='ArrowRight' || e.key==='ArrowLeft') { e.preventDefault(); change(e.key==='ArrowRight'?1:-1); }
  });
  for (const [id,target] of Object.entries({gestures:'bGuide',helpMobile:'bGuide',feedback:'bTalk',volume:'bSound',orient:'bFrame',language:'bLang',shoot:'bA'})) {
    $(id).onclick = () => { menu(false); $(target).click(); };
  }
  $('typeNow').onclick = () => { $(canCam?'bB':'bA').click(); $('say').focus(); };
  $('replay').onclick = () => replay(true);
  function change(delta) {
    current = (current+delta+cities.length)%cities.length;
    $('cityName').textContent = cities[current][lang];
    replay(false, delta);
  }
  $('prevCity').onclick = () => change(-1);
  $('nextCity').onclick = () => change(1);
  function update(show,language,muted) {
    el.hidden = !show;
    document.documentElement.classList.toggle('discover',show);
    stage.intro = show;
    if (!show) { menu(false); return; }
    lang=language;
    const zh = lang==='zh';
    $('cityName').textContent=cities[current][lang];
    $('gestures').textContent=$('helpMobile').textContent=$('bGuide').textContent;
    $('feedback').textContent=$('bTalk').textContent;
    $('language').textContent=$('bLang').textContent;
    $('orient').hidden=$('bFrame').hidden;
    $('orient').innerHTML=icon(document.documentElement.classList.contains('portrait')?'Monitor':'Smartphone');
    $('volume').innerHTML=icon(muted?'VolumeX':'Volume2');
    for (const [id,label] of Object.entries({orient:$('bFrame').textContent,volume:$('bSound').textContent,prevCity:zh?'上座城市':'Previous city',nextCity:zh?'下座城市':'Next city',options:zh?'更多':'More'})) {
      $(id).title=label;
      $(id).setAttribute('aria-label',label);
    }
    $('typeNow').querySelector('span').textContent=zh?'打字写':canCam?'Type instead':'Type a message';
    $('shoot').hidden=!canCam;
    $('shoot').querySelector('span').textContent=zh?'开启相机':'Start camera';
    $('replay').querySelector('span').textContent=zh?'重播':'Replay';
  }
  return {update, city:()=>cities[current],fallback:()=>{current=cities.length-1;$('cityName').textContent=cities[current][lang];}};
}
