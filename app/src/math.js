(function () {
  const M = {};

  M.diceMult = chance => Math.floor(99 / chance * 10000) / 10000;
  M.diceRoll = r => Math.floor(r * 10001) / 100;
  M.crashPoint = r => Math.max(1, Math.floor(0.99 / (1 - r) * 100) / 100);

  M.minesMult = (mines, picks) => {
    let m = 0.99;
    for (let i = 0; i < picks; i++) m *= (25 - i) / (25 - mines - i);
    return Math.floor(m * 100) / 100;
  };

  M.PLINKO = {"8":[[6,3,1.3,0.7,0.6,0.7,1.3,3,6],[12,4.5,1.3,0.5,0.4,0.5,1.3,4.5,12],[25,5.8,1,0.3,0.3,0.3,1,5.8,25]],"10":[[8.5,4.9,2.6,1.2,0.6,0.5,0.6,1.2,2.6,4.9,8.5],[23,8.6,2.7,0.9,0.5,0.5,0.5,0.9,2.7,8.6,23],[84,17,2.3,0.4,0.3,0.3,0.3,0.4,2.3,17,84]],"12":[[8.5,5.7,3.6,2.1,1.1,0.6,0.5,0.6,1.1,2.1,3.6,5.7,8.5],[33,17,7.1,2.5,0.8,0.3,0.3,0.3,0.8,2.5,7.1,17,33],[145,43,9.6,1.5,0.3,0.2,0.2,0.2,0.3,1.5,9.6,43,145]],"14":[[17,10,6,3.2,1.6,0.9,0.6,0.6,0.6,0.9,1.6,3.2,6,10,17],[64,30,12,4.3,1.4,0.6,0.5,0.5,0.5,0.6,1.4,4.3,12,30,64],[375,105,24,4,0.6,0.3,0.3,0.3,0.3,0.3,0.6,4,24,105,375]],"16":[[15,10,6.7,4.3,2.5,1.5,0.9,0.6,0.6,0.6,0.9,1.5,2.5,4.3,6.7,10,15],[115,59,28,12,4.1,1.2,0.4,0.3,0.3,0.3,0.4,1.2,4.1,12,28,59,115],[900,275,71,14,2.1,0.4,0.2,0.2,0.2,0.2,0.2,0.4,2.1,14,71,275,900]]};
  M.plinkoPath = (rows, rnd) => { const p = []; for (let i = 0; i < rows; i++) p.push(rnd() < 0.5 ? 0 : 1); return p; };

  M.SLOT = {
    syms: ['W', 'S', '7', 'D', 'B', 'C', 'H', 'L', 'G'],
    weights: { W: 2.5, S: 2, '7': 3, D: 4, B: 5, C: 6, H: 8, L: 9, G: 9 },
    pay: { W: [30, 120, 600], '7': [25, 100, 500], D: [18, 60, 250], B: [12, 36, 150], C: [9, 22, 90], H: [6, 18, 60], L: [5, 12, 40], G: [5, 12, 40] },
    scat: { 3: [2, 8], 4: [10, 12], 5: [50, 20] },
    lines: [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[1,0,1,2,1]],
    fsMult: 2
  };
  M.slotSym = rnd => {
    const w = M.SLOT.weights; let tot = 0; for (const k in w) tot += w[k];
    let r = rnd() * tot; for (const k in w) { r -= w[k]; if (r < 0) return k; } return 'G';
  };
  M.slotSpin = rnd => { const g = []; for (let x = 0; x < 5; x++) { const c = []; for (let y = 0; y < 3; y++) c.push(M.slotSym(rnd)); g.push(c); } return g; };
  M.slotEval = grid => {
    const S = M.SLOT, lines = [];
    S.lines.forEach((ln, i) => {
      const seq = ln.map((y, x) => grid[x][y]);
      if (seq[0] === 'S') return;
      let w = 0; while (w < 5 && seq[w] === 'W') w++;
      let best = null;
      if (w >= 3) best = { sym: 'W', n: w, pay: S.pay.W[w - 3] };
      const base = seq.find(s => s !== 'W');
      if (base && base !== 'S') {
        let n = 0; while (n < 5 && (seq[n] === base || seq[n] === 'W')) n++;
        if (n >= 3) { const p = S.pay[base][n - 3]; if (!best || p > best.pay) best = { sym: base, n, pay: p }; }
      }
      if (best) lines.push({ i, sym: best.sym, n: best.n, mult: best.pay / 10 });
    });
    const scatPos = []; grid.forEach((c, x) => c.forEach((s, y) => { if (s === 'S') scatPos.push([x, y]); }));
    const sc = Math.min(5, scatPos.length), sp = S.scat[sc];
    const total = lines.reduce((a, l) => a + l.mult, 0) + (sp ? sp[0] : 0);
    return { lines, scatPos: sp ? scatPos : [], scatMult: sp ? sp[0] : 0, fs: sp ? sp[1] : 0, total };
  };

  M.ROUL_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
  M.ROUL_ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  M.roulColor = n => n === 0 ? 'green' : M.ROUL_RED.includes(n) ? 'red' : 'black';
  M.roulWin = (key, n) => {
    if (key.startsWith('n')) return +key.slice(1) === n ? 36 : 0;
    if (key[0] === 's' || key[0] === 'q') { const L = key.slice(1).split('-'); return L.includes(String(n)) ? 36 / L.length : 0; }
    if (n === 0) return 0;
    const red = M.ROUL_RED.includes(n);
    switch (key) {
      case 'red': return red ? 2 : 0;
      case 'black': return red ? 0 : 2;
      case 'odd': return n % 2 ? 2 : 0;
      case 'even': return n % 2 ? 0 : 2;
      case 'low': return n <= 18 ? 2 : 0;
      case 'high': return n >= 19 ? 2 : 0;
      case 'd1': return n <= 12 ? 3 : 0;
      case 'd2': return n >= 13 && n <= 24 ? 3 : 0;
      case 'd3': return n >= 25 ? 3 : 0;
      case 'c1': return n % 3 === 1 ? 3 : 0;
      case 'c2': return n % 3 === 2 ? 3 : 0;
      case 'c3': return n % 3 === 0 ? 3 : 0;
    }
    return 0;
  };

  M.card = rnd => ({ r: 1 + Math.floor(rnd() * 13), s: Math.floor(rnd() * 4) });
  M.cardVal = c => c.r === 1 ? 11 : Math.min(10, c.r);
  M.hand = cards => {
    let t = 0, aces = 0;
    cards.forEach(c => { t += M.cardVal(c); if (c.r === 1) aces++; });
    while (t > 21 && aces) { t -= 10; aces--; }
    return { total: t, soft: aces > 0, bj: cards.length === 2 && t === 21 };
  };

  M.KENO = {"1":[0,3.96],"2":[0,1.7,5.8],"3":[0,0,5.9,15],"4":[0,0,2.6,9.1,32],"5":[0,0,0,8,32,125],"6":[0,0,0,4,15,57,220],"7":[0,0,0,0,15,44,125,365],"8":[0,0,0,0,7.9,23,69,200,595],"9":[0,0,0,0,0,30,66,145,320,700],"10":[0,0,0,0,0,16,37,82,185,415,940]};
  M.kenoDraw = rnd => { const a = [...Array(40).keys()].map(i => i + 1); for (let i = 39; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, 10); };

  M.TOWER = [{ id: 'easy', cols: 4, safe: 3 }, { id: 'medium', cols: 3, safe: 2 }, { id: 'hard', cols: 2, safe: 1 }, { id: 'expert', cols: 3, safe: 1 }];
  M.TOWER_ROWS = 9;
  M.towerMult = (lvl, rows) => { const d = M.TOWER[lvl]; return Math.floor(0.99 * Math.pow(d.cols / d.safe, rows) * 100) / 100; };

  M.hiloP = (rank, hi) => hi ? (rank === 1 ? 12 : 14 - rank) / 13 : (rank === 13 ? 12 : rank) / 13;
  M.hiloWin = (rank, hi, next) => hi ? (rank === 1 ? next > 1 : next >= rank) : (rank === 13 ? next < 13 : next <= rank);
  M.hiloStep = (rank, hi) => 0.99 / M.hiloP(rank, hi);

  M.CASES = {
    stardust: { m: [0.2, 0.4, 0.7, 1.1, 1.6, 2.5, 5, 12, 40], w: [2510, 2600, 1700, 1480, 901, 515, 219, 60, 15] },
    nebula: { m: [0.1, 0.3, 0.6, 1.2, 2.5, 5, 12, 40, 150], w: [4130, 2300, 1400, 1058, 647, 324, 112, 24, 5] },
    nova: { m: [0, 0.2, 0.5, 1.2, 3, 10, 30, 150, 1000], w: [5048, 2000, 1200, 983, 534, 169, 56, 9, 1] }
  };
  M.CASE_IDS = ['stardust', 'nebula', 'nova'];
  M.caseRoll = (c, rnd) => { const w = M.CASES[c].w; let r = Math.floor(rnd() * 10000); for (let i = 0; i < 9; i++) { r -= w[i]; if (r < 0) return i; } return 0; };
  M.caseOdds = (c, i) => M.CASES[c].w[i] / 100;

  M.prng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  M.AR = { w: 28, h: 18, n: 600, ms: 100, D: [[0, -1], [1, 0], [0, 1], [-1, 0]], rings: [420, 480, 540], len0: 4 };
  M.arLen = p => p.b.length + p.grow;
  M.arFree = (s, x, y) => {
    const A = M.AR, k = s.ring;
    if (x < k || y < k || x >= A.w - k || y >= A.h - k) return false;
    for (const p of s.sn) for (const c of p.b) if (c[0] === x && c[1] === y) return false;
    return !s.food.some(f => f.x === x && f.y === y);
  };
  M.arSpawn = (s, k) => {
    const A = M.AR;
    for (let i = 0; i < 300; i++) {
      const x = Math.floor(s.r() * A.w), y = Math.floor(s.r() * A.h);
      if (!M.arFree(s, x, y)) continue;
      if (s.sn.some(p => Math.abs(p.b[0][0] - x) + Math.abs(p.b[0][1] - y) < 2)) continue;
      s.food.push({ x, y, k }); return true;
    }
    return false;
  };
  M.arNew = seed => {
    const A = M.AR, s = { r: M.prng(seed), br: [M.prng((seed ^ 0x5bd1e995) >>> 0), M.prng((seed + 0x9e3779b9) >>> 0)], f: 0, ring: 0, food: [], sn: [], end: null, ev: [], star: 40, bolt: 110 };
    const mk = (x, y, dir) => { const b = []; for (let i = 0; i < A.len0; i++) b.push([x - A.D[dir][0] * i, y - A.D[dir][1] * i]); return { b, dir, grow: 0, boost: 0, bolt: 0, fuel: 0, dead: false }; };
    s.sn = [mk(5, 4, 1), mk(A.w - 6, A.h - 5, 3)];
    for (let i = 0; i < 7; i++) M.arSpawn(s, 1);
    return s;
  };
  M.arFast = (s, p) => s.f % 2 === 0 && (p.bolt > 0 || (p.boost && M.arLen(p) > M.AR.len0));
  M.arStep = (s, codes) => {
    const A = M.AR;
    if (s.end) return;
    s.ev = [];
    s.sn.forEach((p, i) => {
      const c = codes[i] | 0, tn = c & 7;
      if (tn >= 1 && tn <= 4 && tn - 1 !== (p.dir + 2) % 4) p.dir = tn - 1;
      p.boost = c & 8 ? 1 : 0;
    });
    const fast = s.sn.map(p => M.arFast(s, p));
    for (let k = 0; k < 2 && !s.end; k++) {
      const mv = s.sn.map((p, i) => k === 0 || fast[i]);
      if (!mv[0] && !mv[1]) break;
      const old = s.sn.map(p => p.b[0]);
      const nh = s.sn.map((p, i) => mv[i] ? [p.b[0][0] + A.D[p.dir][0], p.b[0][1] + A.D[p.dir][1]] : null);
      s.sn.forEach((p, i) => { if (!mv[i]) return; if (p.grow > 0) p.grow--; else p.b.pop(); });
      const dead = [false, false], head = [false, false];
      for (let i = 0; i < 2; i++) {
        const h = nh[i]; if (!h) continue;
        if (h[0] < s.ring || h[1] < s.ring || h[0] >= A.w - s.ring || h[1] >= A.h - s.ring) { dead[i] = 'wall'; continue; }
        for (let j = 0; j < 2 && !dead[i]; j++) if (s.sn[j].b.some(c => c[0] === h[0] && c[1] === h[1])) dead[i] = j === i ? 'self' : 'body';
      }
      if (nh[0] && nh[1] && ((nh[0][0] === nh[1][0] && nh[0][1] === nh[1][1]) || (nh[0][0] === old[1][0] && nh[0][1] === old[1][1] && nh[1][0] === old[0][0] && nh[1][1] === old[0][1]))) { dead[0] = dead[1] = 'head'; head[0] = head[1] = true; }
      if (nh[0] && !nh[1] && nh[0][0] === old[1][0] && nh[0][1] === old[1][1]) dead[0] = 'body';
      if (nh[1] && !nh[0] && nh[1][0] === old[0][0] && nh[1][1] === old[0][1]) dead[1] = 'body';
      s.sn.forEach((p, i) => { if (nh[i]) p.b.unshift(nh[i]); });
      for (let i = 0; i < 2; i++) {
        if (!nh[i] || dead[i]) continue;
        const h = nh[i], fi = s.food.findIndex(f => f.x === h[0] && f.y === h[1]);
        if (fi < 0) continue;
        const fd = s.food.splice(fi, 1)[0], p = s.sn[i];
        if (fd.k === 1) p.grow += 1; else if (fd.k === 2) p.grow += 3; else p.bolt = 30;
        s.ev.push({ t: 'eat', i, k: fd.k, x: h[0], y: h[1] });
      }
      if (dead[0] || dead[1]) {
        dead.forEach((v, i) => { if (v) { s.sn[i].dead = true; s.ev.push({ t: 'die', i, why: v }); } });
        const la = M.arLen(s.sn[0]), lb = M.arLen(s.sn[1]);
        const win = dead[0] && dead[1] ? (la > lb ? 0 : lb > la ? 1 : -1) : dead[0] ? 1 : 0;
        s.end = { win, why: head[0] ? 'head' : dead[0] && dead[1] ? 'both' : 'crash', who: dead[0] && dead[1] ? -1 : dead[0] ? 0 : 1 };
      }
    }
    if (s.end) return;
    s.sn.forEach((p, i) => {
      if (p.bolt > 0) p.bolt--;
      else if (p.boost && M.arLen(p) > A.len0) {
        p.fuel++;
        if (p.fuel >= 6) { p.fuel = 0; if (p.grow > 0) p.grow--; else { const tl = p.b.pop(); if (tl && M.arFree(s, tl[0], tl[1]) && s.food.length < 14) s.food.push({ x: tl[0], y: tl[1], k: 1 }); } }
      }
    });
    s.f++;
    const ri = A.rings.indexOf(s.f);
    if (ri >= 0) {
      s.ring = ri + 1; s.ev.push({ t: 'ring', n: s.ring });
      const k = s.ring, inR = c => c[0] < k || c[1] < k || c[0] >= A.w - k || c[1] >= A.h - k;
      s.food = s.food.filter(f => !inR([f.x, f.y]));
      const dead = s.sn.map(p => p.b.some(inR));
      if (dead[0] || dead[1]) {
        dead.forEach((v, i) => { if (v) { s.sn[i].dead = true; s.ev.push({ t: 'die', i, why: 'ring' }); } });
        const la = M.arLen(s.sn[0]), lb = M.arLen(s.sn[1]);
        s.end = { win: dead[0] && dead[1] ? (la > lb ? 0 : lb > la ? 1 : -1) : dead[0] ? 1 : 0, why: 'ring', who: dead[0] && dead[1] ? -1 : dead[0] ? 0 : 1 };
        return;
      }
    }
    if (s.food.filter(f => f.k === 1).length < 6) M.arSpawn(s, 1);
    if (s.f >= s.star && !s.food.some(f => f.k === 2)) { M.arSpawn(s, 2); s.star = s.f + 80; }
    if (s.f >= s.bolt && !s.food.some(f => f.k === 3)) { M.arSpawn(s, 3); s.bolt = s.f + 150; }
    if (s.f >= A.n) {
      const la = M.arLen(s.sn[0]), lb = M.arLen(s.sn[1]);
      s.end = { win: la > lb ? 0 : lb > la ? 1 : -1, why: 'time', who: -1 };
    }
  };
  M.arBot = (s, i) => {
    const A = M.AR, W = A.w, H = A.h, p = s.sn[i], o = s.sn[1 - i], r = s.br[i], k = s.ring;
    const G = new Uint8Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < k || y < k || x >= W - k || y >= H - k) G[y * W + x] = 1;
    s.sn.forEach(q => q.b.forEach((c, j) => { if (j < q.b.length - 1 || q.grow > 0) G[c[1] * W + c[0]] = 1; }));
    const soon = A.rings.find(f => f > s.f && f - s.f <= 25);
    const edge = soon ? k + 1 : k;
    const area = (sx, sy, cap) => {
      const seen = new Uint8Array(W * H), q = [sy * W + sx]; seen[q[0]] = 1; let n = 0;
      while (q.length && n < cap) { const c = q.shift(); n++; const x = c % W, y = (c - x) / W; for (const d of A.D) { const nx = x + d[0], ny = y + d[1]; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx; if (G[j] || seen[j]) continue; seen[j] = 1; q.push(j); } }
      return n;
    };
    const hx = p.b[0][0], hy = p.b[0][1], len = M.arLen(p), ol = M.arLen(o);
    let tg = null, tb = 1e9;
    for (const f of s.food) { const dd = Math.abs(f.x - hx) + Math.abs(f.y - hy) - (f.k === 2 ? 5 : f.k === 3 ? 3 : 0); if (dd < tb) { tb = dd; tg = [f.x, f.y]; } }
    if (len > ol + 2 && !o.dead && r() < 0.6) { const od = A.D[o.dir]; tg = [Math.max(k, Math.min(W - 1 - k, o.b[0][0] + od[0] * 3)), Math.max(k, Math.min(H - 1 - k, o.b[0][1] + od[1] * 3))]; }
    const opts = [p.dir, (p.dir + 1) % 4, (p.dir + 3) % 4];
    const wantB = len > 7 && tb > 7 && tb < 30 && r() < 0.35, fastN = s.f % 2 === 0 && (p.bolt > 0 || (wantB && len > A.len0));
    const blk = (x, y) => x < 0 || y < 0 || x >= W || y >= H || G[y * W + x];
    const ohs = o.dead ? [] : A.D.map(d => [o.b[0][0] + d[0], o.b[0][1] + d[1]]);
    let best = p.dir, bs = -1e12;
    for (const d of opts) {
      const nx = hx + A.D[d][0], ny = hy + A.D[d][1];
      let sc;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H || G[ny * W + nx]) sc = -1e9;
      else {
        G[ny * W + nx] = 1;
        const ar = area(nx, ny, len * 3 + 20);
        G[ny * W + nx] = 0;
        sc = (ar < len + 2 ? -5000 + ar * 10 : 0) + Math.min(ar, len * 2 + 10) * 3;
        if (tg) sc -= (Math.abs(tg[0] - nx) + Math.abs(tg[1] - ny)) * 4;
        if (nx < edge || ny < edge || nx >= W - edge || ny >= H - edge) sc -= 400;
        const ox = o.b[0][0] + A.D[o.dir][0], oy = o.b[0][1] + A.D[o.dir][1];
        if (!o.dead && Math.abs(ox - nx) + Math.abs(oy - ny) <= 1 && ol >= len) sc -= 900;
        if (ohs.some(c => c[0] === nx && c[1] === ny)) sc -= ol >= len - 1 ? 3000 : 300;
        if (fastN && blk(nx + A.D[d][0], ny + A.D[d][1])) sc -= 4000;
        sc += r() * 7 + (d === p.dir ? 2 : 0);
      }
      if (sc > bs) { bs = sc; best = d; }
    }
    if (bs > -1e9 && r() < 0.025) { const safe = opts.filter(d => { const nx = hx + A.D[d][0], ny = hy + A.D[d][1]; return nx >= 0 && ny >= 0 && nx < W && ny < H && !G[ny * W + nx]; }); if (safe.length) best = safe[Math.floor(r() * safe.length)]; }
    const boost = wantB && !blk(hx + A.D[best][0] * 2, hy + A.D[best][1] * 2) && !blk(hx + A.D[best][0], hy + A.D[best][1]);
    return (best === p.dir ? 0 : best + 1) | (boost ? 8 : 0);
  };
  M.arEnc = (codes, n) => { const out = []; let b = 0; for (let f = 0; f < n; f++) { const c = codes[f] | 0; if (c !== b) out.push([f, c]); b = c & 8; } return out; };
  M.arDec = (L, n) => {
    const out = new Array(n).fill(0), m = new Map();
    if (Array.isArray(L)) for (const e of L.slice(0, 1500)) if (Array.isArray(e) && Number.isInteger(e[0]) && e[0] >= 0 && e[0] < n && Number.isInteger(e[1]) && e[1] >= 0 && e[1] < 16) m.set(e[0], e[1]);
    let b = 0; for (let f = 0; f < n; f++) { const c = m.has(f) ? m.get(f) : b; out[f] = c; b = c & 8; }
    return out;
  };
  M.arRun = (seed, ea, eb) => {
    const A = M.AR, s = M.arNew(seed), ca = ea ? M.arDec(ea, A.n + 1) : null, cb = eb ? M.arDec(eb, A.n + 1) : null;
    while (!s.end) { const f = s.f; M.arStep(s, [ca ? ca[f] : M.arBot(s, 0), cb ? cb[f] : M.arBot(s, 1)]); }
    return { win: s.end.win, why: s.end.why, who: s.end.who, la: M.arLen(s.sn[0]), lb: M.arLen(s.sn[1]), f: s.f };
  };

  M.TR = { w: 34, h: 22, n: 900, ms: 100, fuel: 30, pause: 12, win: 2, maxR: 5 };
  M.trRound = s => {
    const T = M.TR, D = M.AR.D;
    s.g = new Uint8Array(T.w * T.h); s.pause = 0;
    s.p = [{ x: 5, y: (T.h >> 1) - 2, dir: 1, fuel: T.fuel, boost: 0, dead: false }, { x: T.w - 6, y: (T.h >> 1) + 1, dir: 3, fuel: T.fuel, boost: 0, dead: false }];
    s.p.forEach((q, i) => { s.g[q.y * T.w + q.x] = i + 1; q.tr = [[q.x, q.y]]; });
  };
  M.trNew = seed => { const s = { br: [M.prng((seed ^ 0x2545f491) >>> 0), M.prng((seed + 0x27d4eb2f) >>> 0)], f: 0, sc: [0, 0], rd: 1, end: null, ev: [], hist: [] }; M.trRound(s); return s; };
  M.trStep = (s, codes) => {
    const T = M.TR, D = M.AR.D;
    if (s.end) return;
    s.ev = []; s.f++;
    if (s.pause > 0) { s.pause--; if (s.pause === 0) { M.trRound(s); s.rd++; s.ev.push({ t: 'round', n: s.rd }); } return s.f >= T.n ? M.trFin(s) : undefined; }
    s.p.forEach((q, i) => { const c = codes[i] | 0, tn = c & 7; if (tn >= 1 && tn <= 4 && tn - 1 !== (q.dir + 2) % 4) q.dir = tn - 1; q.boost = c & 8 && q.fuel > 0 ? 1 : 0; });
    const fast = s.p.map(q => q.boost && s.f % 2 === 0);
    for (let k = 0; k < 2; k++) {
      const mv = s.p.map((q, i) => k === 0 || fast[i]);
      if (!mv[0] && !mv[1]) break;
      const nh = s.p.map((q, i) => mv[i] ? [q.x + D[q.dir][0], q.y + D[q.dir][1]] : null);
      const dead = [false, false];
      nh.forEach((h, i) => { if (h && (h[0] < 0 || h[1] < 0 || h[0] >= T.w || h[1] >= T.h || s.g[h[1] * T.w + h[0]])) dead[i] = true; });
      if (nh[0] && nh[1] && nh[0][0] === nh[1][0] && nh[0][1] === nh[1][1]) dead[0] = dead[1] = true;
      s.p.forEach((q, i) => { if (!nh[i]) return; q.x = nh[i][0]; q.y = nh[i][1]; q.tr.push([q.x, q.y]); if (!dead[i]) s.g[q.y * T.w + q.x] = i + 1; });
      if (dead[0] || dead[1]) {
        dead.forEach((v, i) => { if (v) { s.p[i].dead = true; s.ev.push({ t: 'die', i, x: s.p[i].x, y: s.p[i].y }); } });
        const w = dead[0] && dead[1] ? -1 : dead[0] ? 1 : 0;
        if (w >= 0) s.sc[w]++;
        s.hist.push(w); s.ev.push({ t: 'point', w });
        if (s.sc[0] >= T.win || s.sc[1] >= T.win || s.hist.length >= T.maxR) return M.trFin(s);
        s.pause = T.pause;
        return;
      }
    }
    s.p.forEach(q => { if (q.boost) q.fuel--; });
    if (s.f >= T.n) M.trFin(s);
  };
  M.trFin = s => { s.end = { win: s.sc[0] > s.sc[1] ? 0 : s.sc[1] > s.sc[0] ? 1 : -1, why: s.f >= M.TR.n ? 'time' : 'score' }; };
  M.trBot = (s, i) => {
    const T = M.TR, D = M.AR.D, W = T.w, H = T.h, q = s.p[i], o = s.p[1 - i], r = s.br[i];
    if (s.pause > 0 || q.dead) return 0;
    const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !s.g[y * W + x];
    const reach = (sx, sy, ox, oy) => {
      const dm = new Int16Array(W * H).fill(-1), dn = new Int16Array(W * H).fill(-1);
      const bfs = (x0, y0, d) => { if (!free(x0, y0)) return; const qq = [y0 * W + x0]; d[qq[0]] = 0; for (let h = 0; h < qq.length; h++) { const c = qq[h], x = c % W, y = (c - x) / W; for (const v of D) { const nx = x + v[0], ny = y + v[1]; if (!free(nx, ny)) continue; const j = ny * W + nx; if (d[j] >= 0) continue; d[j] = d[c] + 1; qq.push(j); } } };
      bfs(sx, sy, dm); bfs(ox, oy, dn);
      let mine = 0, all = 0; for (let j = 0; j < W * H; j++) { if (dm[j] < 0) continue; all++; if (dn[j] < 0 || dm[j] < dn[j]) mine++; }
      return mine * 2 + all * 0.15;
    };
    const opts = [q.dir, (q.dir + 1) % 4, (q.dir + 3) % 4];
    let best = q.dir, bs = -1e9;
    const sep = Math.abs(q.x - o.x) + Math.abs(q.y - o.y) < 18;
    for (const d of opts) {
      const nx = q.x + D[d][0], ny = q.y + D[d][1];
      let sc;
      if (!free(nx, ny)) sc = -1e8;
      else {
        s.g[ny * W + nx] = 9;
        const ox = o.x + D[o.dir][0], oy = o.y + D[o.dir][1];
        sc = sep ? reach(nx, ny, ox, oy) : 0;
        if (!sep) { let k = 0, x = nx, y = ny; while (k < 12 && free(x + D[d][0], y + D[d][1])) { x += D[d][0]; y += D[d][1]; k++; } sc = k * 3; const fl = (() => { const seen = new Uint8Array(W * H), qq = [ny * W + nx]; seen[qq[0]] = 1; for (let h = 0; h < qq.length && qq.length < 200; h++) { const c = qq[h], x2 = c % W, y2 = (c - x2) / W; for (const v of D) { const a = x2 + v[0], b = y2 + v[1]; if (!free(a, b)) continue; const j = b * W + a; if (seen[j]) continue; seen[j] = 1; qq.push(j); } } return qq.length; })(); sc += Math.min(fl, 200); }
        if (ox === nx && oy === ny) sc -= 500;
        s.g[ny * W + nx] = 0;
        sc += r() * 6 + (d === q.dir ? 1.5 : 0);
      }
      if (sc > bs) { bs = sc; best = d; }
    }
    if (bs > -1e8 && r() < 0.03) { const safe = opts.filter(d => free(q.x + D[d][0], q.y + D[d][1])); if (safe.length) best = safe[Math.floor(r() * safe.length)]; }
    const bo = q.fuel > 0 && free(q.x + D[best][0] * 2, q.y + D[best][1] * 2) && free(q.x + D[best][0], q.y + D[best][1]) && r() < 0.12;
    return (best === q.dir ? 0 : best + 1) | (bo ? 8 : 0);
  };
  M.trRun = (seed, ea, eb) => {
    const T = M.TR, s = M.trNew(seed), ca = ea ? M.arDec(ea, T.n + 1) : null, cb = eb ? M.arDec(eb, T.n + 1) : null;
    while (!s.end) { const f = s.f; M.trStep(s, [ca ? ca[f] : M.trBot(s, 0), cb ? cb[f] : M.trBot(s, 1)]); }
    return { win: s.end.win, why: s.end.why, sa: s.sc[0], sb: s.sc[1], f: s.f, h: s.hist };
  };

  M.BX = { n: 4, lines: 40 };
  M.bxSides = b => { const n = M.BX.n, r = Math.floor(b / n), c = b % n; return [r * n + c, (r + 1) * n + c, 20 + r * (n + 1) + c, 20 + r * (n + 1) + c + 1]; };
  M.bxOf = l => { const n = M.BX.n, out = []; if (l < 20) { const r = Math.floor(l / n), c = l % n; if (r > 0) out.push((r - 1) * n + c); if (r < n) out.push(r * n + c); } else { const k = l - 20, r = Math.floor(k / (n + 1)), c = k % (n + 1); if (c > 0) out.push(r * n + c - 1); if (c < n) out.push(r * n + c); } return out; };
  M.bxCount = (L, b) => M.bxSides(b).filter(l => L[l] >= 0).length;
  M.bxDraw = (L, B, l, who) => { L[l] = who; let got = 0; for (const b of M.bxOf(l)) if (B[b] < 0 && M.bxCount(L, b) === 4) { B[b] = who; got++; } return got; };
  M.bxBot = (L, B, rnd) => {
    const free = []; for (let l = 0; l < 40; l++) if (L[l] < 0) free.push(l);
    if (!free.length) return -1;
    const take = free.filter(l => M.bxOf(l).some(b => M.bxCount(L, b) === 3));
    if (take.length && rnd() < 0.93) return take[Math.floor(rnd() * take.length)];
    const safe = free.filter(l => !M.bxOf(l).some(b => M.bxCount(L, b) === 2));
    if (safe.length) return safe[Math.floor(rnd() * safe.length)];
    let best = [], bc = 99;
    for (const l of free) {
      const T = L.slice(), Bc = B.slice(); T[l] = 9; let g = 0, go = true;
      while (go) { go = false; for (let k = 0; k < 40; k++) if (T[k] < 0 && M.bxOf(k).some(b => Bc[b] < 0 && M.bxCount(T, b) === 3)) { g += M.bxDraw(T, Bc, k, 9); go = true; break; } }
      if (g < bc) { bc = g; best = [l]; } else if (g === bc) best.push(l);
    }
    return best[Math.floor(rnd() * best.length)];
  };
  M.MEM = { n: 16, pairs: 8 };
  M.memDeal = rnd => { const a = []; for (let i = 0; i < 8; i++) a.push(i, i); for (let i = 15; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  M.memBot = (k, up, seen, rnd) => {
    const hid = []; for (let i = 0; i < 16; i++) if (k[i] < 0 && !up.includes(i)) hid.push(i);
    if (!hid.length) return -1;
    const known = {}; for (const i of hid) if (seen[i] != null) (known[seen[i]] = known[seen[i]] || []).push(i);
    if (up.length === 1) { const f = seen[up[0]]; const m = hid.find(i => i !== up[0] && seen[i] === f); if (m != null && rnd() < 0.92) return m; const un = hid.filter(i => seen[i] == null); return (un.length ? un : hid)[Math.floor(rnd() * (un.length ? un : hid).length)]; }
    const pair = Object.values(known).find(v => v.length >= 2);
    if (pair && rnd() < 0.92) return pair[0];
    const un = hid.filter(i => seen[i] == null);
    return (un.length ? un : hid)[Math.floor(rnd() * (un.length ? un : hid).length)];
  };
  M.qdBot = (rnd, rt) => rnd() < 0.01 ? -1 : Math.max(150, Math.round(Math.min(Math.max(rt || 280, 190), 320) - 2 + (rnd() + rnd() + rnd() - 1.5) * 60));

  M.ORB_MULT = [2, 3, 6, 36];
  M.ORB_COL = i => i === 0 ? 3 : [0, 1, 0, 1, 0, 2][(i - 1) % 6];
  M.SEV_MULT = [2.33, 5.8, 2.33, 5.8];
  M.sevWin = (k, a, b) => k === 0 ? a + b < 7 : k === 1 ? a + b === 7 : k === 2 ? a + b > 7 : a === b;
  M.FW = 7; M.FH = 6;
  M.fourDrop = (b, c) => { if (!(c >= 0 && c < M.FW)) return -1; for (let r = M.FH - 1; r >= 0; r--) if (b[r * M.FW + c] < 0) return r * M.FW + c; return -1; };
  M.fourLine = (b, i) => {
    const s = b[i]; if (s < 0) return null;
    const r0 = Math.floor(i / M.FW), c0 = i % M.FW;
    for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      const L = [i];
      for (const k of [1, -1]) { let r = r0 + dr * k, c = c0 + dc * k; while (r >= 0 && r < M.FH && c >= 0 && c < M.FW && b[r * M.FW + c] === s) { L.push(r * M.FW + c); r += dr * k; c += dc * k; } }
      if (L.length >= 4) return L.sort((x, y) => x - y);
    }
    return null;
  };
  M.FW4 = (() => { const W = []; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) { const er = r + 3 * dr, ec = c + 3 * dc; if (er < 0 || er > 5 || ec < 0 || ec > 6) continue; W.push([0, 1, 2, 3].map(k => (r + k * dr) * 7 + c + k * dc)); } return W; })();
  M.fourEval = (b, me) => {
    let s = 0;
    for (let r = 0; r < 6; r++) { const v = b[r * 7 + 3]; if (v === me) s += 3; else if (v >= 0) s -= 3; }
    for (const w of M.FW4) {
      let a = 0, o = 0; for (const i of w) { const v = b[i]; if (v === me) a++; else if (v >= 0) o++; }
      if (o === 0) s += a === 3 ? 5 : a === 2 ? 2 : 0; else if (a === 0) s -= o === 3 ? 6 : o === 2 ? 2 : 0;
    }
    return s;
  };
  M.fourNeg = (b, side, dep, al, be) => {
    if (dep === 0) return M.fourEval(b, side);
    let best = -1e6, seen = false;
    for (const c of [3, 2, 4, 1, 5, 0, 6]) {
      const i = M.fourDrop(b, c); if (i < 0) continue; seen = true;
      b[i] = side; const v = M.fourLine(b, i) ? 10000 + dep : -M.fourNeg(b, 1 - side, dep - 1, -be, -al); b[i] = -1;
      if (v > best) best = v; if (best > al) al = best; if (al >= be) break;
    }
    return seen ? best : 0;
  };
  M.fourBot = (b, side, rnd) => {
    let mx = -2e6, ok = [];
    for (const c of [3, 2, 4, 1, 5, 0, 6]) {
      const i = M.fourDrop(b, c); if (i < 0) continue;
      const t = b.slice(); t[i] = side;
      const v = M.fourLine(t, i) ? 1e5 : -M.fourNeg(t, 1 - side, 3, -1e6, 1e6);
      if (v > mx) { mx = v; ok = [c]; } else if (v === mx) ok.push(c);
    }
    return ok.length ? ok[Math.floor(rnd() * ok.length)] : -1;
  };

  M.CG = 5;
  M.cometFleet = rnd => {
    for (;;) {
      const used = new Set(), f = [];
      for (const n of [3, 2]) {
        for (let k = 0; k < 100; k++) {
          const h = rnd() < 0.5, r = Math.floor(rnd() * (h ? 5 : 6 - n)), c = Math.floor(rnd() * (h ? 6 - n : 5));
          const cells = [...Array(n).keys()].map(j => h ? r * 5 + c + j : (r + j) * 5 + c);
          if (cells.every(x => !used.has(x))) { cells.forEach(x => used.add(x)); f.push(cells); break; }
        }
      }
      if (f.length === 2) return f;
    }
  };
  M.COMET_PL = (() => { const o = { 3: [], 2: [] }; for (const n of [3, 2]) for (const h of [0, 1]) for (let r = 0; r < (h ? 5 : 6 - n); r++) for (let c = 0; c < (h ? 6 - n : 5); c++) o[n].push([...Array(n).keys()].map(j => h ? r * 5 + c + j : (r + j) * 5 + c)); return o; })();
  M.cometBot = (g, rnd) => {
    const unk = []; for (let i = 0; i < 25; i++) if (g[i] < 0) unk.push(i);
    if (!unk.length) return -1;
    const fit = p => p.every(x => g[x] !== 0), P3 = M.COMET_PL[3].filter(fit), P2 = M.COMET_PL[2].filter(fit), cnt = Array(25).fill(0);
    for (const a of P3) for (const b of P2) {
      if (a.some(x => b.includes(x))) continue;
      const u = a.concat(b); let ok = true;
      for (let i = 0; i < 25; i++) if (g[i] >= 1 && !u.includes(i)) { ok = false; break; }
      if (ok) for (const x of u) if (g[x] < 0) cnt[x]++;
    }
    let mx = -1, best = [];
    for (const i of unk) { if (cnt[i] > mx) { mx = cnt[i]; best = [i]; } else if (cnt[i] === mx) best.push(i); }
    return best[Math.floor(rnd() * best.length)];
  };
  M.cometShot = (g, f, v) => {
    const k = f.findIndex(c => c.includes(v));
    g[v] = k < 0 ? 0 : 1;
    if (k >= 0 && f[k].every(x => g[x] >= 1)) f[k].forEach(x => { g[x] = 2; });
    return { hit: k >= 0, all: f.every(c => c.every(x => g[x] === 2)) };
  };

  globalThis.MVMath = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
