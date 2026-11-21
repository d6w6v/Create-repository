// Host: menu, loop, input, scoring, shared drawing. Games register themselves in GAMES.
const GAMES = [];
const C = { bg: '#170b2b', deep: '#0d0618', ink: '#fff1d6', hot: '#ff3d81', gold: '#ffc93c', cyan: '#2de2e6', lime: '#a6ff5c', violet: '#8a5cff', dim: '#7d6a9c' };
const DISPLAY = '"Bungee", "Arial Black", system-ui, sans-serif';
const BODY = '"Noto Sans KR", system-ui, -apple-system, sans-serif';

const Art = {
  rr(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  },
  text(g, s, x, y, size, col, font, align) {
    g.font = `${size}px ${font || DISPLAY}`; g.textAlign = align || 'center'; g.textBaseline = 'middle';
    g.fillStyle = col; g.fillText(s, x, y);
  },
  POSES: {
    idle: { l: 2.0, r: 1.14 }, 0: { l: 3.5, r: -2.7, lean: -0.35 }, 1: { l: 2.75, r: 0.4, cr: 0.7 },
    2: { l: -2.0, r: -1.14 }, 3: { l: -0.44, r: -0.36, lean: 0.35 }
  },
  // Stick dancer with a hi-top fade. (x, y) = feet, s = unit (~1/4 of height).
  dancer(g, x, y, s, pose, col, bob) {
    const P = Art.POSES[pose] || Art.POSES.idle, cr = P.cr || 0, lean = P.lean || 0;
    const hipY = y - s * 1.5 * (1 - cr * 0.5) + (bob || 0), shY = hipY - s * 1.3;
    const hx = x + lean * s * 0.3, shX = x + lean * s * 1.3;
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = s * 0.3; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    for (const sd of [-1, 1]) { g.moveTo(hx, hipY); g.lineTo(x + sd * s * (0.55 + cr * 0.5), (hipY + y) / 2); g.lineTo(x + sd * s * 0.55, y); }
    g.moveTo(hx, hipY); g.lineTo(shX, shY);
    for (const a of [P.l, P.r]) { g.moveTo(shX, shY); g.lineTo(shX + Math.cos(a) * s * 1.25, shY + Math.sin(a) * s * 1.25); }
    g.stroke();
    const hX = shX + lean * s * 0.3, hY = shY - s * 0.6;
    g.beginPath(); g.arc(hX, hY, s * 0.4, 0, 7); g.fill();
    g.fillRect(hX - s * 0.36, hY - s * 0.85, s * 0.72, s * 0.5);
  },
  // Lowrider facing right. yR / yF = rear / front hydraulic lift, air = whole-car hop.
  car(g, x, y, s, yR, yF, air, col, spin) {
    const wb = 1.55 * s, r = 0.42 * s;
    g.save();
    g.translate(x, y - 0.66 * s - air - (yR + yF) / 2); g.rotate(Math.atan2(yR - yF, 2 * wb));
    g.fillStyle = col; Art.rr(g, -2.6 * s, -0.3 * s, 5.2 * s, 0.56 * s, 0.14 * s); g.fill();
    g.beginPath(); g.moveTo(-2.6 * s, -0.2 * s); g.lineTo(-2.6 * s, -0.56 * s); g.lineTo(-1.8 * s, -0.3 * s); g.fill();
    g.beginPath(); g.moveTo(-1.15 * s, -0.28 * s); g.lineTo(-0.8 * s, -0.86 * s); g.lineTo(0.5 * s, -0.86 * s); g.lineTo(1.05 * s, -0.28 * s); g.closePath(); g.fill();
    g.fillStyle = 'rgba(45,226,230,.55)';
    g.beginPath(); g.moveTo(-0.95 * s, -0.3 * s); g.lineTo(-0.7 * s, -0.76 * s); g.lineTo(0.42 * s, -0.76 * s); g.lineTo(0.85 * s, -0.3 * s); g.closePath(); g.fill();
    g.fillStyle = col; g.fillRect(-0.2 * s, -0.8 * s, 0.09 * s, 0.5 * s);
    g.fillStyle = C.ink; g.fillRect(-2.5 * s, -0.04 * s, 5 * s, 0.06 * s);
    g.fillStyle = C.gold; g.beginPath(); g.arc(2.5 * s, -0.12 * s, 0.1 * s, 0, 7); g.fill();
    g.fillStyle = '#ff2b2b'; g.fillRect(-2.6 * s, -0.2 * s, 0.08 * s, 0.2 * s);
    g.restore();
    for (const sd of [-1, 1]) {
      const wx = x + sd * wb, wy = y - r - air;
      g.fillStyle = '#0a0510'; g.beginPath(); g.arc(wx, wy, r, 0, 7); g.fill();
      g.strokeStyle = C.ink; g.lineWidth = r * 0.16; g.beginPath(); g.arc(wx, wy, r * 0.72, 0, 7); g.stroke();
      g.strokeStyle = C.gold; g.lineWidth = r * 0.1; g.beginPath();
      for (let i = 0; i < 6; i++) { const a = (spin || 0) + i * Math.PI / 3; g.moveTo(wx, wy); g.lineTo(wx + Math.cos(a) * r * 0.6, wy + Math.sin(a) * r * 0.6); }
      g.stroke();
    }
  }
};

