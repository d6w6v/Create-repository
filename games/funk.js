// Funk — tiny WebAudio groove box. Every sound is synthesized; no samples.
const Funk = (() => {
  let ac, out, noise;
  const CH = { m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], maj7: [0, 4, 7, 11], 9: [0, 4, 7, 10, 14] };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function init() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const comp = ac.createDynamicsCompressor();
      out = ac.createGain(); out.gain.value = 0.85;
      out.connect(comp); comp.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  const now = () => (ac ? ac.currentTime : 0);

  function amp(t, peak, a, d) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    g.connect(out);
    return g;
  }
  function tone(type, f, t, dur, dest, detune) {
    const o = ac.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function hiss(t, dur, type, f, q, dest) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const flt = ac.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q || 0.7;
    s.connect(flt); flt.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }

  const V = {
    kick(t) {
      const o = tone('sine', 150, t, 0.3, amp(t, 1, 0.002, 0.28));
      o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    },
    snare(t) {
      hiss(t, 0.2, 'highpass', 1400, 0.7, amp(t, 0.5, 0.001, 0.17));
      tone('triangle', 190, t, 0.1, amp(t, 0.35, 0.001, 0.09));
    },
    hat(t, open) { hiss(t, open ? 0.3 : 0.05, 'highpass', 7500, 0.7, amp(t, open ? 0.2 : 0.16, 0.001, open ? 0.24 : 0.04)); },
    clap(t) { for (let i = 0; i < 3; i++) hiss(t + i * 0.012, 0.12, 'bandpass', 1300, 1.2, amp(t + i * 0.012, 0.4, 0.001, i === 2 ? 0.14 : 0.02)); },
    cow(t) {
      const g = amp(t, 0.16, 0.001, 0.18);
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.connect(g);
      tone('square', 545, t, 0.2, f); tone('square', 812, t, 0.2, f);
    },
    bass(t, m, dur) {
      const g = amp(t, 0.5, 0.004, dur);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 7;
      f.frequency.setValueAtTime(1500, t); f.frequency.exponentialRampToValueAtTime(160, t + Math.min(dur, 0.22));
      f.connect(g);
      tone('sawtooth', hz(m), t, dur, f); tone('square', hz(m), t, dur, f, -8);
    },
    stab(t, ms, dur, type) {
      const g = amp(t, 0.1, 0.005, dur);
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; f.connect(g);
      ms.forEach((m, i) => tone(type || 'sawtooth', hz(m), t, dur, f, i % 2 ? 9 : -9));
    },
    lead(t, m, dur) {
      const g = amp(t, 0.11, 0.03, dur);
      const o = tone('sine', hz(m) * 0.94, t, dur, g);
      o.frequency.exponentialRampToValueAtTime(hz(m), t + 0.07);
      tone('triangle', hz(m), t, dur, g, 6);
    },
    blip(t, m, vol) { tone('square', hz(m), t, 0.12, amp(t, vol || 0.14, 0.002, 0.11)); }
  };

  // def: {bpm, swing, len(bars), prog:[root midi], chords:[type], k,s,h,c,o: [16-char patterns], bass:["0 . 12 ..."], stab:[pattern], stabType, lead:[tokens]}
  function Song(def) {
    const beat = 60 / def.bpm, step = beat / 4;
    let t0 = 0, next = 0, timer = null;
    const pick = (arr, bar) => (arr ? arr[bar % arr.length] : null);
    const toks = s => (s ? s.split(' ') : null);
    const self = {
      def, beatDur: beat, stepDur: step, barDur: beat * 4, onStep: null,
      stepTime: n => n * step + (n % 2 ? (def.swing || 0) * step : 0),
      time: () => now() - t0,
      start() {
        init(); t0 = now() + 0.25; next = 0;
        timer = setInterval(tick, 25); tick();
      },
      stop() { clearInterval(timer); timer = null; }
    };
    function tick() {
      while (self.stepTime(next) < self.time() + 0.14) {
        if (next < def.len * 16) play(next, t0 + self.stepTime(next));
        next++;
      }
    }
    function play(n, t) {
      const bar = Math.floor(n / 16), i = n % 16;
      const root = pick(def.prog, bar), last = bar >= def.len - 1;
      const on = (p, ch) => { const s = pick(p, bar); return s && s[i] === (ch || 'x'); };
      if (on(def.k)) V.kick(t);
      if (on(def.s)) V.snare(t);
      if (on(def.c)) V.clap(t);
      if (on(def.o)) V.cow(t);
      if (on(def.h)) V.hat(t, false); else if (on(def.h, 'o')) V.hat(t, true);
      const b = toks(pick(def.bass, bar));
      if (b && b[i] !== '.' && !(last && i > 0)) V.bass(t, root + +b[i], last ? beat * 2 : step * 1.6);
      if (on(def.stab) || (last && i === 0)) {
        const ch = CH[pick(def.chords, bar) || 'm7'];
        V.stab(t, ch.map(x => root + 24 + x), last ? beat * 3 : step * 2.2, def.stabType);
      }
      const l = toks(pick(def.lead, bar));
      if (l && l[i] !== '.' && !last) V.lead(t, root + 36 + +l[i], step * 3.5);
      if (self.onStep) self.onStep(n, t);
    }
    return self;
  }

  return { init, now, Song, V };
})();
