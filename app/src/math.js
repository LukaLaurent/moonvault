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

  M.PLINKO = {"8":[[6,3,1.3,0.7,0.6,0.7,1.3,3,6],[12,4.5,1.3,0.5,0.4,0.5,1.3,4.5,12],[25,5.8,1,0.3,0.3,0.3,1,5.8,25]],"9":[[6.8,3.4,1.8,0.9,0.6,0.6,0.9,1.8,3.4,6.8],[16,5.6,1.8,0.7,0.5,0.5,0.7,1.8,5.6,16],[44,9.3,1.5,0.4,0.3,0.3,0.4,1.5,9.3,44]],"10":[[8.5,4.9,2.6,1.2,0.6,0.5,0.6,1.2,2.6,4.9,8.5],[23,8.6,2.7,0.9,0.5,0.5,0.5,0.9,2.7,8.6,23],[84,17,2.3,0.4,0.3,0.3,0.3,0.4,2.3,17,84]],"11":[[8.5,5.3,3.1,1.7,0.8,0.5,0.5,0.8,1.7,3.1,5.3,8.5],[27,12,4.4,1.4,0.6,0.4,0.4,0.6,1.4,4.4,12,27],[115,28,4.9,0.8,0.3,0.2,0.2,0.3,0.8,4.9,28,115]],"12":[[8.5,5.7,3.6,2.1,1.1,0.6,0.5,0.6,1.1,2.1,3.6,5.7,8.5],[33,17,7.1,2.5,0.8,0.3,0.3,0.3,0.8,2.5,7.1,17,33],[145,43,9.6,1.5,0.3,0.2,0.2,0.2,0.3,1.5,9.6,43,145]],"13":[[12,7.4,4.5,2.6,1.3,0.7,0.6,0.6,0.7,1.3,2.6,4.5,7.4,12],[45,22,8.9,3.2,1.1,0.5,0.4,0.4,0.5,1.1,3.2,8.9,22,45],[235,67,15,2.4,0.5,0.3,0.2,0.2,0.3,0.5,2.4,15,67,235]],"14":[[17,10,6,3.2,1.6,0.9,0.6,0.6,0.6,0.9,1.6,3.2,6,10,17],[64,30,12,4.3,1.4,0.6,0.5,0.5,0.5,0.6,1.4,4.3,12,30,64],[375,105,24,4,0.6,0.3,0.3,0.3,0.3,0.3,0.6,4,24,105,375]],"15":[[16,10,6.4,3.7,2,1.2,0.7,0.6,0.6,0.7,1.2,2,3.7,6.4,10,16],[86,42,19,7.2,2.4,0.8,0.4,0.4,0.4,0.4,0.8,2.4,7.2,19,42,86],[595,175,42,7.6,1.2,0.4,0.2,0.2,0.2,0.2,0.4,1.2,7.6,42,175,595]],"16":[[15,10,6.7,4.3,2.5,1.5,0.9,0.6,0.6,0.6,0.9,1.5,2.5,4.3,6.7,10,15],[115,59,28,12,4.1,1.2,0.4,0.3,0.3,0.3,0.4,1.2,4.1,12,28,59,115],[900,275,71,14,2.1,0.4,0.2,0.2,0.2,0.2,0.2,0.4,2.1,14,71,275,900]],"20":[[30,18,11,7,4.4,2.8,1.9,1.3,0.9,0.65,0.5,0.65,0.9,1.3,1.9,2.8,4.4,7,11,18,30],[330,130,53,23,10,4.7,2.3,1.2,0.65,0.4,0.3,0.4,0.65,1.2,2.3,4.7,10,23,53,130,330],[3000,695,175,49,15,5.1,2,0.85,0.45,0.25,0.2,0.25,0.45,0.85,2,5.1,15,49,175,695,3000]],"24":[[60,36,22,14,8.8,5.7,3.7,2.4,1.7,1.2,0.8,0.6,0.5,0.6,0.8,1.2,1.7,2.4,3.7,5.7,8.8,14,22,36,60],[1000,395,165,69,30,14,6.6,3.3,1.7,1,0.6,0.4,0.3,0.4,0.6,1,1.7,3.3,6.6,14,30,69,165,395,1000],[10000,2600,710,210,66,22,8.3,3.3,1.5,0.7,0.4,0.25,0.2,0.25,0.4,0.7,1.5,3.3,8.3,22,66,210,710,2600,10000]],"28":[[110,67,42,26,17,11,6.9,4.6,3.1,2.1,1.5,1.1,0.75,0.6,0.5,0.6,0.75,1.1,1.5,2.1,3.1,4.6,6.9,11,17,26,42,67,110],[3000,1200,495,210,93,42,20,9.6,4.9,2.6,1.4,0.85,0.55,0.4,0.3,0.4,0.55,0.85,1.4,2.6,4.9,9.6,20,42,93,210,495,1200,3000],[33000,9100,2600,810,265,90,33,13,5.4,2.4,1.2,0.65,0.35,0.25,0.2,0.25,0.35,0.65,1.2,2.4,5.4,13,33,90,265,810,2600,9100,33000]],"32":[[200,125,77,49,31,20,13,8.6,5.7,3.9,2.7,1.9,1.3,1,0.75,0.6,0.5,0.6,0.75,1,1.3,1.9,2.7,3.9,5.7,8.6,13,20,31,49,77,125,200],[10000,4000,1600,685,295,130,61,29,14,7.2,3.8,2.1,1.2,0.75,0.5,0.35,0.3,0.35,0.5,0.75,1.2,2.1,3.8,7.2,14,29,61,130,295,685,1600,4000,10000],[100000,29000,9000,2900,965,340,125,48,20,8.5,3.9,1.9,1,0.55,0.35,0.25,0.2,0.25,0.35,0.55,1,1.9,3.9,8.5,20,48,125,340,965,2900,9000,29000,100000]]};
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
    const T = M.TR, D = M.AR.D, W = T.w, H = T.h, q = s.p[i], o = s.p[1 - i], r = s.br[i], g = s.g;
    if (s.pause > 0 || q.dead) return 0;
    const free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !g[y * W + x];
    const who = new Uint8Array(W * H), dist = new Uint16Array(W * H), line = new Int16Array(W * H);
    const land = (ax, ay, bx, by) => {
      who.fill(0);
      let n = 0, mine = 0, his = 0, met = false;
      const a = ay * W + ax, b = by * W + bx;
      who[a] = 1; dist[a] = 0; line[n++] = a; who[b] = 2; dist[b] = 0; line[n++] = b;
      for (let h = 0; h < n; h++) {
        const c = line[h], w = who[c], x = c % W, y = (c - x) / W;
        if (w === 1) mine++; else if (w === 2) his++;
        if (w === 3) continue;
        for (let k = 0; k < 4; k++) {
          const nx = x + D[k][0], ny = y + D[k][1];
          if (!free(nx, ny)) continue;
          const j = ny * W + nx;
          if (!who[j]) { who[j] = w; dist[j] = dist[c] + 1; line[n++] = j; }
          else if (who[j] !== w) { met = true; if (who[j] !== 3 && dist[j] === dist[c] + 1) who[j] = 3; }
        }
      }
      return met ? mine - his : (mine - his) * 3;
    };
    const room = (x, y) => D.reduce((n, d) => n + (free(x + d[0], y + d[1]) ? 1 : 0), 0);
    const ways = z => [z.dir, (z.dir + 1) % 4, (z.dir + 3) % 4];
    let best = q.dir, bs = -1e9;
    for (const d of ways(q)) {
      const nx = q.x + D[d][0], ny = q.y + D[d][1], at = ny * W + nx;
      let sc = -1e8;
      if (free(nx, ny)) {
        let low = 1e9;
        g[at] = 9;
        for (const e of ways(o)) {
          const ox = o.x + D[e][0], oy = o.y + D[e][1];
          if (ox === nx && oy === ny) { low = Math.min(low, -60); continue; }
          if (!free(ox, oy)) continue;
          const b = oy * W + ox;
          g[b] = 9; low = Math.min(low, land(nx, ny, ox, oy)); g[b] = 0;
        }
        sc = (low > 1e8 ? 900 : low) * 2 - room(nx, ny) * 1.5 + (d === q.dir ? 1 : 0) + r() * 3;
        g[at] = 0;
      }
      if (sc > bs) { bs = sc; best = d; }
    }
    const bo = q.fuel > 0 && Math.abs(q.x - o.x) + Math.abs(q.y - o.y) > 6 && free(q.x + D[best][0] * 2, q.y + D[best][1] * 2) && free(q.x + D[best][0], q.y + D[best][1]) && r() < 0.12;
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

  const R = M.REELS = {};
  const r2 = v => Math.round(v * 100) / 100;
  const wpick = (tbl, rnd) => {
    if (!tbl.sum) Object.defineProperty(tbl, 'sum', { value: tbl.reduce((a, e) => a + e[1], 0) });
    let r = rnd() * tbl.sum; for (const e of tbl) { r -= e[1]; if (r < 0) return e[0]; } return tbl[0][0];
  };
  const some = (n, k, rnd) => { const a = [...Array(n).keys()]; for (let i = 0; i < k; i++) { const j = i + Math.floor(rnd() * (n - i)); [a[i], a[j]] = [a[j], a[i]]; } return a.slice(0, k); };
  const pack = g => g.map(c => c.join(''));
  const tape = cap => ({ st: [], x: 0, fl: {}, cap, full: false });
  const add = (o, x) => { o.x = r2(o.x + x); if (o.x >= o.cap) { o.x = o.cap; o.full = true; } return o.x; };
  const make = (T, rnd, f) => Array.from({ length: T.cols }, (_, c) => Array.from({ length: T.rows }, (_, r) => f(c, r)));
  const fall = (T, g, gone, f) => g.map((col, c) => {
    const keep = col.filter((_, r) => !gone.has(c * T.rows + r)), fresh = [];
    for (let i = keep.length; i < T.rows; i++) fresh.push(f(c));
    return [...fresh, ...keep];
  });
  const put = (T, g, n, ch, rnd, only) => some((only || [...Array(T.cols).keys()]).length, n, rnd).forEach(i => { const c = only ? only[i] : i; g[c][Math.floor(rnd() * T.rows)] = ch; });
  const finish = (o) => { if (o.full) o.st.push({ k: 'cap' }); return { x: r2(Math.min(o.x, o.cap)), st: o.st, fl: o.fl }; };
  const step = (pay, n, lo) => { let v = 0; lo.forEach((k, i) => { if (n >= k) v = pay[i]; }); return v; };

  R.titan = {
    cols: 6, rows: 5, cap: 5000, buys: { fs: 96 }, at: [8, 10, 12],
    w: [['a', 19], ['b', 18], ['c', 16], ['d', 15], ['e', 12], ['f', 10], ['g', 8.5], ['h', 7.5], ['i', 6]],
    pay: { a: [0.3, 0.8, 2], b: [0.45, 1, 4], c: [0.55, 1.1, 5], d: [0.8, 1.3, 8], e: [1, 1.6, 10], f: [1.5, 2, 12], g: [2, 5, 15], h: [2.5, 10, 25], i: [10, 25, 50] },
    scat: { 4: 3, 5: 5, 6: 100 }, fs: 15, more: 5,
    orb: [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50, 100, 250, 500],
    orbW: [[0, 300], [1, 220], [2, 150], [3, 120], [4, 70], [5, 60], [6, 45], [7, 25], [8, 20], [9, 14], [10, 10], [11, 4], [12, 1.5], [13, 0.4], [14, 0.1]],
    po: [0.006, 0.0525], ps: [0.0274, 0.0268],
    cell(rnd, f) { const r = rnd(); if (r < this.po[f]) return String.fromCharCode(65 + wpick(this.orbW, rnd)); return wpick(this.w, rnd); },
    spin(o, rnd, f, S, force) {
      const T = this;
      const gen = col => { if (!force && !col.includes('*') && rnd() < T.ps[f]) return '*'; return T.cell(rnd, f); };
      let g = Array.from({ length: T.cols }, () => { const col = []; for (let r = 0; r < T.rows; r++) col.push(gen(col)); return col; });
      if (force) put(T, g, force, '*', rnd);
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left });
      let win = 0;
      for (let n = 0; n < 40; n++) {
        const at = {}; g.forEach((col, c) => col.forEach((s, r) => { if (s >= 'a' && s <= 'i') (at[s] = at[s] || []).push(c * T.rows + r); }));
        const w = []; let x = 0;
        for (const s in at) { const p = step(T.pay[s], at[s].length, T.at); if (p) { w.push({ s, c: at[s], x: p }); x += p; } }
        if (!w.length) break;
        win = r2(win + x); o.st.push({ k: 'win', w, x: r2(x), run: win });
        const gone = new Set(w.flatMap(e => e.c)), kept = g.map((col, c) => col.filter((_, r) => !gone.has(c * T.rows + r)));
        g = kept.map(k => { const fresh = []; while (fresh.length + k.length < T.rows) fresh.unshift(gen([...k, ...fresh])); return [...fresh, ...k]; });
        o.st.push({ k: 'fall', g: pack(g) });
      }
      const orbs = []; let sc = [];
      g.forEach((col, c) => col.forEach((s, r) => { const i = c * T.rows + r; if (s >= 'A' && s <= 'O') orbs.push([i, T.orb[s.charCodeAt(0) - 65]]); if (s === '*') sc.push(i); }));
      if (win && orbs.length) {
        const sum = orbs.reduce((a, e) => a + e[1], 0); if (S && !T.reset) S.m += sum;
        const m = S && !T.reset ? S.m : sum; win = r2(win * m);
        o.st.push({ k: 'orb', o: orbs, m, x: win });
      }
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 4 : 0);
      if (sc.length >= 4) {
        const p = T.scat[Math.min(6, sc.length)]; add(o, p); o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: p, t: o.x }, { k: 'intro', n: T.fs, b: 'fs' });
        const S = { left: T.fs, m: 0 }, from = o.x;
        for (let n = 0; S.left > 0 && n < 100 && !o.full; n++) {
          S.left--; const z = T.spin(o, rnd, 1, S);
          if (z.length >= 3) { S.left += T.more; o.st.push({ k: 'more', c: z, n: T.more, left: S.left }); }
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.candy = {
    cols: 7, rows: 7, cap: 5000, buys: { fs: 95 },
    w: [['a', 19], ['b', 18], ['c', 15], ['d', 13], ['e', 10], ['f', 8], ['g', 7]],
    at: [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    pay: { a: [0.3, 0.4, 0.5, 0.6, 0.8, 1.5, 2.5, 4, 6, 10, 20], b: [0.4, 0.5, 0.6, 0.8, 1, 2, 3, 5, 8, 14, 25], c: [0.5, 0.7, 0.9, 1.2, 1.5, 2.5, 4, 7, 10, 18, 30], d: [0.7, 0.9, 1.2, 1.6, 2, 3.5, 6, 10, 15, 25, 40], e: [1, 1.4, 1.8, 2.4, 3, 5, 8, 14, 22, 40, 60], f: [1.5, 2, 2.5, 3.5, 4.5, 7, 12, 20, 35, 60, 100], g: [2, 3, 4, 5, 7, 10, 18, 30, 50, 90, 150] },
    fs: { 3: 10, 4: 12, 5: 15, 6: 20, 7: 30 }, top: 128,
    pw: [0.006, 0.02], ps: [0.0079, 0.0079],
    clusters(g) {
      const T = this, out = [], N = T.rows, at = (c, r) => g[c][r];
      for (const s of 'abcdefg') {
        const seen = new Set();
        for (let c = 0; c < N; c++) for (let r = 0; r < N; r++) {
          const i = c * N + r; if (at(c, r) !== s || seen.has(i)) continue;
          const q = [i], cl = []; seen.add(i);
          while (q.length) {
            const j = q.pop(); cl.push(j); const x = Math.floor(j / N), y = j % N;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
              const a = x + dx, b = y + dy; if (a < 0 || b < 0 || a >= N || b >= N) continue;
              const k = a * N + b, ch = g[a][b]; if ((ch === s || ch === 'W') && !seen.has(k)) { seen.add(k); q.push(k); }
            }
          }
          if (cl.length >= 5) out.push({ s, c: cl });
        }
      }
      return out;
    },
    spin(o, rnd, f, S, force) {
      const T = this, sp = S ? S.sp : Array(49).fill(0);
      const gen = col => { const r = rnd(); if (!force && r < T.ps[f] && !col.includes('*')) return '*'; if (r > 1 - T.pw[f]) return 'W'; return wpick(T.w, rnd); };
      let g = Array.from({ length: 7 }, () => { const col = []; for (let r = 0; r < 7; r++) col.push(gen(col)); return col; });
      if (force) put(T, g, force, '*', rnd);
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, keep: S ? 1 : 0 });
      let win = 0;
      for (let n = 0; n < 60; n++) {
        const cl = T.clusters(g); if (!cl.length) break;
        let x = 0;
        cl.forEach(e => { const m = e.c.reduce((a, i) => a + (sp[i] >= 2 ? sp[i] : 0), 0) || 1; e.m = m; e.x = r2(step(T.pay[e.s], e.c.length, T.at) * m); x += e.x; });
        const gone = new Set(cl.flatMap(e => e.c));
        gone.forEach(i => { sp[i] = sp[i] ? Math.min(T.top, sp[i] * 2) : S ? 2 : 1; });
        win = r2(win + x);
        o.st.push({ k: 'win', w: cl, x: r2(x), run: win, sp: sp.slice() });
        const kept = g.map((col, c) => col.filter((_, r) => !gone.has(c * 7 + r)));
        g = kept.map(k => { const fresh = []; while (fresh.length + k.length < 7) fresh.unshift(gen([...k, ...fresh])); return [...fresh, ...k]; });
        o.st.push({ k: 'fall', g: pack(g) });
      }
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      const sc = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === '*') sc.push(c * 7 + r); }));
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 3 : 0);
      if (sc.length >= 3) {
        const n0 = T.fs[Math.min(7, sc.length)]; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs' });
        const S = { left: n0, sp: Array(49).fill(0) }; some(49, 8, rnd).forEach(i => { S.sp[i] = 2; }); o.st.push({ k: 'spots', sp: S.sp.slice() }); const from = o.x;
        for (let n = 0; S.left > 0 && n < 100 && !o.full; n++) {
          S.left--; const z = T.spin(o, rnd, 1, S);
          if (z.length >= 3) { const m = T.fs[Math.min(7, z.length)]; S.left += m; o.st.push({ k: 'more', c: z, n: m, left: S.left }); }
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  const lineWins = (g, lines, pay, wild, ok) => {
    const out = [];
    lines.forEach((ln, i) => {
      const seq = ln.map((y, x) => g[x][y]), isW = s => wild.includes(s);
      let nw = 0; while (nw < seq.length && isW(seq[nw])) nw++;
      let best = null; const base = seq.find(s => !isW(s));
      if (pay.W && nw >= 3) best = { s: 'W', n: nw, x: pay.W[nw - 3] };
      if (base && pay[base]) {
        let n = 0; while (n < seq.length && (seq[n] === base || isW(seq[n]))) n++;
        const P = pay[base], p = P[n - (6 - P.length)] || 0;
        if (p && (!best || p > best.x)) best = { s: base, n, x: p };
      }
      if (best) out.push({ s: best.s, l: i, c: ln.slice(0, best.n).map((y, x) => x * g[0].length + y), x: best.x });
    });
    return out;
  };

  R.book = {
    cols: 5, rows: 3, cap: 5000, buys: { fs: 43 }, lines: M.SLOT.lines,
    w: [['h', 5], ['p', 7], ['e', 9], ['s', 9], ['A', 14], ['K', 14], ['Q', 16], ['J', 17], ['T', 17]],
    pay: { h: [0.8, 7, 60, 500], p: [0.4, 3, 25, 150], e: [0.3, 2, 8, 60], s: [0.3, 2, 8, 60], A: [0.4, 2, 10], K: [0.35, 2, 10], Q: [0.2, 1.5, 7], J: [0.2, 1.5, 7], T: [0.2, 1.5, 7] },
    min: { h: 2, p: 2, e: 2, s: 2 }, scat: { 3: 3, 4: 20, 5: 200 }, fs: 10, pb: [0.1078, 0.115],
    ex: [['h', 4], ['p', 5], ['e', 6], ['s', 6], ['A', 8], ['K', 8], ['Q', 9], ['J', 9], ['T', 9]],
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, () => wpick(T.w, rnd));
      if (force) put(T, g, force, 'B', rnd);
      else g.forEach(col => { if (rnd() < T.pb[f]) col[Math.floor(rnd() * 3)] = 'B'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left });
      const w = lineWins(g, T.lines, T.pay, 'B');
      let x = r2(w.reduce((a, e) => a + e.x, 0));
      const sc = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === 'B') sc.push(c * 3 + r); }));
      if (w.length) { o.st.push({ k: 'win', w, x, run: x }); }
      if (S) {
        const cols = []; g.forEach((col, c) => { if (col.includes(S.s)) cols.push(c); });
        const P = T.pay[S.s], p = cols.length >= (T.min[S.s] || 3) ? r2(10 * (P[cols.length - (6 - P.length)] || 0)) : 0;
        if (p) { x = r2(x + p); o.st.push({ k: 'exp', s: S.s, cols, x: p, run: x }); }
      }
      if (x) add(o, x);
      o.st.push({ k: 'end', x, t: o.x });
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 3 : 0);
      if (sc.length >= 3) {
        const p = T.scat[sc.length]; add(o, p); o.fl.bonus = 1;
        const S = { left: T.fs, s: wpick(T.ex, rnd) }; 
        o.st.push({ k: 'scat', c: sc, x: p, t: o.x }, { k: 'intro', n: T.fs, b: 'fs', s: S.s });
        const from = o.x;
        for (let n = 0; S.left > 0 && n < 100 && !o.full; n++) {
          S.left--; const z = T.spin(o, rnd, 1, S);
          if (z.length >= 3) { const q = T.scat[z.length]; add(o, q); S.left += T.fs; o.st.push({ k: 'scat', c: z, x: q, t: o.x }, { k: 'more', c: z, n: T.fs, left: S.left }); }
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.outlaw = {
    cols: 5, rows: 5, cap: 10000, buys: { duel: 108, heist: 60 },
    lines: [[0,0,0,0,0],[1,1,1,1,1],[2,2,2,2,2],[3,3,3,3,3],[4,4,4,4,4],[0,1,2,1,0],[1,2,3,2,1],[2,3,4,3,2],[2,1,0,1,2],[3,2,1,2,3],[4,3,2,3,4],[0,1,0,1,0],[4,3,4,3,4],[1,0,1,0,1],[3,4,3,4,3]],
    w: [['a', 6], ['b', 7], ['c', 8], ['d', 9], ['A', 13], ['K', 13], ['Q', 14], ['J', 15], ['T', 15]],
    pay: { W: [2, 5, 20], a: [2, 5, 20], b: [1.5, 4, 15], c: [1, 3, 10], d: [1, 2.5, 8], A: [0.2, 0.6, 2], K: [0.2, 0.6, 2], Q: [0.2, 0.5, 1.5], J: [0.1, 0.4, 1], T: [0.1, 0.4, 1] },
    pw: [0.02, 0.03, 0.0347], pv: [0.014, 0.107, 0], ps: 0.139,
    vm: [[2, 30], [3, 24], [4, 14], [5, 12], [8, 8], [10, 6], [15, 3], [20, 2], [25, 1.2], [50, 0.5], [100, 0.2]],
    fs: 10,
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, () => rnd() < T.pw[f] ? 'W' : wpick(T.w, rnd));
      g.forEach(col => { if (rnd() < T.pv[f]) col[Math.floor(rnd() * 5)] = 'V'; });
      if (force) put(T, g, 3, force, rnd);
      else if (!f) g.forEach(col => { const r = rnd(); if (r < T.ps) col[Math.floor(rnd() * 5)] = r < T.ps * 0.42 ? 'D' : 'H'; });
      if (f === 2) { S.keep.forEach(i => { g[Math.floor(i / 5)][i % 5] = 'W'; }); }
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, hold: f === 2 ? S.keep.slice() : undefined });
      if (f === 2) { const nw = []; g.forEach((col, c) => col.forEach((s, r) => { const i = c * 5 + r; if (s === 'W' && !S.keep.includes(i)) nw.push(i); })); if (nw.length) { S.keep.push(...nw); o.st.push({ k: 'stick', c: nw }); } }
      const e = g.map(col => col.includes('V') ? Array(5).fill('W') : col), vm = {};
      let w = lineWins(e, T.lines, T.pay, 'W');
      g.forEach((col, c) => { if (col.includes('V') && w.some(v => v.c.length > c)) vm[c] = { c, r: col.indexOf('V'), m: wpick(T.vm, rnd), o: wpick(T.vm, rnd) }; });
      const vs = Object.values(vm);
      if (vs.length) o.st.push({ k: 'duel', v: vs });
      w.forEach(v => { const m = vs.reduce((a, d) => a + (d.c < v.c.length ? d.m : 0), 0) || 1; v.m = m; v.x = r2(v.x * m); });
      const x = r2(w.reduce((a, v) => a + v.x, 0));
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      const cnt = ch => { const L = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === ch) L.push(c * 5 + r); })); return L; };
      return { D: cnt('D'), H: cnt('H') };
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), z = T.spin(o, rnd, 0, null, buy === 'duel' ? 'D' : buy === 'heist' ? 'H' : 0);
      const b = z.D.length >= 3 ? 'duel' : z.H.length >= 3 ? 'heist' : '';
      if (b) {
        const S = { left: T.fs, keep: b === 'heist' ? z.H.slice() : [] }, f = b === 'duel' ? 1 : 2, from = o.x; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: b === 'duel' ? z.D : z.H, x: 0, t: o.x }, { k: 'intro', n: T.fs, b });
        while (S.left > 0 && !o.full) { S.left--; T.spin(o, rnd, f, S); }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.dragon = {
    cols: 5, rows: 4, cap: 5000, buys: { hold: 53, fs: 60 },
    w: [['a', 7], ['b', 8], ['c', 9], ['d', 10], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.4, 1, 3], b: [0.3, 0.7, 2], c: [0.25, 0.6, 1.5], d: [0.2, 0.5, 1.2], A: [0.07, 0.2, 0.5], K: [0.07, 0.2, 0.5], Q: [0.05, 0.15, 0.4], J: [0.05, 0.15, 0.4] },
    pw: [0.03, 0.107], pc: 0.085, ps: 0.18,
    cv: [[1, 30], [2, 30], [3, 16], [4, 10], [5, 7], [8, 4], [10, 2], [20, 1]],
    jp: { mini: 15, minor: 50, major: 200, grand: 1000 },
    special: [['coin', 900], ['mini', 14], ['minor', 4], ['major', 0.8], ['coll', 22], ['dbl', 14]],
    need: 6, fs: 8, ph: 0.07,
    ways(g) {
      const out = [], val = { W: 1, X: 2, Y: 3 };
      for (const s of 'abcdAKQJ') {
        let n = 0, ways = 1; const cells = [];
        for (let c = 0; c < 5; c++) {
          let k = 0; g[c].forEach((ch, r) => { if (ch === s) { k++; cells.push(c * 4 + r); } else if (val[ch]) { k += val[ch]; cells.push(c * 4 + r); } });
          if (!k) break; n++; ways *= k;
        }
        if (n >= 3) out.push({ s, c: cells.filter(i => i < n * 4), n, ways, x: r2(this.pay[s][n - 3] * ways) });
      }
      return out;
    },
    spin(o, rnd, f, S, force) {
      const T = this, coin = f ? 0 : T.pc;
      const g = make(T, rnd, c => { const r = rnd(); if (r < coin) return 'O'; if (c > 0 && c < 4 && r > 1 - T.pw[f]) return f ? (rnd() < 0.7 ? 'X' : 'Y') : 'W'; return wpick(T.w, rnd); });
      if (!f && !force) [0, 2, 4].forEach(c => { if (rnd() < T.ps) g[c][Math.floor(rnd() * 4)] = '*'; });
      if (f) [0, 2, 4].forEach(c => { if (rnd() < T.ps * 0.6) g[c][Math.floor(rnd() * 4)] = '*'; });
      if (force) g.forEach((col, c) => col.forEach((s, r) => { if (s === 'O') g[c][r] = wpick(T.w, rnd); }));
      if (force === 'fs') put(T, g, 3, '*', rnd, [0, 2, 4]);
      if (force === 'hold') some(20, 6, rnd).forEach(i => { g[Math.floor(i / 4)][i % 4] = 'O'; });
      const v = {}, sc = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === 'O') v[c * 4 + r] = wpick(T.cv, rnd); if (s === '*') sc.push(c * 4 + r); }));
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, v });
      const w = T.ways(g), x = r2(w.reduce((a, e) => a + e.x, 0));
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return { sc, v };
    },
    hold(o, rnd, v) {
      const T = this, cells = {}; let life = 3;
      const val = e => e.v;
      for (const i in v) cells[i] = { t: 'coin', v: v[i] };
      o.st.push({ k: 'intro', b: 'hold', n: 3, v: JSON.parse(JSON.stringify(cells)) });
      const from = o.x;
      while (life > 0 && Object.keys(cells).length < 20) {
        life--; const got = [];
        const fill = Object.keys(cells).length, p = T.ph * (fill < 9 ? 1.25 : fill < 13 ? 1 : fill < 17 ? 0.8 : 0.6);
        for (let i = 0; i < 20; i++) {
          if (cells[i] || rnd() >= p) continue;
          const t = wpick(T.special, rnd), sum = r2(Object.values(cells).reduce((a, e) => a + e.v, 0)), q = { i, t };
          if (t === 'coin') q.v = wpick(T.cv, rnd);
          else if (t === 'coll') q.v = sum;
          else if (t === 'dbl') { q.v = 1; for (const j in cells) if (cells[j].t === 'coin') cells[j].v = r2(cells[j].v * 2); }
          else q.v = T.jp[t];
          cells[i] = { t, v: q.v }; q.sum = r2(Object.values(cells).reduce((a, e) => a + e.v, 0)); got.push(q);
        }
        if (got.length) life = 3;
        o.st.push({ k: 'resp', got, life });
      }
      let x = r2(Object.values(cells).reduce((a, e) => a + val(e), 0));
      const full = Object.keys(cells).length === 20; if (full) { x = r2(x + T.jp.grand); o.st.push({ k: 'grand', x: T.jp.grand }); }
      add(o, x); o.st.push({ k: 'collect', x, t: o.x }, { k: 'outro', x: r2(o.x - from) });
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), z = T.spin(o, rnd, 0, null, buy);
      if (z.sc.length >= 3) {
        o.fl.bonus = 1; o.st.push({ k: 'scat', c: z.sc, x: 0, t: o.x }, { k: 'intro', n: T.fs, b: 'fs' });
        const S = { left: T.fs }, from = o.x;
        for (let n = 0; S.left > 0 && n < 100 && !o.full; n++) { S.left--; const q = T.spin(o, rnd, 1, S); if (q.sc.length >= 3) { S.left += 4; o.st.push({ k: 'more', c: q.sc, n: 4, left: S.left }); } }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      if (Object.keys(z.v).length >= T.need && !o.full) { o.fl.bonus = 1; o.st.push({ k: 'scat', c: Object.keys(z.v).map(Number), x: 0, t: o.x }); T.hold(o, rnd, z.v); }
      return finish(o);
    }
  };
  R.temple = {
    cols: 6, rows: 7, view: 5, vary: true, cap: 10000, buys: { fs: 59 },
    len: [[2, 8], [3, 16], [4, 26], [5, 26], [6, 16], [7, 8]],
    w: [['a', 4], ['b', 5.5], ['c', 6.5], ['d', 7.5], ['A', 12], ['K', 12], ['Q', 13], ['J', 13], ['T', 13]],
    pay: { a: [0.5, 1, 2.5, 8], b: [0.15, 0.4, 0.9, 2], c: [0.1, 0.25, 0.5, 1.2], d: [0.08, 0.2, 0.4, 0.9], A: [0.04, 0.08, 0.16, 0.4], K: [0.04, 0.08, 0.16, 0.4], Q: [0.03, 0.06, 0.12, 0.3], J: [0.02, 0.05, 0.1, 0.24], T: [0.02, 0.04, 0.08, 0.2] },
    pw: 0.022, ps: [0.0285, 0.03], fs: 12, plus: 3, more: 5, k: 0.86,
    ways(g) {
      const out = [];
      for (const s of 'abcdAKQJT') {
        let n = 0, ways = 1; const cells = [];
        for (let c = 0; c < 6; c++) {
          let k = 0; g[c].forEach((ch, r) => { if (ch === s || ch === 'W') { k++; cells.push(c * 7 + r); } });
          if (!k) break; n++; ways *= k;
        }
        if (n >= 3) out.push({ s, c: cells, n, ways, x: this.pay[s][n - 3] * this.k * ways });
      }
      return out;
    },
    spin(o, rnd, f, S, force) {
      const T = this, gen = (c, col) => { const r = rnd(); if (!force && r < T.ps[f] && !col.includes('*')) return '*'; if (c > 0 && c < 5 && r > 1 - T.pw) return 'W'; return wpick(T.w, rnd); };
      let g = Array.from({ length: 6 }, (_, c) => { const col = [], n = wpick(T.len, rnd); while (col.length < n) col.push(gen(c, col)); return col; });
      if (force) some(6, force, rnd).forEach(c => { g[c][Math.floor(rnd() * g[c].length)] = '*'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, m: S ? S.m : undefined });
      let win = 0;
      for (let n = 0; n < 40; n++) {
        const w = T.ways(g); if (!w.length) break;
        const m = S ? S.m : 1; let x = 0;
        w.forEach(e => { e.x = r2(e.x * m); x += e.x; });
        x = Math.max(0.01, r2(x)); win = r2(win + x);
        if (S) S.m++;
        o.st.push({ k: 'win', w, x, run: win, nm: S ? S.m : undefined, um: S ? m : undefined });
        const gone = new Set(w.flatMap(e => e.c));
        g = g.map((col, c) => { const keep = col.filter((_, r) => !gone.has(c * 7 + r)), fresh = []; while (fresh.length + keep.length < col.length) fresh.unshift(gen(c, [...keep, ...fresh])); return [...fresh, ...keep]; });
        o.st.push({ k: 'fall', g: pack(g) });
      }
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      const sc = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === '*') sc.push(c * 7 + r); }));
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 4 : 0);
      if (sc.length >= 4) {
        const n0 = T.fs + (sc.length - 4) * T.plus, S = { left: n0, m: 1 }; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs' });
        const from = o.x;
        for (let n = 0; S.left > 0 && n < 100 && !o.full; n++) {
          S.left--; const z = T.spin(o, rnd, 1, S);
          if (z.length >= 4) { S.left += T.more; o.st.push({ k: 'more', c: z, n: T.more, left: S.left }); }
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.lagoon = {
    cols: 5, rows: 3, cap: 5000, buys: { fs: 88 }, lines: M.SLOT.lines,
    w: [['a', 6], ['b', 7], ['c', 8], ['d', 9], ['F', 15], ['A', 14], ['K', 14], ['Q', 15]],
    pay: { a: [0.8, 5, 25, 250], b: [0.5, 4, 18, 120], c: [0.4, 3, 12, 60], d: [0.4, 2, 8, 40], F: [1, 3, 12], A: [0.7, 2, 9], K: [0.7, 2, 9], Q: [0.5, 1.5, 6] },
    fv: [[2, 40], [5, 26], [10, 14], [15, 8], [20, 5], [25, 4], [50, 2], [200, 0.25]],
    ps: 0.0895, pm: 0.028, fs: { 3: 10, 4: 15, 5: 20 }, lvl: [1, 2, 3, 10], k: 1, fk: 0.1,
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, () => f && rnd() < T.pm ? 'M' : wpick(T.w, rnd)), v = {}, sc = [];
      if (force) put(T, g, force, '*', rnd);
      else if (!f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 3)] = '*'; });
      const men = [], fish = [];
      g.forEach((col, c) => col.forEach((s, r) => { const i = c * 3 + r; if (s === 'F') { v[i] = r2(wpick(T.fv, rnd) * T.fk); fish.push([i, v[i]]); } if (s === 'M') men.push(i); if (s === '*') sc.push(i); }));
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, v });
      const w = lineWins(g, T.lines, T.pay, 'M'); let x = 0;
      w.forEach(e => { e.x = r2(e.x * T.k); x += e.x; }); x = r2(x);
      if (x) o.st.push({ k: 'win', w, x, run: x });
      if (S && men.length) {
        const sum = r2(fish.reduce((a, e) => a + e[1], 0)), m = T.lvl[S.lv], cash = r2(sum * m * men.length); x = r2(x + cash); S.got += men.length;
        o.st.push({ k: 'fish', m: men, f: fish, u: m, x: cash, run: x, got: S.got });
      }
      if (x) add(o, x);
      o.st.push({ k: 'end', x, t: o.x });
      if (S) { const nl = Math.min(3, Math.floor(S.got / 4)); if (nl > S.due) { const n = (nl - S.due) * 10; S.due = nl; S.q.push(n); S.left += n; o.st.push({ k: 'level', n, left: S.left }); } }
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 3 : 0);
      if (sc.length >= 3) {
        const n0 = T.fs[sc.length], S = { left: n0, got: 0, lv: 0, due: 0, q: [], part: n0 }, from = o.x; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs' });
        while (S.left > 0 && !o.full) {
          if (S.part === 0 && S.q.length) { S.part = S.q.shift(); S.lv = Math.min(3, S.lv + 1); o.st.push({ k: 'lvl', u: T.lvl[S.lv] }); }
          S.left--; S.part--; T.spin(o, rnd, 1, S);
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.carnival = {
    cols: 5, rows: 3, cap: 5000, buys: { wheel: 48 }, lines: M.SLOT.lines,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 12], ['K', 12], ['Q', 13], ['J', 14]],
    pay: { W: [4, 20, 100], a: [2.5, 10, 50], b: [1.5, 6, 25], c: [1, 4, 15], d: [0.8, 3, 10], A: [0.4, 1, 4], K: [0.3, 1, 4], Q: [0.2, 0.8, 3], J: [0.2, 0.8, 3] },
    pw: 0.045, wm: [[1, 50], [2, 30], [3, 14], [5, 6]], ps: 0.1, k: 0.9, spins: 3,
    wheel: [[5, 15, 'x2', 8, 4, 'up', 6, 30, 4, 'x2', 10, 5], [15, 60, 'x2', 30, 20, 'x3', 15, 300, 40, 'x2', 25, 50]],
    odds: [[12, 5, 7, 10, 14, 6, 11, 1.5, 14, 7, 6, 12], [14, 3, 6, 8, 11, 3, 14, 0.3, 6, 6, 11, 4]],
    spin(o, rnd, force) {
      const T = this, g = make(T, rnd, () => rnd() < T.pw ? 'W' : wpick(T.w, rnd)), v = {}, sc = [];
      if (force) put(T, g, 3, '*', rnd);
      else g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 3)] = '*'; });
      g.forEach((col, c) => col.forEach((s, r) => { const i = c * 3 + r; if (s === 'W') v[i] = wpick(T.wm, rnd); if (s === '*') sc.push(i); }));
      o.st.push({ k: 'spin', g: pack(g), v });
      const w = lineWins(g, T.lines, T.pay, 'W'); let x = 0;
      w.forEach(e => { const m = e.c.reduce((a, i) => a * (v[i] || 1), 1); e.m = m; e.x = r2(e.x * m * T.k); x += e.x; }); x = r2(x);
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, buy);
      if (sc.length >= 3) {
        const from = o.x; let left = T.spins + sc.length - 3, gold = 0, m = 1, sum = 0; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: left, b: 'wheel' });
        for (let n = 0; left > 0 && n < 60; n++) {
          const L = T.wheel[gold], i = wpick(T.odds[gold].map((q, j) => [j, q]), rnd), z = L[i]; let x = 0; const on = gold;
          if (z === 'up') gold = 1; else if (z === 'x2' || z === 'x3') m = Math.min(64, m * +z[1]); else { left--; x = z * m; sum = r2(sum + x); }
          o.st.push({ k: 'wheel', g: on, i, z, x, m, left, sum });
        }
        add(o, sum);
        o.st.push({ k: 'end', x: 0, t: o.x }, { k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.frost = {
    cols: 5, rows: 4, cap: 5000, buys: { fs: 58 },
    w: [['a', 6], ['b', 7], ['c', 9], ['d', 10], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.5, 1.5, 5], b: [0.4, 1, 3], c: [0.3, 0.8, 2], d: [0.25, 0.6, 1.5], A: [0.1, 0.25, 0.6], K: [0.1, 0.25, 0.6], Q: [0.06, 0.2, 0.5], J: [0.06, 0.2, 0.5] },
    pw: [0.014, 0.027], pr: [0.009, 0.012], ps: 0.092, fs: 8, k: 0.307, top: 25,
    ways(g) {
      const out = [];
      for (const s of 'abcdAKQJ') {
        let n = 0, ways = 1, real = 0; const cells = [];
        for (let c = 0; c < 5; c++) {
          let k = 0; g[c].forEach((ch, r) => { if (ch === s || ch === 'W') { k++; if (ch === s) real++; cells.push(c * 4 + r); } });
          if (!k) break; n++; ways *= k;
        }
        if (n >= 3 && real) out.push({ s, c: cells, n, ways, x: this.pay[s][n - 3] * this.k * ways });
      }
      return out;
    },
    spin(o, rnd, f, S, keep, force) {
      const T = this, pw = keep ? T.pr[f] : T.pw[f], g = make(T, rnd, c => c > 0 && rnd() < pw ? 'W' : wpick(T.w, rnd)), sc = [];
      if (force) put(T, g, 3, '*', rnd);
      else if (!keep && !f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 4)] = '*'; });
      if (keep) keep.forEach(i => { g[Math.floor(i / 4)][i % 4] = 'W'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, hold: keep || [], re: keep ? 1 : 0, m: S ? S.m : undefined });
      const wl = []; g.forEach((col, c) => col.forEach((s, r) => { const i = c * 4 + r; if (s === 'W') wl.push(i); if (s === '*') sc.push(i); }));
      if (S) { const nw = wl.filter(i => !(keep || []).includes(i)); if (nw.length) { S.m = Math.min(T.top, S.m + nw.length); o.st.push({ k: 'howl', c: nw, m: S.m }); } }
      const w = T.ways(g), m = S ? S.m : 1; let x = 0;
      w.forEach(e => { e.x = r2(e.x * m); x += e.x; }); x = r2(x);
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return { sc, wl };
    },
    round(o, rnd, f, S, force) {
      const T = this; let z = T.spin(o, rnd, f, S, null, force); const sc = z.sc;
      for (let n = 0; n < 60 && !o.full; n++) {
        const mv = z.wl.filter(i => i >= 4).map(i => [i, i - 4]); if (!z.wl.length || !mv.length) break;
        o.st.push({ k: 'walk', m: mv, out: z.wl.filter(i => i < 4) });
        z = T.spin(o, rnd, f, S, mv.map(e => e[1]));
      }
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.round(o, rnd, 0, null, buy);
      if (sc.length >= 3 && !o.full) {
        const n0 = T.fs + (sc.length - 3) * 2, S = { left: n0, m: 1 }, from = o.x; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, g: 1, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs' });
        while (S.left > 0 && !o.full) { S.left--; T.round(o, rnd, 1, S); }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.miner = {
    cols: 5, rows: 3, deep: 4, cap: 10000, buys: { fs: 46 }, vol: 4,
    hp: [1, 2, 3, 5], art: ['b0', 'b1', 'b3', 'b4'], val: [0.01, 0.03, 0.12, 0.7], dmg: { w: 1, i: 2, g: 3, d: 5 },
    tw: [[['.', 760], ['w', 120], ['i', 60], ['g', 24], ['d', 9], ['T', 16], ['R', 2.5]], [['.', 800], ['w', 120], ['i', 60], ['g', 24], ['d', 9], ['T', 16], ['R', 2.5]]],
    cm: [[2, 56], [3, 25], [5, 12], [10, 5], [25, 1.4], [50, 0.4], [100, 0.1]],
    jv: [[0.2, 40], [0.5, 30], [1, 16], [2, 8], [5, 4], [10, 1.5], [25, 0.4], [100, 0.06]], pj: 0.1,
    ps: 0.1, fs: 8, k: [0.8, 0.56],
    floor(rnd) {
      const T = this, lk = [];
      for (let c = 0; c < 5; c++) for (let r = 0; r < T.deep; r++) if (rnd() < T.pj) lk.push([c, r, wpick(T.jv, rnd)]);
      return { b: Array.from({ length: 5 }, () => T.hp.slice()), lk, open: {} };
    },
    start(rnd) { return Object.assign(this.floor(rnd), { fl: 1, mul: 0 }); },
    spin(o, rnd, S, force) {
      const T = this, f = S.fs ? 1 : 0, g = make(T, rnd, () => wpick(T.tw[f], rnd)), sc = [];
      if (force) put(T, g, 3, '*', rnd);
      else if (!f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 3)] = '*'; });
      g.forEach((col, c) => col.forEach((s, r) => { if (s === '*') sc.push(c * 3 + r); }));
      o.st.push({ k: 'spin', g: pack(g), left: f ? S.left : undefined, hp: f ? undefined : 1, lk: f ? undefined : S.lk });
      const h = []; let x = 0;
      const hit = (c, n, e) => {
        let d = S.b[c].findIndex(v => v > 0), left = n; if (d < 0) return;
        while (left > 0 && d < T.deep) {
          const z = Math.min(left, S.b[c][d]); S.b[c][d] -= z; left -= z;
          const q = { c, r: d, n: z, hp: S.b[c][d] };
          if (!q.hp) { const j = S.lk.find(v => v[0] === c && v[1] === d); q.x = r2(T.val[d] * S.fl * T.k[f]); if (j) { q.j = r2(j[2] * T.k[f]); q.x = r2(q.x + q.j); } x = r2(x + q.x); d++; }
          e.d.push(q);
        }
        if (d >= T.deep) { const m = wpick(T.cm, rnd); S.open[c] = m; S.mul += m; (e.o = e.o || []).push({ c, m, t: S.mul }); }
      };
      for (let c = 0; c < 5; c++) for (let r = 2; r >= 0; r--) {
        const s = g[c][r]; if (s === '.' || s === '*') continue;
        const L = [0, 1, 2, 3, 4].filter(q => S.b[q].some(v => v > 0)).sort((p, q) => Math.abs(p - c) - Math.abs(q - c) || p - q), to = L[0];
        const e = { i: c * 3 + r, t: s, to, d: [] };
        if (s === 'T') { hit(to, 3, e); [to - 1, to + 1].forEach(q => { if (q >= 0 && q < 5) hit(q, 2, e); }); } else hit(to, s === 'R' ? 99 : T.dmg[s], e);
        e.run = x; h.push(e);
        if (S.b.every(q => q.every(v => !v))) { Object.assign(S, T.floor(rnd)); S.fl++; e.fl = { n: S.fl, lk: S.lk }; }
      }
      if (h.length) o.st.push({ k: 'dig', h, x });
      return { sc, x };
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), S0 = T.start(rnd), z = T.spin(o, rnd, S0, buy);
      if (z.x) { const m = S0.mul || 1, v = r2(z.x * m); if (m > 1) o.st.push({ k: 'chests', m, x: v }); add(o, v); o.st.push({ k: 'end', x: v, t: o.x }); } else o.st.push({ k: 'end', x: 0, t: 0 });
      if (z.sc.length >= 3) {
        const n0 = T.fs + (z.sc.length - 3) * 2, S = Object.assign(T.start(rnd), { left: n0, fs: 1 }), from = o.x; let sum = 0; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: z.sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs', hp: 1, lk: S.lk });
        while (S.left > 0) { S.left--; const q = T.spin(o, rnd, S); sum = r2(sum + q.x); o.st.push({ k: 'dug', sum, m: S.mul || 1 }); }
        const m = S.mul || 1, x = r2(sum * m); if (m > 1 && sum) o.st.push({ k: 'chests', m, x });
        add(o, x); o.st.push({ k: 'end', x: 0, t: o.x }, { k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };
  R.vamp = {
    cols: 5, rows: 4, cap: 25000, buys: { fs: 142 }, vol: 5,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.5, 2, 8], b: [0.4, 1.2, 5], c: [0.3, 0.8, 3], d: [0.2, 0.6, 2], A: [0.04, 0.12, 0.4], K: [0.04, 0.12, 0.4], Q: [0.02, 0.08, 0.3], J: [0.02, 0.08, 0.3] },
    pw: [0.006, 0.014], wm: [[2, 60], [3, 24], [5, 10], [10, 4], [25, 1.2], [100, 0.2]], ps: 0.077, fs: 8, k: 0.7, min: 0.2,
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, c => c > 0 && c < 4 && rnd() < T.pw[f] ? 'W' : wpick(T.w, rnd)), v = {}, sc = [];
      if (force) put(T, g, 3, '*', rnd);
      else if (!f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 4)] = '*'; });
      if (S) for (const i in S.keep) g[Math.floor(i / 4)][i % 4] = 'W';
      const nw = [];
      g.forEach((col, c) => col.forEach((s, r) => { const i = c * 4 + r; if (s === 'W') { if (S && S.keep[i]) v[i] = S.keep[i]; else { v[i] = wpick(T.wm, rnd); nw.push(i); } } if (s === '*') sc.push(i); }));
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, v, hold: S ? Object.keys(S.keep).map(Number) : [] });
      if (S && nw.length) { nw.forEach(i => { S.keep[i] = v[i]; }); o.st.push({ k: 'stick', c: nw }); }
      const w = []; let x = 0;
      for (const s of 'abcdAKQJ') {
        let n = 0, ways = 1; const cells = [];
        for (let c = 0; c < 5; c++) { let k = 0; g[c].forEach((ch, r) => { if (ch === s || ch === 'W') { k++; cells.push(c * 4 + r); } }); if (!k) break; n++; ways *= k; }
        if (n < 3) continue;
        const m = cells.reduce((a, i) => a * (v[i] || 1), 1), q = T.pay[s][n - 3] * T.k * ways * m;
        w.push({ s, c: cells, x: r2(q), m }); x += q;
      }
      x = r2(Math.min(x, T.cap));
      const big = x >= T.min ? x : 0;
      if (big) { o.st.push({ k: 'win', w, x: big, run: big }); add(o, big); }
      o.st.push({ k: 'end', x: big, t: o.x });
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy);
      if (sc.length >= 3) {
        const n0 = T.fs + (sc.length - 3) * 2, S = { left: n0, keep: {} }, from = o.x; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: 'fs' });
        while (S.left > 0 && !o.full) { S.left--; T.spin(o, rnd, 1, S); }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.hell = {
    cols: 3, rows: 3, cap: 25000, buys: { wheel: 102 }, vol: 5,
    lines: [[0, 0, 0], [1, 1, 1], [2, 2, 2], [0, 1, 2], [2, 1, 0]],
    w: [['.', 34], ['a', 4], ['b', 6], ['c', 8], ['d', 10], ['e', 12]],
    pay: { W: [100, 0, 0], a: [40, 0, 0], b: [12, 0, 0], c: [5, 0, 0], d: [2.5, 0, 0], e: [1.5, 0, 0] },
    pw: 0.03, pm: 0.265, mm: [[2, 50], [3, 24], [5, 14], [10, 8], [25, 3], [100, 0.8], [500, 0.08]], ps: 0.15, spins: 2,
    wheel: [[10, 100, 25, 'x2', 10, 'up', 50, 15, 25, 'x3', 20, 250], [100, 1000, 250, 'x2', 100, 'x5', 500, 150, 250, 'x3', 200, 5000]],
    odds: [[20, 3.5, 9, 7, 20, 6, 6, 15, 9, 3, 12, 1.2], [24, 0.8, 6, 5, 24, 1.2, 2.2, 13, 6, 2.5, 9, 0.09]],
    spin(o, rnd, force) {
      const T = this, g = make(T, rnd, () => rnd() < T.pw ? 'W' : wpick(T.w, rnd)), sc = [];
      g.forEach((col, c) => { if (force || rnd() < T.ps) { const r = Math.floor(rnd() * 3); col[r] = '*'; sc.push(c * 3 + r); } });
      o.st.push({ k: 'spin', g: pack(g) });
      const w = lineWins(g, T.lines, T.pay, 'W'); let x = r2(w.reduce((a, e) => a + e.x, 0));
      if (x) {
        o.st.push({ k: 'win', w, x, run: x });
        if (rnd() < T.pm) { const m = wpick(T.mm, rnd); x = r2(Math.min(T.cap, x * m)); o.st.push({ k: 'chests', m, x }); }
        add(o, x);
      }
      o.st.push({ k: 'end', x, t: o.x });
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, buy);
      if (sc.length >= 3 && !o.full) {
        const from = o.x; let left = T.spins, gold = 0, m = 1, sum = 0; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: left, b: 'wheel' });
        for (let n = 0; left > 0 && n < 60; n++) {
          const L = T.wheel[gold], i = wpick(T.odds[gold].map((q, j) => [j, q]), rnd), z = L[i]; let x = 0; const on = gold;
          if (z === 'up') gold = 1; else if (typeof z === 'string') m = Math.min(100, m * +z[1]); else { left--; x = z * m; sum = r2(sum + x); }
          o.st.push({ k: 'wheel', g: on, i, z, x, m, left, sum });
        }
        add(o, sum);
        o.st.push({ k: 'end', x: 0, t: o.x }, { k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };

  R.hole = {
    cols: 6, rows: 5, cap: 50000, buys: { fs: 136, mega: 530 }, vol: 5, at: [8, 10, 12],
    w: [['a', 19], ['b', 18], ['c', 16], ['d', 15], ['e', 12], ['f', 10], ['g', 8], ['h', 6]],
    pay: { a: [0.1, 0.3, 1], b: [0.15, 0.4, 1.5], c: [0.2, 0.6, 2], d: [0.3, 1, 3], e: [0.5, 1.5, 5], f: [0.8, 3, 10], g: [1.5, 6, 20], h: [4, 15, 60] },
    ps: [0.0218, 0.018], fs: 10, more: 5, top: 4096, k: [0.74, 1.35],
    spin(o, rnd, f, S, force) {
      const T = this, gen = col => !force && !col.includes('*') && rnd() < T.ps[f] ? '*' : wpick(T.w, rnd);
      let g = Array.from({ length: 6 }, () => { const col = []; for (let r = 0; r < 5; r++) col.push(gen(col)); return col; });
      if (force) put(T, g, force, '*', rnd);
      let m = S ? S.m : 1, win = 0;
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, m: S ? S.m : undefined });
      for (let n = 0; n < 40; n++) {
        const at = {}; g.forEach((col, c) => col.forEach((s, r) => { if (s !== '*') (at[s] = at[s] || []).push(c * 5 + r); }));
        const w = []; let x = 0;
        for (const s in at) { const p = step(T.pay[s], at[s].length, T.at); if (p) { const q = r2(p * T.k[f] * m); w.push({ s, c: at[s], x: q }); x += q; } }
        if (!w.length) break;
        const um = m; if (S ? n === 0 : 1) m = Math.min(T.top, m * 2);
        win = r2(win + x); o.st.push({ k: 'win', w, x: r2(x), run: win, um, nm: m });
        const gone = new Set(w.flatMap(e => e.c));
        g = g.map((col, c) => { const keep = col.filter((_, r) => !gone.has(c * 5 + r)), fresh = []; while (fresh.length + keep.length < 5) fresh.unshift(gen([...keep, ...fresh])); return [...fresh, ...keep]; });
        o.st.push({ k: 'fall', g: pack(g) });
      }
      if (S) S.m = m;
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      const sc = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === '*') sc.push(c * 5 + r); }));
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 4 : 0);
      if (sc.length >= 4) {
        const b = buy === 'mega' ? 'mega' : 'fs', S = { left: T.fs, m: b === 'mega' ? 16 : 4 }, from = o.x; o.fl.bonus = 1;
        o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: T.fs, b, m: S.m });
        for (let n = 0; S.left > 0 && n < 60 && !o.full; n++) {
          S.left--; const z = T.spin(o, rnd, 1, S);
          if (z.length >= 4) { S.left += T.more; o.st.push({ k: 'more', c: z, n: T.more, left: S.left }); }
        }
        o.st.push({ k: 'outro', x: r2(o.x - from) });
      }
      return finish(o);
    }
  };
  const waysOf = (g, syms, pay, k, rows, wild = 'W') => {
    const out = [];
    for (const s of syms) {
      let n = 0, ways = 1; const cells = [];
      for (let c = 0; c < g.length; c++) { let q = 0; g[c].forEach((ch, r) => { if (ch === s || ch === wild) { q++; cells.push(c * rows + r); } }); if (!q) break; n++; ways *= q; }
      if (n >= 3) out.push({ s, c: cells.filter(i => i < n * rows), n, ways, x: r2(pay[s][n - 3] * k * ways) });
    }
    return out;
  };
  const scatOf = (g, rows, ch = '*') => { const L = []; g.forEach((col, c) => col.forEach((s, r) => { if (s === ch) L.push(c * rows + r); })); return L; };
  const freeRun = (T, o, rnd, sc, n0, S, more, need = 3) => {
    const from = o.x; o.fl.bonus = 1; S.left = n0;
    o.st.push({ k: 'scat', c: sc, x: 0, t: o.x }, { k: 'intro', n: n0, b: S.b || 'fs', m: S.m });
    for (let n = 0; S.left > 0 && n < 120 && !o.full; n++) {
      S.left--; const z = T.spin(o, rnd, 1, S);
      if (more && z.length >= need) { S.left += more; o.st.push({ k: 'more', c: z, n: more, left: S.left }); }
    }
    o.st.push({ k: 'outro', x: r2(o.x - from) });
  };

  R.cherry = {
    cols: 5, rows: 3, cap: 1000, buys: { fs: 18 }, vol: 1, lines: M.SLOT.lines,
    w: [['a', 3], ['b', 5], ['c', 7], ['d', 9], ['e', 11], ['f', 12], ['g', 13]],
    pay: { W: [5, 25, 100], a: [4, 20, 100], b: [2, 8, 40], c: [1, 4, 15], d: [0.8, 3, 10], e: [0.5, 1.5, 5], f: [0.4, 1.2, 4], g: [0.2, 0.5, 1.5, 4] },
    pw: 0.035, ps: [0.095, 0.06], fs: 10, m: 2, k: 1.53,
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, () => rnd() < T.pw ? 'W' : wpick(T.w, rnd));
      if (force) put(T, g, 3, '*', rnd); else g.forEach(col => { if (rnd() < T.ps[f]) col[Math.floor(rnd() * 3)] = '*'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, m: S ? T.m : undefined });
      const m = S ? T.m : 1, w = lineWins(g, T.lines, T.pay, 'W'); let x = 0;
      w.forEach(e => { e.x = r2(e.x * T.k * m); x += e.x; }); x = r2(x);
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return scatOf(g, 3);
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy);
      if (sc.length >= 3) freeRun(T, o, rnd, sc, T.fs + (sc.length - 3) * 5, { m: T.m }, 5);
      return finish(o);
    }
  };

  R.koi = {
    cols: 6, rows: 5, cap: 2500, buys: { fs: 48 }, vol: 2, at: [8, 10, 12],
    w: [['a', 20], ['b', 18], ['c', 16], ['d', 14], ['e', 12], ['f', 10], ['g', 8]],
    pay: { a: [0.25, 0.6, 1.5], b: [0.3, 0.75, 2], c: [0.4, 1, 2.5], d: [0.5, 1.25, 4], e: [0.8, 2, 6], f: [1, 3, 10], g: [2, 6, 25] },
    ps: [0.024, 0.02], fs: 10, more: 5, top: 50, k: [0.96, 0.85],
    spin(o, rnd, f, S, force) {
      const T = this, gen = col => !force && !col.includes('*') && rnd() < T.ps[f] ? '*' : wpick(T.w, rnd);
      let g = Array.from({ length: 6 }, () => { const col = []; for (let r = 0; r < 5; r++) col.push(gen(col)); return col; });
      if (force) put(T, g, force, '*', rnd);
      let win = 0;
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, m: S ? S.m : undefined });
      for (let n = 0; n < 40; n++) {
        const at = {}; g.forEach((col, c) => col.forEach((s, r) => { if (s !== '*') (at[s] = at[s] || []).push(c * 5 + r); }));
        const w = [], m = S ? S.m : 1; let x = 0;
        for (const s in at) { const p = step(T.pay[s], at[s].length, T.at); if (p) { const q = r2(p * T.k[f] * m); w.push({ s, c: at[s], x: q }); x += q; } }
        if (!w.length) break;
        if (S) S.m = Math.min(T.top, S.m + 1);
        win = r2(win + x); o.st.push({ k: 'win', w, x: r2(x), run: win, um: S ? m : undefined, nm: S ? S.m : undefined });
        const gone = new Set(w.flatMap(e => e.c));
        g = g.map((col, c) => { const keep = col.filter((_, r) => !gone.has(c * 5 + r)), fresh = []; while (fresh.length + keep.length < 5) fresh.unshift(gen([...keep, ...fresh])); return [...fresh, ...keep]; });
        o.st.push({ k: 'fall', g: pack(g) });
      }
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      return scatOf(g, 5);
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 4 : 0);
      if (sc.length >= 4) freeRun(T, o, rnd, sc, T.fs, { m: 1 }, T.more, 4);
      return finish(o);
    }
  };

  R.magic = {
    cols: 5, rows: 3, cap: 2000, buys: { fs: 47 }, vol: 2, lines: M.SLOT.lines,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 13], ['K', 13], ['Q', 14], ['J', 14], ['T', 14]],
    pay: { W: [2.5, 10, 50], a: [2, 8, 40], b: [1.5, 5, 20], c: [1, 3, 10], d: [0.8, 2, 8], A: [0.4, 1, 3], K: [0.4, 1, 3], Q: [0.25, 0.8, 2], J: [0.25, 0.8, 2], T: [0.25, 0.8, 2] },
    pw: 0.02, ph: [0.3, 0.5], ps: 0.09, fs: 8, k: 1.62,
    rv: [[['W', 3], ['a', 6], ['b', 8], ['c', 10], ['d', 12], ['A', 14], ['K', 14], ['Q', 15], ['J', 15], ['T', 15]], [['W', 6], ['a', 12], ['b', 14], ['c', 16], ['d', 16]]],
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, () => rnd() < T.pw ? 'W' : wpick(T.w, rnd));
      g.forEach(col => { if (rnd() < T.ph[f]) { const n = 1 + Math.floor(rnd() * 3), r0 = Math.floor(rnd() * (4 - n)); for (let r = r0; r < r0 + n; r++) col[r] = 'M'; } });
      if (force) put(T, g, 3, '*', rnd); else if (!f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 3)] = '*'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left });
      const hats = scatOf(g, 3, 'M');
      if (hats.length) { const s = wpick(T.rv[f], rnd); hats.forEach(i => { g[Math.floor(i / 3)][i % 3] = s; }); o.st.push({ k: 'myst', c: hats, s }); }
      const w = lineWins(g, T.lines, T.pay, 'W'); let x = 0;
      w.forEach(e => { e.x = r2(e.x * T.k); x += e.x; }); x = r2(x);
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return scatOf(g, 3);
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy);
      if (sc.length >= 3) freeRun(T, o, rnd, sc, T.fs + (sc.length - 3) * 4, {}, 0);
      return finish(o);
    }
  };

  R.pirate = Object.assign({}, R.vamp, {
    cap: 5000, buys: { fs: 72 }, vol: 3,
    w: [['a', 6], ['b', 7], ['c', 8], ['d', 9], ['A', 13], ['K', 13], ['Q', 14], ['J', 14]],
    pay: { a: [0.5, 1.5, 5], b: [0.4, 1.2, 4], c: [0.3, 0.8, 2.5], d: [0.25, 0.6, 2], A: [0.08, 0.2, 0.6], K: [0.08, 0.2, 0.6], Q: [0.05, 0.15, 0.5], J: [0.05, 0.15, 0.5] },
    pw: [0.025, 0.03], wm: [[1, 80], [2, 15], [3, 5]], ps: 0.09, fs: 10, k: 0.62, min: 0
  });

  R.panda = Object.assign({}, R.dragon, {
    cap: 2500, buys: { hold: 44, fs: 61 }, vol: 2,
    w: [['a', 7], ['b', 8], ['c', 9], ['d', 10], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.45, 1.15, 3.5], b: [0.35, 0.8, 2.3], c: [0.3, 0.7, 1.75], d: [0.25, 0.55, 1.4], A: [0.1, 0.22, 0.6], K: [0.1, 0.22, 0.6], Q: [0.07, 0.17, 0.45], J: [0.07, 0.17, 0.45] },
    pw: [0.035, 0.1], pc: 0.082, ps: 0.17,
    cv: [[1, 36], [2, 30], [3, 16], [4, 9], [5, 6], [8, 2], [10, 1]],
    jp: { mini: 10, minor: 25, major: 100, grand: 500 },
    special: [['coin', 900], ['mini', 16], ['minor', 5], ['major', 1], ['coll', 20], ['dbl', 12]],
    need: 6, fs: 8, ph: 0.075
  });

  R.neon = Object.assign({}, R.titan, {
    cap: 10000, buys: { fs: 92 }, vol: 4,
    w: [['a', 19], ['b', 18], ['c', 16], ['d', 15], ['e', 12], ['f', 10], ['g', 8.5], ['h', 7.5], ['i', 6]],
    pay: { a: [0.3, 0.9, 2.4], b: [0.5, 1, 5], c: [0.6, 1.2, 6], d: [0.95, 1.4, 9.5], e: [1.2, 1.8, 12], f: [1.8, 2.4, 14], g: [2.4, 6, 18], h: [3, 12, 30], i: [12, 30, 60] },
    scat: { 4: 3, 5: 5, 6: 100 }, fs: 12, more: 5,
    orb: [2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 50, 100, 250, 500, 1000],
    orbW: [[0, 300], [1, 220], [2, 150], [3, 120], [4, 70], [5, 60], [6, 45], [7, 25], [8, 16], [9, 12], [10, 6], [11, 2.5], [12, 0.8], [13, 0.25], [14, 0.06]],
    po: [0.005, 0.08], ps: [0.0274, 0.0268]
  });

  R.viking = Object.assign({}, R.book, {
    cap: 10000, buys: { fs: 49 }, vol: 4,
    w: [['h', 4], ['p', 6], ['e', 8], ['s', 9], ['A', 14], ['K', 14], ['Q', 16], ['J', 17], ['T', 17]],
    pay: { h: [1.1, 11, 110, 1000], p: [0.5, 4.5, 45, 275], e: [0.35, 3.3, 11, 90], s: [0.35, 2.2, 9, 80], A: [0.45, 2.2, 11], K: [0.4, 2.2, 11], Q: [0.2, 1.7, 8], J: [0.2, 1.7, 8], T: [0.2, 1.7, 8] },
    min: { h: 2, p: 2, e: 2, s: 2 }, scat: { 3: 2, 4: 20, 5: 200 }, fs: 10, pb: [0.1, 0.11],
    ex: [['h', 3], ['p', 5], ['e', 6], ['s', 6], ['A', 8], ['K', 8], ['Q', 9], ['J', 9], ['T', 9]]
  });

  R.kraken = {
    cols: 5, rows: 4, cap: 25000, buys: { fs: 128 }, vol: 5,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.5, 2, 8], b: [0.4, 1.2, 5], c: [0.3, 0.8, 3], d: [0.2, 0.6, 2], A: [0.08, 0.2, 0.6], K: [0.08, 0.2, 0.6], Q: [0.05, 0.15, 0.5], J: [0.05, 0.15, 0.5] },
    pw: [0.02, 0.06], ps: 0.077, fs: 10, k: 0.5,
    pm: [0.05, 1], mm: [[[2, 50], [3, 25], [5, 14], [10, 7], [50, 2], [250, 0.4], [1000, 0.05]], [[2, 44], [3, 28], [5, 20], [10, 11], [25, 7], [100, 3.6], [500, 1.4], [2500, 0.2]]],
    spin(o, rnd, f, S, force) {
      const T = this, g = make(T, rnd, c => c > 0 && c < 4 && rnd() < T.pw[f] ? 'W' : wpick(T.w, rnd));
      if (force) put(T, g, 3, '*', rnd); else if (!f) g.forEach(col => { if (rnd() < T.ps) col[Math.floor(rnd() * 4)] = '*'; });
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left });
      const w = waysOf(g, 'abcdAKQJ', T.pay, T.k, 4); let x = r2(w.reduce((a, e) => a + e.x, 0));
      if (x) {
        o.st.push({ k: 'win', w, x, run: x });
        if (rnd() < T.pm[f]) { const m = wpick(T.mm[f], rnd); x = r2(Math.min(T.cap, x * m)); o.st.push({ k: 'chests', m, x }); }
        add(o, x);
      }
      o.st.push({ k: 'end', x, t: o.x });
      return scatOf(g, 4);
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy);
      if (sc.length >= 3) freeRun(T, o, rnd, sc, T.fs + (sc.length - 3) * 2, {}, 0);
      return finish(o);
    }
  };
  R.express = {
    cols: 5, rows: 4, cap: 20000, buys: { hold: 106 }, vol: 5,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.35, 1.3, 5.4], b: [0.27, 0.8, 3.4], c: [0.2, 0.55, 2], d: [0.13, 0.4, 1.35], A: [0.055, 0.13, 0.4], K: [0.055, 0.13, 0.4], Q: [0.035, 0.1, 0.34], J: [0.035, 0.1, 0.34] },
    pw: 0.025, pc: 0.017, need: 3, k: 1, life: 3, ph: 0.06,
    cv: [[1, 40], [2, 28], [3, 16], [5, 10], [10, 5], [25, 1.2], [50, 0.4], [100, 0.1]],
    pv: [[1, 50], [2, 30], [3, 12], [5, 6], [10, 2]],
    special: [['coin', 900], ['col', 22], ['pay', 22], ['snp', 22], ['pcol', 3.3], ['ppay', 3.3], ['psnp', 3.3]],
    spin(o, rnd, force) {
      const T = this, g = make(T, rnd, c => { const r = rnd(); if (r < T.pc) return 'O'; if (c > 0 && c < 4 && r > 1 - T.pw) return 'W'; return wpick(T.w, rnd); });
      if (force) { g.forEach((col, c) => col.forEach((s, r) => { if (s === 'O') g[c][r] = wpick(T.w, rnd); })); some(20, force, rnd).forEach(i => { g[Math.floor(i / 4)][i % 4] = 'O'; }); }
      const v = {}; g.forEach((col, c) => col.forEach((s, r) => { if (s === 'O') v[c * 4 + r] = wpick(T.cv, rnd); }));
      o.st.push({ k: 'spin', g: pack(g), v });
      const w = waysOf(g, 'abcdAKQJ', T.pay, T.k, 4), x = r2(w.reduce((a, e) => a + e.x, 0));
      if (x) { o.st.push({ k: 'win', w, x, run: x }); add(o, x); }
      o.st.push({ k: 'end', x, t: o.x });
      return v;
    },
    act(o, rnd, cells, i) {
      const T = this, me = cells[i], t = me.t.replace(/^p/, ''), others = Object.keys(cells).map(Number).filter(j => j !== i), up = [];
      if (t === 'col') { const s = others.reduce((a, j) => a + cells[j].v, 0); if (!s) return; me.v = r2(me.v + s); up.push([i, me.v]); }
      else if (t === 'pay') { if (!others.length) return; others.forEach(j => { cells[j].v = r2(cells[j].v + wpick(T.pv, rnd)); up.push([j, cells[j].v]); }); }
      else if (t === 'snp') { if (!others.length) return; const n = 2 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) { const j = others[Math.floor(rnd() * others.length)]; cells[j].v = r2(cells[j].v * 2); up.push([j, cells[j].v]); } }
      else return;
      o.st.push({ k: 'act', i, t: me.t, up, from: t === 'col' ? others : undefined, sum: r2(Object.values(cells).reduce((a, e) => a + e.v, 0)) });
    },
    hold(o, rnd, v) {
      const T = this, cells = {}; let life = T.life;
      for (const i in v) cells[i] = { t: 'coin', v: v[i] };
      o.st.push({ k: 'intro', b: 'hold', n: life, v: JSON.parse(JSON.stringify(cells)) });
      const from = o.x;
      while (life > 0 && Object.keys(cells).length < 20) {
        life--; const got = [];
        const fill = Object.keys(cells).length, p = T.ph * (fill < 8 ? 1.2 : fill < 12 ? 1 : fill < 16 ? 0.8 : 0.6);
        for (let i = 0; i < 20; i++) {
          if (cells[i] || rnd() >= p) continue;
          const t = wpick(T.special, rnd), q = { i, t, v: t === 'col' || t === 'pcol' ? 0 : wpick(T.cv, rnd) };
          cells[i] = { t, v: q.v }; got.push(q);
        }
        let sum = r2(Object.values(cells).reduce((a, e) => a + e.v, 0)); got.forEach(q => { q.sum = sum; });
        if (got.length) life = T.life;
        o.st.push({ k: 'resp', got, life });
        got.forEach(q => { if (!q.t.startsWith('p') && q.t !== 'coin') T.act(o, rnd, cells, q.i); });
        for (const t of ['ppay', 'psnp', 'pcol']) Object.keys(cells).map(Number).filter(j => cells[j].t === t).forEach(j => T.act(o, rnd, cells, j));
      }
      let x = r2(Object.values(cells).reduce((a, e) => a + e.v, 0));
      if (Object.keys(cells).length === 20) { x = r2(x * 2); o.st.push({ k: 'chests', m: 2, x }); }
      add(o, x); o.st.push({ k: 'collect', x, t: o.x }, { k: 'outro', x: r2(o.x - from) });
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), v = T.spin(o, rnd, buy ? T.need : 0);
      if (Object.keys(v).length >= T.need && !o.full) { o.fl.bonus = 1; o.st.push({ k: 'scat', c: Object.keys(v).map(Number), x: 0, t: o.x }); T.hold(o, rnd, v); }
      return finish(o);
    }
  };
  R.sweet = Object.assign({}, R.titan, {
    cap: 25000, buys: { fs: 69 }, vol: 4, reset: true,
    w: [['a', 19], ['b', 18], ['c', 16], ['d', 15], ['e', 12], ['f', 10], ['g', 8.5], ['h', 7.5], ['i', 6]],
    pay: { a: [0.5, 1.5, 4], b: [0.8, 1.8, 8], c: [1, 2, 10], d: [1.5, 2.4, 15], e: [2, 3, 20], f: [3, 4, 25], g: [4, 10, 30], h: [5, 20, 50], i: [20, 50, 100] },
    scat: { 4: 3, 5: 5, 6: 100 }, fs: 10, more: 5,
    orb: [2, 3, 4, 5, 6, 8, 10, 12, 15, 20, 25, 50, 100, 250, 1000],
    orbW: [[0, 260], [1, 200], [2, 160], [3, 140], [4, 90], [5, 80], [6, 70], [7, 45], [8, 35], [9, 25], [10, 18], [11, 9], [12, 4], [13, 0.8], [14, 0.1]],
    po: [0, 0.12], ps: [0.0305, 0.0268]
  });

  const clusters = (g, syms, min) => {
    const out = [], C = g.length, N = g[0].length;
    for (const s of syms) {
      const seen = new Set();
      for (let c = 0; c < C; c++) for (let r = 0; r < N; r++) {
        if (g[c][r] !== s || seen.has(c * N + r)) continue;
        const q = [c * N + r], cl = []; seen.add(q[0]);
        while (q.length) {
          const j = q.pop(); cl.push(j); const x = Math.floor(j / N), y = j % N;
          [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => { const a = x + dx, b = y + dy, k = a * N + b; if (a < 0 || b < 0 || a >= C || b >= N || seen.has(k)) return; if (g[a][b] === s || g[a][b] === 'W') { seen.add(k); q.push(k); } });
        }
        if (cl.length >= min) out.push({ s, c: cl });
      }
    }
    return out;
  };

  R.alley = {
    cols: 6, rows: 5, cap: 10000, buys: { fs: 78 }, vol: 5, at: [5, 6, 7, 8, 9, 11, 13],
    w: [['a', 17], ['b', 17], ['c', 16], ['d', 15], ['e', 11], ['f', 9], ['g', 7], ['h', 5]],
    pay: { a: [0.1, 0.15, 0.2, 0.3, 0.5, 1.5, 5], b: [0.1, 0.15, 0.2, 0.3, 0.5, 1.5, 5], c: [0.1, 0.15, 0.25, 0.4, 0.6, 2, 6], d: [0.15, 0.2, 0.3, 0.5, 0.8, 2.5, 8], e: [0.3, 0.4, 0.6, 1, 1.5, 4, 12], f: [0.4, 0.6, 0.8, 1.5, 2.5, 6, 20], g: [0.5, 0.8, 1.2, 2, 4, 10, 30], h: [1, 1.5, 2.5, 4, 7, 15, 50] },
    pw: 0.03, pr: [0.075, 0.28], ps: 0.07, fs: 8, more: 3, k: 2.55, ck: [1, 1],
    cv: [[0.2, 40], [0.4, 34], [0.6, 26], [1, 20], [2, 12], [4, 7], [5, 5], [10, 2.2], [20, 1], [50, 0.25], [100, 0.07], [500, 0.006]],
    xv: [[2, 50], [3, 26], [4, 12], [5, 7], [10, 2]], px: 0.05, pp: 0.02,
    reveal(o, rnd, gold, f, win) {
      const T = this, v = []; let sum = 0;
      gold.forEach(i => { const r = rnd(); v.push(r < T.pp ? [i, 'P', 0] : r < T.pp + T.px ? [i, 'X', wpick(T.xv, rnd)] : [i, 'O', r2(Math.max(0.1, wpick(T.cv, rnd) * T.ck[f]))]); });
      if (!v.some(e => e[1] === 'O')) v[0] = [v[0][0], 'O', r2(Math.max(0.1, wpick(T.cv, rnd) * T.ck[f]))];
      v.forEach(e => { if (e[1] === 'O') sum += e[2]; });
      v.forEach(e => { if (e[1] === 'X') sum *= e[2]; });
      v.forEach(e => { if (e[1] === 'P') { e[2] = r2(sum); sum *= 2; } });
      const x = r2(Math.min(T.cap, sum));
      o.st.push({ k: 'rain', v, x, run: r2(win + x) });
      return x;
    },
    spin(o, rnd, f, S, force) {
      const T = this, gold = S ? S.gold : new Set(), gen = c => { const r = rnd(); return r < T.pw ? 'W' : wpick(T.w, rnd); };
      let g = make(T, rnd, gen);
      if (force) put(T, g, force, '*', rnd); else g.forEach(col => { if (rnd() < (f ? T.ps * 0.55 : T.ps)) col[Math.floor(rnd() * 5)] = '*'; });
      const rain = !force && rnd() < T.pr[f];
      if (rain) { let c, r; do { c = Math.floor(rnd() * 6); r = Math.floor(rnd() * 5); } while (g[c][r] === '*'); g[c][r] = 'R'; }
      o.st.push({ k: 'spin', g: pack(g), left: S && S.left, gold: [...gold] });
      let win = 0;
      for (let n = 0; n < 40; n++) {
        const w = clusters(g, 'abcdefgh', 5); if (!w.length) break;
        let x = 0; w.forEach(e => { e.x = Math.max(0.01, r2(step(T.pay[e.s], e.c.length, T.at) * T.k)); x += e.x; });
        x = r2(x); win = r2(win + x);
        const gone = new Set(w.flatMap(e => e.c)); gone.forEach(i => gold.add(i));
        o.st.push({ k: 'win', w, x, run: win, gold: [...gold] });
        g = fall(T, g, gone, gen); o.st.push({ k: 'fall', g: pack(g) });
      }
      if (rain && gold.size) win = r2(win + T.reveal(o, rnd, [...gold].sort((a, b) => a - b), f, win));
      if (win) add(o, win);
      o.st.push({ k: 'end', x: win, t: o.x });
      return scatOf(g, 5);
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 3 : 0);
      if (sc.length >= 3) freeRun(T, o, rnd, sc, T.fs + (sc.length - 3) * 2, { gold: new Set() }, T.more, 3);
      return finish(o);
    }
  };

  R.reef = {
    cols: 5, rows: 4, cap: 20000, buys: { fs: 75 }, vol: 5,
    w: [['a', 5], ['b', 6], ['c', 8], ['d', 9], ['A', 14], ['K', 14], ['Q', 15], ['J', 15]],
    pay: { a: [0.5, 2, 8], b: [0.4, 1.2, 5], c: [0.3, 0.8, 3], d: [0.2, 0.6, 2], A: [0.08, 0.2, 0.6], K: [0.08, 0.2, 0.6], Q: [0.05, 0.15, 0.5], J: [0.05, 0.15, 0.5] },
    pw: 0.02, pm: [0.01, 0.026], pn: 0.02, ps: 0.085, fs: 8, k: 0.16, min: 0.1, top: 50,
    rv: [['a', 5], ['b', 7], ['c', 9], ['d', 11], ['A', 14], ['K', 14], ['Q', 14], ['J', 14], ['O', 9]],
    cv: [[0.2, 40], [0.5, 30], [1, 16], [2, 7], [5, 3], [10, 1.2], [25, 0.35], [100, 0.06], [500, 0.006]], ck: [0.6, 1.2],
    spin(o, rnd, f, S, force) {
      const T = this, st = [null, null, null, null, null]; let m = S ? S.m : 1, total = 0, sc = [];
      if (S && S.first) { S.first = 0; st[1] = -2; st[3] = -2; }
      for (let n = 0; n < 40; n++) {
        const nud = []; st.forEach((v, c) => { if (v != null) { if (n) { st[c]++; if (st[c] > 3) st[c] = null; else nud.push(c); } } else if (!force && rnd() < (n ? T.pn : T.pm[f])) st[c] = -Math.floor(rnd() * 4); });
        if (n && !nud.length) break;
        if (n) m = Math.min(T.top, m + 1);
        const g = make(T, rnd, c => c > 0 && rnd() < T.pw ? 'W' : wpick(T.w, rnd));
        if (!n) { if (force) put(T, g, 3, '*', rnd); else if (!f) g.forEach((col, c) => { if (st[c] == null && rnd() < T.ps) col[Math.floor(rnd() * 4)] = '*'; }); }
        const M = []; st.forEach((v, c) => { if (v != null) for (let r = Math.max(0, v); r < Math.min(4, v + 4); r++) { g[c][r] = 'M'; M.push(c * 4 + r); } });
        if (!n) sc = scatOf(g, 4);
        o.st.push({ k: 'spin', g: pack(g), left: S && S.left, m, re: n ? 1 : 0, nud: n ? nud : undefined });
        let x = 0, v = null;
        if (M.length) {
          const s = wpick(T.rv, rnd);
          if (s === 'O') { v = M.map(i => [i, 'O', r2(Math.max(0.1, wpick(T.cv, rnd) * T.ck[f] * m))]); x = r2(v.reduce((a, e) => a + e[2], 0)); }
          else { M.forEach(i => { g[Math.floor(i / 4)][i % 4] = s; }); o.st.push({ k: 'myst', c: M, s }); }
        }
        const w = waysOf(g, 'abcdAKQJ', T.pay, T.k, 4); let y = 0;
        w.forEach(e => { e.x = r2(e.x * m); y += e.x; }); y = r2(y); if (y < T.min) y = 0;
        if (y) o.st.push({ k: 'win', w: w.filter(e => e.x > 0), x: y, run: y, um: m > 1 ? m : undefined });
        if (v) o.st.push({ k: 'rain', v, x, run: r2(x + y) });
        const t = r2(x + y); if (t) { total = r2(total + t); add(o, t); }
        o.st.push({ k: 'end', x: t, t: o.x });
        if (o.full) break;
      }
      if (S) S.m = m;
      return sc;
    },
    run(rnd, buy) {
      const T = this, o = tape(T.cap), sc = T.spin(o, rnd, 0, null, buy ? 3 : 0);
      if (sc.length >= 3 && !o.full) freeRun(T, o, rnd, sc, T.fs + (sc.length - 3) * 2, { m: 1, first: 1 }, 0);
      return finish(o);
    }
  };
  M.REEL_IDS = Object.keys(R);

  const PU = M.PU = { W: 520, L: 470, S0: 120, S1: 206, HS: 27, C: 96, TPS: 30, DELAY: 12, GAP: 6, QUIET: 250, SHARE: 0.18, MIX: [['g', 10, 0.002], ['g', 5, 0.008], ['g', 3, 0.02], ['g', 2, 0.06], ['s', 0.5, 0.86]], POP: 4, R: { s: 24, c: 24, g: 26, x: 27, t: 30, k: 21, d: 21, h: 28, m: 32 }, H: { s: 9, c: 9, g: 11, x: 12, t: 6, k: 40, d: 34, h: 34, m: 46 } };
  PU.shelf = t => { const p = (t % PU.C) / PU.C, u = p < 0.5 ? p * 2 : 2 - p * 2; return PU.S0 + (PU.S1 - PU.S0) * u * u * (3 - 2 * u); };
  PU.still = (z, to) => { const d = PU.shelf(to) - PU.shelf(z.t); for (const b of z.b) { if (b.on) b.y += d; b.w = 0; b.px = b.py = 0; } z.t = to; };
  PU.rest = z => { const q = z.t - Math.max(z.ld, z.la || 0); return z.t % PU.C === 0 && q >= PU.QUIET && !z.q.length && z.b.every(b => !b.w && (q > PU.QUIET + 600 || b.z >= PU.HS - 4 || b.y > PU.S1 + b.r - 10)); };
  PU.step = (Z, ev) => {
    if (Z.sl) return PU.still(Z, Z.t + 1);
    const { W, L, HS, R, H } = PU, S = PU.shelf(Z.t + 1), dS = S - PU.shelf(Z.t), B = Z.b;
    Z.t++;
    while (Z.q.length && Z.q[0][0] <= Z.t) { const q = Z.q.shift(), b = { x: q[1], y: q[2], z: q[3], k: q[4], v: q[5], w: 0, px: 0, py: 0 }; B.push(b); ev.push({ e: 'in', b }); }
    let n = B.length;
    for (let i = 0; i < n; i++) { const b = B[i]; b.r = R[b.k]; b.h = H[b.k]; b.o = 0; }
    const V = B.slice().sort((a, b) => a.y - b.y), P = [];
    for (let i = 0; i < n; i++) {
      const a = V[i]; a.nb = a.nb || [];
      for (let j = i + 1; j < n; j++) { const c = V[j], d = a.r + c.r + 5, dy = c.y - a.y; if (dy > 70) break; if (dy > d) continue; const dx = c.x - a.x; if (dx > d || dx < -d || dx * dx + dy * dy > d * d) continue; P.push(a, c); }
    }
    for (let i = 0; i < n; i++) { const b = B[i]; b.nb.length = 0; }
    for (let i = 0; i < P.length; i += 2) { P[i].nb.push(P[i + 1]); P[i + 1].nb.push(P[i]); }
    const U = B.slice().sort((a, b) => a.z - b.z);
    for (let i = 0; i < n; i++) {
      const b = U[i], on = b.y < S + 1 && b.z >= HS - 4, inx = b.x >= 0 && b.x <= W;
      let top = on ? HS : b.y <= L && inx ? 0 : -999, cx = 0, cy = 0, m = 0, mx = 0, my = 0, deck = 1;
      if (on && b.y < S + 1) { my = dS; }
      for (const c of b.nb) {
        const t = c.z + c.h; if (t > b.z + 4 || t < top - 2.5 || c.z > b.z) continue;
        const dx = c.x - b.x, dy = c.y - b.y, q = (b.r + c.r) * 0.86; if (dx * dx + dy * dy > q * q) continue;
        if (t > top + 2.5) { m = 0; cx = cy = mx = my = 0; deck = 0; }
        if (t > top) top = t;
        if (deck && top === 0) continue;
        c.o++; m++; cx += dx * 0.5; cy += dy * 0.5; mx += c.cx + c.px; my += c.cy + c.py;
      }
      b.cx = b.cy = 0;
      if (b.z > top + 0.5) { b.w -= 1.1; b.z += b.w; if (b.z <= top) { b.z = top; if (b.w < -4) ev.push({ e: 'land', b, f: -b.w }); b.w = 0; } }
      else { b.z = top; b.w = 0; }
      if (m && b.z <= top + 0.5) {
        cx /= m; cy /= m; b.cx = mx / m; b.cy = my / m;
        const l = Math.sqrt(cx * cx + cy * cy);
        if (l > b.r * (m === 1 ? 0.24 : 0.33) || (b.z > 62 && l > 2)) { b.cx -= cx / l * 2.4; b.cy -= cy / l * 2.4; }
      } else if (on && b.z <= HS + 0.5) b.cy = dS;
      else { b.cx = 0; b.cy = 0; }
      if (top === -999 && b.z < 2) { const s = b.y > L ? 0 : b.x < 0 ? -1.5 : 1.5; b.cx += s; if (b.y > L) b.cy += 1.2; }
    }
    for (let i = 0; i < n; i++) { const b = B[i]; b.x += b.cx; b.y += b.cy; b.ax = b.x; b.ay = b.y; }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < P.length; i += 2) {
        const a = P[i], c = P[i + 1], lo = a.z > c.z ? a.z : c.z, hi = a.z + a.h < c.z + c.h ? a.z + a.h : c.z + c.h;
        if (hi - lo < 4) continue;
        const dx = c.x - a.x, dy = c.y - a.y, d = a.r + c.r, s = dx * dx + dy * dy; if (s >= d * d) continue;
        const r = Math.sqrt(s) || 0.01, o = (d - r) * 0.42, ux = s ? dx / r : 1, uy = dy / r;
        a.x -= ux * o; a.y -= uy * o; c.x += ux * o; c.y += uy * o;
        if (it === 3 && d - r > PU.POP) { const u = a.o < c.o || (a.o === c.o && a.y <= c.y) ? a : c, w = u === a ? c : a; if (u.o === 0 && w.h < 14) { u.z = w.z + w.h; u.w = 0; } }
      }
      for (let i = 0; i < n; i++) {
        const b = B[i];
        if (b.y < b.r) b.y = b.r;
        if (b.z < HS - 4 && b.z > -6 && b.y < S + b.r) b.y = S + b.r;
        if (b.x < b.r) b.x = b.r;
        if (b.x > W - b.r) b.x = W - b.r;
      }
    }
    for (let i = 0; i < B.length; i++) {
      const b = B[i]; b.px = b.x - b.ax; b.py = b.y - b.ay;
      if (b.z > -40) continue;
      B.splice(i--, 1); PU.fell(Z, b, ev);
    }
    if (PU.rest(Z)) { Z.sl = 1; for (const b of B) b.on = b.z >= HS - 4 && b.y < PU.S0 + 60 ? 1 : 0; }
  };
  PU.M = {
    pier: { coins: [100, 500, 2000], jp: 0, st: [['w', 8], ['g', 5], ['d', 15]], pr: [['g', 2, 26], ['g', 3, 20], ['g', 5, 14], ['g', 10, 7], ['g', 25, 2], ['w', 6, 22], ['w', 12, 14], ['d', 15, 14], ['h', 30, 8]] },
    mill: { coins: [200, 1000, 5000], jp: 0, st: [['x', 2], ['w', 8], ['x', 3]], pr: [['w', 6, 18], ['g', 2, 16], ['g', 3, 10], ['g', 5, 7], ['g', 10, 4], ['x', 2, 30], ['x', 3, 18], ['x', 5, 12]] },
    office: { coins: [500, 2500, 10000], jp: 0, st: [['t', 8], ['w', 8], ['t', 20]], pr: [['w', 6, 18], ['g', 2, 14], ['g', 3, 9], ['g', 5, 6], ['g', 10, 3], ['t', 8, 32], ['t', 20, 18], ['t', 50, 10]] },
    storm: { coins: [500, 2500, 10000], jp: 0, st: [['k', 4], ['w', 8], ['k', 4]], pr: [['w', 6, 16], ['g', 2, 12], ['g', 3, 8], ['g', 5, 5], ['g', 10, 3], ['k', 4, 48], ['r', 12, 16], ['r', 20, 12]] },
    falls: { coins: [1000, 5000, 25000], jp: 0.4, st: [['w', 12], ['d', 15]], pr: [['w', 6, 26], ['g', 2, 18], ['g', 3, 14], ['g', 5, 12], ['g', 10, 7], ['g', 25, 3], ['w', 12, 18], ['d', 15, 14]] },
    royal: { coins: [5000, 25000, 100000], jp: 0.25, st: [['w', 8], ['x', 2], ['t', 8]], pr: [['w', 6, 12], ['g', 2, 10], ['g', 3, 8], ['g', 5, 6], ['g', 10, 4], ['g', 25, 2], ['k', 4, 20], ['x', 2, 14], ['x', 3, 8], ['t', 20, 14], ['d', 15, 8], ['h', 30, 6]] }
  };
  PU.JMIN = 40;
  PU.cost = (k, v) => k === 'x' ? (v - 1) * 7 : v;
  PU.fell = (z, b, ev) => {
    const e = { e: 'win', b, v: 0 };
    z.la = z.t;
    if (b.k === 'x') z.m.push([b.v, 10]);
    else if (b.k === 'k') { if (++z.n >= 3) { z.n = 0; e.rain = 12; PU.rain(z, 12, 20); } }
    else if (b.k === 't') e.tk = b.v;
    else { e.v = b.v; if ((b.k === 'c' || b.k === 's') && z.m.length) { e.m = z.m[0][0]; e.v *= e.m; if (--z.m[0][1] <= 0) z.m.shift(); } }
    ev.push(e);
  };
  PU.next = (z, at) => Math.max(z.t + at, z.q.length ? z.q[z.q.length - 1][0] + 1 : 0);
  PU.rain = (z, n, wait) => { let at = PU.next(z, wait); for (let i = 0; i < n; i++) { z.q.push([at, 60 + (i * 197 + at * 31) % 400, 230 + (i * 83 + at) % 130, 210, 'c', 1]); at += 3; } };
  PU.give = (z, k, v, x, wait) => { if (k === 'r') return PU.rain(z, v, wait); const at = PU.next(z, wait); if (k === 'w') for (let i = 0; i < v; i++) z.q.push([at, x, 300, 130 + i * 9, 'c', 1]); else z.q.push([at, x, 300, 180, k, v]); };
  PU.pick = (z, rnd) => { const L = PU.M[z.id].pr; let r = rnd() * L.reduce((a, p) => a + p[2], 0); const p = L.find(q => (r -= q[2]) < 0) || L[0]; return [p[0], p[1]]; };
  PU.run = (z, to, ev) => { while (z.t < to && !z.sl) PU.step(z, ev); if (z.t < to) PU.still(z, to); };
  PU.drop = (z, aim, rnd) => {
    const o = { x: Math.round(Math.max(24, Math.min(PU.W - 24, aim + (rnd() - 0.5) * 30)) * 8) / 8 };
    let r = rnd(), c = ['c', 1];
    for (const q of PU.MIX) if (r >= 0) { r -= q[2]; if (r < 0) c = q; }
    o.k = c[0]; o.v = c[1];
    z.p += PU.SHARE * (1 - PU.M[z.id].jp); z.j += PU.SHARE * PU.M[z.id].jp;
    z.b.push({ x: o.x, y: 26, z: PU.HS + 74, k: c[0], v: c[1], w: 0, px: 0, py: 0 }); z.ld = z.t; z.sl = 0; z.N++;
    const x = Math.round(110 + rnd() * 300);
    if (z.j >= PU.JMIN) { const v = Math.floor(z.j); z.j -= v; PU.give(z, 'm', v, x, 8); o.pz = ['m', v]; }
    else if (z.p >= PU.cost(z.nx[0], z.nx[1])) { z.p -= PU.cost(z.nx[0], z.nx[1]); PU.give(z, z.nx[0], z.nx[1], x, 8); o.pz = z.nx; z.nx = PU.pick(z, rnd); }
    return o;
  };
  const b32 = (n, l) => Math.max(0, Math.min(Math.pow(32, l) - 1, Math.round(n))).toString(32).padStart(l, '0');
  PU.enc = z => [z.t, z.b.map(b => b32(b.x * 8 + 4000, 3) + b32(b.y * 8 + 4000, 3) + b32(b.z * 3 + 200, 2) + b32(-b.w, 1) + b.k + (b.k === 'c' ? '' : b.v + ';')).join(''), z.q, Math.round(z.p * 100), Math.round(z.j * 100), z.n, z.m, z.ld, z.bk, z.w, z.id, z.N, z.nx, z.la || 0, z.sl ? z.b.map(b => b.on ? 1 : 0).join('') : 0];
  PU.dec = a => {
    const z = { t: a[0], b: [], q: a[2].map(e => e.slice()), p: a[3] / 100, j: a[4] / 100, n: a[5], m: a[6].map(e => e.slice()), ld: a[7], bk: a[8], w: a[9], id: a[10], N: a[11], nx: a[12], la: a[13] || 0, sl: a[14] ? 1 : 0 }, s = a[1];
    for (let i = 0; i < s.length;) {
      const g = (o, l) => parseInt(s.slice(i + o, i + o + l), 32), b = { x: (g(0, 3) - 4000) / 8, y: (g(3, 3) - 4000) / 8, z: (g(6, 2) - 200) / 3, w: -g(8, 1), k: s[i + 9], v: 1, px: 0, py: 0 };
      i += 10;
      if (b.k !== 'c') { const e = s.indexOf(';', i); b.v = +s.slice(i, e); i = e + 1; }
      if (a.length < 14 && b.k === 'c') { b.k = 's'; b.v = 0.5; }
      if (z.sl) b.on = +a[14][z.b.length];
      z.b.push(b);
    }
    return z;
  };
  PU.PILE = ['4307au730s0.5;4307ic680c7ov7id680c72j7ek680c4oe74v680s0.5;4np7i2680s0.5;4e27b0680c5257c1680s0.5;4306eb680s0.5;43076b680c7db799680s0.5;4306qb680s0.5;5cc7ib680s0.5;73m7gh7u0s0.5;4nl7d0840c6da7dk680s0.5;4j57db730g2;6o578h680c7p076d680c7p0781730c7297gg730c72j72k680s0.5;61r78f790s0.5;4e46us680c5mq7cf680s0.5;7da7b4730s0.5;52r6uv680s0.5;5cj764680s0.5;52s6iq680s0.5;43n6u6730g2;4tm75m730g2;7ou7927u0s0.5;7db6t9680s0.5;6o16tq730s0.5;72j749730c6cl7f7730s0.5;4306ir7u0s0.5;62d6qg680s0.5;4g370q730s0.5;7db6up730c4306hj730s0.5;5a27ed730g2;6nu79q730s0.5;4e46is680c4og6os680s0.5;5n46ve730s0.5;5s777k840c4qa6p1730s0.5;6o56sh680s0.5;4em6kg730s0.5;7cp7007u0c6d771e680s0.5;6cr733730s0.5;6oi6v37u0c5m67bd730s0.5;6bj7397u0s0.5;6da6le680s0.5;7p06qd680s0.5;6e16mv730s0.5;59j71q730s0.5;5a67207u0s0.5;5dr6q6680s0.5;4305mb680s0.5;72b6a1680s0.5;4ot6c5680c63m6e9680s0.5;4a066l7u0c62t6s9730s0.5;4f668g730s0.5;5o170h680s0.5;7p06rk730c4e466s680s0.5;72j6mk680s0.5;5op6ja680s0.5;5du6e6680c7dh6il730s0.5;72s6o9730s0.5;4na5v5680s0.5;6f15pt680s0.5;7db6h9680s0.5;5hl6d7730s0.5;5pu677680c5sl6i0730s0.5;5976lo730s0.5;63i5md680s0.5;6or6hm730s0.5;5od5qp680c43062b680s0.5;6o86gh680s0.5;68660t730c67g6cs730s0.5;6lb61h730s0.5;7cs6j77u0s0.5;7co66g730s0.5;7p06ed680c6en698680c7ob6cn7u0s0.5;50a6df790c4f05mf680c5ev627680s0.5;6of629680s0.5;4pq62p790s0.5;43065i730s0.5;5sa63f730s0.5;7db659680s0.5;4304jp8p0s0.5;7p05md680s0.5;7p06ec730s0.5;64t62b680s0.5;5325qa790s0.5;6f85n6730s0.5;4bf5t1730c70u68q730s0.5;7p062d680s0.5;5d75mc680s0.5;4k54308p0c4kn4o38p0s0.5;73n5u3680s0.5;58t64u790c7j95rh730s0.5;70m5rl730s0.5;6lo4ip8p0c7p04308p0c67i4ns8p0c5cn4pk8p0s0.5;5ep5mi730s0.5;7d05mg680s0.5;5bm4qk9k0s0.5;50n4pd8p0c4vo4p59k0s0.5;7ej4p48p0s0.5;5on4p58p0s0.5;6qh5md680s0.5;50u4p1af0s0.5;4k94j29k0c5i44eo8p0s0.5;6t04978p0s0.5;7fu4b98p0s0.5;5644ec8p0s0.5;4q54dd8p0s0.5;4nk5mi790s0.5;5084308p0c6bf4ch8p0c4le43a9k0c7ev4ak9k0s0.5;6h94fq9k0s0.5;7p04j58p0s0.5;6io4308p0s0.5;6474308p0c4bj4bc8p0c5o743q8p0s0.5;6bs43k9k0s0.5;4md43faf0c7gg4agaf0s0.5;5c84308p0s0.5;7784308p0s0.5;4304308p0s0.5;7p04379k0s0.5;', '4307cn680c7p07e3680s0.5;6nk7ff680s0.5;4dc76m680s0.5;6cv798680s0.5;4oi7et730s0.5;43070g680c4dh6qm680s0.5;6297f1680s0.5;4dv78b730s0.5;4nr7dh680c7p0723680c7eb77s680s0.5;5co7ed680s0.5;43073f730s0.5;72k7ak680s0.5;7ea6rs680s0.5;7p07g9730s0.5;4km7b77u0s0.5;4306kg680c7p06m3680s0.5;52f780680c5nc78m680c6nl73f680s0.5;6ve7db730s0.5;6c17b4730c4o771i680s0.5;52s6s0680s0.5;72k6uk680c4se7217u0s0.5;53i778730s0.5;4of72h730s0.5;7d179h730c7ek6ft680s0.5;7o573b730g2;5d372d680s0.5;61n7hg730s0.5;620731680s0.5;7p06ms730c7p069s680s0.5;5fe79v730c6r879j7u0c7ej63s680c5r577e730c4306n8730s0.5;5r578c7u0g2;7dq6g4730s0.5;6cg6t9680s0.5;4oc6lh680s0.5;5nm6sn680s0.5;5df6md680s0.5;69m6va730s0.5;4e06s1730s0.5;6286n1680s0.5;6n16ng680s0.5;72a6i5680g2;5306g0680c5ie6ua730s0.5;7p06aq730s0.5;6mm754730s0.5;6da6gf680c56q6ra730c5o16gm680s0.5;6o16b2680s0.5;7216vs730g3;7dn643730c72p6vj840s0.5;4os69h680s0.5;5dp6ad680s0.5;4e16en680s0.5;7du6s4730c7p05uq730s0.5;5u66rp730c5i16i4730c5vk6fo730s0.5;4cr6g2730s0.5;4pl6m3730s0.5;430693790s0.5;6cc6hv730s0.5;7p05ts680s0.5;4304f08p0s0.5;4eq62n680s0.5;4ev5mn680s0.5;6m96p3730s0.5;7256jb790s0.5;53k641680s0.5;5og64i680s0.5;5o8666730s0.5;5475no680s0.5;6na6cm730s0.5;4pj5te680s0.5;62j6b1680s0.5;4ng6a3730s0.5;6e5647680c72167a730s0.5;4305nc680s0.5;71j5mg680s0.5;7485rf730s0.5;4dq5v9730s0.5;4vs61d730s0.5;649645730s0.5;5436fc730s0.5;6on5mm730s0.5;6os5uq680s0.5;72o65l680s0.5;4on4i78p0s0.5;7dj5mo680c5e75uc680s0.5;4d54ld8p0s0.5;5824m48p0s0.5;7ib62q7u0s0.5;7735t47u0s0.5;4n24i29k0s0.5;5q65q3730s0.5;63b5v2680s0.5;4pp5he680c7p05hs680s0.5;4305o5730s0.5;6gl5m2680c5ev5id680s0.5;6505j5680s0.5;4ei46e8p0s0.5;7bh4l18p0s0.5;7be4nc9k0s0.5;4ab4gp9k0c5jg4pq8p0s0.5;4324308p0c6po4nt8p0s0.5;6cj4dv8p0s0.5;5pf5o8680s0.5;4q24308p0s0.5;5gk4dm8p0c7p04f18p0s0.5;4aj43c9k0s0.5;6ia4h79k0s0.5;7p04g29k0c52k4be8p0c7ed49c8p0c6lc45p8p0s0.5;71d4el8p0c62i47i9q0s0.5;78v4bk9k0s0.5;4og43b9k0s0.5;7oj4308p0s0.5;7484308p0s0.5;5b54308p0s0.5;5n54308p0c6dl4309q0s0.5;'];
  PU.calm = (z, ev) => {
    for (let k = 0; k < 2200 && !z.sl; k++) PU.step(z, ev);
    return z;
  };
  PU.daily = (z, rnd) => {
    const D = PU.M[z.id], keep = { p: z.p, j: z.j, n: z.n, m: z.m, nx: z.nx, ld: z.ld, la: z.la };
    z.sl = 0;
    D.st.forEach(([k, v], i) => PU.give(z, k, v, 120 + i * 140 + Math.round(rnd() * 20), 14));
    let c = PU.calm(z, []);
    const F = c.b.filter(b => b.k === 's').sort((a, b) => b.y - a.y).slice(0, PU.DAY[0]);
    for (const b of F.splice(0, PU.DAY[1])) { b.k = 'c'; b.v = 1; }
    for (const v of PU.DAY[2]) if (F.length) { const b = F.splice(Math.floor(rnd() * F.length), 1)[0]; b.k = 'g'; b.v = v; }
    c.sl = 0;
    c.ld = c.t;
    c = PU.calm(c, []);
    keep.p -= (D.st.reduce((t, [k, v]) => t + PU.cost(k, v), 0) + PU.DAY[1] * 0.5 + PU.DAY[2].reduce((t, v) => t + v - 0.5, 0)) * PU.DAY[3];
    return Object.assign(c, keep, { sl: 1 });
  };
  PU.DAY = [30, 0, [2, 3], 1.6, 150];
  PU.start = (id, rnd, small) => {
    const z = PU.dec([0, PU.PILE[rnd() < 0.5 ? 0 : 1], [], 0, 0, 0, [], -99, 1000, 0, id, 0, null]), D = PU.M[id];
    if (rnd() < 0.5) for (const b of z.b) b.x = PU.W - b.x;
    D.st.forEach(([k, v], i) => { PU.give(z, k, v, 120 + i * 140 + Math.round(rnd() * 20), 14); if (!small) z.p -= PU.cost(k, v) * 0.2; });
    z.nx = PU.pick(z, rnd);
    const p = z.p;
    let c = PU.calm(z, []);
    const F = c.b.filter(b => b.k === 'c' || b.k === 's').sort((a, b) => b.y - a.y).slice(0, 26);
    for (const b of F) { b.k = 'c'; b.v = 1; }
    for (const v of [2, 2, 3, 3]) if (F.length) { const b = F.splice(Math.floor(rnd() * F.length), 1)[0]; b.k = 'g'; b.v = v; }
    c.sl = 0;
    c.ld = c.t;
    c = PU.calm(c, []);
    return Object.assign(c, { t: 0, p, j: 0, n: 0, m: [], ld: -99, la: -99, sl: 1 });
  };

  {
  const PK = M.PK = { SEATS: 5, RAKE: 0.02, TB: { luna: 200, nova: 1000, orbit: 5000, comet: 50000, nebula: 200000, eclipse: 1000000 }, MAX: 100, NEED: 10, TURN: 20000, NAMES: ['Paula', 'Kevin', 'Lucas', 'Emma', 'Noah', 'Chloe', 'Hugo', 'Ines', 'Leo', 'Jade', 'Nina', 'Tom', 'Sarah', 'Max', 'Lina', 'Theo', 'Zoe', 'Adam', 'Lucie', 'Enzo'] };
  PK.rank = cs => {
    const n = new Array(15).fill(0), s = [0, 0, 0, 0], m = [0, 0, 0, 0];
    let all = 0;
    for (const c of cs) { const v = c % 13 ? c % 13 + 1 : 14, k = Math.floor(c / 13); n[v]++; s[k]++; m[k] |= 1 << v; all |= 1 << v; }
    const st = b => { if (b & 16384) b |= 2; for (let h = 14; h >= 5; h--) if (((b >> (h - 4)) & 31) === 31) return h; return 0; };
    const pack = (cat, a) => { let r = cat; for (let i = 0; i < 5; i++) r = r * 15 + (a[i] || 0); return r; };
    const top = (b, k, no) => { const o = []; for (let v = 14; v >= 2 && o.length < k; v--) if (b & 1 << v && !no.includes(v)) o.push(v); return o; };
    const fl = s.findIndex(q => q >= 5);
    if (fl >= 0) { const h = st(m[fl]); if (h) return pack(h === 14 ? 9 : 8, [h]); }
    const g = [[], [], [], [], []];
    for (let v = 14; v >= 2; v--) g[n[v]].push(v);
    const [, , P, T, Q] = g;
    if (Q.length) return pack(7, [Q[0], ...top(all, 1, [Q[0]])]);
    if (T.length && (T.length > 1 || P.length)) return pack(6, [T[0], Math.max(T[1] || 0, P[0] || 0)]);
    if (fl >= 0) return pack(5, top(m[fl], 5, []));
    const h = st(all);
    if (h) return pack(4, [h]);
    if (T.length) return pack(3, [T[0], ...top(all, 2, [T[0]])]);
    if (P.length > 1) return pack(2, [P[0], P[1], ...top(all, 1, [P[0], P[1]])]);
    if (P.length) return pack(1, [P[0], ...top(all, 3, [P[0]])]);
    return pack(0, top(all, 5, []));
  };
  PK.cat = r => Math.floor(r / 759375);
  PK.table = id => ({ id, bb: PK.TB[id], ph: 'idle', sr: 0, until: 0, no: 0, btn: -1, turn: -1, cur: 0, min: PK.TB[id], board: [], deck: [], show: false, pot: 0, seats: [null, null, null, null, null] });
  PK.find = (T, uid) => T.seats.findIndex(s => s && s.uid === uid);
  PK.humans = T => T.seats.filter(s => s && !s.bot).length;
  const pkSeat = (uid, name, st, bot) => ({ uid, name, bot, st, add: 0, b: 0, tot: 0, c: [], f: true, a: false, afk: 0, leave: false, last: '', won: 0 });
  PK.sit = (T, uid, name, st, now) => {
    const i = T.seats.findIndex(s => !s);
    if (i < 0) return -1;
    T.seats[i] = pkSeat(uid, name, st, false);
    if (T.ph === 'idle') T.until = now + 1500;
    return i;
  };
  const inHand = s => s && s.c.length && !s.f, active = T => T.seats.filter(inHand);
  const chip = (T, s, v) => { v = Math.min(v, s.st); s.st -= v; s.b += v; s.tot += v; T.pot += v; return v; };
  const after = (T, i, ok) => { for (let k = 1; k <= PK.SEATS; k++) { const j = (i + k + PK.SEATS) % PK.SEATS; if (T.seats[j] && ok(T.seats[j])) return j; } return -1; };
  const pkDeal = (T, now, rnd) => {
    const ok = s => s.st > 0 && !s.pend && !s.leave;
    T.no++; T.ph = 'bet'; T.sr = 0; T.board = []; T.show = false; T.pot = 0; T.cur = T.bb; T.min = T.bb;
    const d = T.deck = Array.from({ length: 52 }, (_, i) => i);
    for (let i = 51; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = d[i]; d[i] = d[j]; d[j] = t; }
    for (const s of T.seats) if (s) { Object.assign(s, { b: 0, tot: 0, c: [], f: true, a: false, last: '', won: 0, ag: 0 }); delete s.hn; if (ok(s)) { s.f = false; s.c = [d.pop(), d.pop()]; } }
    T.btn = after(T, T.btn, inHand);
    const sb = active(T).length === 2 ? T.btn : after(T, T.btn, inHand), bb = after(T, sb, inHand);
    chip(T, T.seats[sb], T.bb / 2); T.seats[sb].last = 'sb';
    chip(T, T.seats[bb], T.bb); T.seats[bb].last = 'bb';
    pkGo(T, bb, now, []);
  };
  const pkGo = (T, i, now, ev) => {
    const A = active(T);
    if (A.length === 1) return pkEnd(T, now, ev);
    const can = A.filter(s => s.st > 0);
    if (can.length && !(can.length === 1 && can[0].b >= T.cur)) {
      const j = after(T, i, s => inHand(s) && s.st > 0 && (!s.a || s.b < T.cur));
      if (j >= 0) { T.turn = j; T.until = now + (T.seats[j].bot ? 1100 + (T.no * 37 + j * 211 + T.pot / 100 * 13) % 1500 : PK.TURN); return; }
    }
    T.turn = -1; T.cur = 0; T.min = T.bb;
    for (const s of T.seats) if (s) { s.b = 0; s.a = false; if (!s.f) s.last = s.st ? '' : 'allin'; }
    if (T.sr === 3) return pkEnd(T, now, ev);
    if (can.length <= 1) { T.ph = 'run'; T.show = true; T.until = now + 1300; return; }
    pkStreet(T);
    pkGo(T, T.btn, now, ev);
  };
  const pkStreet = T => { T.sr++; for (let k = T.sr === 1 ? 3 : 1; k > 0; k--) T.board.push(T.deck.pop()); };
  const pkEnd = (T, now, ev) => {
    const A = active(T), all = T.seats.filter(s => s && s.tot > 0), tots = all.map(s => s.tot).sort((a, b) => b - a), first = all.find(s => s.tot === tots[0]);
    if (tots.length > 1 && tots[0] > tots[1]) { const x = tots[0] - tots[1]; first.tot -= x; first.st += x; T.pot -= x; }
    const rk = new Map();
    if (A.length > 1) for (const s of A) { const r = PK.rank(s.c.concat(T.board)); rk.set(s, r); s.hn = PK.cat(r); }
    let low = 0;
    for (const l of [...new Set(A.map(s => s.tot))].sort((a, b) => a - b)) {
      let sum = 0;
      for (const s of all) sum += Math.max(0, Math.min(s.tot, l) - low);
      low = l;
      if (T.sr) sum -= Math.floor(sum * PK.RAKE);
      const E = A.filter(s => s.tot >= l), best = Math.max(...E.map(s => rk.get(s) || 0)), W = E.filter(s => (rk.get(s) || 0) === best), each = Math.floor(sum / W.length);
      W.forEach((s, k) => { s.won += each + (k ? 0 : sum - each * W.length); });
    }
    for (const s of A) { s.st += s.won; if (s.won) s.last = 'win'; }
    for (const s of T.seats) if (s) s.b = 0;
    T.show = A.length > 1; T.ph = 'done'; T.turn = -1; T.until = now + (T.show ? 6500 : 3500);
    ev.push({ e: 'hand', r: all.filter(s => s.uid).map(s => ({ uid: s.uid, name: s.name, bet: s.tot, pay: s.won, st: s.st + s.add })) });
  };
  PK.act = (T, i, a, amt, now, ev) => {
    const s = T.seats[i];
    if (T.ph !== 'bet' || T.turn !== i || !s) return false;
    const need = T.cur - s.b;
    if (a === 'fold') { s.f = true; s.last = 'fold'; }
    else if (a === 'call') { if (need > 0) { chip(T, s, need); s.last = s.st ? 'call' : 'allin'; } else s.last = 'check'; s.a = true; }
    else if (a === 'raise') {
      const hi = s.b + s.st, lo = Math.min(hi, T.cur + T.min), to = Math.max(lo, Math.min(hi, Math.round(+amt) || 0));
      if (s.a || to <= T.cur) return false;
      const full = to - T.cur >= T.min, first = T.cur === 0;
      chip(T, s, to - s.b);
      if (full) { T.min = to - T.cur; for (const q of T.seats) if (q) q.a = false; }
      T.cur = to; s.a = true; s.ag = (s.ag || 0) + 1; s.last = s.st ? first ? 'bet' : 'raise' : 'allin';
    } else return false;
    if (!s.bot) s.afk = 0;
    pkGo(T, i, now, ev);
    return true;
  };
  PK.leave = (T, i, now, ev) => {
    const s = T.seats[i];
    if (!s) return;
    s.leave = true;
    if (T.ph === 'idle' || T.ph === 'done' || !s.tot && s.f) { T.seats[i] = null; ev.push({ e: 'cash', uid: s.uid, st: s.st + s.add }); return; }
    if (T.ph === 'bet' && inHand(s) && s.st > 0) { s.f = true; s.last = 'fold'; if (T.turn === i) pkGo(T, i, now, ev); else if (active(T).length === 1) pkEnd(T, now, ev); }
    if (T.ph === 'done') { T.seats[i] = null; ev.push({ e: 'cash', uid: s.uid, st: s.st + s.add }); }
    else if (s.f && T.seats.some(q => q && q !== s && q.tot >= s.tot)) { ev.push({ e: 'hand', r: [{ uid: s.uid, name: s.name, bet: s.tot, pay: 0, st: s.st + s.add }] }, { e: 'cash', uid: s.uid, st: s.st + s.add }); s.st = s.add = 0; s.uid = ''; }
  };
  PK.look = (a, b, board) => { if (board.length) return PK.rank([a, b, ...board]); const x = a % 13 || 13, y = b % 13 || 13, hi = Math.max(x, y), lo = Math.min(x, y); return hi * 1.3 + lo + (x === y ? 18 : 0) + (Math.floor(a / 13) === Math.floor(b / 13) ? 2 : 0) + (hi - lo < 3 ? 1.5 : 0); };
  PK.equity = (c, board, opp, n, rnd) => {
    const G = Array.isArray(opp) ? opp : new Array(opp).fill(0), hands = G.reduce((a, g) => a + 1 + g, 0);
    const used = new Set([...c, ...board]), d = [];
    for (let i = 0; i < 52; i++) if (!used.has(i)) d.push(i);
    let w = 0;
    for (let k = 0; k < n; k++) {
      const take = 5 - board.length + hands * 2;
      for (let i = 0; i < take; i++) { const j = i + Math.floor(rnd() * (d.length - i)), t = d[i]; d[i] = d[j]; d[j] = t; }
      const B = board.concat(d.slice(0, 5 - board.length)), me = PK.rank(c.concat(B));
      let ok = 1, p = 5 - board.length;
      for (let o = 0; o < G.length && ok; o++) {
        let x = d[p], y = d[p + 1], v = G[o] ? PK.look(x, y, board) : 0;
        p += 2;
        for (let g = 0; g < G[o]; g++, p += 2) { const z = PK.look(d[p], d[p + 1], board); if (z > v) { v = z; x = d[p]; y = d[p + 1]; } }
        const r = PK.rank([x, y, ...B]);
        if (r > me) ok = 0; else if (r === me) ok = 0.5;
      }
      w += ok;
    }
    return w / n;
  };
  PK.bot = (T, i, rnd, now, ev) => {
    const s = T.seats[i], k = active(T).length - 1, need = Math.min(s.st, T.cur - s.b), pot = T.pot, fair = 1 / (k + 1);
    const opp = T.seats.filter(q => q !== s && inHand(q)).map(q => Math.min(4, (q.ag || 0) * 2 + (q.tot > T.bb * 8 && !q.ag ? 1 : 0) + (q.b > T.bb * 15 ? 1 : 0))), eq = PK.equity(s.c, T.board, opp, 90, rnd), loose = (s.name.length * 7 + s.name.charCodeAt(0)) % 10 / 100, r = rnd();
    const size = f => PK.act(T, i, 'raise', Math.round((T.cur + Math.max(T.min, (pot + need) * f)) / (T.bb / 2)) * (T.bb / 2), now, ev) || PK.act(T, i, 'call', 0, now, ev);
    if (need <= 0) {
      if (T.sr === 0 ? eq > fair * 1.5 && r < 0.75 : eq > fair * 1.45 && r < 0.75 || r < 0.06 + loose) return size(T.sr === 0 ? 0.9 : 0.4 + rnd() * 0.5);
      return PK.act(T, i, 'call', 0, now, ev);
    }
    const odds = need / (pot + need), heat = Math.min(1, need / (pot || 1)), big = Math.min(1, need / (T.bb * 30));
    const cost = odds + 0.01 + heat * 0.02 + big * 0.03 - loose * 0.4;
    const strong = eq > Math.max(fair * 1.7, 0.56 + 0.06 * big);
    if (strong && r < 0.55) return size(0.6 + rnd() * 0.6);
    if (T.sr === 0 && T.cur <= T.bb) { if (eq > fair * 1.45 && r < 0.6) return size(0.9); if (eq > fair * 0.95 - loose) return PK.act(T, i, 'call', 0, now, ev); return PK.act(T, i, 'fold', 0, now, ev); }
    if (eq > cost) return PK.act(T, i, 'call', 0, now, ev);
    if (T.sr && big < 0.4 && r < 0.03 + loose * 0.3) return size(0.8);
    return PK.act(T, i, 'fold', 0, now, ev);
  };
  PK.tick = (T, now, rnd, ev) => {
    if (T.until > now || T.ph === 'idle' && !PK.humans(T)) return false;
    if (T.ph === 'bet') {
      const s = T.seats[T.turn];
      if (s.bot) PK.bot(T, T.turn, rnd, now, ev);
      else { s.afk++; const k = s.afk; PK.act(T, T.turn, T.cur > s.b ? 'fold' : 'call', 0, now, ev); s.afk = k; }
      return true;
    }
    if (T.ph === 'run') { if (T.sr === 3) pkEnd(T, now, ev); else { pkStreet(T); T.until = now + (T.sr === 3 ? 1700 : 1400); } return true; }
    T.seats.forEach((s, i) => {
      if (!s || s.pend) return;
      s.st += s.add; s.add = 0;
      if (!s.bot && (s.leave || s.afk >= 2 || s.st <= 0)) { T.seats[i] = null; if (s.uid) ev.push({ e: 'cash', uid: s.uid, st: s.st, why: s.leave ? '' : s.st <= 0 ? 'broke' : 'afk' }); }
      else if (s.bot && (s.st < T.bb * 25 || s.st > T.bb * 180)) s.st = T.bb * (50 + Math.floor(rnd() * 51));
    });
    const h = PK.humans(T), want = h ? Math.max(0, 4 - h) : 0;
    const bots = T.seats.map((s, i) => s && s.bot ? i : -1).filter(i => i >= 0);
    while (bots.length > want) T.seats[bots.splice(Math.floor(rnd() * bots.length), 1)[0]] = null;
    for (let k = bots.length; k < want; k++) {
      const free = T.seats.map((s, i) => s ? -1 : i).filter(i => i >= 0); if (!free.length) break;
      const names = PK.NAMES.filter(n => !T.seats.some(s => s && s.name === n));
      T.seats[free[Math.floor(rnd() * free.length)]] = pkSeat('', names[Math.floor(rnd() * names.length)], T.bb * (50 + Math.floor(rnd() * 51)), true);
    }
    if (T.seats.filter(s => s && s.st > 0 && !s.pend).length >= 2) pkDeal(T, now, rnd);
    else { T.ph = 'idle'; T.board = []; T.pot = 0; T.turn = -1; T.until = now + 1000; for (const s of T.seats) if (s) { s.c = []; s.f = true; s.tot = 0; } }
    return true;
  };
  PK.view = (T, uid) => {
    const me = uid ? PK.find(T, uid) : -1;
    return { id: T.id, bb: T.bb, ph: T.ph, sr: T.sr, until: T.until, no: T.no, btn: T.btn, turn: T.turn, cur: T.cur, min: T.min, board: T.board, pot: T.pot, show: T.show, me, seats: T.seats.map((s, i) => s && { name: s.name, bot: s.bot, st: s.st, add: s.add, b: s.b, tot: s.tot, a: s.a, f: s.f, last: s.last, won: s.won, hn: s.hn, leave: s.leave, c: i === me || T.show && !s.f ? s.c : s.f ? [] : s.c.map(() => -1) }) };
  };
  }

  globalThis.MVMath = M;
  if (typeof module !== 'undefined' && module.exports) module.exports = M;
})();
