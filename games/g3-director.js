// FINAL CUT — you are the camera operator. Keep the star in the viewfinder, keep the photobomber out.
GAMES.push({
  id: 'director', title: 'FINAL CUT', kind: 'CAMERA ACTION', genre: 'BOOM BAP', col: C.cyan,
  sub: '뮤직비디오 촬영 액션',
  how: '마우스나 손가락(또는 방향키)으로 뷰파인더를 움직여 스타를 프레임 안에 잡아. 난입한 팬이 찍히면 감점, 포즈 순간 정중앙에 잡으면 머니샷 보너스.',
  keys: { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3, KeyA: 0, KeyD: 1, KeyW: 2, KeyS: 3 },
  pad: [],
  song: {
    bpm: 92, swing: 0.14, len: 27, prog: [34, 34, 39, 41], chords: ['m9', 'm9', 'm7', '9'],
    k: ['x.....x...x.....', 'x.....x..xx.....'], s: ['....x.......x...'], h: ['x.x.x.x.x.x.x.x.', 'x.x.x.x.x.x.x.xx'],
    bass: ['0 . . . . . 0 . . . 3 . . . 5 .', '0 . . . . . 0 . . 12 . 10 . . 7 .'],
    stab: ['x...............', '......x.........'], lead: ['. . . . . . . . . . . . . . . .', '7 . . . 10 . . . 7 . . . 3 . . .']
  },
  layout(H) { this.gy = Math.round(H.top + (H.Hh - H.top) * 0.66); },
  start(H) {
    this.star = Px.crew(C.hot, '#8a5a3c', '#ffffff', '#ffffff');
    this.fan = Px.crew('#0d0618', '#d8a273', C.lime, C.violet);
    this.dancers = [Px.crew('#0d0618', '#b5713c', C.cyan, C.gold), Px.crew('#0d0618', '#6e4428', C.gold, C.hot)];
    this.sx = H.W / 2; this.sj = 0; this.tx = H.W / 2; this.next = 1; this.pose = 0; this.poseNext = 6; this.shot = false;
    this.fx = H.W / 2; this.fy = this.gy - 18; this.ax = this.fx; this.ay = this.fy;
    this.bomb = null; this.bombNext = 9; this.hype = 60; this.streak = 0; this.inTime = 0; this.shots = 0; this.state = 'out';
    H.ptr.on = false;
  },
  update(H, dt) {
    const { W, t } = H, lvl = Math.min(1, t / 55);
    // star: wander, hop, strike poses
    if (this.pose > 0) this.pose -= dt;
    else {
      if (t > this.next) { this.tx = 16 + Math.random() * (W - 32); this.next = t + 0.7 + Math.random() * (2 - lvl); if (Math.random() < 0.4) this.sj = 1; }
      const d = this.tx - this.sx, v = (42 + lvl * 58) * dt;
      this.sx += Math.abs(d) < v ? d : Math.sign(d) * v;
      if (t > this.poseNext) { this.pose = 1; this.poseNext = t + 5 + Math.random() * 3; this.shot = false; Funk.V.cow(Funk.now()); }
    }
    this.sj = Math.max(0, this.sj - dt * 2.2);
    // photobomber
    if (!this.bomb && t > this.bombNext) { const dir = Math.random() < 0.5 ? 1 : -1; this.bomb = { x: dir > 0 ? -12 : W + 12, dir, v: 50 + lvl * 50 }; }
    if (this.bomb) {
      this.bomb.x += this.bomb.dir * this.bomb.v * dt;
      if (this.bomb.x < -20 || this.bomb.x > W + 20) { this.bomb = null; this.bombNext = t + 4 + Math.random() * 4 * (1.4 - lvl); }
    }
    // viewfinder: follows the pointer, or the arrow keys
    const kx = (H.held[1] ? 1 : 0) - (H.held[0] ? 1 : 0), ky = (H.held[3] ? 1 : 0) - (H.held[2] ? 1 : 0);
    if (kx || ky) { this.ax += kx * 130 * dt; this.ay += ky * 130 * dt; H.ptr.on = false; }
    else if (H.ptr.on) { this.ax = H.ptr.x; this.ay = H.ptr.y - (H.ptr.touch ? 26 : 0); }
    this.fw = Math.round(52 - lvl * 14); this.fh = Math.round(46 - lvl * 6);
    this.ax = Math.max(this.fw / 2, Math.min(W - this.fw / 2, this.ax));
    this.ay = Math.max(H.top + this.fh / 2, Math.min(H.Hh - this.fh / 2, this.ay));
    const k = Math.min(1, dt * 16);
    this.fx += (this.ax - this.fx) * k; this.fy += (this.ay - this.fy) * k;
    // judge the shot
    const sy = this.gy - Math.sin(this.sj * Math.PI) * 14, L = this.fx - this.fw / 2, R = this.fx + this.fw / 2, T = this.fy - this.fh / 2, B = this.fy + this.fh / 2;
    const framed = this.sx - 9 >= L && this.sx + 9 <= R && sy - 28 >= T && sy <= B;
    const bombed = this.bomb && this.bomb.x > L + 2 && this.bomb.x < R - 2 && this.gy - 14 > T && this.gy - 14 < B;
    this.state = bombed ? 'bomb' : framed ? 'in' : 'out';
    if (this.state === 'in') {
      this.streak += dt; this.inTime += dt;
      H.score += 60 * dt * (1 + Math.min(1, this.streak / 8)); this.hype = Math.min(100, this.hype + 14 * dt);
      if (this.pose > 0 && !this.shot && Math.abs(this.sx - this.fx) < 7) { this.shot = true; this.shots++; H.score += 500; H.say('MONEY SHOT +500', C.gold); Funk.V.clap(Funk.now()); }
    } else {
      this.streak = 0; this.hype -= (bombed ? 34 : 20) * dt;
      if (bombed) H.say('PHOTOBOMB!', C.hot);
    }
    if (this.hype <= 0) H.end();
  },
  judgeAt(H) { return { x: H.W / 2, y: H.top + 16 }; },
  draw(g, H) {
    const { W, Hh, top, t, pulse } = H, gy = this.gy, step = Math.max(0, Math.floor(H.beat * 2));
    ['#12072b', '#1f0b45', '#3a1260', '#5e1a66'].forEach((c, i) => Px.rect(g, 0, i * gy / 4, W, gy / 4 + 1, c));
    for (let i = 0; i * 22 < W; i++) {
      const bh = 26 + Math.floor(Px.hash(i + 3) * 44);
      Px.rect(g, i * 22, gy - bh, 20, bh, '#1a0b30');
      for (let wy = 4; wy < bh - 4; wy += 6) for (let c = 0; c < 3; c++) if (Px.hash(i * 17 + wy + c * 5) > 0.72) Px.rect(g, i * 22 + 3 + c * 5, gy - bh + wy, 3, 3, C.gold);
    }
    // stage lights
    [[0.2, C.hot], [0.5, C.cyan], [0.8, C.gold]].forEach(([x, col], i) => {
      const sway = Math.round(Math.sin(t * 1.4 + i * 2) * 26);
      g.globalAlpha = 0.1 + pulse * 0.12; g.fillStyle = col;
      g.beginPath(); g.moveTo(W * x, top); g.lineTo(W * x + sway - 16, gy); g.lineTo(W * x + sway + 16, gy); g.fill();
      g.globalAlpha = 1; Px.rect(g, W * x - 3, top, 6, 3, col);
    });
    Px.rect(g, 0, gy, W, Hh - gy, '#0d0618'); Px.rect(g, 0, gy, W, 2, C.hot); Px.rect(g, 0, gy + 2, W, 3, '#3b2a5c');
    // speaker stacks and backup dancers
    for (const x of [4, W - 22]) { Px.rect(g, x, gy - 30, 18, 30, '#241338'); for (const y of [gy - 26, gy - 13]) { Px.rect(g, x + 4, y, 10, 10, '#0d0618'); Px.rect(g, x + 7, y + 3, 4, 4, '#5c4a80'); } }
    this.dancers.forEach((d, i) => Px.draw(g, d[(step + i) % 4 === 0 ? 2 : (step + i) % 2], W * (0.14 + i * 0.72) - 5, gy - 14 - (step % 2 ? 1 : 0), 1, i === 1));
    if (this.bomb) Px.draw(g, this.fan[Math.floor(t * 9) % 2], this.bomb.x - 10, gy - 28, 2, this.bomb.dir < 0);
    const sy = gy - Math.sin(this.sj * Math.PI) * 14, moving = Math.abs(this.tx - this.sx) > 1;
    Px.draw(g, this.star[this.pose > 0 || this.sj > 0 ? 2 : moving ? Math.floor(t * 8) % 2 : step % 2], this.sx - 10, sy - 28, 2, this.tx < this.sx);
    if (this.pose > 0 && Math.floor(t * 12) % 2) for (const [dx, dy] of [[-14, -30], [13, -24], [-11, -8], [15, -4]]) { Px.rect(g, this.sx + dx - 1, sy + dy, 3, 1, C.gold); Px.rect(g, this.sx + dx, sy + dy - 1, 1, 3, C.gold); }
    // crowd silhouettes
    for (let i = 0; i * 9 < W; i++) { const h = 8 + Math.floor(Px.hash(i) * 6) + ((i + step) % 3 === 0 ? 2 : 0); Px.rect(g, i * 9, Hh - h, 7, h, '#3b2360'); Px.rect(g, i * 9 + 1, Hh - h - 3, 5, 4, '#3b2360'); }
    // viewfinder
    const fw = this.fw || 52, fh = this.fh || 46, L = Math.round(this.fx - fw / 2), T = Math.round(this.fy - fh / 2);
    const col = this.state === 'in' ? C.gold : this.state === 'bomb' ? C.hot : C.ink;
    g.globalAlpha = 0.5; g.fillStyle = '#000';
    g.fillRect(0, 0, W, T); g.fillRect(0, T + fh, W, Hh - T - fh); g.fillRect(0, T, L, fh); g.fillRect(L + fw, T, W - L - fw, fh);
    g.globalAlpha = 1;
    for (const [cx, cy, dx, dy] of [[L, T, 1, 1], [L + fw, T, -1, 1], [L, T + fh, 1, -1], [L + fw, T + fh, -1, -1]]) {
      Px.rect(g, dx > 0 ? cx : cx - 8, dy > 0 ? cy : cy - 2, 8, 2, col); Px.rect(g, dx > 0 ? cx : cx - 2, dy > 0 ? cy : cy - 8, 2, 8, col);
    }
    Px.rect(g, L + fw / 2 - 2, T + fh / 2, 5, 1, col); Px.rect(g, L + fw / 2, T + fh / 2 - 2, 1, 5, col);
    if (Math.floor(t * 2) % 2) Px.rect(g, L + 4, T + 5, 3, 3, '#ff2b2b');
    // hype meter
    const mw = Math.min(W - 60, 120), mx = Math.round((W - mw) / 2);
    Px.rect(g, mx - 1, top + 3, mw + 2, 7, C.deep); Px.rect(g, mx, top + 4, mw * Math.max(0, this.hype) / 100, 5, this.hype > 35 ? C.gold : C.hot);
    Px.text(g, 'HYPE', mx - 4, top + 3, C.ink, 'right');
    if (H.beat < 6) Px.text(g, 'ACTION!', W / 2, Hh * 0.3, C.ink);
  },
  rank: (H, s) => (s >= 7000 ? 'S' : s >= 4500 ? 'A' : s >= 2200 ? 'B' : 'C'),
  stats(H) { return `프레임 유지 ${Math.round(this.inTime)}초 · 머니샷 ${this.shots}컷`; },
  verdict(H) { return this.hype > 0 ? '이 테이크, 그대로 온에어.' : '컷! 스타가 프레임 밖에 너무 오래 있었어.'; }
});
