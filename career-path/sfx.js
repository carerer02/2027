// 音效：全部用程式產生，沒有音檔。SND.play('名稱') 播放，玩家可以關閉
const SND = (() => {
  const KEY = 'career-path-sound', MKEY = 'career-path-music', LEVEL = .7;   // LEVEL 是整體音量，0 到 1
  let on = true, music = false, ac, out, bgm, last = 0, born = 0, seenAt = 0, seenT = 0;   // 預設：音效開、背景音樂關
  try { on = localStorage.getItem(KEY) !== '0'; music = localStorage.getItem(MKEY) === '1'; } catch {}
  function tone(t, f, d, v, { type = 'sine', to = f, a = .004 } = {}) {
    const s = ac.createOscillator(), g = ac.createGain();
    s.type = type; s.frequency.setValueAtTime(f, t);
    if (to !== f) s.frequency.exponentialRampToValueAtTime(to, t + d * .6);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(.0001, t + d); g.gain.setValueAtTime(0, t + d + .005);
    s.connect(g).connect(out); s.start(t); s.stop(t + d + .02);
  }
  const wood = (t, f, v = .3) => { tone(t, f, .32, v); tone(t, f * 3.93, .07, v * .3); };
  const soft = (t, f, v, d) => tone(t, f, d, v, { type: 'triangle', a: .02 });
  const box = (t, f, v, d) => { tone(t, f, d, v); tone(t, f * 2, d * .6, v * .3); tone(t, f * 5.4, .08, v * .12); };
  const C5 = 523.25, D6 = 1174.66, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568, C7 = G6 * 4 / 3;
  const SOUNDS = {
    tap: t => tone(t, 480, .11, .18, { to: 960 }),                                       // 主要按鈕、地圖據點：水滴（.18 是音量）
    flip: t => tone(t, 260, .12, .4, { to: 720, a: .003 }),                              // 翻卡片、關卡裡的點選：啵一聲
    ok: t => { wood(t, G5); wood(t + .09, C6); },                                        // 放對、答對：木琴兩音
    no: t => { tone(t, 260, .3, .34, { type: 'triangle', to: 196, a: .006 }); tone(t, 520, .2, .12, { to: 392, a: .006 }); },   // 再試一次：低柔一聲
    meet: t => [C5, E5, G5].forEach((f, i) => soft(t + i * .07, f, .1, 1)),             // 夥伴登場：溫暖和音
    gate: t => [G5, C6, D6, E6, G6, C7].forEach((f, i) => box(t + i * .075, f, .14 + i * .014, i > 4 ? 1.3 : .5)),   // 大門打開：星光往上
  };
  // 瀏覽器要等玩家點過畫面才能出聲
  function ready() {
    if (!ac) {
      const A = self.AudioContext || self.webkitAudioContext; if (!A) return;
      try { navigator.audioSession.type = 'ambient'; } catch {}   // iPhone：不打斷正在聽的音樂
      ac = new A(); out = ac.createGain(); out.gain.value = LEVEL; out.connect(ac.destination);
      bgm = createMusic(ac); born = seenAt = performance.now(); seenT = 0;
    }
    return ac.state === 'running' ? Promise.resolve() : ac.resume();
  }
  function play(name) {
    if (!on) return;
    const asked = last = performance.now();
    try { ready()?.then(() => { if (on && performance.now() - asked < 400) { SOUNDS[name](ac.currentTime + .005); if (name === 'meet' || name === 'gate') bgm.dip(); } }).catch(() => {}); } catch {}
  }
  // iPhone 切到別的 App 再回來，舊的聲音裝置常常叫不醒，所以直接丟掉，回來後換一個新的
  let fading = null;
  const shutOld = () => { const o = fading; fading = null; try { o?.close().catch(() => {}); } catch {} };
  function drop(fade) {   // fade：先漸弱，0.5 秒後才關掉
    if (!ac) return; shutOld(); fading = ac; try { bgm?.stop(); } catch {} ac = out = bgm = null;
    fade ? setTimeout(shutOld, 500) : shutOld();
  }
  // 點畫面時檢查：停住了（來電、Siri 等）或時間沒有在走，就換新的
  function check() {
    if (!ac) return; const now = performance.now();
    if (ac.state !== 'running') { if (now - born > 600) drop(); return; }
    if (now - seenAt > 500) { if (ac.currentTime - seenT < .05) return drop(); seenAt = now; seenT = ac.currentTime; }
  }
  // 第一次點畫面時先準備好，之後夥伴登場、大門打開才出得了聲
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, () => { if (on || music) { check(); wake(); } }, true);
  const wake = () => { try { ready()?.then(() => { if (bgm) music ? bgm.play() : bgm.stop(); }).catch(() => {}); } catch {} };
  // 切到別的 App 或分頁時漸弱停下，回來後從停下的地方接著播；iPhone 要再點一下畫面才會出聲
  let away = false;
  document.addEventListener('visibilitychange', () => { if (document.hidden) { away ||= !!ac; drop(true); } else if (away) { away = false; shutOld(); if (on || music) wake(); } });
  // 點選聲只用在主要按鈕、地圖據點、選物件和選卡片；同時有其他音效時不重複播
  addEventListener('click', e => {
    const b = e.composedPath().find(x => x.matches?.('button'));
    if (b && !b.form && b.matches('.go,.it,.c,.sw,.spot:not(.off)') && performance.now() - last > 150) play(b.matches('.it,.c,.sw') ? 'flip' : 'tap');
  });
  const ICON = w => `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor"/>${w ? '<path d="M15.500 9q2 3 0 6M18.300 6.500q3.800 5.500 0 11"/>' : '<path d="M16 9.500l5 5M21 9.500l-5 5"/>'}</svg>`;
  // 聲音設定：點喇叭打開，背景音樂和音效分開開關，也可以全部一起開或關
  const menu = document.createElement('div'); menu.id = 'sndbox'; menu.hidden = true; menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-label', '聲音設定');
  menu.innerHTML = `<button role="switch" data-k="music"><span>背景音樂</span><i></i></button><button role="switch" data-k="sfx"><span>音效</span><i></i></button><button role="switch" class="all" data-k="all"><span>全部</span><i></i></button>`;
  document.body.append(menu);
  let from = null;
  const draw = () => {
    for (const b of document.querySelectorAll('.snd')) { b.innerHTML = ICON(on || music); b.setAttribute('aria-label', '聲音設定'); b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-expanded', b === from); }
    const [m, s, all] = menu.children; m.setAttribute('aria-checked', music); s.setAttribute('aria-checked', on); all.setAttribute('aria-checked', on && music);
  };
  const shut = back => { if (menu.hidden) return; menu.hidden = true; const b = from; from = null; draw(); if (back) b?.focus({ preventScroll: true }); };
  function open(b) {
    from = b; menu.hidden = false; draw();
    const q = b.getBoundingClientRect(), w = menu.offsetWidth;
    menu.style.left = Math.max(12, Math.min(innerWidth - w - 12, q.left + q.width / 2 - w / 2)) + 'px'; menu.style.top = q.bottom + 8 + 'px';
    menu.firstChild.focus({ preventScroll: true });
  }
  function set(m, s) {
    const turned = s && !on; music = m; on = s;
    try { localStorage.setItem(KEY, on ? '1' : '0'); localStorage.setItem(MKEY, music ? '1' : '0'); } catch {}
    draw(); if (music) heard(); if (on || music) wake(); else bgm?.stop();
    if (turned) play('flip');
  }
  menu.children[0].onclick = () => set(!music, on);
  menu.children[1].onclick = () => set(music, !on);
  menu.children[2].onclick = () => { const v = !(on && music); set(v, v); };
  menu.onkeydown = e => { if (e.key === 'Escape') { e.stopPropagation(); shut(true); } };
  addEventListener('click', e => { const b = e.target.closest?.('.snd'); if (b) { heard(); return b === from ? shut() : open(b); } if (!e.composedPath().includes(menu)) shut(); });
  addEventListener('resize', () => shut());
  // 首頁提示「探索也要有 BGM！」：每次打開網頁，背景音樂沒開就顯示；點過喇叭或開始探索就收起
  // 地圖提示「探索也要有 BGM！」：每次回到地圖，背景音樂沒開就顯示；這次點過喇叭就不再提醒
  const tip = document.getElementById('b-tip'), mtip = document.getElementById('m-tip'), start = document.getElementById('b-start');
  draw(); // 先畫好喇叭；瀏覽器若留著舊的首頁檔、少了提示，也能照常使用
  if (tip) tip.hidden = music;
  let asked = false;
  const onMap = () => { if (mtip) mtip.hidden = music || asked; };
  const used = () => { if (tip) tip.hidden = true; };
  const heard = () => { asked = true; used(); onMap(); };
  for (const t of [tip, mtip]) if (t) t.onclick = e => { e.stopPropagation(); open(t.previousElementSibling); heard(); };
  start?.addEventListener('click', used);
  return { play, draw, onMap };
})();
