// Host: menu, pixel canvas, loop, input, scoring. Games register themselves in GAMES.
// The canvas is rendered at a low logical resolution and scaled up with hard pixels.
const GAMES = [];
const C = { bg: '#170b2b', deep: '#0d0618', ink: '#fff1d6', hot: '#ff3d81', gold: '#ffc93c', cyan: '#2de2e6', lime: '#a6ff5c', violet: '#8a5cff', dim: '#7d6a9c' };
const FONT = '"Press Start 2P", monospace';

const Px = {
  // Build a sprite canvas from rows of palette characters ('.' = transparent).
  spr(pal, rows) {
    const c = document.createElement('canvas'); c.width = rows[0].length; c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
    return c;
  },
  draw(g, s, x, y, scale, flip) {
    const k = scale || 1, w = s.width * k, h = s.height * k;
    x = Math.round(x); y = Math.round(y);
    if (flip) { g.save(); g.translate(x + w, y); g.scale(-1, 1); g.drawImage(s, 0, 0, w, h); g.restore(); }
    else g.drawImage(s, x, y, w, h);
  },
  rect(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
  text(g, s, x, y, col, align, size) {
    g.font = `${size || 8}px ${FONT}`; g.textAlign = align || 'center'; g.textBaseline = 'top';
    x = Math.round(x); y = Math.round(y);
    g.fillStyle = C.deep; g.fillText(s, x + 1, y + 1);
    g.fillStyle = col; g.fillText(s, x, y);
  },
  hash: n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); },
  // The dancer everyone shares: hi-top fade, jacket, kicks. 10x14.
  BODY: [
    ['...hhhh...', '...hhhh...', '...ssss...', '...ssks...', '...ssss...', '..jjjjjj..', '.jjjjjjjj.', '.sjjggjjs.', '..jjjjjj..', '..pppppp..', '..ppp.ppp.', '.ppp...pp.', '.pp....pp.', '.ww....ww.'],
    ['...hhhh...', '...hhhh...', '...ssss...', '...ssks...', '...ssss...', '..jjjjjj..', '.jjjjjjjj.', '.sjjggjjs.', '..jjjjjj..', '..pppppp..', '...pppp...', '...pppp...', '..pp.pp...', '..ww.ww...'],
    ['...hhhh...', '...hhhh...', 's..ssss..s', 'j..ssks..j', '.j.ssss.j.', '..jjjjjj..', '..jjjjjj..', '..jjggjj..', '..jjjjjj..', '..pppppp..', '.ppp..ppp.', '.pp....pp.', '.ww....ww.', '..........']
  ],
  crew(hair, skin, jacket, pants) {
    const pal = { h: hair, s: skin, k: '#0d0618', j: jacket, g: C.gold, p: pants, w: '#ffffff' };
    return Px.BODY.map(rows => Px.spr(pal, rows));
  }
};