(() => {
  const $ = s => document.querySelector(s);
  const cv = $('#cv'), g = cv.getContext('2d');
  const WIN = 0.16, PTS = { PERFECT: 100, GREAT: 70, GOOD: 40, MISS: 0 };
  const JCOL = { PERFECT: C.gold, GREAT: C.cyan, GOOD: C.lime, MISS: C.hot };
  let game = null, H = null, raf = 0, last = 0, dpr = 1;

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
      song, W: 0, Hh: 0, t: -1, beat: 0, pulse: 0, score: 0, combo: 0, maxCombo: 0,
      n: { PERFECT: 0, GREAT: 0, GOOD: 0, MISS: 0 }, tracks: [], press: [], j: null, pad: { x: 0, y: 0, w: 0, h: 0 },
      at: (bar, step) => song.stepTime(bar * 16 + (step || 0)),
      track(notes) { const tr = { notes: notes.sort((a, b) => a.t - b.t) }; h.tracks.push(tr); return tr; },
      // Resolve a press against a track. strict: a wrong-lane press burns the note in the window.
      hit(tr, lane, strict) {
        let n = null;
        for (const c of tr.notes) {
          if (c.done) continue;
          if (c.t - h.t > WIN) break;
          if (Math.abs(c.t - h.t) <= WIN && (c.lane === lane || strict)) { n = c; break; }
        }
        if (!n) return null;
        n.done = true;
        if (n.lane !== lane) return h.judge('MISS', n);
        const d = Math.abs(n.t - h.t);
        return h.judge(d < 0.055 ? 'PERFECT' : d < 0.105 ? 'GREAT' : 'GOOD', n);
      },
      judge(j, note) {
        h.n[j]++;
        if (j === 'MISS') h.combo = 0;
        else { h.combo++; h.maxCombo = Math.max(h.maxCombo, h.combo); h.score += Math.round(PTS[j] * (1 + Math.min(h.combo, 50) / 50)); }
        if (note) note.j = j;
        h.j = { text: j, col: JCOL[j], at: performance.now() };
        if (gm.onJudge) gm.onJudge(j, note, h);
        return j;
      },
      say(text, col) { h.j = { text, col, at: performance.now() }; }
    };
    return h;
  }

  function resize() {
    const r = cv.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    if (H) {
      H.W = r.width; H.Hh = r.height;
      const w = Math.min(r.width - 32, 560);
      H.pad = { x: (r.width - w) / 2, w, h: 64, y: r.height - 72 };
    }
  }

  function start(gm) {
    Funk.init();
    $('#menu').hidden = true; $('#result').hidden = true; $('#play').hidden = false;
    game = gm; H = host(gm); window.__groove = H; resize();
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
    const rank = acc >= 0.9 ? 'S' : acc >= 0.75 ? 'A' : acc >= 0.55 ? 'B' : 'C';
    const hi = best(game.id, H.score);
    $('#r-title').textContent = game.title;
    $('#r-rank').textContent = rank;
    $('#r-rank').style.color = { S: C.gold, A: C.cyan, B: C.lime, C: C.hot }[rank];
    $('#r-verdict').textContent = game.verdict ? game.verdict(H, rank) : '';
    $('#r-score').textContent = H.score.toLocaleString();
    $('#r-best').textContent = hi.toLocaleString();
    $('#r-combo').textContent = H.maxCombo;
    $('#r-acc').textContent = Math.round(acc * 100) + '%';
    $('#r-counts').textContent = `PERFECT ${n.PERFECT} · GREAT ${n.GREAT} · GOOD ${n.GOOD} · MISS ${n.MISS}`;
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
    if (game.update) game.update(H, dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    game.draw(g, H);
    drawPad(); drawJudge();
    $('#hud-score').textContent = H.score.toLocaleString();
    $('#hud-combo').textContent = H.combo > 1 ? H.combo + ' COMBO' : '';
    if (H.t > game.song.len * H.song.barDur + 0.4) finish();
    else raf = requestAnimationFrame(frame);
  }

  function drawPad() {
    const p = H.pad, n = game.pad.length, bw = p.w / n, nowMs = performance.now();
    game.pad.forEach((b, i) => {
      const on = Math.max(0, 1 - (nowMs - (H.press[i] || 0)) / 160);
      g.globalAlpha = 0.25 + on * 0.6; g.fillStyle = b.col;
      Art.rr(g, p.x + i * bw + 4, p.y, bw - 8, p.h, 12); g.fill();
      g.globalAlpha = 1; g.strokeStyle = b.col; g.lineWidth = 2; g.stroke();
      Art.text(g, b.label, p.x + (i + 0.5) * bw, p.y + p.h * 0.4, 20, C.ink);
      Art.text(g, b.key, p.x + (i + 0.5) * bw, p.y + p.h * 0.78, 11, C.ink, BODY);
    });
  }

  function drawJudge() {
    if (!H.j) return;
    const a = (performance.now() - H.j.at) / 500;
    if (a > 1) return;
    const pos = game.judgeAt ? game.judgeAt(H) : { x: H.W / 2, y: H.Hh * 0.42 };
    g.globalAlpha = 1 - a * a;
    Art.text(g, H.j.text, pos.x, pos.y - a * 14, 26 + (1 - a) * 6, H.j.col);
    g.globalAlpha = 1;
  }

  function press(lane) {
    if (!H || H.t < 0 || !$('#result').hidden) return;
    H.press[lane] = performance.now();
    game.input(lane, H);
  }

  addEventListener('keydown', e => {
    if (!game) return;
    if (e.code === 'Escape') return quit();
    const lane = game.keys[e.code];
    if (lane === undefined) return;
    e.preventDefault();
    if (!e.repeat) press(lane);
  });
  cv.addEventListener('pointerdown', e => {
    if (!game) return;
    e.preventDefault();
    const r = cv.getBoundingClientRect(), n = game.pad.length;
    const lane = Math.floor((e.clientX - r.left - H.pad.x) / (H.pad.w / n));
    press(Math.max(0, Math.min(n - 1, lane)));
  });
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
      b.innerHTML = `<span class="tag">${gm.song.bpm} BPM · ${gm.genre}</span><span class="name">${gm.title}</span>` +
        `<span class="sub">${gm.sub}</span><span class="how">${gm.how}</span>` +
        `<span class="best">${hi ? 'BEST ' + hi.toLocaleString() : 'PRESS PLAY'}</span>`;
      b.addEventListener('click', () => start(gm));
      list.appendChild(b);
    });
  }
  window.addEventListener('DOMContentLoaded', paintMenu);
  if (document.readyState !== 'loading') paintMenu();
})();
