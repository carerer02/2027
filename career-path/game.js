{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? Math.min(ms, 50) : ms));
const KEY = 'career-path-v1';
let done = 0;            // 已完成的關卡數
let current = 'home', busy = false, openStage = 0;
try { done = Math.min(7, Math.max(0, +localStorage.getItem(KEY) || 0)); } catch {}
// 解過最終密碼後，再次前往就直接看結尾，不用重填
const OPEN = 'career-path-open';
let opened = false;
try { opened = done === 7 && localStorage.getItem(OPEN) === '1'; } catch {}
const setOpen = v => { opened = v; try { v ? localStorage.setItem(OPEN, '1') : localStorage.removeItem(OPEN); } catch {} };
// 第1關選的 3 項工作價值觀（只存在玩家自己的裝置）
const VALS = 'career-path-values';
let values = [], cardBlob = null;
const good = v => Array.isArray(v) && v.length === 3 && new Set(v).size === 3 && v.every(n => PLAY.values[n]);
try { const v = JSON.parse(localStorage.getItem(VALS)); if (good(v)) values = v; } catch {}
const keepValues = v => { values = v; cardBlob = null; try { v.length ? localStorage.setItem(VALS, JSON.stringify(v)) : localStorage.removeItem(VALS); } catch {} };
const valueNames = () => values.map(n => PLAY.values[n].replace('|', ''));
const save = () => { try { localStorage.setItem(KEY, done); } catch {} };

function show(id) {
  current = id;
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  $('meet').hidden = true;
  $(id).scrollTop = 0;
  $(id).querySelector('h1,h2')?.focus({ preventScroll: true });
}

// 資源清單：每一項同樣大小，器識清華標籤只貼在對應的那一項後面
const link = (n, u, c = '') => u ? `<a class="${c}" href="${u}" target="_blank" rel="noopener">${n}</a>` : n;
const entry = r => `${link(r.n, r.u)}${r.c ? ` <span class="cert ${r.c === '金質' ? 'gold' : ''}">器識清華 ${r.c}</span>` : ''}${r.t ? `<small>${r.t}</small>` : ''}`;
const list = s => `<ul class="res">${s.res.map(r => `<li>${entry(r)}</li>`).join('')}</ul>${s.go ? link(s.go.n, s.go.u, 'join') : ''}${s.solo ? `<div class="res solo">${entry(s.solo)}</div>` : ''}`;

/* ---------- 風景 ---------- */
const lands = {
  home: hills('#9cc4b4', '#93ae77', '#6f8c5a'), brief: hills('#9cc4b4', '#93ae77', '#6f8c5a'),
  gate: hills('#a8c4a0', '#9aa86a', '#7d8b52'), end: hills('#f0b98a', '#b9a35f', '#7d9b62'),
};
for (const l of document.querySelectorAll('.land')) {
  l.innerHTML = lands[l.dataset.land] + cloud + cloud;
  if (l.dataset.land === 'home' || l.dataset.land === 'end') l.innerHTML +=
    `<svg class="deco a" style="left:-2%" viewBox="0 0 120 120">${ART.wood}</svg><svg class="deco" style="right:-1%;bottom:20%" viewBox="0 0 120 120">${ART.tent}</svg>`;
}

/* ---------- 地圖 ---------- */
// 地圖路線：tall 是手機直式、wide 是電腦橫式（比例座標）。沒有第三個數字的依序是起點、七關、大門；
// 第三個數字是 0 的只是讓路蜿蜒的轉折點。river、riverW 是河流經過的點
const R = { tall:[[.06,.9],[.2,.955,0],[.4,.91],[.58,.87,0],[.76,.905],[.95,.84,0],[.9,.75,0],[.7,.71],[.5,.745,0],[.27,.7],[.07,.64,0],[.12,.54,0],[.3,.51],[.5,.54,0],[.74,.5],[.94,.43,0],[.88,.345,0],[.66,.32],[.44,.35,0],[.2,.32,0],[.08,.25,0],[.2,.185,0],[.42,.185]],
    river:[[.6,1.25],[.58,.9],[.49,.72],[.52,.52],[.5,.38],[.36,.265],[.15,.25],[-.05,.27]],
    wide:[[.03,.9],[.1,.8,0],[.2,.86],[.29,.93,0],[.38,.82,0],[.47,.85],[.57,.92,0],[.68,.83],[.8,.92,0],[.93,.85,0],[.97,.66,0],[.92,.5,0],[.83,.45],[.74,.52,0],[.66,.4,0],[.57,.42],[.47,.52,0],[.37,.42],[.29,.36,0],[.22,.44],[.14,.52,0],[.075,.4]],
    riverW:[[.46,-.05],[.47,.3],[.52,.55],[.575,.75],[.56,1.25]] };
