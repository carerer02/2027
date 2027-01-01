// 第1關（平面圖＋工作價值觀）和第2關（佈告欄找老師）的互動內容
// 每一關各自獨立，樣式不會影響其他畫面。PLAY[關卡].open(完成後要做的事)
const PLAY = (() => {
const make = (css, html, run) => {
  let host, run1, finish, old = true;
  return {
    // mode：不填是正常闖關；look 看拼好的平面圖；again 改選價值觀（keep 是原本選的）
    open(f, mode, keep) {
      finish = f;
      if (!host) {
        host = document.createElement('div'); document.getElementById('pane').append(host);
        const root = host.attachShadow({ mode: 'open' });
        root.innerHTML = `<style>${css}</style>${html}`;
        run1 = run(root, x => { old = true; finish(x); }, () => { document.getElementById('play').scrollTop = 0; });
      }
      for (const h of host.parentNode.children) h.hidden = h !== host;
      if (mode) { run1[mode](keep); old = true; }
      else if (old) { run1.start(); old = false; }   // 中途回地圖再進來，會接著原本的進度
      [...host.shadowRoot.querySelectorAll('h1')].find(h => h.getClientRects().length)?.focus({ preventScroll: true });
    },
    reset() { old = true; },
  };
};
// 工作價值觀牆：編號 → 名稱（照現場卡片）
const V={1:'個人發展|與成長',2:'工作成就|與挑戰',3:'工作|多樣化',4:'工作|自主權',5:'工作|明確性',6:'工作關係',7:'工作|穩定性',8:'工作|公平性',9:'工作環境',10:'工作時間',11:'上司重視|部屬意見',12:'上司讚賞|與鼓勵',13:'薪水',14:'福利',15:'升遷',16:'出差'};
return Object.assign([
/* ==================== 第1關 ==================== */
make(`:host{display:block;line-height:1.5}:host([hidden]){display:none}
button{touch-action:manipulation}h1,h2{outline:0;word-break:keep-all;overflow-wrap:anywhere}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
h1,h2,p{margin:0;font-weight:400}
main{max-width:600px;margin:auto;padding:14px 16px 16px;display:flex;flex-direction:column;gap:9px}
.no{color:var(--hot2);font-size:16px}h1{font-size:25px;line-height:1.25}
.hint{min-height:4.5em;display:flex;align-items:center;white-space:pre-line}
.hint.tip{color:var(--hot2)}
.map{position:relative;align-self:center;width:min(100%,max(280px,calc((100dvh - 336px - var(--top))*1.09)));aspect-ratio:360/330;container-type:inline-size}
.map>svg{width:100%;height:100%;display:block}
.slot{position:absolute;width:18.4cqw;height:18.4cqw;transform:translate(-50%,-50%);border:2px dashed #b08a5c;border-radius:4cqw;background:#fffaf0d9;padding:0;cursor:pointer;font:inherit}
.slot svg{width:100%;height:100%;display:block}
.slot.can{border-color:var(--hot)}.slot.over{border-color:var(--hot);border-style:solid;background:#fbd3b4}
.slot.ok{border-color:transparent;background:none;animation:pop .4s}
.slot.ok{cursor:pointer}.slot.see{animation:none}.slot.pick{background:#fbd3b4}
@keyframes pop{0%{scale:.6}60%{scale:1.15}}
.slot.no-{animation:shake .4s}@keyframes shake{25%{translate:-6px}75%{translate:6px}}
.tray{display:grid;grid-template-columns:repeat(5,1fr);gap:7px;background:#f0dfc2;border-radius:18px;padding:8px}
.it{position:relative;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border:0;border-radius:13px;background:#fffaf0;font:inherit;font-size:14px;line-height:1.2;color:inherit;padding:5px 1px 6px;cursor:grab;display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 3px 0 #d9c39a}
.it svg{width:52px;height:52px;display:block;pointer-events:none}.it span{display:grid;place-items:center;min-height:2.4em}
.it i{position:absolute;right:-4px;top:-6px;font-style:normal;font-size:13px;line-height:20px;min-width:24px;border-radius:10px;background:var(--hot);color:#fff}
.it.sel{outline:3px solid var(--hot);outline-offset:1px}.it.used{visibility:hidden}.it.lift svg{opacity:.25}
.done{grid-column:1/-1;display:grid;place-items:center;min-height:98px;font-size:20px;color:var(--hot2)}
.done{gap:8px;align-content:center}
.wh{display:flex;align-items:center;justify-content:space-between;gap:10px}.wh svg{width:50px;height:50px;display:block;margin:3px 0 -4px}
.key{color:var(--hot2);display:inline-block}.lead{word-break:keep-all}#mine span{white-space:nowrap}#val h1:focus{outline:0}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.c{border:2px solid #f0a13c;border-radius:12px;background:#fffaf0;color:var(--ink);font:inherit;font-size:15px;line-height:1.3;min-height:64px;padding:4px 0;cursor:pointer;box-shadow:0 3px 0 #e8c58d}
.c[aria-pressed=true]{background:var(--hot);border-color:var(--hot);color:#fff;box-shadow:0 3px 0 var(--hot2)}
.cards.full .c[aria-pressed=false]{opacity:.72}
.nums{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.nums label{display:grid;justify-items:center;gap:8px;background:#f39a2b;border-radius:16px;padding:12px 8px;text-align:center}
.nums span{display:grid;place-items:center;min-height:2.7em;line-height:1.35;font-size:17px}
.nums input{width:100%;max-width:92px;height:58px;border:0;border-radius:11px;background:#fffaf0;color:var(--ink);font:inherit;font-size:28px;text-align:center}
.nums.no-{animation:shake .4s}
.msg{min-height:1.5em;text-align:center;color:var(--hot2)}
.act{display:grid;justify-items:center;gap:10px}.go:disabled{background:#d9c7ab;box-shadow:0 4px 0 #c4af8e;color:#6b5140;cursor:default}
.re{font:inherit;color:var(--ink);background:none;border:0;min-height:44px;padding:0 16px;cursor:pointer}
.mine{color:var(--hot2)}
#fly{position:fixed;left:0;top:0;z-index:15;pointer-events:none;filter:drop-shadow(0 7px 7px #40302a55)}#fly svg{width:100%;height:100%;display:block}
:focus-visible{outline:3px solid var(--hot);outline-offset:2px}
.go{font:inherit;font-size:19px;color:#fff;background:var(--hot);border:0;border-radius:99px;min-height:52px;padding:8px 40px;box-shadow:0 4px 0 var(--hot2);cursor:pointer}

/* 翻牌 */
.veil{position:fixed;inset:0;z-index:16;display:grid;place-content:center;justify-items:center;gap:20px;padding:16px;background:#40302ab8;overflow:auto}
.flip{width:min(300px,82vw);height:min(400px,62vh);min-height:330px;perspective:1100px;border-radius:22px;outline:0}
.flip>div{position:relative;width:100%;height:100%;transform-style:preserve-3d;transform:rotateY(180deg);animation:turn .75s .25s cubic-bezier(.4,.1,.3,1) backwards}
@keyframes turn{from{transform:none}}
.side{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:22px;display:grid;align-content:center;text-align:center;padding:26px 24px}
.front{background:#f39a2b;font-size:30px;line-height:1.35}.front::before{content:"";position:absolute;inset:10px;border:3px solid #fffaf0;border-radius:15px}
.back{background:#fffaf0;transform:rotateY(180deg);gap:12px}.back h2{font-size:23px;color:var(--hot2)}.back p{text-align:justify;font-size:17px;line-height:1.6}
.vb{display:flex;gap:12px;flex-wrap:wrap;justify-content:center}.vb .go{padding:8px 26px}
.go.lite{background:#fffaf0;color:var(--ink);box-shadow:0 4px 0 #d9c39a}
.sw{display:flex;align-items:center;gap:9px;width:100%;min-height:50px;padding:4px 14px;border:0;border-radius:14px;background:#ead9ba;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background .2s}
.sw[aria-checked=true]{background:#dbe6c8}.sw span{flex:1;line-height:1.3}.sw b{font-weight:400;font-size:17px;margin-right:10px}.sw small{font-size:15px;color:#6b5140;white-space:nowrap}.sw em{font-style:normal;font-size:15px}
.sw i{flex:none;width:46px;height:27px;border-radius:14px;background:#b8a58a;position:relative;transition:background .2s}.sw i::after{content:"";position:absolute;left:3px;top:3px;width:21px;height:21px;border-radius:50%;background:#fff;transition:translate .2s}
.sw[aria-checked=true] i{background:#55713f}.sw[aria-checked=true] i::after{translate:19px}
/* 剛進入價值觀牆時，卡片說明閃爍 2 次 */
.sw.hey{animation:hey .8s .3s 2}@keyframes hey{50%{background:#ffd36b;box-shadow:0 0 0 4px #f0a13c}}
/* 線索地圖 */
.find{align-self:center;justify-self:center;display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:0;background:none;color:#17606c;font:inherit;font-size:16px;cursor:pointer}.find svg{width:22px;height:22px;flex:none}
#clue{place-content:normal;place-items:center}
.sheet{display:flex;flex-direction:column;width:min(460px,100%);max-height:100%;border-radius:24px;background:#fff6e6;overflow:hidden}
.pages{flex:1;min-height:0;overflow:hidden auto;padding:16px 20px 2px}.sheet .go{flex:none;margin:8px auto 16px}
.sheet h2{font-size:23px;text-align:center}.sheet h3{margin:10px 0 5px;font-weight:400;font-size:18px;line-height:1.3;color:#2f6b3a}
.sheet ol{margin:0;padding:0;list-style:none;counter-reset:n;display:grid;gap:6px}.sheet li{counter-increment:n;position:relative;padding-left:32px;font-size:16px;line-height:1.5}
.sheet li::before{content:counter(n);position:absolute;left:0;top:2px;width:22px;height:22px;border-radius:50%;background:#c95a3c;color:#fff;font-size:14px;line-height:22px;text-align:center}
.sheet img{display:block;width:80%;margin:auto;height:auto;padding:6px;border-radius:16px;background:#fff}
.sheet .star{font-size:16px;margin-top:6px;text-align:center;color:var(--hot2);text-wrap:balance}.sheet .open{margin-top:6px;line-height:1.4;text-align:center;font-size:15px;color:#6b5140}
/* 編號提示 */
.nums em{font-style:normal;font-size:15px;line-height:1.3;min-height:1.3em}.nums label.yes{background:#a9c98a}.nums .yes input{background:#eef6e3}
@media(max-height:819px){#vp{display:none}.c{min-height:56px}.cards{gap:7px}}
@media(max-height:690px){#val{padding:10px 16px 8px;gap:6px}#val .lead{font-size:16px;line-height:1.45}#s1{gap:8px}.c{min-height:54px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`, `<main id="plan">
<div><p class="no">第1關｜探索基地</p><h1 id="ph" tabindex="-1">原來清華還有這個地方！</h1></div>
<p class="hint" id="hint" aria-live="polite"></p>
<div class="map" id="map"><svg viewBox="0 0 360 330" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">
<path d="M14 14H346V318H14Z" fill="#f3e3c6"/>
<path d="M14 90H346M14 166H346M14 242H346M97 14V318M180 14V318M263 14V318" stroke="#ead5b1" stroke-width="2"/>
<path d="M85 0H141V22H85Z" fill="#b9d49a"/><path d="M92 13q3-7 6 0M108 9q3-7 6 0M126 13q3-7 6 0" stroke="#6f944f" stroke-width="2.200" fill="none"/>
<path d="M85 14H20Q14 14 14 20V318M141 14H340Q346 14 346 20V318" fill="none" stroke="#8d6d52" stroke-width="14"/>
<path d="M85 12H20Q12 12 12 20V318M141 12H340Q348 12 348 20V318" fill="none" stroke="#a98868" stroke-width="8"/>
<path d="M85 20L104 37M141 20L122 37" stroke="#6fa0a8" stroke-width="5"/>
<text x="113" y="56" text-anchor="middle" font-size="14" fill="#6b5140">出口</text>
<g stroke="#5a3a2a" stroke-width="1.800"><g fill="#c97458"><rect x="125" y="112" width="20" height="18" rx="6"/><rect x="158" y="112" width="20" height="18" rx="6"/><rect x="191" y="112" width="20" height="18" rx="6"/><rect x="125" y="166" width="20" height="18" rx="6"/><rect x="158" y="166" width="20" height="18" rx="6"/><rect x="191" y="166" width="20" height="18" rx="6"/></g><rect x="112" y="124" width="112" height="48" rx="8" fill="#b57b4c"/></g>
<path d="M124 136H150M170 160H208" stroke="#9c663a" stroke-width="2"/><g stroke="#5a3a2a" stroke-width="1.600"><path d="M162 151h12l-2 9h-8z" fill="#fff6e6"/><circle cx="163" cy="145" r="5" fill="#f3a994"/><circle cx="173" cy="145" r="5" fill="#e9b04c"/><circle cx="168" cy="140" r="5" fill="#d9532c"/></g>
<path d="M132 238L190 300H222L286 228" fill="none" stroke="#8d6d52" stroke-width="15"/><path d="M132 236L190 298H222L286 226" fill="none" stroke="#fff6e6" stroke-width="9"/>
<g stroke="#5a3a2a" stroke-width="1.800"><rect x="24" y="238" width="40" height="52" rx="6" fill="#b9a5d6"/><rect x="24" y="238" width="40" height="12" rx="5" fill="#5f9fa3"/><rect x="31" y="256" width="17" height="13" rx="3" fill="#fff6e6"/><path d="M53 257v10M32 279h24" fill="none"/></g>
<text x="24" y="307" font-size="13" fill="#6b5140">成績單繳費機</text>
<path d="M312 318V278M301 289L312 277L323 289" fill="none" stroke="#c94f22" stroke-width="5"/><text x="312" y="268" text-anchor="middle" font-size="14" fill="#a43d17">入口</text>
</svg></div>
<div class="tray" id="tray"></div>
<button class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V11a8 8 0 0 1 16 0v11Z" fill="#27336b" stroke="#5a3a2a" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 6.500l1.300 3.200 3.200 1.300-3.200 1.300L12 15.500l-1.300-3.200L7.500 11l3.200-1.300Z" fill="#ffd25e"/></svg>還沒找到探索基地？打開線索地圖</button>
</main>
<main id="val" hidden>
<div><p class="no">第1關｜探索基地</p><div class="wh"><h1 id="vh" tabindex="-1">什麼對你最重要？</h1><span id="vp"></span></div></div>
<section id="s1" class="act" style="justify-items:stretch"><p class="lead" id="lead1">想像未來的職場生活，哪些工作條件是你最在意的？<br>從工作價值觀牆上選出 3&nbsp;個最重視的項目，<span class="key">記下卡片編號，這就是你的解鎖密碼！</span></p><button class="sw" id="sw" role="switch" aria-checked="true" aria-labelledby="swt" aria-describedby="swd"><span><b id="swt">卡片說明</b><small id="swd"></small></span><em id="swo" aria-hidden="true"></em><i></i></button><div class="cards" id="cards"></div><p class="msg" id="cnt" aria-live="polite"></p><button class="go" id="pickok" style="justify-self:center">選好了</button></section>
<section id="s2" class="act" style="justify-items:stretch" hidden><p class="lead">輸入這 3 張卡片的編號，解鎖線索字。<br>忘記了嗎？卡片在出口的左右兩側。</p><form id="f" class="act" style="justify-items:stretch"><div class="nums" id="nums"></div><p class="msg" id="msg" aria-live="polite"></p><button class="go" style="justify-self:center">解鎖</button></form><button class="re" id="re" style="justify-self:center">重新選擇</button><button class="find"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 22V11a8 8 0 0 1 16 0v11Z" fill="#27336b" stroke="#5a3a2a" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 6.500l1.300 3.200 3.200 1.300-3.200 1.300L12 15.500l-1.300-3.200L7.500 11l3.200-1.300Z" fill="#ffd25e"/></svg>線索就在探索基地，打開地圖看看</button></section>
</main>
<div class="veil" id="clue" role="dialog" aria-modal="true" aria-labelledby="qh" hidden><div class="sheet"><div class="pages">
<h2 id="qh" tabindex="-1">穿堂展板上的線索</h2>
<p class="star">找到線索中的星空門，就可以解開謎題囉！</p>
<h3>線索 No.1</h3>
<ol><li>尋找那位不說話的思考者。</li><li>與思考者道別，繼續前行，<br>尋找被三個角圍住的時間。</li><li>時間的後方，一棟有些年歲的<br>白色建築正靜靜等候著你。</li><li>走進大門，穿越星空，<br>這趟旅程的起點就藏在其中。</li></ol>
<h3>線索 No.2</h3>
<img src="img/clue-map.webp" width="1000" height="990" alt="線索地圖：從旺宏館的展板出發，旁邊有思考者雕像；三角形草地上有一座時鐘；時鐘後方的白色建築上，有一扇星空門。">
<p class="open">賈桃樂清華分館開放時間：<span style="display:inline-block">週一至週五 09:00–16:00</span></p>
</div><button class="go" id="qx">關閉線索</button></div></div>
<div class="veil" id="card" role="dialog" aria-modal="true" aria-labelledby="ch" hidden></div>`, (root, finish, top0) => {
const $=i=>root.getElementById(i),S='stroke="#5a3a2a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const face=(x,y,w=6,c='#5a3a2a')=>`<circle cx="${x-w}" cy="${y}" r="1.900" fill="${c}"/><circle cx="${x+w}" cy="${y}" r="1.900" fill="${c}"/><path d="M${x-3} ${y+2.5}q3 3.500 6 0" fill="none" stroke="${c}" stroke-width="1.800" stroke-linecap="round"/><ellipse cx="${x-w-3}" cy="${y+3.5}" rx="2.200" ry="1.400" fill="#f08a72"/><ellipse cx="${x+w+3}" cy="${y+3.5}" rx="2.200" ry="1.400" fill="#f08a72"/>`;
const card=(x,y)=>`<rect x="${x}" y="${y}" width="8" height="9" rx="2" fill="#f08a24" stroke="#5a3a2a" stroke-width="1.300"/>`;
const head=(x,y,a)=>`<circle cx="${x}" cy="${y}" r="7.500" fill="#fff" stroke="#f08a24" stroke-width="2"/>${a}<circle cx="${x-2.3}" cy="${y+1}" r="1" fill="#40302a"/><circle cx="${x+2.3}" cy="${y+1}" r="1" fill="#40302a"/>`;
// 名稱、線索、放對後的介紹、圖
const T={
ai:['AI 互動機','AI<br>互動機','有兩台，一左一右靠著牆。','AI 面試、履歷 DISC、深究九型、形象照與趣味妝容，一台就能體驗。',
`<path d="M20 54v6M44 54v6" ${S}/><rect x="14" y="47" width="36" height="10" rx="3" fill="#7b7f88" ${S}/><path d="M13 7Q32 1 51 7C55 12 49 20 49 27C49 35 55 39 54 46Q53 51 47 51H17Q11 51 10 46C9 39 15 35 15 27C15 20 9 12 13 7Z" fill="#f39a2b" ${S}/><path d="M17 11C17 18 19 22 18.500 28C18 36 14 39 14.500 44.500M47 11C47 18 45 22 45.500 28C46 36 50 39 49.500 44.500" fill="none" stroke="#fff3d6" stroke-width="2" stroke-linecap="round"/><rect x="21" y="11" width="22" height="25" rx="5" fill="#2f7fc4" ${S}/><path d="M25 16h6" stroke="#bfe3ff" stroke-width="2" stroke-linecap="round"/>${face(32,23,5,'#fff')}`],
pod:['隔音艙','隔音艙','靠著右邊的牆，和一台 AI 互動機當鄰居。','安靜不被打擾，適合練習模擬面試。',
`<path d="M44 7L55 12V53L44 58Z" fill="#35a9b3" ${S}/><rect x="8" y="6" width="37" height="52" rx="7" fill="#fff" ${S}/><rect x="14" y="12" width="25" height="40" rx="4" fill="#cfe8ee" ${S}/><path d="M18 21L25 14M18 27L31 14" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M18 52V46Q18 40 26.500 40T35 46V52Z" fill="#f3a994" ${S}/><circle cx="26.500" cy="33" r="8.500" fill="#ffe3c8" ${S}/><path d="M18 32Q19 23 27 24Q35 24 35 32Q30 30 27 28Q23 31 18 32Z" fill="#5a3a2a"/><circle cx="23.500" cy="34" r="1.300" fill="#40302a"/><circle cx="29.500" cy="34" r="1.300" fill="#40302a"/><path d="M24.500 37q2 2 4 0" fill="none" stroke="#40302a" stroke-width="1.400" stroke-linecap="round"/><path d="M41.800 28v8" stroke="#5a3a2a" stroke-width="2.200" stroke-linecap="round"/>`],
val:['工作價值觀牆','工作<br>價值觀','在出口左邊的轉角。','薪水、升遷、工作環境，你最在意哪一項？',
`<path d="M12 52v7M52 52v7M32 50v7" ${S}/><path d="M5 13L32 8V51L5 55Z" fill="#fbe9cf" ${S}/><path d="M32 8L59 13V55L32 51Z" fill="#fff6e6" ${S}/><path d="M5 13L32 8V17L5 22Z" fill="#f08a24" ${S}/><path d="M32 8L59 13V22L32 17Z" fill="#f6b061" ${S}/><circle cx="40" cy="14" r="1.300" fill="#fff"/><circle cx="46" cy="16" r="1.300" fill="#fff"/><circle cx="52" cy="17" r="1.300" fill="#fff"/>${card(9.500,26)}${card(20,24.500)}${card(36,24.500)}${card(46.500,26)}${face(32,42,7)}`],
int:['職業興趣牆','職業<br>興趣','在出口右邊，六種職業性格住在這面牆上。','做 UCAN 職業興趣探索，從六種職業性格中，找到你的特質。',
`<path d="M12 52v7M52 52v7" ${S}/><path d="M4 9L22 13V52L4 56Z" fill="#1f9aa5" ${S}/><path d="M22 13H42V52H22Z" fill="#35b4bd" ${S}/><path d="M42 13L60 9V56L42 52Z" fill="#1f9aa5" ${S}/>${head(13,24,'<path d="M8 20l1-5 3.500 2.500h1L17 15l1 5q-5-2.500-10 0Z" fill="#40302a"/>')}${head(32,24,'<path d="M27.500 20.500h9v-4h-9Z" fill="#40302a"/><path d="M29 27.500q3-2 6 0" stroke="#40302a" stroke-width="1.400" fill="none"/>')}${head(51,24,'<path d="M46 20q5-6 10 0q-5-2-10 0Z" fill="#40302a"/>')}${head(13,42,'<path d="M13 36v-4" stroke="#40302a" stroke-width="1.400"/><circle cx="13" cy="32" r="1.600" fill="#f08a24"/><rect x="9" y="40" width="8" height="5.500" rx="1.500" fill="#9fdde0"/>')}${head(32,42,'<path d="M26 43q0-8 6-8t6 8q-2-4-6-4t-6 4Z" fill="#1f9aa5"/><path d="M32 35l-4-2.500v5ZM32 35l4-2.500v5Z" fill="#f08a24"/>')}${head(51,42,'<path d="M46 40q5-6 10 0Z" fill="#c9d3d6"/>')}`],
ucan:['UCAN 職能牆','UCAN<br>職能','進門後，繞到中間那道轉折牆的內側。','測共通職能與專業職能，了解自己的能力強項，和還可以加強的地方。',
`<path d="M12 52v7M52 52v7" ${S}/><path d="M4 9L32 14V52L4 56Z" fill="#fff" ${S}/><path d="M32 14L60 9V56L32 52Z" fill="#fff" ${S}/><path d="M4 34L32 34V52L4 56Z" fill="#b9a5d6" ${S}/><path d="M32 34L60 34V56L32 52Z" fill="#94c11f" ${S}/><text x="18" y="27" text-anchor="middle" font-size="8" fill="#40302a" transform="rotate(6 18 24)">UCAN</text><circle cx="44" cy="21" r="5" fill="#dff0f3" ${S}/><path d="M48 25l4 4" stroke="#5a3a2a" stroke-width="3" stroke-linecap="round"/>${face(32,42,7)}`]};
const P=[['ai',16.5,46],['pod',83.5,30],['val',16.5,18],['int',64,18],['ai',83.5,54],['ucan',57.5,76]],TR=['ai','int','pod','ucan','val'];
const pic=k=>`<svg viewBox="0 0 64 64" aria-hidden="true">${T[k][4]}</svg>`,HOW='賈桃樂清華分館藏著許多職涯探索資源，你知道它們在哪裡嗎？\n試著將它們拖曳至正確的位置吧！';let sel=null,left,fly=null;
const say=(t,tip)=>{$('hint').textContent=t;$('hint').classList.toggle('tip',!!tip)},slots=()=>[...root.querySelectorAll('.slot')];
const rest=k=>P.filter((p,i)=>p[0]===k&&!slots()[i].classList.contains('ok')).length;
function start(){$('plan').hidden=false;$('val').hidden=true;left=P.length;say(HOW);slots().forEach(s=>s.remove());
 P.forEach(([k,x,y],i)=>{const s=document.createElement('button');s.className='slot';s.style.left=x+'%';s.style.top=y+'%';s.setAttribute('aria-label','空位 '+(i+1));s.dataset.k=k;s.onclick=()=>{if(sel&&!s.classList.contains('ok'))drop(sel,s)};$('map').append(s)});
 $('tray').innerHTML=TR.map(k=>`<button class="it" data-k="${k}">${pic(k)}<span>${T[k][1]}</span>${k==='ai'?'<i>×2</i>':''}</button>`).join('');
 pick(null);for(const b of $('tray').children)grab(b)}
function pick(b){sel=b;for(const x of $('tray').children)x.classList.toggle('sel',x===b);for(const s of slots())s.classList.toggle('can',!!b&&!s.classList.contains('ok'))}
// 點已經放好的物件，顯示功能提示
function info(s){SND.play('flip');const t=T[s.dataset.k];if(!$('tray').querySelector('.done'))pick(null);slots().forEach(q=>q.classList.toggle('pick',q===s));say(t[0]+'\n'+t[3])}
function drop(b,s){slots().forEach(q=>q.classList.remove('pick'));const k=b.dataset.k,t=T[k];pick(null);
 if(s.dataset.k!==k){s.classList.remove('no-');void s.offsetWidth;s.classList.add('no-');say('不在這裡喔！\n'+t[2],1);SND.play('no');return}
 SND.play('ok');s.classList.add('ok');s.innerHTML=pic(k);s.setAttribute('aria-label',t[0]);s.onclick=()=>info(s);left--;say(t[0]+'放好了！\n'+t[3]);
 const n=rest(k);if(!n){b.classList.add('used');b.disabled=true}else{const i=b.querySelector('i');if(i)i.remove()}
 if(!left){$('tray').innerHTML='<div class="done">解鎖賈桃樂清華分館！<button class="go" id="next">走到工作價值觀牆</button></div>';$('next').onclick=toVal}}
// 卡片背面說明（工作價值觀定義.xlsx）
const D={"1": "較重視工作時能否學以致用，期待自己所學能夠對工作有所貢獻，同時希望工作中能有一個可以發揮所長的環境與舞台，期待在工作中能夠透過更多學習成長的機會，讓能力可以不斷精進。", "2": "較重視工作中能否不斷獲得成就感，期待工作時能夠去挑戰更高難度的事情，並透過任務的達成來肯定自己的能力，對於缺乏挑戰性的事情常提不起興趣。", "3": "較重視工作內容的多樣性與否，非常期待工作內容能夠儘量豐富多變，希望能透過多樣化的工作內容得到不同的工作經驗與體驗，對於一成不變或重複性高的工作容易感到枯燥或厭倦。", "4": "較重視工作時是否有較大的工作自主權，期待擁有更多的權力去決定如何完成工作，對於工作上的事情希望能夠得到充分的授權，而非只是聽令行事。", "5": "較重視工作的明確性與否，工作時不太能忍受模糊的狀況，認為所有跟工作相關的事情都應該說清楚、講明白，這樣才能安心地工作，而且對於每件工作都期待能夠有具體的成果，不喜歡做白工的感覺。", "6": "較重視工作時同事間能否彼此互助合作，認為工作上遇到困難就應該伸出援手，期待能夠與同事間保持良好的人際關係，喜歡透過團隊合作的方式一同努力達成目標。", "7": "較重視工作的穩定性與否，非常在乎公司的營運能否保持穩定，希望能夠在安定的環境下工作，不需要經常擔心職務被任意調動或失業。", "8": "較重視工作上的付出能否得到同等回報，認為「一分耕耘，就該有一分收穫」，期望領導者或組織能夠賞罰分明，工作時很在乎跟別人比較起來是否被公平對待。", "9": "較重視公司的硬體環境設施是否舒適，期待公司能夠提供令人舒服的工作環境，工作環境不佳時容易影響心情與工作效率。", "10": "較重視工作時間的固定與否，期待工作時間能夠儘量固定，不會需要常加班或超時工作，希望工作與生活兩者之間能夠取得平衡。", "11": "較重視主管能否尊重、接納部屬的意見，工作上希望主管在做任何決策時能多參考部屬的想法，對於部屬提出的好建議，能夠適時表示認同。", "12": "較重視主管能否在部屬工作表現好時給予精神或實質上的鼓勵或獎勵，工作時相當在乎主管的肯定，希望主管能夠適時給予部屬激勵，以振奮部屬士氣，提高工作動力。", "13": "較重視公司所提供的薪水是否符合期待，期待公司提供的薪水能夠足以維持好的生活品質。", "14": "較重視公司能否提供好的福利，期待能在薪水之外獲得額外的酬賞，認為福利表示公司重視員工的程度，好的福利是必需的。", "15": "較重視公司能否提供充分的升遷管道，希望公司的升遷管道能夠始終保持暢通，期待能夠透過工作表現來獲取應得的晉升機會以及地位與權力的提升。", "16": "較重視工作性質是否需要經常出差，期待工作時出差的頻率不要太高，較不喜歡工作需要到處東奔西跑，對於必須經常出差的工作較無法接受。"};
const OR=[13,4,10,2,7,16,11,6,1,14,9,8,12,3,15,5],br=t=>t.replace('|','<br>'),nm=t=>t.replace('|','');let mine=[];
function toVal(){if(!again)mine=[];tip=false;sw();$('plan').hidden=true;$('val').hidden=false;$('vp').innerHTML=pic('val');choose();$('sw').classList.remove('hey');void $('sw').offsetWidth;$('sw').classList.add('hey');top0();$('vh').focus({preventScroll:true})}
function choose(){$('s1').hidden=false;$('s2').hidden=true;$('cards').innerHTML=OR.map(n=>`<button class="c" aria-pressed="${mine.includes(n)}">${br(V[n])}</button>`).join('');
 [...$('cards').children].forEach((b,i)=>b.onclick=()=>tip?show(OR[i],b):quick(OR[i],b));count()}
let tip=false;   // 卡片說明預設關
$('sw').onclick=()=>{tip=!tip;sw()};
function sw(){$('sw').setAttribute('aria-checked',tip);$('swd').textContent=tip?'點卡片會翻開說明':'點卡片直接選取';$('swo').textContent=tip?'開':'關'}sw();
function quick(n,b){if(mine.includes(n))mine=mine.filter(v=>v!==n);else if(mine.length<3)mine.push(n);else{$('cnt').textContent='先取消一項再換';return}b.setAttribute('aria-pressed',mine.includes(n));count()}
function show(n,b){SND.play('flip');const on=mine.includes(n),full=!on&&mine.length===3,c=$('card');
 c.innerHTML=`<div class="flip" tabindex="-1"><div><div class="side front" aria-hidden="true">${br(V[n])}</div><div class="side back"><h2 id="ch">${nm(V[n])}</h2><p>${D[n]}</p></div></div></div><div class="vb"><button class="go lite">${full?'返回':'再想想'}</button><button class="go" ${full?'disabled':''}>${on?'取消選擇':full?'已選滿 3 項':'選這一項'}</button></div>`;
 c.hidden=false;c.firstChild.focus({preventScroll:true});const[x,y]=c.querySelectorAll('.vb button'),shut=()=>{c.hidden=true;b.focus({preventScroll:true})};
 x.onclick=shut;y.onclick=()=>{mine=on?mine.filter(v=>v!==n):[...mine,n];b.setAttribute('aria-pressed',!on);count();shut()};
 c.onclick=e=>{if(e.target===c)shut()};c.onkeydown=e=>{if(e.key==='Escape')shut();if(e.key==='Tab'){e.preventDefault();(root.activeElement===y||y.disabled?x:y).focus()}}}
function count(){const n=mine.length;$('cards').classList.toggle('full',n===3);$('cnt').textContent=n===3?'選好 3 項了！':n?`已選 ${n} 項，還要 ${3-n} 項`:'請選 3 項';$('pickok').disabled=n<3}
$('pickok').onclick=()=>{if(again)return finish([...mine]);$('s1').hidden=true;$('s2').hidden=false;$('msg').textContent='';$('nums').innerHTML=mine.map(n=>`<label><span>${br(V[n])}</span><input inputmode="numeric" maxlength="2" autocomplete="off" placeholder="?" aria-label="${nm(V[n])}的編號"><em></em></label>`).join('');
 const I=[...$('nums').querySelectorAll('input')];I.forEach((x,i)=>x.oninput=()=>{x.value=x.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\D/g,'');$('msg').textContent='';x.parentNode.querySelector('em').textContent='';if(x.value.length===2){const y=I.slice(i+1).find(q=>!q.readOnly);if(y)y.focus()}});top0()};
$('re').onclick=choose;
// 完成後回來看：拼好的平面圖、改選價值觀
let again=false;const LEAD=$('lead1').innerHTML;
function look(){start();say('點一點圖上的物件，看看這裡有哪些資源。');slots().forEach((s,i)=>{const t=T[P[i][0]];s.classList.add('ok','see');s.innerHTML=pic(P[i][0]);s.setAttribute('aria-label',t[0]);s.onclick=()=>info(s)});
 $('tray').innerHTML='<div class="done">這是你拼好的探索基地<button class="go" id="seen">看完了</button></div>';$('seen').onclick=()=>finish()}
function redo(keep){again=true;mine=[...keep];$('lead1').innerHTML='想像未來的職場生活，哪些工作條件是你最在意的？<br>選出現在最重視的 3 個項目，<span class="key">這次不用再輸入編號。</span>';toVal()}
// 線索地圖：給還沒到現場的人
for(const b of root.querySelectorAll('.find'))b.onclick=()=>{const q=$('clue'),shut=()=>{q.hidden=true;b.focus({preventScroll:true})};q.hidden=false;q.querySelector('.pages').scrollTop=0;$('qh').focus({preventScroll:true});
 $('qx').onclick=shut;q.onclick=e=>{if(e.target===q)shut()};q.onkeydown=e=>{if(e.key==='Escape')shut();if(e.key==='Tab'){e.preventDefault();$('qx').focus()}}};
$('f').onsubmit=e=>{e.preventDefault();const I=[...$('nums').querySelectorAll('input')],em=I.find(x=>!x.value);if(em){$('msg').textContent='3 個編號都要填喔！';em.focus();return}
 let bad=0,first;I.forEach((x,i)=>{const v=+x.value,d=mine[i]-v,em=x.parentNode.querySelector('em'),a=Math.abs(d);if(!d){x.readOnly=true;x.parentNode.classList.add('yes');em.textContent='答對了！';return}
  bad++;first??=x;em.textContent=v<1||v>16?'編號是 1 到 16':(d>0?'再大':'再小')+(a>5?'很多':a>2?'一些':'一點點')});
 if(bad){SND.play('no');$('nums').classList.remove('no-');void $('nums').offsetWidth;$('nums').classList.add('no-');$('msg').textContent=bad===3?'都還差一點，再看看牆上的卡片吧！':`對了 ${3-bad} 個！剩下 ${bad} 個再找找看`;first.focus();first.select();return}
 root.activeElement?.blur();finish([...mine])};
function grab(b){const k=b.dataset.k;let x,y,mv=false,on=false,sz,up;
 const mid=e=>[e.clientX,e.clientY-up],at=e=>{const[a,c]=mid(e);let best=null,d=sz*.75;for(const s of slots()){if(s.classList.contains('ok'))continue;const q=s.getBoundingClientRect(),h=Math.hypot(q.x+q.width/2-a,q.y+q.height/2-c);if(h<d){d=h;best=s}}return best};
 const end=()=>{on=false;if(fly){fly.remove();fly=null}b.classList.remove('lift');for(const s of slots())s.classList.remove('over')};
 b.onpointerdown=e=>{if(b.disabled||e.button||fly)return;on=true;mv=false;x=e.clientX;y=e.clientY;up=e.pointerType==='touch'?26:0;b.setPointerCapture(e.pointerId)};
 b.onpointermove=e=>{if(!on)return;if(!mv){if(Math.hypot(e.clientX-x,e.clientY-y)<6)return;mv=true;pick(null);say(T[k][2],1);b.classList.add('lift');sz=slots()[0].getBoundingClientRect().width;fly=document.createElement('div');fly.id='fly';fly.innerHTML=pic(k);fly.style.width=fly.style.height=sz*1.12+'px';root.append(fly)}
  const[a,c]=mid(e);fly.style.transform=`translate(${a-sz*.56}px,${c-sz*.56}px)`;const t=at(e);for(const s of slots())s.classList.toggle('over',s===t)};
 b.onpointerup=e=>{if(!on)return;const t=mv&&at(e);end();if(t)drop(b,t)};b.onpointercancel=end;
 b.onclick=()=>{if(mv){mv=false;return}if(b.disabled)return;const s=sel===b?null:b;pick(s);s?say(T[k][2],1):say(HOW)}}
return { start: () => { again=false; $('lead1').innerHTML=LEAD; start(); }, look, again: redo };
}),
/* ==================== 第2關 ==================== */
make(`:host{display:block;line-height:1.5}:host([hidden]){display:none}
button{touch-action:manipulation}h1,h2{outline:0;word-break:keep-all;overflow-wrap:anywhere}
*{box-sizing:border-box;min-width:0}[hidden]{display:none!important}
h1,h2,p{margin:0;font-weight:400}
main{max-width:600px;margin:auto;padding:14px 16px 16px;display:flex;flex-direction:column;gap:9px}
.no{color:var(--hot2);font-size:16px}h1{font-size:25px;line-height:1.25}
.go{font:inherit;font-size:19px;color:#fff;background:var(--hot);border:0;border-radius:99px;min-height:52px;padding:8px 40px;box-shadow:0 4px 0 var(--hot2);cursor:pointer}
.go:disabled{background:#d9c7ab;color:#6b5140}.re{font:inherit;color:var(--ink);background:none;border:0;min-height:44px;padding:0 16px;cursor:pointer}
.lead{text-wrap:pretty}
.it svg,.ph svg,#fly svg{border-radius:18%}
.board{position:relative;background:#d9a86c;border:7px solid #8d6346;border-radius:18px;padding:9px;display:grid;grid-template-columns:1fr 1fr;gap:9px;box-shadow:0 5px 0 #6f4c34}
.slot{position:relative;height:clamp(92px,calc((100dvh - 422px - var(--top))/2),128px);border:0;border-radius:6px;background:#fffdf6;color:var(--ink);font:inherit;padding:10px 6px 6px 7px;display:flex;gap:7px;align-items:center;text-align:left;cursor:pointer;box-shadow:0 3px 0 #a87a48}
.slot::before{content:"";position:absolute;left:50%;top:-5px;width:14px;height:14px;margin-left:-7px;border-radius:50%;background:#d9532c;box-shadow:inset -2px -2px 0 #a43d17}
.slot .ph{flex:1 1 0;max-width:84px;aspect-ratio:4/5;max-height:100%;border:2px dashed #cdb58c;border-radius:9px;background:#fdf3df;display:grid;place-items:center;overflow:hidden}.slot svg{width:100%;height:auto;aspect-ratio:1;display:block}.ph b{font-weight:400;font-size:24px;color:#a87a48}
.cv{flex:none;display:grid;gap:3px;line-height:1.3}.cv i{font-style:normal;font-size:14px;white-space:nowrap}.cv b{font-weight:400;font-size:16px;color:#4b6636;white-space:nowrap}
.slot.on .ph{border:0;background:none}.slot.over{background:#fbd3b4}.slot.can .ph{border-color:var(--hot)}
.slot.ok{background:#e4edd3;cursor:default}.slot.bad{animation:shake .4s}@keyframes shake{25%{translate:-6px}75%{translate:6px}}
.story{background:#fff;border-radius:16px;padding:10px 16px;min-height:4.5em;display:grid;align-content:center;font-size:17px;text-wrap:pretty}.story b{font-weight:400;color:var(--hot2)}
.tray{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;background:#f0dfc2;border-radius:18px;padding:8px;min-height:106px}
.it{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;border:0;border-radius:13px;background:#fffaf0;font:inherit;color:inherit;padding:6px 2px;cursor:grab;display:grid;justify-items:center;align-content:center;box-shadow:0 3px 0 #d9c39a}
.it svg{width:68px;height:68px;pointer-events:none}.it.sel{outline:3px solid var(--hot);outline-offset:1px}.it.used{visibility:hidden}.it.lift svg{opacity:.25}
.tray .fin{grid-column:1/-1;display:grid;place-items:center;align-content:center;gap:6px}
#fly{position:fixed;left:0;top:0;z-index:15;pointer-events:none;width:84px;height:84px;filter:drop-shadow(0 7px 7px #40302a55)}#fly svg{width:100%;height:100%}
:focus-visible{outline:3px solid var(--hot);outline-offset:2px}

@media(max-height:690px){main{gap:7px;padding-top:10px}.lead{font-size:16px;line-height:1.45}h1{font-size:23px}.board{padding:8px;gap:8px;border-width:6px}.story{font-size:16px;padding:7px 14px;min-height:4.2em;line-height:1.4}.tray{min-height:98px;padding:7px}.it svg{width:64px;height:64px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`, `<main>
<div><p class="no">第2關｜方向之境</p><h1 id="ph" tabindex="-1">方向感不好？找個人聊聊！</h1></div>
<p class="lead">你順著線索來到 3 樓的職涯諮詢室。門外佈告欄上的四位老師，各有拿手的專長。看看照片，把他們放到對應的專長旁邊吧！</p>
<div class="board" id="board"></div>
<p class="story" id="story" aria-live="polite"></p>
<div class="tray" id="tray"></div>
</main>`, (root, finish, top0) => {
const $=i=>root.getElementById(i),S='stroke="#5a3a2a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
const face=(x,y,w=6)=>`<circle cx="${x-w}" cy="${y}" r="1.900" fill="#5a3a2a"/><circle cx="${x+w}" cy="${y}" r="1.900" fill="#5a3a2a"/><path d="M${x-3} ${y+2.5}q3 3.500 6 0" fill="none" stroke="#5a3a2a" stroke-width="1.800" stroke-linecap="round"/><ellipse cx="${x-w-3}" cy="${y+3.500}" rx="2.200" ry="1.400" fill="#f08a72"/><ellipse cx="${x+w+3}" cy="${y+3.500}" rx="2.200" ry="1.400" fill="#f08a72"/>`;
// 佈告欄上的位置（暫定）：左上、右上、左下、右下。老師換位置時只要改這一行
const POS=['lee','lan','chang','kimmy'];
// 專長、老師、職稱、提示用的小物件
const T={
lee:[['生涯卡片探索','職涯測驗解析','深度了解自己'],'李宜芳','老師',`<rect x="8" y="14" width="26" height="36" rx="5" fill="#6fb3b8" ${S} transform="rotate(-12 21 32)"/><rect x="28" y="12" width="28" height="40" rx="5" fill="#fff6e6" ${S} transform="rotate(8 42 32)"/><path d="M42 23l3 6 6.500 1-4.700 4.600 1.100 6.400-5.900-3-5.900 3 1.100-6.400L32.500 30l6.500-1Z" fill="#f0b93f" ${S}/>`],
lan:[['釐清職涯方向','升學就業規劃','專業教練引導'],'藍如瑛','老師',`<path d="M32 8V59" stroke="#5a3a2a" stroke-width="6" stroke-linecap="round"/><path d="M12 12H46L55 20L46 28H12Z" fill="#f0b93f" ${S}/><path d="M52 32H20L11 40L20 48H52Z" fill="#8fb573" ${S}/>`],
chang:[['中英履歷撰寫','實戰模擬面試','產業市場分析'],'常國強','顧問',`<path d="M13 5H41L52 16V59H13Z" fill="#fff" ${S}/><path d="M41 5V16H52" fill="#e6d6b8" ${S}/><circle cx="24" cy="21" r="5.500" fill="#e58a78" ${S}/><path d="M34 24h11M20 35h25M20 43h25M20 51h16" stroke="#5a3a2a" stroke-width="3" stroke-linecap="round"/>`],
kimmy:[['科技業人資','企業招募觀點','找到職場定位'],'Kimmy','經理',`<path d="M42 42L56 56" stroke="#5a3a2a" stroke-width="9" stroke-linecap="round"/><circle cx="27" cy="27" r="20" fill="#d9eef0" ${S}/><circle cx="27" cy="21" r="6" fill="#5a3a2a"/><path d="M15 38Q17 29 27 29T39 38Q34 43 27 43T15 38Z" fill="#5a3a2a"/>`]};
// 老師的 Q 版人像：依諮詢海報上的髮型、眼鏡和衣服簡化
const L='stroke="#4a3027" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"',SK='#ffe1c6';
const bust=c=>`<path d="M9 66Q9 49 25 47H39Q55 49 55 66Z" fill="${c}" ${L}/>`,neck=`<path d="M27.500 40H36.500V48Q32 53 27.500 48Z" fill="#f7cfae" ${L}/>`;
const head=`<path d="M17 27Q17 13 32 13T47 27Q47 43 32 43T17 27Z" fill="${SK}" ${L}/>`;
const look=(y=30)=>`<ellipse cx="25.500" cy="${y}" rx="1.700" ry="2.100" fill="#3b2620"/><ellipse cx="38.500" cy="${y}" rx="1.700" ry="2.100" fill="#3b2620"/><ellipse cx="21" cy="${y+5}" rx="2.900" ry="1.800" fill="#ff9f8e"/><ellipse cx="43" cy="${y+5}" rx="2.900" ry="1.800" fill="#ff9f8e"/><path d="M28.500 ${y+5}q3.500 4 7 0" fill="none" ${L}/>`;
const M={
lee:['#a9dcd3',`<path d="M32 5Q12 5 12 25Q12 32 8 37Q11 41 8 46Q11 53 20 52H44Q53 53 56 46Q53 41 56 37Q52 32 52 25Q52 5 32 5Z" fill="#8c4a42" ${L}/>${bust('#fff0d6')}${neck}<path d="M27 47L32 58L37 47L34 50H30Z" fill="#6cb7c4" ${L}/><path d="M25 47L31 64M39 47L33 64" fill="none" ${L}/>${head}<path d="M16 30Q14 9 33 9Q50 9 48 30Q46 20 36 14Q28 22 16 30Z" fill="#8c4a42" ${L}/><path d="M22 14Q26 11 31 11" fill="none" stroke="#c07a6c" stroke-width="2" stroke-linecap="round"/>${look()}<g fill="none" stroke="#8a4fa3" stroke-width="1.900"><rect x="19.500" y="26" width="11" height="8" rx="3.200"/><rect x="33.500" y="26" width="11" height="8" rx="3.200"/><path d="M30.500 29h3"/></g>`],
lan:['#ff9d85',`<path d="M32 5Q11 5 11 26Q11 38 18 41H46Q53 38 53 26Q53 5 32 5Z" fill="#3f3338" ${L}/>${bust('#ffffff')}${neck}<path d="M25 47L32 61L39 47" fill="none" stroke="#3f3338" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>${head}<path d="M16 31Q12 9 32 8Q52 9 48 31Q46 25 43 18Q33 25 18 24Q17 27 16 31Z" fill="#3f3338" ${L}/><path d="M22 14Q27 10.500 33 11.500" fill="none" stroke="#8b7780" stroke-width="2" stroke-linecap="round"/>${look(31)}`],
chang:['#9fd0f2',`${bust('#8fa574')}${neck}<path d="M26 46L22 52L32 56L42 52L38 46L32 52Z" fill="#a9bd8c" ${L}/><path d="M32 56V65" ${L}/><circle cx="35" cy="60.500" r="1.100" fill="#fff"/><circle cx="16.500" cy="30" r="3.500" fill="${SK}" ${L}/><circle cx="47.500" cy="30" r="3.500" fill="${SK}" ${L}/>${head}<path d="M16 26Q12 15 19 11L20 6L26 8L31 3L35 7L41 4L43 9L48 11Q52 17 48 26Q46 19 42 17Q36 20 31 17Q24 21 20 18Q17 21 16 26Z" fill="#443a38" ${L}/>${look()}<g fill="none" stroke="#2f2a2c" stroke-width="2"><rect x="19.500" y="26" width="11" height="8" rx="1.800"/><rect x="33.500" y="26" width="11" height="8" rx="1.800"/><path d="M30.500 29h3"/></g>`],
kimmy:['#ffd75e',`${bust('#4c4650')}${neck}<path d="M25 47L32 61L39 47Q32 53 25 47Z" fill="${SK}" ${L}/><circle cx="47.500" cy="31" r="3.300" fill="${SK}" ${L}/>${head}<path d="M47 25Q50 13 42 8Q32 2 22 7Q12 9 13 18Q7 22 11 28Q8 34 14 37Q20 37 19 30Q23 27 22 21Q30 23 36 17Q43 18 47 25Z" fill="#9a6440" ${L}/><path d="M20 13Q25 9 31 10M14 24Q16 21 19 21" fill="none" stroke="#d29a6c" stroke-width="2" stroke-linecap="round"/>${look()}<g fill="none" stroke="#7f9aa8" stroke-width="1.900"><circle cx="25.500" cy="30" r="5.300"/><circle cx="38.500" cy="30" r="5.300"/><path d="M30.800 29.500h2.400"/></g>`]};
const TR=['chang','kimmy','lee','lan'],WHERE=['左上','右上','左下','右下'],HOW='他們是哪幾位老師？<br>對照佈告欄的照片，拖到專長旁邊。';
const pic=k=>`<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="${M[k][0]}"/>${M[k][1]}${hint?`<circle cx="50" cy="50" r="13" fill="#fffaf0"/><svg x="40" y="40" width="20" height="20" viewBox="0 0 64 64">${T[k][3]}</svg>`:''}</svg>`,shade='<b aria-hidden="true">？</b>';
let hint=false;let at,okd,sel,fly=null;const slots=()=>[...$('board').children],say=t=>$('story').innerHTML=t,tell=()=>say(hint?'看看帶著什麼東西，和哪一項專長有關？':'這是誰呢？找找佈告欄上的照片。');
function start(){hint=false;at=[null,null,null,null];okd=[false,false,false,false];sel=null;$('board').innerHTML=WHERE.map(()=>'<button class="slot"></button>').join('');slots().forEach((s,i)=>s.onclick=()=>tap(i));say(HOW);draw()}
function draw(){slots().forEach((s,i)=>{const k=at[i];s.className='slot'+(k?' on':'')+(okd[i]?' ok':'')+(sel&&!okd[i]?' can':'');const v=T[POS[i]];s.innerHTML=`<span class="ph">${k?pic(k):shade}</span><span class="cv">${okd[i]?`<b>${v[1]}${v[1]==='Kimmy'?' ':''}${v[2]}</b>`:''}${v[0].map(t=>`<i>${t}</i>`).join('')}</span>`;s.setAttribute('aria-label',WHERE[i]+'專長：'+T[POS[i]][0].join('、')+(k?'，已放人像 '+(TR.indexOf(k)+1):''))});
 if(at.every(Boolean)){const all=okd.every(Boolean);$('tray').innerHTML=`<div class="fin"><button class="go" id="chk">${all?'繼續':'對答案'}</button></div>`;$('chk').onclick=all?()=>finish():check}
 else{$('tray').innerHTML=TR.map(k=>`<button class="it${at.includes(k)?' used':''}${sel===k?' sel':''}" data-k="${k}" aria-label="人像 ${TR.indexOf(k)+1}" ${at.includes(k)?'disabled':''}>${pic(k)}</button>`).join('');for(const b of $('tray').children)grab(b)}}
function put(k,i){if(okd[i])return;SND.play('flip');at[i]=k;sel=null;tell();draw();if(at.every(Boolean))say('四位都放好了，想換位置就點一下佈告欄上的人像。')}
function tap(i){if(okd[i])return;if(sel){put(sel,i);return}if(at[i]){const k=at[i];at[i]=null;sel=k;tell();draw()}}
function check(){const bad=[];at.forEach((k,i)=>{if(k===POS[i])okd[i]=true;else{at[i]=null;bad.push(i)}});if(bad.length)hint=true;draw();const n=4-bad.length;
 SND.play(bad.length?'no':'ok');if(bad.length){bad.forEach(i=>slots()[i].classList.add('bad'));say(n?`找到 ${n} 位老師了！剩下的給你一點提示，看看他們帶著什麼東西。`:'還沒找到喔！給你一點提示，看看他們帶著什麼東西。')}
 else say('四位老師都找到了！下次有疑惑，就知道可以找誰聊聊。')}
function grab(b){const k=b.dataset.k;let x,y,mv=false,on=false,up;
 const hit=e=>slots().findIndex((s,i)=>{const q=s.getBoundingClientRect(),X=e.clientX,Y=e.clientY-up;return!okd[i]&&X>q.left-5&&X<q.right+5&&Y>q.top-5&&Y<q.bottom+5});
 const end=()=>{on=false;if(fly){fly.remove();fly=null}b.classList.remove('lift');for(const s of slots())s.classList.remove('over')};
 b.onpointerdown=e=>{if(b.disabled||e.button||fly)return;on=true;mv=false;x=e.clientX;y=e.clientY;up=e.pointerType==='touch'?30:0;b.setPointerCapture(e.pointerId);tell()};
 b.onpointermove=e=>{if(!on)return;if(!mv){if(Math.hypot(e.clientX-x,e.clientY-y)<6)return;mv=true;b.classList.add('lift');fly=document.createElement('div');fly.id='fly';fly.innerHTML=pic(k);root.append(fly)}
  fly.style.transform=`translate(${e.clientX-42}px,${e.clientY-up-42}px)`;const t=hit(e);slots().forEach((s,i)=>s.classList.toggle('over',i===t))};
 b.onpointerup=e=>{if(!on)return;const t=mv?hit(e):-1;end();if(t>=0)put(k,t)};b.onpointercancel=end;
 b.onclick=()=>{if(mv){mv=false;return}if(b.disabled)return;sel=sel===k?null:k;tell();draw()}}
return { start };
}),
], { values: V });
})();
