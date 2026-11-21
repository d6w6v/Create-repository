// SWINGBEAT SHOWDOWN — call-and-response dance battle on a swung beat, taped on VHS.
GAMES.push({
  id: 'swing', title: 'SWINGBEAT SHOWDOWN', genre: 'NEW JACK SWING', col: C.hot,
  sub: '뉴잭스윙 댄스 배틀',
  how: '라이벌이 먼저 춘다. 동작을 외웠다가 다음 마디에 같은 박자로 따라 해. 방향키 또는 아래 버튼.',
  keys: { ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, KeyA: 0, KeyS: 1, KeyW: 2, KeyD: 3 },
  pad: [{ label: '◀', key: '←', col: C.hot }, { label: '▼', key: '↓', col: C.gold }, { label: '▲', key: '↑', col: C.cyan }, { label: '▶', key: '→', col: C.lime }],
  song: {
    bpm: 104, swing: 0.24, len: 24, prog: [36, 36, 41, 43], chords: ['m7', 'm7', '9', '9'], stabType: 'square',
    k: ['x......x..x.....', 'x......x.xx.....'], s: ['....x.......x...'], c: ['....x.......x..x'], h: ['x.xxx.xxx.xxx.xx'],
    bass: ['0 . . 0 . . 0 . . . 0 . 3 . 5 .', '0 . . 0 . . 0 . . 12 . 10 . 7 . 5'],
    stab: ['x.....x.........', '......x.x.......']
  },
  GLYPH: ['◀', '▼', '▲', '▶'], NOTE: [60, 63, 67, 72],
  start(H) {
    const pats = [[0, 4, 8, 12], [0, 4, 8, 10, 12], [0, 2, 4, 8, 10, 12], [0, 4, 6, 8, 10, 12, 14]];
    this.rounds = []; this.hype = 50; this.myPose = 'idle'; this.myAt = 0; this.calls = {};
    const notes = [];
    for (let r = 0; r < 11; r++) {
      const steps = pats[Math.min(3, Math.floor(r / 3))], cb = 1 + r * 2;
      let prev = -1;
      const moves = steps.map(s => {
        let d; do d = Math.floor(Math.random() * 4); while (d === prev && Math.random() < 0.7);
        prev = d;
        const n = { t: H.at(cb + 1, s), lane: d, round: r };
        notes.push(n); this.calls[cb * 16 + s] = d;
        return { d, call: H.at(cb, s), n };
      });
      this.rounds.push({ moves, t0: H.at(cb), t1: H.at(cb + 1), t2: H.at(cb + 2) });
    }
    this.tr = H.track(notes);
    H.song.onStep = (n, t) => { if (this.calls[n] !== undefined) Funk.V.blip(t, this.NOTE[this.calls[n]]); };
  },
  input(lane, H) {
    this.myPose = lane; this.myAt = H.t;
    Funk.V.blip(Funk.now(), this.NOTE[lane] + 12, 0.1);
    H.hit(this.tr, lane, true);
  },
  onJudge(j) { this.hype = Math.max(0, Math.min(100, this.hype + { PERFECT: 4, GREAT: 3, GOOD: 1.5, MISS: -6 }[j])); },
  judgeAt: H => ({ x: H.W * 0.7, y: H.Hh * 0.3 }),
  draw(g, H) {
    const { W, Hh, pad, pulse, t } = H, floor = pad.y - 70;
    const rd = this.rounds.find(r => t >= r.t0 - 0.05 && t < r.t2) || null;
    const calling = rd && t < r1(rd), mine = rd && !calling;
    function r1(r) { return r.t1 - 0.1; }
    // backdrop: taped-up studio wall, colour blocks
    g.fillStyle = '#22103f'; g.fillRect(0, 0, W, Hh);
    const cols = [C.hot, C.gold, C.cyan, C.violet, C.lime];
    for (let i = 0; i < 7; i++) {
      g.fillStyle = cols[i % 5]; g.globalAlpha = 0.16 + ((i + Math.floor(H.beat)) % 3 === 0 ? 0.14 * pulse : 0);
      g.save(); g.translate(W * (0.08 + i * 0.15), floor * (0.25 + (i % 3) * 0.2)); g.rotate(i * 0.9);
      if (i % 2) g.fillRect(-40, -40, 80, 80); else { g.beginPath(); g.moveTo(0, -50); g.lineTo(50, 40); g.lineTo(-50, 40); g.fill(); }
      g.restore();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#12071f'; g.fillRect(0, floor, W, Hh - floor);
    g.fillStyle = 'rgba(255,241,214,.08)';
    for (let i = 0; i < 12; i++) g.fillRect(0, floor + i * i * 2.2, W, 2);
    // dancers
    const s = Math.min(34, W / 13), bob = pulse * 5;
    let rivalPose = 'idle';
    if (rd) for (const m of rd.moves) if (t >= m.call - 0.03 && t < m.call + 0.34) rivalPose = m.d;
    const myPose = t - this.myAt < 0.34 ? this.myPose : 'idle';
    const lx = W * 0.3, rx = W * 0.7;
    g.fillStyle = 'rgba(255,241,214,.1)';
    g.beginPath(); g.ellipse(calling ? lx : mine ? rx : -999, floor + 4, s * 2.4, s * 0.5, 0, 0, 7); g.fill();
    Art.dancer(g, lx, floor, s, rivalPose, C.violet, bob);
    Art.dancer(g, rx, floor, s, myPose, C.gold, bob);
    Art.text(g, 'RIVAL', lx, floor + 22, 13, C.violet);
    Art.text(g, 'YOU', rx, floor + 22, 13, C.gold);
    // turn banner + move slots
    const label = calling ? 'WATCH' : mine ? 'YOUR TURN' : t < this.rounds[0].t0 ? 'GET READY' : 'THAT\'S A WRAP';
    Art.text(g, label, W / 2, 86, Math.min(30, W / 12), calling ? C.violet : C.gold);
    if (rd) {
      const n = rd.moves.length, sw = Math.min(46, (W - 32) / n), x0 = W / 2 - (n * sw) / 2, y = 132;
      rd.moves.forEach((m, i) => {
        const shown = calling ? t >= m.call - 0.03 : m.n.done;
        const col = calling ? this.pad[m.d].col : m.n.j === 'MISS' ? C.dim : m.n.done ? this.pad[m.d].col : C.dim;
        g.strokeStyle = col; g.lineWidth = 2; g.globalAlpha = shown ? 1 : 0.5;
        Art.rr(g, x0 + i * sw + 3, y - 18, sw - 6, 36, 8); g.stroke();
        if (shown) Art.text(g, m.n.j === 'MISS' && !calling ? '✕' : this.GLYPH[m.d], x0 + (i + 0.5) * sw, y + 1, 20, col, BODY);
        else Art.text(g, '?', x0 + (i + 0.5) * sw, y + 1, 18, C.dim);
      });
      g.globalAlpha = 1;
    }
    // crowd hype meter
    const mw = Math.min(W - 32, 420), mx = (W - mw) / 2, my = 166;
    g.fillStyle = 'rgba(255,241,214,.14)'; Art.rr(g, mx, my, mw, 10, 5); g.fill();
    g.fillStyle = this.hype >= 50 ? C.gold : C.hot; Art.rr(g, mx, my, Math.max(10, mw * this.hype / 100), 10, 5); g.fill();
    Art.text(g, 'CROWD', mx, my + 22, 10, C.ink, DISPLAY, 'left');
    // VHS dressing
    g.fillStyle = 'rgba(0,0,0,.16)';
    for (let y = 0; y < Hh; y += 3) g.fillRect(0, y, W, 1);
    const ty = (t * 60) % (Hh + 80) - 40;
    g.fillStyle = 'rgba(255,255,255,.05)'; g.fillRect(0, ty, W, 22);
    const sec = Math.max(0, Math.floor(t));
    Art.text(g, 'PLAY ▶', 14, Hh - pad.h - 34, 13, C.ink, BODY, 'left');
    Art.text(g, `SP 0:${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`, W - 14, Hh - pad.h - 34, 13, C.ink, BODY, 'right');
  },
  verdict(H) { return this.hype >= 50 ? '관객이 네 이름을 외친다. 배틀 승리!' : '오늘은 라이벌이 가져갔어. 리매치 가자.'; }
});
