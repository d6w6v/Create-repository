// MIRRORBALL 79 — the one rhythm game: four lanes charted from the bass line, on a lit dance floor.
GAMES.push({
  id: 'disco', title: 'MIRRORBALL 79', kind: 'RHYTHM', genre: 'DISCO FUNK', col: C.gold,
  sub: '리듬 게임',
  how: '베이스 라인대로 떨어지는 블록을 박자에 맞춰 쳐. 키보드 D F J K, 폰은 아래 버튼.',
  keys: { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 },
  pad: [{ label: 'D', col: C.hot }, { label: 'F', col: C.gold }, { label: 'J', col: C.cyan }, { label: 'K', col: C.violet }],
  song: {
    bpm: 116, swing: 0, len: 28, prog: [45, 45, 41, 43], chords: ['m7', 'm7', 'maj7', '9'],
    k: ['x...x...x...x...'], s: ['....x.......x...'], c: ['....x.......x...'], h: ['x.o.x.o.x.o.x.o.'],
    o: ['................', '................', '................', '..........x.x.x.'],
    bass: ['-12 . 0 . -12 . 0 . -12 . 0 . -12 . 0 0', '-12 . 0 . -12 . 0 . -12 0 . 0 -2 . 0 .'],
    stab: ['..x...x.....x.x.', '..x...x...x.....']
  },
  start(H) {
    const notes = [], laneOf = { '-12': 0, 0: 2, '-2': 3 };
    for (let bar = 2; bar < this.song.len - 1; bar++) {
      const toks = this.song.bass[bar % 2].split(' ');
      const grid = bar < 8 ? 4 : bar < 18 ? 2 : 1;
      toks.forEach((tk, i) => {
        if (tk === '.' || i % grid) return;
        notes.push({ t: H.at(bar, i), lane: ((laneOf[tk] ?? 1) + (bar >> 1)) % 4 });
      });
    }
    this.tr = H.track(notes);
    this.sparks = [];
  },
  input(lane, H) { if (!H.hit(this.tr, lane)) Funk.V.hat(Funk.now(), false); },
  onJudge(j, n) { if (j !== 'MISS') this.sparks.push({ lane: n.lane, at: performance.now() }); },
  judgeAt: H => ({ x: H.W / 2, y: H.bot - 50 }),
  draw(g, H) {
    const { W, Hh, pad, pulse, top } = H, lw = pad.w / 4, hitY = H.bot - 8, y0 = top + 18, travel = 1.5;
    // dance floor: tiles light up in a pattern that steps every beat
    const DARK = ['#3a1147', '#40280f', '#0f3540', '#2a1a5c'], LIT = [C.hot, C.gold, C.cyan, C.violet], b = Math.floor(H.beat);
    for (let ty = 0; ty * 16 < Hh; ty++) for (let tx = 0; tx * 16 < W; tx++) {
      const k = (tx + ty * 3 + b) & 3, lit = Px.hash(tx * 7 + ty * 13 + b) > 0.82;
      Px.rect(g, tx * 16, ty * 16, 15, 15, lit ? LIT[k] : DARK[k]);
      Px.rect(g, tx * 16 + 15, ty * 16, 1, 16, C.deep); Px.rect(g, tx * 16, ty * 16 + 15, 16, 1, C.deep);
    }
    // highway
    g.globalAlpha = 0.82; Px.rect(g, pad.x - 2, top, pad.w + 4, Hh, C.deep); g.globalAlpha = 1;
    for (let i = 0; i <= 4; i++) Px.rect(g, pad.x + i * lw - (i === 4 ? 1 : 0), y0, 1, hitY - y0 + 6, '#3b2a5c');
    // mirror ball
    const bx = Math.round(W / 2), by = top + 8;
    for (let r = -6; r <= 6; r++) {
      const half = Math.round(Math.sqrt(49 - r * r));
      for (let c = -half; c < half; c += 2) {
        const k = ((c >> 1) + (r >> 1) + Math.floor(H.beat * 2)) & 3;
        Px.rect(g, bx + c, by + r, 2, 1, k === 0 ? '#ffffff' : k === 1 ? '#b9aee0' : '#6b5f94');
      }
    }
    Px.rect(g, bx, top, 1, 2, C.dim);
    for (let i = 0; i < 4; i++) {
      const on = H.held[i] || performance.now() - (H.press[i] || 0) < 120;
      if (on) { g.globalAlpha = 0.25; Px.rect(g, pad.x + i * lw + 1, y0, lw - 2, hitY - y0, this.pad[i].col); g.globalAlpha = 1; }
      Px.rect(g, pad.x + i * lw + 2, hitY - 1, lw - 4, 1, this.pad[i].col);
      Px.rect(g, pad.x + i * lw + 2, hitY + 5, lw - 4, 1, this.pad[i].col);
    }
    for (const n of this.tr.notes) {
      const d = n.t - H.t;
      if (d > travel) break;
      if ((n.done && n.j !== 'MISS') || d < -0.3) continue;
      const y = Math.round(hitY - (d / travel) * (hitY - y0)), x = pad.x + n.lane * lw + 3;
      g.globalAlpha = n.done ? 0.3 : 1;
      Px.rect(g, x, y, lw - 6, 5, this.pad[n.lane].col);
      Px.rect(g, x, y, lw - 6, 1, '#ffffff'); Px.rect(g, x, y + 4, lw - 6, 1, C.deep);
    }
    g.globalAlpha = 1;
    const nowMs = performance.now();
    this.sparks = this.sparks.filter(s => nowMs - s.at < 240);
    for (const s of this.sparks) {
      const a = Math.floor((nowMs - s.at) / 40), cx = pad.x + (s.lane + 0.5) * lw;
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.4], [0, 1.4]]) Px.rect(g, cx + dx * (4 + a * 2), hitY + 2 + dy * (3 + a * 2), 2, 2, '#ffffff');
    }
    if (H.beat < 8) Px.text(g, H.beat < 4 ? 'READY' : ['4', '3', '2', '1'][Math.floor(H.beat) - 4] || '', W / 2, Hh * 0.4, C.ink);
  },
  verdict: (H, r) => ({ S: '댄스플로어가 네 거야.', A: '미러볼이 널 비추고 있어.', B: '그루브는 탔어. 한 번 더!', C: '베이스를 더 들어봐.' }[r])
});
