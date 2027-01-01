// 背景音樂「繪本散步」：用程式產生的原創短曲，循環播放，沒有音檔
const createMusic = (() => {
  const BPM = 124, VOLUME = .06, BARS = 16;   // 速度、音量、小節數
  const N = {}; 'C C# D D# E F F# G G# A A# B'.split(' ').forEach((n, i) => { for (let o = 2; o < 8; o++) N[n + o] = 440 * 2 ** ((i - 9) / 12 + o - 4); });
  const CH = { C: 'C3 G3 E4 G4', G: 'G2 D3 B3 G4', F: 'F2 C3 A3 F4', Am: 'A2 E3 C4 A4' };
  // 每小節八個八分音符，- 是休止或延續
  const TUNE = ['E5 - G5 - A5 G5 E5 -', 'F5 - A5 - C6 A5 F5 -', 'E5 - G5 - E5 D5 C5 -', 'D5 - - - G4 - - -', 'E5 - G5 - A5 G5 E5 -', 'A5 - C6 - A5 G5 F5 -', 'D5 - E5 F5 - D5 B4 -', 'C5 - - - - - - -',
    'C6 - B5 A5 - E5 - -', 'A5 - G5 F5 - C5 - -', 'G5 - E5 - G5 - C6 -', 'B5 - A5 - G5 - - -', 'E5 - G5 - A5 G5 E5 -', 'F5 - A5 - G5 F5 E5 -', 'D5 - G5 - F5 D5 B4 -', 'C5 - - - - - - -'];
  const CHORDS = 'C F C G C F G C Am F C G C F G C'.split(' '), beat = 60 / BPM;
  let at = 0;   // 停下時播到第幾小節，下次從這裡接著播
  return c => {
    let now = null;
    const duck = c.createGain(), vol = c.createGain(); vol.gain.value = VOLUME; duck.connect(vol).connect(c.destination);
    // 一點點空間感
    const len = Math.floor(c.sampleRate * 1.6), echo = c.createBuffer(2, len, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = echo.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    const lp = c.createBiquadFilter(), rev = c.createConvolver(), wet = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 4200; rev.buffer = echo; wet.gain.value = .22;
    lp.connect(duck); lp.connect(rev).connect(wet).connect(duck);
    function tone(o, t, f, d, v, type = 'sine', a = .005) {
      const s = c.createOscillator(), g = c.createGain(); s.type = type; s.frequency.value = f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.gain.setValueAtTime(0, t + d + .005);
      s.connect(g).connect(o); s.start(t); s.stop(t + d + .02);
    }
    const wood = (o, t, f, v) => { tone(o, t, f, .5, v); tone(o, t, f * 3.93, .07, v * .18); };
    const pluck = (o, t, f, v) => { tone(o, t, f, .9, v, 'triangle', .004); tone(o, t, f * 2, .45, v * .3); tone(o, t, f * 3, .25, v * .12); };
    function bar(o, i, t) {
      TUNE[i].split(' ').forEach((n, k) => { if (n !== '-') wood(o, t + (k / 2 + (k % 2 ? .07 : 0)) * beat, N[n], k % 4 ? .15 : .19); });
      const h = CH[CHORDS[i]].split(' ').map(n => N[n]);
      pluck(o, t, h[0], .17); pluck(o, t + 2 * beat, h[1], .12);
      for (const q of [1, 3]) { pluck(o, t + q * beat, h[2], .065); pluck(o, t + q * beat, h[3], .055); }
    }
    return {
      get on() { return !!now; },
      play() {
        if (now) return;
        const g = c.createGain(), me = now = { g, bars: [] }; g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(2.6, c.currentTime + (at ? 2.5 : 1.2)); g.connect(lp);
        let i = at, next = c.currentTime + .15;
        // 一次只先排一小節，播到最後自動接回開頭
        const tick = () => { if (now !== me) return; if (next < c.currentTime) next = c.currentTime + .1;
          while (next - c.currentTime < 1.5) { bar(g, i, next); me.bars.push([next, i]); if (me.bars.length > 4) me.bars.shift(); i = (i + 1) % BARS; next += 4 * beat; } me.timer = setTimeout(tick, 300); };
        tick();
      },
      stop() { if (!now) return; const g = now.g; for (const [t, i] of now.bars) if (t <= c.currentTime) at = i; clearTimeout(now.timer); now = null; g.gain.cancelScheduledValues(c.currentTime); g.gain.setTargetAtTime(0, c.currentTime, .15); setTimeout(() => g.disconnect(), 900); },
      // 夥伴登場、大門打開時先變小聲
      dip() { const g = duck.gain, t = c.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.35, t, .08); g.setTargetAtTime(1, t + 1.3, .5); },
    };
  };
})();