const TREES_TALL = [[.92,.9],[.06,.75],[.93,.74],[.52,.68],[.07,.53],[.5,.23],[.94,.24],[.08,.1],[.4,.09],[.45,.88],[.94,.5],[.06,.95],[.5,.34],[.06,.42]];
const TREES_WIDE = [[.05,.3],[.2,.3],[.45,.22],[.56,.99],[.7,.2],[.9,.2],[.17,1.02],[.64,1],[.97,1],[.33,1.02],[.03,1.05],[.6,.2],[.8,.25],[.29,.25],[.42,1.02],[.78,1.04],[.97,.25]];
const field = $('field');
let pts = [], path, prog, total = 0, at = [], walkers = [], size = 60, pos = 0;

function curve(p) {
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, t = 5;
    d += `C${b[0] + (c[0] - a[0]) / t} ${b[1] + (c[1] - a[1]) / t} ${c[0] - (e[0] - b[0]) / t} ${c[1] - (e[1] - b[1]) / t} ${c[0]} ${c[1]}`;
  }
  return d;
}
function drawMap() {
  const W = field.clientWidth, full = field.clientHeight, H = full - 100;
  if (!W) return;
  const wide = W > H * 1.15;
  const bends = wide ? R.wide : R.tall, px = ([x, y]) => [x * W, y * H];
  pts = bends.filter(p => p.length < 3).map(px);
  const s = wide ? Math.min(W * .125, H * .3, 180) : Math.min(W * .25, H * .125, 130);
  size = wide ? Math.min(W * .075, H * .2, 110) : Math.min(W * .17, H * .11, 88);
  const d = curve(bends.map(px)), blob = (x, y, rx, ry, c) => `<ellipse cx="${x * W}" cy="${y * full}" rx="${rx * W}" ry="${ry * full}" fill="${c}"/>`;
  const river = curve((wide ? R.riverW : R.river).map(([x, y]) => [x * W, y * H]));
  // 樹只種在空地上，避開道路、河流和據點
  const dots = [d, river].flatMap((q, k) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', q);
    const L = e.getTotalLength(); return Array.from({ length: 181 }, (_, i) => { const p = e.getPointAtLength(L * i / 180); return [p.x, p.y, k ? s * .3 : size * .3]; }); });
  const trees = (wide ? TREES_WIDE : TREES_TALL).filter(([x, y]) => { const X = x * W, Y = y * H, h = s * .55, w = s * .2;
    return !dots.some(([a, b, g]) => Math.abs(a - X) < w + g && b > Y - h - g && b < Y + g)
      && !pts.slice(1).some(([a, b]) => Math.abs(a - X) < s * .62 + w && Y > b - s * 1.1 && Y - h < b + s * .15); });
  field.innerHTML = `<svg aria-hidden="true"><rect width="100%" height="100%" fill="#a8bd84"/>
    ${blob(.1,.15,.5,.16,'#b8cb94')}${blob(.95,.35,.45,.17,'#9cb277')}${blob(.05,.62,.42,.15,'#9cb277')}${blob(.9,.8,.5,.16,'#b8cb94')}
    <path d="${river}" fill="none" stroke="#6fa9ae" stroke-width="${s*.38}"/><path d="${river}" fill="none" stroke="#8cc2c3" stroke-width="${s*.28}"/>
    ${trees.map(([x,y],i)=>tree(x*W,y*H,s/105,i%2?'#7d9b62':'#6f8c5a',i%2?'#668350':'#5b7749')).join('')}
    <path d="${d}" fill="none" stroke="#8d7a4c" stroke-width="${size*.36}" stroke-linecap="round" opacity=".45" transform="translate(0 4)"/>
    <path id="path" d="${d}" fill="none" stroke="#fbeccb" stroke-width="${size*.34}" stroke-linecap="round"/>
    <path id="prog" d="${d}" fill="none" stroke="#e8743b" stroke-width="${size*.1}" stroke-linecap="round"/></svg>
    <div style="position:absolute;inset:0;background:var(--grain);pointer-events:none"></div>`;
  path = $('path'); prog = $('prog'); total = path.getTotalLength();
  // 找出每個據點在路徑上的距離
  at = pts.map(() => [0, 1e9]);
  for (let i = 0; i <= 1200; i++) { const l = total * i / 1200, p = path.getPointAtLength(l);
    pts.forEach((q, k) => { const e = Math.hypot(p.x - q[0], p.y - q[1]); if (e < at[k][1]) at[k] = [l, e]; }); }
  at = at.map(a => a[0]);
  pts.slice(1).forEach(([x, y], i) => {
    const st = STAGES[i], b = document.createElement('button');
    b.className = 'spot'; b.dataset.i = i;
    b.style.cssText = `left:${x}px;top:${y - size * .35}px;width:${s}px`;
    b.innerHTML = icon(st ? st.art : 'gate') + `<span>${st ? st.name : '最終關'}</span>`;
    b.setAttribute('aria-label', st ? `第${i + 1}關 ${st.name}` : '最終關');
    b.onclick = () => { if (busy) return; if (i < done) meet(i, true); else if (i === done) travel(); };
    field.append(b);
  });
  walkers = ['panda', ...STAGES.map(t => t.pal)].map((n, i) => {
    const w = document.createElement('div'); w.className = 'walk'; w.pal = n;
    w.style.width = size * (i ? .86 : 1) + 'px';
    w.innerHTML = `<img alt="" src="img/${n}-s.webp">`; w.hidden = true; field.append(w); return w;
  });
  pos = at[done];
  place(); marks();
}
// 原圖面向左邊的角色；其他角色面向右邊
const LEFT = ['beaver', 'giraffe', 'turtle', 'penguin'];
function place(moving) {
  const gap = size * .62;
  walkers.forEach((w, i) => {
    w.hidden = !(i === 0 || i <= done);
    if (w.hidden) return;
    const home = i ? at[i] : 0, l = i ? Math.max(home, pos - gap * i) : pos;
    const p = path.getPointAtLength(l), ww = size * (i ? .86 : 1);
    // 還在據點等候的夥伴站在旁邊
    const aside = i ? size * .62 * (1 - Math.min(1, (l - home) / gap)) * (p.x > field.clientWidth / 2 ? -1 : 1) : 0;
    w.style.transform = `translate(${p.x - ww / 2 + aside}px,${p.y - ww * .88}px)`;
    // 跟著路的方向左右轉身；路接近垂直時維持原本方向
    const q = path.getPointAtLength(Math.min(total, l + 6)), o = path.getPointAtLength(Math.max(0, l - 6)), dx = q.x - o.x;
    if (Math.abs(dx) > 2.5 || !w.face) w.face = dx < 0 ? -1 : 1;
    w.firstChild.style.scale = `${w.face * (LEFT.includes(w.pal) ? -1 : 1)} 1`;
    w.style.zIndex = 10 + Math.round(p.y);
    w.classList.toggle('move', !!moving && (i === 0 || l > home));
  });
  prog.style.strokeDasharray = `${Math.max(.01, pos)} ${total * 2}`;
}
function marks() {
  for (const b of field.querySelectorAll('.spot')) {
    const i = +b.dataset.i, lit = i < done;
    b.classList.toggle('done', lit); b.classList.toggle('off', !lit && i !== done);
    b.classList.toggle('now', i === done);
  }
}
function walk(to, ms) {
  if (calm) { pos = to; place(); marks(); return Promise.resolve(); }
  const from = pos, t0 = performance.now(), f0 = from / total, f1 = to / total;
  return new Promise(res => { const step = t => {
    const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2;
    pos = (f0 + (f1 - f0) * e) * total;   // 用比例計算，轉向或縮放視窗也不會走偏
    place(k < 1);
    k < 1 ? requestAnimationFrame(step) : res();
  }; requestAnimationFrame(step); });
}
function dock() {
  const s = STAGES[done];
  $('dock').hidden = false;
  $('dock').innerHTML = s
    ? `<div><small>第${done + 1}關</small><p>${s.name}</p></div><button class="go" id="b-next">前往探索</button>`
    : opened ? `<div><small>大門已經打開</small><p>你的職涯地圖</p></div><button class="go" id="b-next">查看職涯資源</button>`
    : `<div><small>忘記線索字可點關卡查看</small><p>大門就在前方</p></div><button class="go" id="b-next">前往最終關</button>`;
  $('b-next').onclick = travel;
}
function toMap() { show('map'); SND.onMap?.(); drawMap(); dock(); }
async function travel() {
  if (busy) return; busy = true;
  if (done >= 7) { busy = false; return opened ? ending() : gate(); }
  $('dock').hidden = true;
  await walk(at[done + 1], 1900); await wait(150);
  busy = false; stage(done);
}

