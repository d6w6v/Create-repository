// FINAL CUT — you direct the music video. Cut to the right camera exactly on the beat.
GAMES.push({
  id: 'director', title: 'FINAL CUT', genre: 'BOOM BAP', col: C.cyan,
  sub: '뮤직비디오 감독 시뮬레이터',
  how: '콘티에 적힌 카메라로, 블록이 재생선에 닿는 그 박자에 컷을 넘겨. 숫자키 1 2 3 4 또는 아래 버튼.',
  keys: { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, KeyD: 0, KeyF: 1, KeyJ: 2, KeyK: 3 },
  pad: [{ label: 'WIDE', key: '1 · 풀샷', col: C.cyan }, { label: 'FACE', key: '2 · 클로즈업', col: C.hot }, { label: 'LOW', key: '3 · 로우앵글', col: C.gold }, { label: 'CREW', key: '4 · 댄서', col: C.lime }],
  song: {
    bpm: 92, swing: 0.14, len: 27, prog: [34, 34, 39, 41], chords: ['m9', 'm9', 'm7', '9'],
    k: ['x.....x...x.....', 'x.....x..xx.....'], s: ['....x.......x...'], h: ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.xx'],
    bass: ['0 . . . . . 0 . . . 3 . . . 5 .', '0 . . . . . 0 . . 12 . 10 . . 7 .'],
    stab: ['x...............', '......x.........'], lead: ['. . . . . . . . . . . . . . . .', '7 . . . 10 . . . 7 . . . 3 . . .']
  },
  start(H) {
    const notes = []; let prev = 0;
    const cut = (bar, step) => {
      let c; do c = Math.floor(Math.random() * 4); while (c === prev);
      prev = c; notes.push({ t: H.at(bar, step), lane: c });
    };
    for (let b = 2; b < 10; b++) cut(b, 0);
    for (let b = 10; b < 18; b++) { cut(b, 0); cut(b, 8); }
    for (let b = 18; b < 22; b++) for (let s = 0; s < 16; s += 4) cut(b, s);
    for (let b = 22; b < 26; b++) { cut(b, 0); cut(b, 8); }
    this.tr = H.track(notes); this.cuts = notes;
    this.cam = 0; this.cutAt = -9; this.lastBeat = -1; this.inShot = 0; this.beats = 0;
  },
  wanted(t) { let w = 0; for (const n of this.cuts) { if (n.t > t + 0.02) break; w = n.lane; } return w; },
  input(lane, H) {
    if (lane === this.cam) return;
    this.cam = lane; this.cutAt = performance.now();
    if (!H.hit(this.tr, lane) && lane !== this.wanted(H.t)) H.say('NG', C.dim);
  },
  update(H) {
    const b = Math.floor(H.beat);
    if (b > this.lastBeat && b >= 8 && b < 26 * 4) {
      this.lastBeat = b; this.beats++;
      if (this.cam === this.wanted(H.t)) { this.inShot++; H.score += 10; }
    }
  },
  judgeAt: H => ({ x: H.W / 2, y: H.pad.y - 118 }),
  scene(g, H, W, vh) {
    const gy = vh * 0.8, p = H.pulse, t = H.t;
    const sky = g.createLinearGradient(0, 0, 0, gy);
    sky.addColorStop(0, '#1a0b3a'); sky.addColorStop(1, '#6b1e5e');
    g.fillStyle = sky; g.fillRect(-W, -vh, W * 3, vh * 2);
    g.fillStyle = C.ink; g.beginPath(); g.arc(W * 0.8, vh * 0.2, vh * 0.07, 0, 7); g.fill();
    for (let i = 0; i < 9; i++) {
      const bw = W / 9, bh = vh * (0.22 + ((i * 37) % 5) * 0.07), bx = i * bw;
      g.fillStyle = '#12071f'; g.fillRect(bx, gy - bh, bw - 4, bh);
      g.fillStyle = C.gold;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) if ((i * 7 + r * 3 + c * 5) % 4 === 0) g.fillRect(bx + 6 + c * (bw / 4), gy - bh + 8 + r * 14, bw / 8, 6);
    }
    for (const [x, col, ph] of [[0.2, C.hot, 0], [0.5, C.cyan, 1], [0.8, C.gold, 2]]) {
      const a = Math.sin(t * 1.3 + ph) * 0.35;
      g.fillStyle = col; g.globalAlpha = 0.1 + p * 0.14;
      g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * x + Math.sin(a) * vh - 46, gy); g.lineTo(W * x + Math.sin(a) * vh + 46, gy); g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#0d0618'; g.fillRect(-W, gy, W * 3, vh);
    g.fillStyle = 'rgba(255,61,129,.25)'; g.fillRect(-W, gy, W * 3, 3);
    const s = vh * 0.07, step = Math.floor(H.beat * 2);
    Art.car(g, W * 0.8, gy, s * 0.95, 0, p * s * 0.5, 0, C.violet, 0);
    Art.dancer(g, W * 0.17, gy, s * 0.85, step % 4, C.lime, p * 3);
    Art.dancer(g, W * 0.3, gy, s * 0.85, (step + 2) % 4, C.cyan, p * 3);
    Art.dancer(g, W * 0.52, gy, s * 1.15, step % 8 < 2 ? 2 : step % 8 === 5 ? 3 : 'idle', C.ink, p * 5);
    g.fillStyle = C.hot; g.fillRect(W * 0.52 - s * 0.47, gy - s * 5.05 + p * 5, s * 0.94, s * 0.2);
  },
  draw(g, H) {
    const { W, Hh, pad, t } = H, stripH = 54, vh = pad.y - stripH - 62, vy = 48, s = vh * 0.07, gy = vh * 0.8;
    g.fillStyle = C.deep; g.fillRect(0, 0, W, Hh);
    // camera = (focus x, focus y, zoom, vertical stretch)
    const cams = [[W * 0.5, vh * 0.5, 1, 1], [W * 0.52, gy - s * 4.4, 3.1, 1], [W * 0.52, gy - s * 2.2, 1.7, 1.25], [W * 0.235, gy - s * 2, 2.3, 1]];
    const [fx, fy, z, sy] = cams[this.cam], shake = this.cam === 2 ? 0 : Math.sin(t * 3) * 1.5;
    g.save();
    g.beginPath(); g.rect(0, vy, W, vh); g.clip();
    g.translate(W / 2 + shake, vy + vh / 2); g.scale(z, z * sy);
    if (this.cam === 2) g.transform(1, 0, 0, 1, 0, vh * 0.12);
    g.translate(-fx, -fy);
    this.scene(g, H, W, vh);
    g.restore();
    const fl = 1 - (performance.now() - this.cutAt) / 110;
    if (fl > 0) { g.fillStyle = `rgba(255,255,255,${fl * 0.7})`; g.fillRect(0, vy, W, vh); }
    // viewfinder
    g.strokeStyle = C.ink; g.lineWidth = 2; g.globalAlpha = 0.8;
    for (const [cx, cy, dx, dy] of [[14, vy + 12, 1, 1], [W - 14, vy + 12, -1, 1], [14, vy + vh - 12, 1, -1], [W - 14, vy + vh - 12, -1, -1]]) {
      g.beginPath(); g.moveTo(cx + dx * 22, cy); g.lineTo(cx, cy); g.lineTo(cx, cy + dy * 22); g.stroke();
    }
    g.globalAlpha = 1;
    if (Math.floor(t * 2) % 2 === 0) { g.fillStyle = '#ff2b2b'; g.beginPath(); g.arc(30, vy + 30, 6, 0, 7); g.fill(); }
    Art.text(g, 'REC', 42, vy + 31, 13, C.ink, DISPLAY, 'left');
    const want = this.wanted(t), ok = this.cam === want;
    Art.text(g, `CAM ${this.cam + 1} ${this.pad[this.cam].label}`, W - 26, vy + 31, 13, ok ? this.pad[this.cam].col : C.dim, DISPLAY, 'right');
    const fr = Math.max(0, t), tc = `${String(Math.floor(fr / 60)).padStart(2, '0')}:${String(Math.floor(fr) % 60).padStart(2, '0')}:${String(Math.floor((fr % 1) * 24)).padStart(2, '0')}`;
    Art.text(g, tc, W / 2, vy + vh - 20, 13, C.ink, BODY);
    // storyboard strip: cue blocks scroll left to the playhead
    const sy0 = vy + vh + 8, px = Math.max(60, W * 0.2), pps = Math.min(170, W * 0.3);
    g.fillStyle = 'rgba(255,241,214,.06)'; g.fillRect(0, sy0, W, stripH);
    for (let i = 0; i < this.cuts.length; i++) {
      const n = this.cuts[i], end = i + 1 < this.cuts.length ? this.cuts[i + 1].t : H.at(26);
      const x0 = px + (n.t - t) * pps, x1 = px + (end - t) * pps;
      if (x1 < 0 || x0 > W) continue;
      const col = this.pad[n.lane].col;
      g.fillStyle = col; g.globalAlpha = n.t <= t ? 0.3 : 0.85;
      Art.rr(g, x0 + 2, sy0 + 5, Math.max(6, x1 - x0 - 4), stripH - 10, 6); g.fill();
      g.globalAlpha = 1;
      if (x1 - x0 > 30) Art.text(g, x1 - x0 > 84 ? `${n.lane + 1} ${this.pad[n.lane].label}` : `${n.lane + 1}`, Math.max(x0, 0) + 10, sy0 + stripH / 2 + 1, 15, C.deep, DISPLAY, 'left');
    }
    g.fillStyle = C.ink; g.fillRect(px - 2, sy0 - 4, 4, stripH + 8);
    Art.text(g, 'CUT', px, sy0 - 2 + stripH + 14, 10, C.ink);
    if (t < H.at(2)) Art.text(g, 'ROLLING IN ' + Math.max(1, Math.ceil(8 - H.beat)), W / 2, vy + vh * 0.3, Math.min(28, W / 14), C.ink);
  },
  verdict(H, r) {
    const pct = Math.round(100 * this.inShot / (this.beats || 1));
    return `올바른 샷 유지 ${pct}% · ` + ({ S: '이 컷, 그대로 온에어.', A: '편집 감각 살아있네.', B: '러프컷은 나왔어. 다시 다듬자.', C: '콘티를 한 박자 먼저 읽어봐.' }[r]);
  }
});
