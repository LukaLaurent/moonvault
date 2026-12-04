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

  M.WHEEL = (() => {
    const pat = { 0: [1.5, 1.2, 1.2, 1.2, 0, 1.2, 1.2, 1.2, 1.2, 0], 1: [0, 1.9, 0, 1.5, 0, 2, 0, 1.5, 0, 3] }, T = {};
    [10, 20, 30, 40, 50].forEach(n => {
      T[n] = [0, 1].map(r => Array.from({ length: n }, (_, i) => pat[r][i % 10]));
      const h = Array(n).fill(0); h[0] = Math.round(n * 0.99 * 100) / 100; T[n].push(h);
    });
    return T;
  })();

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
  M.SNK = { w: 21, h: 15, ticks: 480, ms: 125 };
  M.SNK_D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  M.snakeFood = st => {
    const S = M.SNK;
    for (let k = 0; k < 2000; k++) { const x = Math.floor(st.r() * S.w), y = Math.floor(st.r() * S.h); if (!st.body.some(b => b[0] === x && b[1] === y)) { st.food = [x, y]; return; } }
    st.food = null;
  };
  M.snakeNew = seed => { const y = M.SNK.h >> 1, st = { r: M.prng(seed), body: [[5, y], [4, y], [3, y]], dir: 1, tick: 0, score: 0, dead: false, food: null }; M.snakeFood(st); return st; };
  M.snakeStep = (st, dir) => {
    const S = M.SNK;
    if (st.dead || st.tick >= S.ticks) return 'end';
    if (dir != null && dir >= 0 && dir <= 3 && dir !== (st.dir + 2) % 4) st.dir = dir;
    const h = st.body[0], d = M.SNK_D[st.dir], n = [h[0] + d[0], h[1] + d[1]];
    st.tick++;
    const eat = st.food && n[0] === st.food[0] && n[1] === st.food[1], body = eat ? st.body : st.body.slice(0, -1);
    if (n[0] < 0 || n[1] < 0 || n[0] >= S.w || n[1] >= S.h || body.some(b => b[0] === n[0] && b[1] === n[1])) { st.dead = true; return 'dead'; }
    st.body = [n, ...body];
    if (eat) { st.score++; M.snakeFood(st); return 'eat'; }
    return st.tick >= S.ticks ? 'end' : 'move';
  };
  M.snakeRun = (seed, inputs) => {
    const st = M.snakeNew(seed), L = Array.isArray(inputs) ? inputs.slice(0, 2000) : [];
    let i = 0, last = -1;
    while (!st.dead && st.tick < M.SNK.ticks) {
      let d = null;
      while (i < L.length && Array.isArray(L[i]) && +L[i][0] <= st.tick) { if (+L[i][0] === st.tick && +L[i][0] > last) d = Math.floor(+L[i][1]); i++; }
      if (d != null) last = st.tick;
      M.snakeStep(st, d);
    }
    return st.score;
  };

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
  M.fourBot = (b, side, rnd) => {
    const cols = [...Array(M.FW).keys()].filter(c => M.fourDrop(b, c) >= 0);
    const wins = sd => cols.filter(c => { const i = M.fourDrop(b, c), t = b.slice(); t[i] = sd; return M.fourLine(t, i); });
    let w = wins(side); if (w.length) return w[0];
    w = wins(1 - side); if (w.length) return w[0];
    const safe = cols.filter(c => { const i = M.fourDrop(b, c), t = b.slice(); t[i] = side; const j = i - M.FW; if (j < 0) return true; t[j] = 1 - side; return !M.fourLine(t, j); });
    const L = safe.length ? safe : cols;
    if (rnd() < 0.15) return L[Math.floor(rnd() * L.length)];
    let tot = 0; const wt = L.map(c => { const v = 4 - Math.abs(3 - c); tot += v; return v; });
    let x = rnd() * tot; for (let k = 0; k < L.length; k++) { x -= wt[k]; if (x < 0) return L[k]; }
    return L[0];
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
  M.cometBot = (g, rnd) => {
    const unk = [], par = [];
    for (let i = 0; i < 25; i++) if (g[i] < 0) { unk.push(i); if ((Math.floor(i / 5) + i % 5) % 2 === 0) par.push(i); }
    if (!unk.length) return -1;
    if (rnd() >= 0.12) {
      const line = [], adj = [];
      for (let i = 0; i < 25; i++) {
        if (g[i] !== 1) continue;
        const r = Math.floor(i / 5), c = i % 5;
        if (c < 4 && g[i + 1] === 1) {
          let a = i; while (a % 5 > 0 && g[a - 1] === 1) a--;
          let b = i; while (b % 5 < 4 && g[b + 1] === 1) b++;
          if (a % 5 > 0 && g[a - 1] < 0) line.push(a - 1);
          if (b % 5 < 4 && g[b + 1] < 0) line.push(b + 1);
        }
        if (r < 4 && g[i + 5] === 1) {
          let a = i; while (a >= 5 && g[a - 5] === 1) a -= 5;
          let b = i; while (b < 20 && g[b + 5] === 1) b += 5;
          if (a >= 5 && g[a - 5] < 0) line.push(a - 5);
          if (b < 20 && g[b + 5] < 0) line.push(b + 5);
        }
        if (r > 0 && g[i - 5] < 0) adj.push(i - 5);
        if (r < 4 && g[i + 5] < 0) adj.push(i + 5);
        if (c > 0 && g[i - 1] < 0) adj.push(i - 1);
        if (c < 4 && g[i + 1] < 0) adj.push(i + 1);
      }
      if (line.length) return line[Math.floor(rnd() * line.length)];
      if (adj.length) return adj[Math.floor(rnd() * adj.length)];
    }
    const L = par.length && rnd() < 0.75 ? par : unk;
    return L[Math.floor(rnd() * L.length)];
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