/* ---------- 答題 ---------- */
// 每一關上方的插圖和「回到地圖」
function scenery(id, s) {
  const v = $(id); v.style.setProperty('--sky', s.sky);
  v.innerHTML = `<button class="back">回到地圖</button><button class="snd" aria-label="音效"></button><div class="land">${hills(s.land + '66', s.land + 'aa', s.land)}${cloud}${cloud}</div>
    ${icon(s.art, 'mark')}<img class="me" src="img/panda.webp" alt="">`;
  v.querySelector('.back').onclick = toMap; SND.draw();
}
function stage(n) {
  openStage = n; const s = STAGES[n];
  if (s.play) {   // 第1、2關是互動遊戲，內容在 play.js
    new Image().src = `img/${s.pal}.webp`; scenery('p-view', s); show('play');
    return PLAY[n].open(v => { if (good(v)) keepValues(v); done = Math.max(done, n + 1); save(); meet(n); });
  }
  show('stage');
  scenery('view', s);
  $('task').innerHTML = `<p class="no">第${n + 1}關｜${s.name}</p><h2 id="h-stage" tabindex="-1">${s.tag}</h2><p class="intro">${s.intro}</p>
    <div class="quest"><h3>探索任務</h3>${s.task.map(t => `<p>${t}</p>`).join('')}<p class="ask">${s.ask}</p></div>
    <div class="opts">${s.opts.map((o, i) => `<button class="opt" data-i="${i}"><b>${'ABC'[i]}</b><span>${o}</span></button>`).join('')}</div>
    <p class="hint" id="hint" role="status"></p>`;
  new Image().src = `img/${s.pal}.webp`;
  for (const b of $('task').querySelectorAll('.opt')) b.onclick = async () => {
    if (busy) return;
    if (+b.dataset.i !== s.ans) { SND.play('no'); b.classList.add('no'); b.disabled = true; $('hint').textContent = '好像不是這裡，再看看線索，換一個試試！'; return; }
    SND.play('ok'); busy = true; b.classList.add('yes'); $('hint').textContent = '答對了！有人來找你了……';
    done = Math.max(done, n + 1); save();
    await wait(800); busy = false; meet(n);
  };
  $('h-stage').focus({ preventScroll: true });
}

