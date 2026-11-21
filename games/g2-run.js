// ROOFTOP RUN 91 — platform runner. Leap the gaps, dodge the vents, grab every cassette.
GAMES.push({
  id: 'run', title: 'ROOFTOP RUN 91', kind: 'PLATFORMER', genre: 'NEW JACK SWING', col: C.hot,
  sub: '옥상 달리기 플랫포머',
  how: '옥상 사이를 뛰어넘고 환풍구를 피해 카세트를 모아. 스페이스/↑ 로 점프, 공중에서 한 번 더 누르면 2단 점프. 길게 누르면 더 높이.',
  keys: { Space: 0, ArrowUp: 0, KeyW: 0, KeyZ: 0 },
  pad: [{ label: 'JUMP', col: C.hot }],
  song: {
    bpm: 104, swing: 0.24, len: 32, prog: [36, 36, 41, 43], chords: ['m7', 'm7', '9', '9'], stabType: 'square',
    k: ['x......x..x.....', 'x......x.xx.....'], s: ['....x.......x...'], c: ['....x.......x..x'], h: ['x.xxx.xxx.xxx.xx'],
    bass: ['0 . . 0 . . 0 . . . 0 . 3 . 5 .', '0 . . 0 . . 0 . . 12 . 10 . 7 . 5'],
    stab: ['x.....x.........', '......x.x.......']
  },
  start(H) {
    this.me = Px.crew('#0d0618', '#b5713c', C.hot, C.cyan);
    this.px = Math.round(H.W * 0.25); this.gy = H.bot - 26;
    this.cam = 0; this.y = this.gy; this.vy = 0; this.air = false; this.jumps = 0;
    this.lives = 3; this.inv = 0; this.tapes = 0; this.dist = 0; this.seed = Math.floor(Math.random() * 999);
    this.roofs = [{ x: -40, w: H.W + 110, y: this.gy }]; this.obs = []; this.items = [];
  },
  gen(H) {
    const R = () => Px.hash(this.seed++);
    let last = this.roofs[this.roofs.length - 1];
    while (last.x + last.w < this.cam + H.W + 80) {
      const gap = 18 + R() * (this.speed * 0.3), w = 64 + R() * 90;
      const y = Math.max(this.gy - 28, Math.min(this.gy, last.y + Math.max(-14, (R() - 0.5) * 30)));
      const r = { x: last.x + last.w + gap, w, y };
      this.roofs.push(r);
      if (w > 84 && R() < 0.55) this.obs.push({ x: r.x + 34 + R() * (w - 60), y: r.y - 8, w: 9, h: 8 });
      const n = R() < 0.6 ? 3 : 0, overGap = R() < 0.5;
      for (let i = 0; i < n; i++) this.items.push(overGap
        ? { x: r.x - gap / 2 + (i - 1) * 11, y: Math.min(last.y, y) - 26 - (i === 1 ? 7 : 0) }
        : { x: r.x + 14 + i * 12, y: y - 14 });
      last = r;
    }
    this.roofs = this.roofs.filter(r => r.x + r.w > this.cam - 20);
    this.obs = this.obs.filter(o => o.x > this.cam - 20); this.items = this.items.filter(o => o.x > this.cam - 20);
  },
  input(i, H) {
    if (this.jumps >= 2) return;
    this.vy = this.jumps ? -165 : -190; this.jumps++; this.air = true;
    Funk.V.blip(Funk.now(), this.jumps === 1 ? 72 : 79, 0.07);
  },
  hurt(H, respawn) {
    this.lives--; this.inv = 1.6; Funk.V.snare(Funk.now()); H.say('OUCH', C.hot);
    if (this.lives <= 0) return H.end();
    if (respawn) {
      const wx = this.cam + this.px;
      const r = this.roofs.find(r => r.x + r.w - 20 > wx);
      if (r.x + 12 > wx) this.cam = r.x + 12 - this.px;
      this.y = r.y - 34; this.vy = 0; this.jumps = 1; this.air = true;
    }
  },
  update(H, dt) {
    this.speed = 72 + Math.min(52, H.t * 0.85);
    this.cam += this.speed * dt; this.dist += this.speed * dt; H.score += this.speed * dt * 0.5;
    this.inv = Math.max(0, this.inv - dt);
    this.gen(H);
    const wx = this.cam + this.px, prev = this.y;
    this.vy += (H.held[0] && this.vy < 0 ? 430 : 780) * dt; this.y += this.vy * dt;
    let onRoof = false;
    for (const r of this.roofs) {
      if (wx + 3 < r.x || wx - 3 > r.x + r.w) continue;
      if (this.vy >= 0 && prev <= r.y + 2 && this.y >= r.y) { this.y = r.y; this.vy = 0; this.jumps = 0; this.air = false; onRoof = true; }
      else if (this.y > r.y + 4 && prev > r.y + 2) {
        if (this.y - r.y <= 7 && !this.air) { this.y = r.y; onRoof = true; } else return this.hurt(H, true);
      }
    }
    if (!onRoof && !this.air) { this.air = true; this.jumps = 1; }
    if (this.y > H.Hh + 20) return this.hurt(H, true);
    for (const o of this.obs) if (!this.inv && wx + 3 > o.x && wx - 3 < o.x + o.w && this.y > o.y + 1) { this.hurt(H, false); break; }
    for (const it of this.items) if (!it.got && Math.abs(it.x - wx) < 8 && Math.abs(it.y - (this.y - 7)) < 10) {
      it.got = true; this.tapes++; H.score += 100; Funk.V.blip(Funk.now(), 84, 0.08); H.say('+100', C.gold);
    }
  },
  judgeAt(H) { return { x: this.px + 6, y: this.y - 30 }; },
  draw(g, H) {
    const { W, Hh, top, t } = H, cam = Math.floor(this.cam);
    ['#1a0b3a', '#2a0f52', '#4a1663', '#7a1e6a', '#b02a6e'].forEach((c, i) => Px.rect(g, 0, i * H.bot / 5, W, H.bot / 5 + 1, c));
    Px.rect(g, 0, H.bot, W, Hh - H.bot, C.deep);
    for (let r = -9; r <= 9; r++) { const h = Math.round(Math.sqrt(81 - r * r)); Px.rect(g, W * 0.76 - h, top + 20 + r, h * 2, 1, C.ink); }
    // far skyline, slow parallax
    for (let i = Math.floor(cam * 0.25 / 26) - 1; i * 26 - cam * 0.25 < W; i++) {
      const bh = 30 + Math.floor(Px.hash(i) * 50), x = Math.round(i * 26 - cam * 0.25);
      Px.rect(g, x, H.bot - bh, 24, bh, '#2b0f45');
      for (let wy = 0; wy < bh - 6; wy += 6) for (let wxx = 0; wxx < 3; wxx++) if (Px.hash(i * 31 + wy + wxx * 7) > 0.7) Px.rect(g, x + 4 + wxx * 6, H.bot - bh + 4 + wy, 3, 3, '#c2306e');
    }
    for (const r of this.roofs) {
      const x = Math.round(r.x - cam);
      Px.rect(g, x, r.y, r.w, Hh - r.y, '#150a22'); Px.rect(g, x, r.y, r.w, 2, C.cyan); Px.rect(g, x, r.y + 2, r.w, 2, '#3b2a5c');
      for (let wy = 10; r.y + wy < H.bot - 4; wy += 9) for (let wxx = 6; wxx < r.w - 8; wxx += 10) if (Px.hash(Math.floor(r.x) + wy * 3 + wxx) > 0.55) Px.rect(g, x + wxx, r.y + wy, 4, 5, C.gold);
    }
    for (const o of this.obs) {
      const x = Math.round(o.x - cam);
      Px.rect(g, x, o.y, o.w, o.h, '#8f86a8'); Px.rect(g, x, o.y, o.w, 2, '#d9d2ee');
      for (let i = 0; i < 3; i++) Px.rect(g, x + 1, o.y + 3 + i * 2, o.w - 2, 1, '#3b2a5c');
    }
    for (const it of this.items) if (!it.got) {
      const x = Math.round(it.x - cam) - 5, y = Math.round(it.y + Math.sin(t * 5 + it.x) * 1.5) - 3;
      Px.rect(g, x, y, 10, 7, C.gold); Px.rect(g, x + 1, y + 1, 8, 3, C.ink);
      Px.rect(g, x + 2, y + 2, 2, 1, C.deep); Px.rect(g, x + 6, y + 2, 2, 1, C.deep); Px.rect(g, x + 2, y + 5, 6, 1, C.deep);
    }
    if (!this.inv || Math.floor(t * 14) % 2) Px.draw(g, this.me[this.air ? 2 : Math.floor(this.dist / 9) % 2], this.px - 5, this.y - 14);
    for (let i = 0; i < 3; i++) Px.rect(g, 6 + i * 8, top + 4, 6, 6, i < this.lives ? C.hot : '#3b2a5c');
    Px.text(g, 'TAPE ' + this.tapes, W - 5, top + 3, C.gold, 'right');
    if (H.beat < 6) Px.text(g, 'RUN!', W / 2, Hh * 0.3, C.ink);
  },
  rank: (H, s) => (s >= 9000 ? 'S' : s >= 6000 ? 'A' : s >= 3000 ? 'B' : 'C'),
  stats(H) { return `카세트 ${this.tapes}개 · 달린 거리 ${Math.round(this.dist / 10)}m · 남은 목숨 ${Math.max(0, this.lives)}`; },
  verdict(H) { return this.lives > 0 ? '트랙이 끝날 때까지 한 번도 안 멈췄어. 옥상의 주인.' : '옥상에서 미끄러졌어. 다시 뛰자.'; }
});
