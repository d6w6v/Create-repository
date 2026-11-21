// SUNSET HOPPER — top-down cruising. Weave through traffic, hop the potholes, stack the gold.
GAMES.push({
  id: 'lowrider', title: 'SUNSET HOPPER', kind: 'DRIVING', genre: 'G-FUNK', col: C.violet,
  sub: '로우라이더 드라이빙',
  how: '← → 로 차선을 바꿔 차를 피하고, 스페이스/↑ 로 하이드로릭 점프를 해서 포트홀을 넘어. 금화는 다 챙겨.',
  keys: { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, Space: 1, KeyW: 1, ArrowRight: 2, KeyD: 2 },
  pad: [{ label: '<', col: C.hot }, { label: 'HOP', col: C.gold }, { label: '>', col: C.cyan }],
  song: {
    bpm: 96, swing: 0.1, len: 26, prog: [31, 31, 36, 38], chords: ['m7', 'm7', 'm9', '9'],
    k: ['x..x....x.x.....', 'x..x....x.x...x.'], s: ['....x.......x...'], c: ['....x.......x...'], h: ['x.x.x.x.x.x.x.x.'],
    bass: ['0 . 0 . . 12 . 0 . . 0 . 10 . 12 .', '0 . 0 . . 12 . 0 . . 7 . 5 . 3 .'],
    stab: ['....x.......x...'],
    lead: ['. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '19 . . . . . . . 17 . . . 15 . 12 .', '12 . . . . . 15 . 14 . . . . . . .']
  },
  layout(H) { this.rw = Math.min(H.W - 44, 116); this.rx = Math.round((H.W - this.rw) / 2); this.lw = this.rw / 4; this.cy = H.bot - 22; },
  start(H) {
    this.x = H.W / 2; this.z = 0; this.vz = 0; this.lives = 3; this.inv = 0; this.coins = 0; this.scroll = 0; this.spawn = 1.5; this.ents = []; this.hops = 0;
  },
  input(i, H) { if (i === 1 && this.z === 0) { this.vz = 96; Funk.V.blip(Funk.now(), 55, 0.1); } },
  crash(H) {
    this.lives--; this.inv = 1.6; Funk.V.snare(Funk.now()); H.say('CRASH', C.hot);
    if (this.lives <= 0) H.end();
  },
  update(H, dt) {
    const speed = this.speed = 95 + Math.min(80, H.t * 1.4);
    this.scroll += speed * dt; H.score += speed * dt * 0.4; this.inv = Math.max(0, this.inv - dt);
    this.x += ((H.held[2] ? 1 : 0) - (H.held[0] ? 1 : 0)) * 95 * dt;
    this.x = Math.max(this.rx + 7, Math.min(this.rx + this.rw - 7, this.x));
    if (this.z > 0 || this.vz > 0) { this.vz -= 340 * dt; this.z += this.vz * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; } }
    this.spawn -= dt;
    if (this.spawn <= 0) {
      this.spawn = Math.max(0.42, 0.85 - H.t * 0.006);
      const lane = Math.floor(Math.random() * 4), lx = this.rx + (lane + 0.5) * this.lw, r = Math.random();
      if (r < 0.5) this.ents.push({ k: 'car', x: lx, y: -24, w: 12, h: 20, v: 0.5 + Math.random() * 0.2, col: [C.hot, C.cyan, C.lime, C.gold][Math.floor(Math.random() * 4)] });
      else if (r < 0.72) { const l2 = Math.min(2, lane); this.ents.push({ k: 'hole', x: this.rx + (l2 + 1) * this.lw, y: -10, w: this.lw * 2 - 4, h: 7, v: 1 }); }
      else for (let i = 0; i < 3; i++) this.ents.push({ k: 'coin', x: lx, y: -10 - i * 14, w: 6, h: 6, v: 1 });
    }
    for (const e of this.ents) {
      e.y += speed * e.v * dt;
      if (e.dead || Math.abs(e.x - this.x) > (e.w + 10) / 2 || Math.abs(e.y - this.cy) > (e.h + 18) / 2) continue;
      if (e.k === 'coin') { e.dead = true; this.coins++; H.score += 100; Funk.V.blip(Funk.now(), 88, 0.07); H.say('+100', C.gold); }
      else if (e.k === 'hole') { if (this.z > 2) { if (!e.cleared) { e.cleared = true; this.hops++; H.score += 150; H.say('HOP +150', C.cyan); } } else if (!this.inv) { e.dead = true; this.crash(H); } }
      else if (!this.inv) { e.dead = true; this.crash(H); }
    }
    this.ents = this.ents.filter(e => !e.dead && e.y < H.Hh + 30);
  },
  judgeAt(H) { return { x: this.x, y: this.cy - 30 }; },
  car(g, x, y, col, lights) {
    x = Math.round(x) - 6; y = Math.round(y) - 10;
    Px.rect(g, x, y, 12, 20, col); Px.rect(g, x + 1, y - 1, 10, 1, col); Px.rect(g, x + 1, y + 20, 10, 1, col);
    Px.rect(g, x + 2, y + 5, 8, 3, '#0d0618'); Px.rect(g, x + 2, y + 13, 8, 2, '#0d0618'); Px.rect(g, x + 2, y + 8, 8, 5, 'rgba(255,255,255,.25)');
    Px.rect(g, x + 1, y, 3, 1, lights); Px.rect(g, x + 8, y, 3, 1, lights);
    Px.rect(g, x - 1, y + 3, 1, 4, '#0d0618'); Px.rect(g, x + 12, y + 3, 1, 4, '#0d0618'); Px.rect(g, x - 1, y + 14, 1, 4, '#0d0618'); Px.rect(g, x + 12, y + 14, 1, 4, '#0d0618');
  },
  draw(g, H) {
    const { W, Hh, top, t } = H, { rx, rw, lw } = this, s = Math.floor(this.scroll);
    // beach on the left, boardwalk on the right, all in sunset light
    Px.rect(g, 0, 0, W, Hh, '#e8935a');
    Px.rect(g, 0, 0, Math.max(4, rx * 0.4), Hh, '#c2306e');
    for (let y = -8 + (s >> 2) % 8; y < Hh; y += 8) Px.rect(g, Math.max(4, rx * 0.4) - 2 + Math.round(Math.sin((y - (s >> 2)) * 0.4) * 1.5), y, 2, 5, '#ffd9a0');
    Px.rect(g, rx + rw + 6, 0, W, Hh, '#b5564a');
    for (let y = -12 + s % 12; y < Hh; y += 12) Px.rect(g, rx + rw + 6, y, W, 1, '#8a3a40');
    // palms scrolling past
    for (let i = Math.floor(s / 70) - 1; i * 70 - s < Hh; i++) for (const side of [0, 1]) {
      const px = side ? rx + rw + 12 : rx - 12, py = Hh - (i * 70 - s) - (side ? 30 : 0);
      Px.rect(g, px + 2, py + 3, 9, 9, 'rgba(60,10,50,.35)');
      for (const [dx, dy, w, h] of [[-5, -1, 11, 3], [-1, -5, 3, 11], [-4, -4, 3, 3], [2, -4, 3, 3], [-4, 2, 3, 3], [2, 2, 3, 3]]) Px.rect(g, px + dx, py + dy, w, h, '#1f6e4a');
      Px.rect(g, px - 1, py - 1, 3, 3, '#7a4a2a');
    }
    // road
    Px.rect(g, rx - 3, 0, rw + 6, Hh, '#ffe9c2'); Px.rect(g, rx, 0, rw, Hh, '#2b1a3d');
    for (let l = 1; l < 4; l++) for (let y = -16 + s % 16; y < Hh; y += 16) Px.rect(g, rx + l * lw - 1, y, 1, 8, l === 2 ? C.gold : '#8f86a8');
    for (const e of this.ents) {
      if (e.k === 'hole') { Px.rect(g, e.x - e.w / 2, e.y - 3, e.w, 7, '#0d0618'); Px.rect(g, e.x - e.w / 2 + 2, e.y - 4, e.w - 4, 9, '#0d0618'); Px.rect(g, e.x - e.w / 2, e.y - 4, e.w, 1, C.gold); }
      else if (e.k === 'coin') { const w = [6, 4, 2, 4][Math.floor(t * 8 + e.y * 0.05) & 3]; Px.rect(g, e.x - w / 2, e.y - 3, w, 6, C.gold); Px.rect(g, e.x - w / 2, e.y - 3, 1, 6, '#fff3b0'); }
      else this.car(g, e.x, e.y, e.col, '#ff2b2b');
    }
    // the lowrider: shadow stays on the road, body lifts with the hop
    const z = Math.round(this.z);
    g.globalAlpha = 0.4; Px.rect(g, this.x - 6 + z / 2, this.cy - 9 + z / 2, 12, 20, '#000'); g.globalAlpha = 1;
    if (!this.inv || Math.floor(t * 14) % 2) {
      this.car(g, this.x, this.cy - z, C.violet, C.gold);
      Px.rect(g, Math.round(this.x) - 1, this.cy - z - 10, 2, 20, C.ink);
    }
    for (let i = 0; i < 3; i++) Px.rect(g, 6 + i * 8, top + 4, 6, 6, i < this.lives ? C.hot : '#5a3a4a');
    Px.text(g, '$' + this.coins, W - 5, top + 3, C.gold, 'right');
    if (H.beat < 6) Px.text(g, 'CRUISE!', W / 2, Hh * 0.3, C.ink);
  },
  rank: (H, s) => (s >= 5200 ? 'S' : s >= 3400 ? 'A' : s >= 1700 ? 'B' : 'C'),
  stats(H) { return `금화 ${this.coins}개 · 포트홀 점프 ${this.hops}번 · 남은 목숨 ${Math.max(0, this.lives)}`; },
  verdict(H) { return this.lives > 0 ? '해 질 때까지 긁힌 데 하나 없이 완주.' : '범퍼가 나갔어. 정비하고 다시 나가자.'; }
});
