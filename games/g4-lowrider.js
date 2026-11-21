// SUNSET HOPPER — cruise the boulevard and hit the hydraulic switches on the beat.
GAMES.push({
  id: 'lowrider', title: 'SUNSET HOPPER', genre: 'G-FUNK', col: C.violet,
  sub: '로우라이더 크루징',
  how: '도로 위 스위치가 차 밑 링에 닿는 순간 눌러. ← 뒤 바운스, ↑/스페이스 점프, → 앞 바운스.',
  keys: { ArrowLeft: 0, KeyA: 0, ArrowUp: 1, Space: 1, KeyW: 1, ArrowRight: 2, KeyD: 2 },
  pad: [{ label: 'REAR', key: '← 뒤', col: C.hot }, { label: 'HOP', key: '↑ 점프', col: C.gold }, { label: 'FRONT', key: '→ 앞', col: C.cyan }],
  song: {
    bpm: 96, swing: 0.1, len: 26, prog: [31, 31, 36, 38], chords: ['m7', 'm7', 'm9', '9'],
    k: ['x..x....x.x.....', 'x..x....x.x...x.'], s: ['....x.......x...'], c: ['....x.......x...'], h: ['x.x.x.x.x.x.x.x.'],
    bass: ['0 . 0 . . 12 . 0 . . 0 . 10 . 12 .', '0 . 0 . . 12 . 0 . . 7 . 5 . 3 .'],
    stab: ['....x.......x...'],
    lead: ['. . . . . . . . . . . . . . . .', '. . . . . . . . . . . . . . . .', '19 . . . . . . . 17 . . . 15 . 12 .', '12 . . . . . 15 . 14 . . . . . . .']
  },
  start(H) {
    const T = [
      [[0, 0], [8, 2]], [[0, 0], [4, 2], [8, 0], [12, 2]], [[0, 0], [4, 2], [8, 1], [12, 1]],
      [[0, 0], [2, 2], [4, 0], [8, 1], [12, 2]], [[0, 0], [2, 2], [4, 0], [6, 2], [8, 1], [12, 1], [14, 1]]
    ];
    const notes = [];
    for (let b = 2; b < 25; b++) {
      const lvl = Math.min(4, Math.floor((b - 2) / 5) + (b % 2));
      for (const [s, lane] of T[lvl]) notes.push({ t: H.at(b, s), lane });
    }
    this.tr = H.track(notes);
    this.y = [0, 0, 0]; this.v = [0, 0, 0]; // rear, air, front
    this.rings = [];
  },
  input(lane, H) {
    const j = H.hit(this.tr, lane);
    const pow = j && j !== 'MISS' ? 1 : 0.45;
    this.v[lane] = (lane === 1 ? 430 : 330) * pow;
    if (j && j !== 'MISS') this.rings.push({ at: performance.now(), col: this.pad[lane].col });
  },
  update(H, dt) {
    for (let i = 0; i < 3; i++) {
      this.v[i] -= (i === 1 ? 1500 : 1300) * dt; this.y[i] += this.v[i] * dt;
      if (this.y[i] < 0) { this.y[i] = 0; this.v[i] = this.v[i] < -120 ? -this.v[i] * 0.3 : 0; }
    }
  },
  judgeAt: H => ({ x: H.W * 0.3, y: H.pad.y - 190 }),
  draw(g, H) {
    const { W, Hh, pad, pulse, t } = H, road = pad.y - 78, speed = Math.min(300, W * 0.55), carX = Math.max(W * 0.3, Math.min(44, W / 9) * 3);
    const sky = g.createLinearGradient(0, 0, 0, road);
    sky.addColorStop(0, '#2a0f52'); sky.addColorStop(0.55, '#c2306e'); sky.addColorStop(1, '#ffb347');
    g.fillStyle = sky; g.fillRect(0, 0, W, road);
    // sun with slats
    const sx = W * 0.68, sr = Math.min(W, road) * 0.2, sy = road - sr * 0.55;
    g.save(); g.beginPath(); g.rect(0, 0, W, road); g.clip();
    g.fillStyle = '#ffe08a'; g.beginPath(); g.arc(sx, sy, sr + pulse * 4, 0, 7); g.fill();
    g.fillStyle = '#e0457a';
    for (let i = 0; i < 5; i++) g.fillRect(sx - sr - 6, sy + sr * (0.12 + i * 0.19), sr * 2 + 12, 3 + i * 1.6);
    // far hills
    g.fillStyle = '#5a1c63'; g.beginPath(); g.moveTo(0, road);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, road - 26 - Math.sin((x + t * 12) * 0.012) * 18 - Math.sin((x + t * 12) * 0.031) * 8);
    g.lineTo(W, road); g.fill();
    // palms (parallax)
    for (let i = 0; i < 6; i++) {
      const gap = 240, x = ((i * gap - t * speed * 0.45) % (gap * 6) + gap * 6) % (gap * 6) - gap, h = 120 + (i % 3) * 26;
      g.strokeStyle = '#1b0a2c'; g.lineWidth = 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, road); g.quadraticCurveTo(x + 12, road - h * 0.5, x + 4, road - h); g.stroke();
      g.lineWidth = 5;
      for (let k = 0; k < 7; k++) {
        const a = -Math.PI * (0.02 + k / 6 * 0.96), ex = x + 4 + Math.cos(a) * 46, ey = road - h + Math.sin(a) * 26 + 18;
        g.beginPath(); g.moveTo(x + 4, road - h); g.quadraticCurveTo(x + 4 + Math.cos(a) * 30, road - h + Math.sin(a) * 34, ex, ey); g.stroke();
      }
    }
    g.restore();
    // road
    g.fillStyle = '#150a22'; g.fillRect(0, road, W, Hh - road);
    g.fillStyle = C.ink; g.fillRect(0, road, W, 3);
    g.fillStyle = 'rgba(255,241,214,.5)';
    for (let x = -((t * speed) % 90); x < W; x += 90) g.fillRect(x, road + 40, 46, 5);
    // hit ring + switches riding the road toward it
    const ry = road + 42;
    g.strokeStyle = C.ink; g.lineWidth = 3; g.globalAlpha = 0.6 + pulse * 0.4;
    g.beginPath(); g.arc(carX, ry, 22, 0, 7); g.stroke(); g.globalAlpha = 1;
    const G = ['◀', '▲', '▶'];
    for (const n of this.tr.notes) {
      const d = n.t - t;
      if (d > 4) break;
      if ((n.done && n.j !== 'MISS') || d < -0.4) continue;
      const x = carX + d * speed;
      if (x > W + 30) continue;
      g.globalAlpha = n.done ? 0.25 : 1;
      g.fillStyle = this.pad[n.lane].col; g.beginPath(); g.arc(x, ry, n.lane === 1 ? 20 : 17, 0, 7); g.fill();
      Art.text(g, G[n.lane], x, ry + 1, 17, C.deep, BODY);
    }
    g.globalAlpha = 1;
    const nowMs = performance.now();
    this.rings = this.rings.filter(r => nowMs - r.at < 320);
    for (const r of this.rings) {
      const a = (nowMs - r.at) / 320;
      g.strokeStyle = r.col; g.globalAlpha = 1 - a; g.lineWidth = 4;
      g.beginPath(); g.arc(carX, ry, 22 + a * 40, 0, 7); g.stroke();
    }
    g.globalAlpha = 1;
    // car
    const s = Math.min(44, W / 9), air = this.y[1] * 0.3;
    g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(carX, road + 6, s * 2.6 * (1 - air / 400), 7, 0, 0, 7); g.fill();
    Art.car(g, carX, road + 4, s, this.y[0] * 0.3 + pulse * 2, this.y[2] * 0.3 + pulse * 2, air, C.violet, t * 9);
    if (H.beat < 8) Art.text(g, H.beat < 4 ? 'CRUISIN\'' : ['4', '3', '2', '1'][Math.floor(H.beat) - 4] || '', W / 2, road * 0.3, 32, C.ink);
  },
  verdict: (H, r) => ({ S: '선셋 대로 전체가 널 쳐다봐.', A: '하이드로릭이 박자를 탔어.', B: '서스펜션 워밍업 끝. 한 바퀴 더!', C: '스위치는 비트에 맞춰서.' }[r])
});
