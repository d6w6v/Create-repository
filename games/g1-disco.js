// DISCO INFERNO 79 — four-lane rhythm game charted from the bass line.
GAMES.push({
  id: 'disco', title: 'MIRRORBALL 79', genre: 'DISCO FUNK', col: C.gold,
  sub: '펑크 디스코 리듬게임',
  how: '베이스 라인을 따라 떨어지는 노트를 박자에 맞춰 쳐. 키보드 D F J K, 폰은 아래 버튼.',
  keys: { KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 },
  pad: [{ label: 'D', key: '킥', col: C.hot }, { label: 'F', key: '베이스', col: C.gold }, { label: 'J', key: '클랩', col: C.cyan }, { label: 'K', key: '하이', col: C.violet }],
  song: {
    bpm: 116, swing: 0, len: 28, prog: [45, 45, 41, 43], chords: ['m7', 'm7', 'maj7', '9'],
    k: ['x...x...x...x...'], s: ['....x.......x...'], c: ['....x.......x...'], h: ['x.o.x.o.x.o.x.o.'],
    o: ['................', '................', '................', '..........x.x.x.'],
    bass: ['0 . 12 . 0 . 12 . 0 . 12 . 0 . 12 12', '0 . 12 . 0 . 12 . 0 12 . 12 10 . 12 .'].map(s => s.replace(/(\d+)/g, m => +m - 12)),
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
  input(lane, H) {
    if (!H.hit(this.tr, lane)) Funk.V.hat(Funk.now(), false);
  },
  onJudge(j, n, H) {
    if (j !== 'MISS') this.sparks.push({ lane: n.lane, at: performance.now(), col: this.pad[n.lane].col });
  },
  judgeAt: H => ({ x: H.W / 2, y: H.pad.y - 130 }),
  draw(g, H) {
    const { W, Hh, pad, pulse } = H, hitY = pad.y - 26, top = 70, lw = pad.w / 4, travel = 1.5;
    g.fillStyle = C.bg; g.fillRect(0, 0, W, Hh);
    // mirror ball + beams
    const bx = W / 2, by = 54, br = 30 + pulse * 4;
    for (let i = 0; i < 10; i++) {
      const a = H.beat * 0.25 + i * Math.PI / 5;
      g.strokeStyle = [C.hot, C.gold, C.cyan, C.violet][i % 4]; g.globalAlpha = 0.07 + pulse * 0.1; g.lineWidth = 26;
      g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * W, by + Math.abs(Math.sin(a)) * Hh); g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#cfc6e6'; g.beginPath(); g.arc(bx, by, br, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(bx, by, br, 0, 7); g.clip();
    for (let r = -3; r <= 3; r++) for (let c = -4; c <= 4; c++) {
      const k = (r + c + Math.floor(H.beat * 2)) & 3;
      g.fillStyle = k === 0 ? '#fff' : k === 1 ? '#9a8fc0' : '#6b5f94';
      g.fillRect(bx + c * 9 + ((H.beat * 6) % 9) - 4, by + r * 9 - 4, 8, 8);
    }
    g.restore();
    // highway
    g.fillStyle = 'rgba(13,6,24,.78)'; g.fillRect(pad.x, top, pad.w, hitY - top + 40);
    for (let i = 0; i <= 4; i++) { g.fillStyle = 'rgba(255,241,214,.14)'; g.fillRect(pad.x + i * lw - 1, top, 2, hitY - top + 40); }
    for (let i = 0; i < 4; i++) {
      const on = Math.max(0, 1 - (performance.now() - (H.press[i] || 0)) / 180);
      g.strokeStyle = this.pad[i].col; g.lineWidth = 3; g.globalAlpha = 0.5 + on * 0.5;
      Art.rr(g, pad.x + i * lw + 8, hitY - 11, lw - 16, 22, 11); g.stroke();
      if (on) { g.globalAlpha = on * 0.35; g.fillStyle = this.pad[i].col; g.fillRect(pad.x + i * lw + 2, top, lw - 4, hitY - top); }
    }
    g.globalAlpha = 1;
    for (const n of this.tr.notes) {
      const d = n.t - H.t;
      if (d > travel) break;
      if (n.done && n.j !== 'MISS') continue;
      if (d < -0.3) continue;
      const y = hitY - (d / travel) * (hitY - top);
      g.globalAlpha = n.done ? 0.25 : 1; g.fillStyle = this.pad[n.lane].col;
      Art.rr(g, pad.x + n.lane * lw + 8, y - 10, lw - 16, 20, 10); g.fill();
      g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(pad.x + n.lane * lw + 18, y - 6, lw - 36, 3);
    }
    g.globalAlpha = 1;
    const nowMs = performance.now();
    this.sparks = this.sparks.filter(s => nowMs - s.at < 300);
    for (const s of this.sparks) {
      const a = (nowMs - s.at) / 300;
      g.strokeStyle = s.col; g.globalAlpha = 1 - a; g.lineWidth = 4;
      g.beginPath(); g.arc(pad.x + (s.lane + 0.5) * lw, hitY, 14 + a * 34, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    if (H.beat < 8) Art.text(g, H.beat < 4 ? 'GET READY' : ['4', '3', '2', '1'][Math.floor(H.beat) - 4] || '', W / 2, Hh * 0.4, 34, C.ink);
  },
  verdict: (H, r) => ({ S: '댄스플로어가 네 거야.', A: '미러볼이 널 비추고 있어.', B: '그루브는 탔어. 한 번 더!', C: '베이스를 더 들어봐.' }[r])
});