(() => {
  const $ = s => document.querySelector(s);
  const cv = $('#cv'), g = cv.getContext('2d');
  const WIN = 0.16, PTS = { PERFECT: 100, GREAT: 70, GOOD: 40, MISS: 0 };
  const JCOL = { PERFECT: C.gold, GREAT: C.cyan, GOOD: C.lime, MISS: C.hot };
  let game = null, H = null, raf = 0, last = 0;
  const touches = new Map();

  function best(id, v) {
    try {
      const k = 'groove-arcade-' + id, old = +localStorage.getItem(k) || 0;
      if (v > old) localStorage.setItem(k, v);
      return Math.max(old, v || 0);
    } catch (e) { return v || 0; }
  }

  function host(gm) {
    const song = Funk.Song(gm.song);
    const h = {
      song, W: 0, Hh: 0, top: 12, bot: 0, t: -1, beat: 0, pulse: 0, score: 0, combo: 0, maxCombo: 0, done: false,
      n: { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 }, tracks: [], held: [], press: [], j: null,
      pad: { x: 0, y: 0, w: 0, h: 0 }, ptr: { x: 0, y: 0, on: false, touch: false },
      at: (bar, step) => song.stepTime(bar * 16 + (step || 0)),
      track(notes) { const tr = { notes: notes.sort((a, b) => a.t - b.t) }; h.tracks.push(tr); return tr; },
      hit(tr, lane) {
        let n = null;
        for (const c of tr.notes) {
          if (c.done) continue;
          if (c.t - h.t > WIN) break;
          if (Math.abs(c.t - h.t) <= WIN && c.lane === lane) { n = c; break; }
        }
        if (!n) return null;
        n.done = true;
        const d = Math.abs(n.t - h.t);
        return h.judge(d < 0.055 ? 'PERFECT' : d < 0.105 ? 'GREAT' : 'GOOD', n);
      },
      judge(j, note) {
        h.n[j]++;
        if (j === 'MISS') h.combo = 0;
        else { h.combo++; h.maxCombo = Math.max(h.maxCombo, h.combo); h.score += Math.round(PTS[j] * (1 + Math.min(h.combo, 50) / 50)); }
        if (note) note.j = j;
        h.say(j, JCOL[j]);
        if (gm.onJudge) gm.onJudge(j, note, h);
        return j;
      },
      say(text, col) { h.j = { text, col, at: performance.now() }; },
      end() { h.done = true; }
    };
    return h;
  }

  function resize() {
    if (!H) return;
    const r = cv.getBoundingClientRect();
    const k = Math.max(2, Math.round(Math.min(r.width, r.height) / 190));
    cv.width = Math.ceil(r.width / k); cv.height = Math.ceil(r.height / k);
    H.W = cv.width; H.Hh = cv.height; H.top = Math.ceil(46 / k);
    const n = game.pad.length, w = Math.min(H.W - 8, 160);
    H.pad = { x: Math.round((H.W - w) / 2), w, h: 24, y: H.Hh - 28 };
    H.bot = n ? H.pad.y - 4 : H.Hh;
    if (game.layout) game.layout(H);
  }

  function start(gm) {
    Funk.init();
    $('#menu').hidden = true; $('#result').hidden = true; $('#play').hidden = false;
    game = gm; H = host(gm); window.__groove = H; touches.clear(); resize();
    $('#hud-title').textContent = gm.title;
    gm.start(H);
    H.song.start(); last = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }

  function quit() {
    cancelAnimationFrame(raf);
    if (H) H.song.stop();
    game = null; H = null;
    $('#play').hidden = true; $('#result').hidden = true; $('#menu').hidden = false;
    paintMenu();
  }

  function finish() {
    H.song.stop();
    const n = H.n, total = n.PERFECT + n.GREAT + n.GOOD + n.MISS || 1;
    const acc = (n.PERFECT + n.GREAT * 0.7 + n.GOOD * 0.4) / total;
    const score = Math.floor(H.score);
    const rank = game.rank ? game.rank(H, score) : acc >= 0.9 ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.55 ? 'B' : 'C';
    $('#r-title').textContent = game.title;
    $('#r-rank').textContent = rank;
    $('#r-rank').style.color = { S: C.gold, A: C.cyan, B: C.lime, C: C.hot }[rank];
    $('#r-verdict').textContent = game.verdict(H, rank);
    $('#r-score').textContent = score.toLocaleString();
    $('#r-best').textContent = best(game.id, score).toLocaleString();
    $('#r-counts').textContent = game.stats ? game.stats(H) : `PERFECT ${n.PERFECT} · GREAT ${n.GREAT} · GOOD ${n.GOOD} · MISS ${n.MISS} · MAX COMBO ${H.maxCombo}`;
    $('#result').hidden = false;
    $('#r-again').focus();
  }

  function frame(ts) {
    const dt = Math.min(0.05, (ts - last) / 1000); last = ts;
    H.t = H.song.time(); H.beat = H.t / H.song.beatDur;
    H.pulse = H.t > 0 ? Math.pow(1 - (H.beat % 1), 2) : 0;
    for (const tr of H.tracks) for (const n of tr.notes) {
      if (n.t - H.t > 0) break;
      if (!n.done && H.t - n.t > WIN) { n.done = true; H.judge('MISS', n); }
    }
    if (game.update && H.t > 0) game.update(H, dt);
    g.imageSmoothingEnabled = false;
    game.draw(g, H);
    drawPad(); drawJudge();
    $('#hud-score').textContent = Math.floor(H.score).toLocaleString();
    $('#hud-combo').textContent = H.combo > 1 ? H.combo + ' COMBO' : '';
    if (H.done || H.t > game.song.len * H.song.barDur + 0.4) finish();
    else raf = requestAnimationFrame(frame);
  }

  function drawPad() {
    const p = H.pad, n = game.pad.length, bw = p.w / n, nowMs = performance.now();
    game.pad.forEach((b, i) => {
      const on = H.held[i] || nowMs - (H.press[i] || 0) < 120, x = p.x + i * bw + 1, y = p.y + (on ? 2 : 0);
      Px.rect(g, x, p.y + 2, bw - 2, p.h, C.deep);
      Px.rect(g, x, y, bw - 2, p.h - 2, on ? b.col : '#2b1746');
      Px.rect(g, x, y, bw - 2, 2, b.col); Px.rect(g, x, y, 2, p.h - 2, b.col); Px.rect(g, x + bw - 4, y, 2, p.h - 2, b.col);
      Px.text(g, b.label, x + bw / 2 - 1, y + 8, on ? C.deep : C.ink);
    });
  }

  function drawJudge() {
    if (!H.j) return;
    const a = (performance.now() - H.j.at) / 600;
    if (a > 1) return;
    const pos = game.judgeAt ? game.judgeAt(H) : { x: H.W / 2, y: H.Hh * 0.4 };
    if (a < 0.8 || Math.floor(a * 40) % 2) Px.text(g, H.j.text, pos.x, pos.y - Math.min(4, a * 16), H.j.col);
  }

  function press(i, on) {
    if (!H || !$('#result').hidden) return;
    const was = H.held[i]; H.held[i] = on;
    if (on && !was && H.t > 0) { H.press[i] = performance.now(); if (game.input) game.input(i, H); }
  }
  const point = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * H.W / r.width, y: (e.clientY - r.top) * H.Hh / r.height }; };

  addEventListener('keydown', e => {
    if (!game) return;
    if (e.code === 'Escape') return quit();
    const i = game.keys[e.code];
    if (i === undefined) return;
    e.preventDefault();
    if (!e.repeat) { H.held[i] = false; press(i, true); }
  });
  addEventListener('keyup', e => { if (game && game.keys[e.code] !== undefined) press(game.keys[e.code], false); });
  cv.addEventListener('pointerdown', e => {
    if (!game) return;
    e.preventDefault();
    const p = point(e), n = game.pad.length;
    H.ptr = { x: p.x, y: p.y, on: true, touch: e.pointerType === 'touch' };
    if (!n) return;
    const i = Math.max(0, Math.min(n - 1, Math.floor((p.x - H.pad.x) / (H.pad.w / n))));
    touches.set(e.pointerId, i); press(i, true);
  });
  cv.addEventListener('pointermove', e => { if (game) { const p = point(e); H.ptr.x = p.x; H.ptr.y = p.y; H.ptr.on = true; H.ptr.touch = e.pointerType === 'touch'; } });
  const release = e => { if (touches.has(e.pointerId)) { press(touches.get(e.pointerId), false); touches.delete(e.pointerId); } };
  addEventListener('pointerup', release); addEventListener('pointercancel', release);
  addEventListener('resize', resize);
  $('#hud-quit').addEventListener('click', quit);
  $('#r-menu').addEventListener('click', quit);
  $('#r-again').addEventListener('click', () => start(game));

  function paintMenu() {
    const list = $('#cards'); list.textContent = '';
    GAMES.forEach(gm => {
      const b = document.createElement('button');
      b.className = 'card'; b.id = 'card-' + gm.id; b.style.setProperty('--tint', gm.col);
      const hi = best(gm.id, 0);
      b.innerHTML = `<span class="tag">${gm.kind} · ${gm.genre}</span><span class="name">${gm.title}</span>` +
        `<span class="sub">${gm.sub}</span><span class="how">${gm.how}</span>` +
        `<span class="best">${hi ? 'BEST ' + hi.toLocaleString() : 'PRESS START'}</span>`;
      b.addEventListener('click', () => start(gm));
      list.appendChild(b);
    });
  }
  window.addEventListener('DOMContentLoaded', paintMenu);
})();