/* ---------- 夥伴登場 ---------- */
// 台詞一句一行；太長時只在標點或 | 的位置換行，不把詞拆開
const lines = t => t.match(/[^。！？]+[。！？]?/g).map(l => `<span>${l.match(/[^，|]+，?/g).map(c => `<i>${c}</i>`).join('')}</span>`).join('');
// 再回到第1關時：看自己的選擇、改選，或看拼好的平面圖
const mineBox = () => `<div class="mine"><b>我的工作價值觀</b>${values.length ? `<p>${valueNames().map(v => `<i>${v}</i>`).join('')}</p>` : ''}
    <div><button id="b-repick">${values.length ? '重新選擇' : '選出 3 項'}</button><button id="b-look">看看拼好的探索基地</button></div></div>`;
function revisit(mode) {
  scenery('p-view', STAGES[0]); show('play');
  PLAY[0].open(v => { if (good(v)) keepValues(v); meet(0, true); $('meet').querySelector('.mine').scrollIntoView({ block: 'center' }); }, mode, values);
}
function meet(n, again) {
  const s = STAGES[n], m = $('meet'), c = ['#c94f22', '#55713f', '#4f8f96', '#fff6e6'];
  m.innerHTML = `<div class="rays"></div>${again ? '' : `<div class="bits">${Array.from({ length: 26 }, (_, i) => `<i class="bit" style="left:${(i * 37) % 100}%;background:${c[i % 4]};animation-delay:${(i % 9) * .14}s"></i>`).join('')}</div>`}
    <div class="scroll"><div class="card"><img class="pal" src="img/${s.pal}.webp" alt="${s.who}">
    <div class="say"><h2 id="h-meet" tabindex="-1">Hi 我是 <b>${s.who}</b></h2><p>${lines(s.hi)}</p></div>
    <p>獲得線索字<span class="clue">${s.clue}</span></p>${s.tip ? `<div class="tip"><b>下一站提示</b><p>${lines(s.tip)}</p></div>` : ''}${again && n === 0 ? mineBox() : ''}
    <div class="paper"><h3 style="background:${STAGES[0].ink}">探索更多職涯資源</h3><div class="in">${list(s)}</div></div></div></div>
    <div class="foot"><button class="more" id="b-more" hidden></button><button class="go" id="b-on">${again ? '回到地圖' : n < 6 ? '帶著夥伴繼續走' : '全員到齊，前往大門'}</button></div>`;
  m.hidden = false; if (!again) SND.play('meet');
  const view = m.querySelector('.scroll');
  // 彩色紙片落到整頁內容的最底部，內容越長落得越久，速度不變
  const bits = m.querySelector('.bits'), full = view.scrollHeight;
  if (bits) { view.prepend(bits); bits.style.height = full + 'px'; bits.style.setProperty('--fall', full + 60 + 'px'); bits.style.setProperty('--time', 2.6 * full / view.clientHeight + 's'); }
  // 下方還有內容時提示往下看，看到底就收起來
  const more = $('b-more'), rest = () => view.scrollHeight - view.clientHeight - view.scrollTop;
  const tip = m.querySelector('.tip');
  const check = () => {
    if (rest() < 24) more.hidden = true;
    // 下一站提示還沒完整出現時先提醒它，看到之後改提醒職涯資源
    more.textContent = tip && tip.getBoundingClientRect().bottom > view.getBoundingClientRect().bottom - 20 ? '往下看，還有下一站提示' : '往下看，還有職涯資源';
  };
  more.hidden = rest() < 24;
  view.onscroll = check; check();
  more.onclick = () => view.scrollTo({ top: view.scrollHeight, behavior: calm ? 'auto' : 'smooth' });
  $('h-meet').focus({ preventScroll: true });
  $('b-on').onclick = !again && n === 6 ? gate : toMap;
  if ($('b-look')) { $('b-look').onclick = () => revisit('look'); $('b-repick').onclick = () => revisit('again'); }
}
$('meet').addEventListener('keydown', e => { if (e.key === 'Escape') toMap(); if (e.key === 'Tab') {
  const all = [...$('meet').querySelectorAll('a,button')].filter(x => x.getClientRects().length), i = all.indexOf(document.activeElement);
  e.preventDefault(); all[i < 0 ? (e.shiftKey ? all.length - 1 : 0) : (i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
} });

/* ---------- 最終關 ---------- */
function gate() {
  show('gate'); let k = 0; $('b-gateback').hidden = false;
  $('arch').classList.remove('open'); $('flash').classList.remove('on');
  $('h-gate').textContent = '解鎖職涯地圖';
  $('gate-help').textContent = '集齊七站的探索線索，解開最後一道密碼。請依照認識夥伴的順序，點選他們手上的字。';
  const draw = () => { $('slots').innerHTML = STAGES.map((s, i) => `<i class="${i < k ? 'on' : ''}">${i < k ? s.clue : ''}</i>`).join(''); };
  draw();
  $('crew').innerHTML = `<div class="me"><img src="img/panda-s.webp" alt="尋路"></div>` + [3, 6, 0, 4, 1, 5, 2].map(i =>
    `<button data-i="${i}" aria-label="${STAGES[i].who}，${STAGES[i].clue}"><img src="img/${STAGES[i].pal}-s.webp" alt=""><b>${STAGES[i].clue}</b></button>`).join('');
  for (const b of $('crew').querySelectorAll('button')) b.onclick = async () => {
    if (busy || b.classList.contains('used')) return;
    if (+b.dataset.i !== k) {
      SND.play('no'); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad');
      $('gate-help').textContent = `想一想，第${k + 1}站「${STAGES[k].name}」認識的是誰？`; return;
    }
    SND.play('ok'); b.classList.add('used'); k++; draw();
    if (k === 7) { busy = true; await enter(); busy = false; }
  };
}
async function enter() {
  $('b-gateback').hidden = true;
  if (done >= 7) setOpen(true);
  $('h-gate').textContent = '職涯探索向前行！'; $('gate-help').textContent = '密碼正確，大門打開了。';
  $('gate').scrollTo({ top: 0, behavior: 'smooth' });
  await wait(600); $('arch').classList.add('open'); SND.play('gate'); await wait(1700);
  const a = $('arch').getBoundingClientRect(), all = [...$('crew').children];
  const order = [all[0], ...all.slice(1).sort((x, y) => x.dataset.i - y.dataset.i)];
  if (!calm) order.forEach((el, i) => { const r = el.getBoundingClientRect();
    const x = a.left + a.width / 2 - r.left - r.width / 2, y = a.bottom - r.bottom - 14;
    el.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y}px) scale(.62)`, opacity: 1, offset: .8 }, { transform: `translate(${x}px,${y - 14}px) scale(.35)`, opacity: 0 }],
      { duration: 1500, delay: i * 330, easing: 'ease-in-out', fill: 'forwards' }); });
  await wait(3500); $('flash').classList.add('on'); await wait(1200); ending();
}
function ending() {
  show('end');
  $('all').innerHTML = STAGES.map((s, i) => `<article><header style="background:${s.ink}"><div><small>第${i + 1}關</small><h4>${s.name}</h4></div><img src="img/${s.pal}-s.webp" alt=""></header>${list(s)}</article>`).join('');
  $('portal').innerHTML = NEXT.map(x => `<a href="${x.u}" target="_blank" rel="noopener"><b>${x.n}</b><small>${x.t}</small></a>`).join('');
  $('all').scrollLeft = 0;
  card();
}

// 手機上左右滑動的資源卡
const nth = () => { const a = $('all'), w = a.firstElementChild?.offsetWidth + 14; return a.scrollLeft + a.clientWidth > a.scrollWidth - 4 ? 6 : Math.round(a.scrollLeft / w); };
const flip = d => { const a = $('all'); a.scrollTo({ left: (a.firstElementChild.offsetWidth + 14) * Math.max(0, Math.min(6, nth() + d)), behavior: calm ? 'auto' : 'smooth' }); };
$('all').addEventListener('scroll', () => { $('count').textContent = `${nth() + 1}／7`; }, { passive: true });
$('all').addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); flip(e.key === 'ArrowRight' ? 1 : -1); } });
$('b-prev').onclick = () => flip(-1); $('b-nextcard').onclick = () => flip(1);

/* ---------- 資源小卡 ---------- */
let saver = null;
// 正式網站可直接下載；在 Claude 上預覽時改用它提供的下載功能
if (self.claude?.use) self.claude.use('downloads').then(d => { saver = d; $('b-save').hidden = !d; });
async function card() {
  if (cardBlob) return;
  const names = valueNames(), key = values.join();
  const W = 1080, c = document.createElement('canvas'), x = c.getContext('2d');
  const face = px => `${px}px Huninn,"PingFang TC","Microsoft JhengHei",sans-serif`;
  const words = names.join('') + '我最重視的工作價值觀我的職涯地圖探路計畫沒有標準配方，多一點探索，多一種可能！有「器識清華金銀質」標籤的項目，才是對應資源。職發組官網・' + STAGES.map(s => s.name + s.res.map(r => r.n + (r.t || '')).join('') + (s.solo ? s.solo.n + s.solo.t : '')).join('');
  try { await document.fonts.load(face(40), words); } catch {}
  const pics = await Promise.all(['panda', ...STAGES.map(s => s.pal)].map(async n => {
    try { return await createImageBitmap(await (await fetch(`img/${n}-s.webp`)).blob()); } catch { return null; }
  }));
  // 一站一格：探索基地橫跨整排，其餘兩站一排；draw=false 時只量高度
  const M = 36, G = 18, P = 26, half = (W - M * 2 - G) / 2;
  const tag = (t, X, y, px, h, pad, bg, fg, r) => { x.font = face(px); const w = x.measureText(t).width + pad * 2; x.fillStyle = bg; x.beginPath(); x.roundRect(X, y, w, h, r); x.fill(); x.fillStyle = fg; x.fillText(t, X + pad, y + h / 2 + px * .35); return w; };
  const text = (t, X, y, R, px, lh, color, draw) => { x.font = face(px); let l = '';
    const put = () => { if (draw) { x.fillStyle = color; x.fillText(l, X, y); } };
    for (const ch of t.match(/[A-Za-z0-9]+|[^]/gu)) { if (X + x.measureText(l + ch).width > R && !'，、。）》'.includes(ch)) { put(); l = ''; y += lh; } l += ch; }
    put(); return [y, X + x.measureText(l).width]; };
  const cell = (i, X, y, w, h) => { const s = STAGES[i], draw = h > 0, l = X + P, R = X + (i ? w : half) - P;
    if (draw) { x.fillStyle = '#fff6e6'; x.beginPath(); x.roundRect(X, y, w, h, 30); x.fill();
      if (pics[i + 1]) x.drawImage(pics[i + 1], l - 10, y + 12, 104, 104);
      tag(s.name, l + 106, y + 38, 32, 54, 18, s.ink, '#fff', 14); }
    let b = y + 118;
    const put = r => {
      // 太長的名稱在《 前面換行
      for (const n of r.n.split(/(?=《)/)) { const [ny, ex] = text(n, n[0] === '《' ? l - 14 : l, b + 34, R, 29, 40, '#40302a', draw); b = ny + 8;
        if (r.c && draw) { const f = x.createLinearGradient(0, b - 36, 0, b + 2), k = r.c === '金質' ? ['#ffe596', '#f5c23c'] : ['#eaf6ff', '#b4dcf7'];
          f.addColorStop(0, k[0]); f.addColorStop(1, k[1]); tag(`器識清華 ${r.c}`, ex + 10, b - 35, 21, 36, 11, f, r.c === '金質' ? '#4d3500' : '#0f4670', 9); } }
      if (r.t) b = text(r.t, l, b + 24, R, 23, 32, '#6b5546', draw)[0] + 9;
    };
    // 探索基地橫跨整排，四項排成兩行兩列
    if (i) s.res.forEach(put); else { s.res.forEach((r, k) => text(r.n, l + k % 2 * 250, b + 34 + (k >> 1) * 42, W, 29, 40, '#40302a', draw)); b += Math.ceil(s.res.length / 2) * 42; }
    if (s.solo) put(s.solo);
    // 自己選的 3 項工作價值觀放在探索基地右邊
    if (!i && names.length && draw) { const bw = 300, V = X + w - 24 - bw, top = y + 22;
      x.fillStyle = '#fbe3bd'; x.beginPath(); x.roundRect(V, top, bw, h - 44, 18); x.fill();
      x.fillStyle = '#a43d17'; x.font = face(23); x.fillText('我最重視的工作價值觀', V + 20, top + 36);
      const step = (h - 44 - 58) / 3; names.forEach((t, k) => tag(t, V + 20, top + 50 + k * step, 22, step - 7, 12, '#fff6e6', '#40302a', 10)); }
    return b + 22 - y; };
  const top = 276, rows = [[0], [1, 2], [3, 4], [5, 6]], size = rows.map(r => Math.max(...r.map(i => cell(i, 0, 0, i ? half : W - M * 2, 0))));
  const end = top + size.reduce((a, b) => a + b + G, 0) - G, H = end + 128; c.width = W; c.height = H;
  x.fillStyle = '#bfe0df'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#93ae77'; x.beginPath(); x.ellipse(250, 440, 620, 230, 0, 0, 7); x.fill();
  x.fillStyle = '#55713f'; x.beginPath(); x.ellipse(880, 430, 720, 230, 0, 0, 7); x.fill(); x.fillRect(0, 390, W, H);
  if (pics[0]) x.drawImage(pics[0], 748, 20, 272, 272);
  x.fillStyle = '#a43d17'; x.font = face(38); x.fillText('職涯探路計畫', 56, 88);
  x.fillStyle = '#40302a'; x.font = face(84); x.fillText('我的職涯地圖', 52, 182);
  let y = top; rows.forEach((r, n) => { r.forEach((i, k) => cell(i, M + k * (half + G), y, i ? half : W - M * 2, size[n])); y += size[n] + G; });
  x.fillStyle = '#fff'; x.textAlign = 'center';
  x.font = face(25); x.fillText('有「器識清華」標籤的項目，才是器識清華對應資源', W / 2, end + 48);
  x.font = face(32); x.fillText('職發組官網 ccd.nthu.edu.tw', W / 2, end + 96);
  c.toBlob(b => { if (!b || key !== values.join()) return; cardBlob = b; $('card').src = URL.createObjectURL(b); $('card').hidden = false; }, 'image/png');
}
$('b-save').onclick = async () => {
  if (!cardBlob) return;
  if (saver) { try { await saver.save({ filename: 'career-map.png', data: cardBlob }); } catch {} return; }
  const a = document.createElement('a'); a.href = $('card').src; a.download = 'career-map.png'; a.click();
};
/* ---------- 分享 ---------- */
async function copy(text, ok, el) {
  try { await navigator.clipboard.writeText(text); el.textContent = ok; }
  catch { el.textContent = `無法自動複製，請手動選取：${text}`; }
}
const INVITE = '一起來玩「職涯探路計畫」！走過七個據點，解鎖你的職涯地圖。';
for (const box of document.querySelectorAll('.share')) {
  box.innerHTML = `<h3>分享給朋友</h3><div class="row"><a class="pill line" target="_blank" rel="noopener" href="https://line.me/R/share?text=${encodeURIComponent(INVITE + '\n' + SHARE_URL)}">用 LINE 分享給朋友</a><button class="pill">複製連結</button></div><p class="note" role="status"></p>`;
  box.querySelector('button').onclick = () => copy(`${INVITE}\n${SHARE_URL}`, '已複製邀請文字和連結，貼給朋友吧！', box.querySelector('.note'));
}

/* ---------- 開始 ---------- */
function reset() { for (const p of PLAY) p.reset(); keepValues([]); done = 0; save(); setOpen(false); home(); }
function home() {
  show('home');
  $('b-start').textContent = done ? '繼續探索' : '開始探索 START'; $('b-again').hidden = !done;
}
$('b-start').onclick = () => done ? toMap() : show('brief');
$('b-map').onclick = toMap;
$('b-gateback').onclick = () => { if (!busy) toMap(); };
$('b-home').onclick = () => { if (!busy) home(); };   // 進度保留，首頁會顯示「繼續探索」
$('b-again').onclick = $('b-reset').onclick = reset;
$('b-replay').onclick = toMap;
let timer;
const ro = new ResizeObserver(() => { clearTimeout(timer); timer = setTimeout(() => {
  if (current !== 'map') return; const f = total ? pos / total : 0; drawMap(); if (busy) { pos = f * total; place(); }
}, 60); });
ro.observe(field);

// 試看用捷徑：#gate（或 #finale）直接解密碼，#ending 直接看結尾，#map 直接看地圖
function route() {
  const h = location.hash.slice(1);
  if (busy) return;
  if (h.startsWith('map')) toMap();
  else if (h === 'finale' || h === 'gate') gate(); else if (h === 'ending') ending(); else home();
}
addEventListener('hashchange', route);
const snap = () => ({ screen: current, stage: openStage });
self.claude?.hot?.snapshot?.(snap);
const start = d => { if (d?.screen === 'end') ending(); else if (d?.screen === 'map') toMap(); else if (d?.screen === 'stage' && d.stage <= done) stage(d.stage); else route(); };
self.claude?.hot?.ready ? self.claude.hot.ready(start) : start(self.claude?.hot?.data);
}
