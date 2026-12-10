(function () {
  const M = globalThis.MVMath, AT = globalThis.MVAtlas;
  const E = { API: 15 };
  const err = code => { const e = new Error(code); e.code = code; return e; };
  E.err = err;
  E.GAMES = ['dice', 'limbo', 'crash', 'mines', 'plinko', 'slots', 'blackjack', 'roulette', 'hilo', 'keno', 'tower', 'cases', 'coinflip', 'diceduel', 'battle', 'rps', 'snake', 'jackpot', 'race', 'upgrader', 'orbit', 'minesduel', 'duel21', 'seven', 'four', 'comet', 'trails', 'boxes', 'memory', 'draw', 'titan', 'candy', 'book', 'outlaw', 'dragon', 'temple', 'lagoon', 'carnival', 'frost', 'miner', 'vamp', 'hell', 'hole', 'cherry', 'koi', 'magic', 'pirate', 'panda', 'neon', 'viking', 'kraken', 'express', 'pachinko', 'claw', 'blaster'];
  E.REELS = M.REEL_IDS;
  E.DUELS = ['coinflip', 'diceduel', 'battle', 'rps', 'snake', 'minesduel', 'duel21', 'four', 'comet', 'trails', 'boxes', 'memory', 'draw', 'bbattle'];
  E.SHARED = ['crash', 'roulette', 'blackjack', 'jackpot', 'race', 'orbit', 'seven'];

  E.TIERS = [
    { id: 'stardust', need: 0, rb: 0.05, bonus: 0, daily: 10000, col: '#9aa3d6' },
    { id: 'bronze', need: 100000, rb: 0.055, bonus: 2500, daily: 15000, col: '#d08b5b' },
    { id: 'silver', need: 500000, rb: 0.06, bonus: 10000, daily: 25000, col: '#c9d3e6' },
    { id: 'gold', need: 2500000, rb: 0.065, bonus: 40000, daily: 40000, col: '#ffcb52' },
    { id: 'platinum', need: 10000000, rb: 0.07, bonus: 150000, daily: 70000, col: '#7fe7e0' },
    { id: 'diamond', need: 50000000, rb: 0.08, bonus: 600000, daily: 120000, col: '#7cc4ff' },
    { id: 'obsidian', need: 200000000, rb: 0.09, bonus: 2000000, daily: 200000, col: '#b48cff' },
    { id: 'celestial', need: 1000000000, rb: 0.1, bonus: 8000000, daily: 300000, col: '#ff8fd8' }
  ];
  E.EDGE = { dice: 0.01, limbo: 0.01, crash: 0.01, mines: 0.01, plinko: 0.01, hilo: 0.01, keno: 0.01, tower: 0.01, upgrader: 0.01, blackjack: 0.005, slots: 0.04, titan: 0.04, candy: 0.04, book: 0.04, outlaw: 0.04, dragon: 0.04, temple: 0.04, lagoon: 0.04, carnival: 0.04, frost: 0.04, miner: 0.04, vamp: 0.04, hell: 0.04, hole: 0.04, cherry: 0.04, koi: 0.04, magic: 0.04, pirate: 0.04, panda: 0.04, neon: 0.04, viking: 0.04, kraken: 0.04, express: 0.04, pachinko: 0.04, claw: 0.04, blaster: 0.04, cases: 0.05, battle: 0.05, bbattle: 0.04, roulette: 0.027, orbit: 0.027, jackpot: 0.03, seven: 0.03, race: 0.04 };
  E.tierOf = w => { let i = 0; E.TIERS.forEach((t, k) => { if (w >= t.need) i = k; }); return i; };

  E.fresh = now => ({
    v: 1, created: now, bal: 100000,
    st: { bets: 0, wins: 0, wager: 0, profit: 0, bestMult: 0, bigWin: 0, streak: 0, bestStreak: 0, low: false, peak: 100000, wDay: 0, claimed: 0 },
    g: {}, hist: [], curve: [100000], vip: 0, rb: 0, rbTot: 0, refill: 0, ach: {}, c: {}, n: 0, mp: 0, mpTot: 0,
    gift: { day: '', streak: 0 }, fsN: 0, fsWon: 0, whN: 0, rfd: 1, live: {}, col: {}, sh: 0, capN: {}
  });
  E.norm = (s, now) => {
    const f = E.fresh(now || Date.now()), old = s.rfd == null;
    for (const k in f) if (s[k] == null) s[k] = f[k];
    delete s.up; delete s.tk; delete s.tkLast;
    if (old) { s.rfd = 1; const sp = Math.max(0, Math.round((s.mpTot || 0) - (s.mp || 0))); if (sp > 0) { s.rfAmt = sp * 100000; s.bal += s.rfAmt; } }
    for (const k of ['st', 'gift']) for (const j in f[k]) if (s[k][j] == null) s[k][j] = f[k][j];
    return s;
  };
  E.pub = s => {
    const o = JSON.parse(JSON.stringify(s));
    for (const g in o.live || {}) delete o.live[g].sec;
    return o;
  };

  E.tzOf = (now, zone) => {
    try {
      const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(new Date(now)).forEach(x => p[x.type] = x.value);
      const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
      return Math.round((asUtc - Math.floor(now / 60000) * 60000) / 60000);
    } catch (e) { return 60; }
  };
  E.ctx = (s, o = {}) => {
    const now = o.now || Date.now(), mode = o.mode || 'solo';
    return { s, now, mode, rnd: o.rnd || Math.random, tz: o.tz != null ? o.tz : mode === 'multi' ? E.tzOf(now, 'Europe/Paris') : 0, ev: [], rows: [] };
  };

  E.wager = (x, game, amt) => {
    const s = x.s, before = E.tierOf(s.st.wager);
    s.st.wager += amt; s.st.wDay += amt;
    s.rb += amt * (E.EDGE[game] || 0.02) * E.TIERS[before].rb;
    const g = s.g[game] = s.g[game] || { bets: 0, wager: 0, profit: 0, best: 0, bigWin: 0 };
    g.wager += amt;
    const after = E.tierOf(s.st.wager);
    if (after > s.vip) {
      for (let i = s.vip + 1; i <= after; i++) s.bal += E.TIERS[i].bonus;
      s.vip = after; x.ev.push({ t: 'vip', i: after });
      E.checkAch(x);
    }
  };
  E.place = (x, game, amt, later) => {
    const s = x.s; amt = Math.round(+amt);
    if (!(amt >= 1) || amt > s.bal) throw err('funds');
    s.bal -= amt;
    if (!later) E.wager(x, game, amt);
    return { id: ++s.n, g: game, amt, t: x.now };
  };
  E.raise = (x, tok, extra) => {
    const s = x.s; extra = Math.round(extra);
    if (extra > s.bal) throw err('funds');
    s.bal -= extra; tok.amt += extra; E.wager(x, tok.g, extra);
  };
  E.flag = (x, k, v) => { const c = x.s.c; if (k[0] === '+') { k = k.slice(1); c[k] = (c[k] || 0) + (+v || 0); return; } c[k] = Math.max(c[k] || 0, v === true ? 1 : +v || 0); };
  E.hour = x => new Date(x.now + x.tz * 60000).getUTCHours();
  E.refund = (x, tok) => { x.s.bal += tok.amt; return { id: tok.id, g: tok.g, a: tok.amt, m: 1, p: 0, t: x.now }; };
  E.STREAK = 1.5;
  E.settle = (x, tok, payout, mult, flags) => {
    const s = x.s; payout = Math.max(0, Math.floor(payout));
    s.bal += payout;
    const profit = payout - tok.amt, win = payout > tok.amt;
    if (mult == null) mult = tok.amt ? payout / tok.amt : 0;
    mult = Math.round(mult * 100) / 100;
    s.st.bets++; s.st.profit += profit;
    const g = s.g[tok.g] = s.g[tok.g] || { bets: 0, wager: 0, profit: 0, best: 0, bigWin: 0 };
    g.bets++; g.profit += profit;
    if (win) {
      s.st.wins++; if (mult >= E.STREAK) s.st.streak++; s.st.bestStreak = Math.max(s.st.bestStreak, s.st.streak);
      s.st.bestMult = Math.max(s.st.bestMult, mult); s.st.bigWin = Math.max(s.st.bigWin, profit);
      g.best = Math.max(g.best, mult); g.bigWin = Math.max(g.bigWin, profit);
    } else if (payout < tok.amt) s.st.streak = 0;
    if (s.bal < 1000) s.st.low = true;
    if (s.st.low && s.bal >= 100000 && win) s.c.comeback = 1;
    s.st.peak = Math.max(s.st.peak, s.bal);
    if (E.hour(x) < 5) s.c.night = 1;
    s.c['played_' + tok.g] = 1;
    const row = { id: tok.id, g: tok.g, a: tok.amt, m: mult, p: profit, t: x.now };
    s.hist.unshift(row); if (s.hist.length > 60) s.hist.length = 60;
    s.curve.push(s.bal); if (s.curve.length > 400) s.curve.splice(0, s.curve.length - 400);
    if (flags) for (const k in flags) E.flag(x, k, flags[k]);
    x.rows.push(row);
    E.checkAch(x);
    return row;
  };

  E.ACH = [
    { id: 'first', ic: 'spark', r: 5000, go: s => [s.st.bets, 1] },
    { id: 'bets100', ic: 'stack', r: 20000, go: s => [s.st.bets, 100] },
    { id: 'bets1k', ic: 'stack', r: 100000, go: s => [s.st.bets, 1000] },
    { id: 'bets10k', ic: 'stack', r: 500000, go: s => [s.st.bets, 10000] },
    { id: 'wager10k', ic: 'flame', r: 25000, go: s => [s.st.wager, 1000000] },
    { id: 'wager100k', ic: 'flame', r: 150000, go: s => [s.st.wager, 10000000] },
    { id: 'wager1m', ic: 'flame', r: 1000000, go: s => [s.st.wager, 100000000] },
    { id: 'x10', ic: 'rocket', r: 10000, go: s => [s.st.bestMult >= 10 ? 1 : 0, 1] },
    { id: 'x100', ic: 'rocket', r: 50000, go: s => [s.st.bestMult >= 100 ? 1 : 0, 1] },
    { id: 'x1000', ic: 'rocket', r: 250000, go: s => [s.st.bestMult >= 1000 ? 1 : 0, 1] },
    { id: 'bigwin', ic: 'crown', r: 50000, go: s => [s.st.bigWin >= 500000 ? 1 : 0, 1] },
    { id: 'streak5', ic: 'bolt', r: 15000, go: s => [s.st.bestStreak, 5] },
    { id: 'streak10', ic: 'bolt', r: 100000, go: s => [s.st.bestStreak, 10] },
    { id: 'explorer', ic: 'compass', r: 40000, go: s => [E.GAMES.filter(g => s.c['played_' + g]).length, E.GAMES.length] },
    { id: 'dice2', ic: 'dice', r: 30000, go: s => [s.c.dice2 || 0, 1] },
    { id: 'limbo100', ic: 'limbo', r: 30000, go: s => [s.c.limbo100 || 0, 1] },
    { id: 'crash10', ic: 'crash', r: 30000, go: s => [s.c.crash10 || 0, 1] },
    { id: 'mines15', ic: 'mines', r: 40000, go: s => [s.c.minesPicks || 0, 15] },
    { id: 'mines24', ic: 'mines', r: 60000, go: s => [s.c.mines24 || 0, 1] },
    { id: 'plinkoEdge', ic: 'plinko', r: 60000, go: s => [s.c.plinkoEdge || 0, 1] },
    { id: 'slots5', ic: 'slots', r: 40000, go: s => [s.c.slots5 || 0, 1] },
    { id: 'slotsFs', ic: 'slots', r: 25000, go: s => [s.c.slotsFs || 0, 1] },
    { id: 'reelBonus', ic: 'slots', r: 30000, go: s => [s.c.reelBonus || 0, 1] },
    { id: 'reelAll', ic: 'slots', r: 40000, go: s => [E.REELS.filter(g => s.c['played_' + g]).length, E.REELS.length] },
    { id: 'reel500', ic: 'crown', r: 100000, go: s => [s.c.reelTop >= 500 ? 1 : 0, 1] },
    { id: 'bj', ic: 'cards', r: 15000, go: s => [s.c.bjNatural || 0, 1] },
    { id: 'bjDouble', ic: 'cards', r: 20000, go: s => [s.c.bjDouble || 0, 1] },
    { id: 'bjSplit', ic: 'cards', r: 40000, go: s => [s.c.bjSplit || 0, 1] },
    { id: 'roulStraight', ic: 'roulette', r: 30000, go: s => [s.c.roulStraight || 0, 1] },
    { id: 'roulZero', ic: 'roulette', r: 60000, go: s => [s.c.roulZero || 0, 1] },
    { id: 'rakeback', ic: 'coin', r: 5000, go: s => [s.rbTot > 0 ? 1 : 0, 1] },
    { id: 'daily7', ic: 'calendar', r: 100000, go: s => [s.gift.streak, 7] },
    { id: 'mp1', ic: 'star', r: 10000, go: s => [s.mpTot, 1] },
    { id: 'mp100', ic: 'star', r: 200000, go: s => [s.mpTot, 100] },
    { id: 'mp1k', ic: 'star', r: 2000000, go: s => [s.mpTot, 1000] },
    { id: 'freespin', ic: 'slots', r: 5000, go: s => [s.fsN || 0, 300] },
    { id: 'wheel24', ic: 'wheel', r: 25000, go: s => [s.whN || 0, 24] },
    { id: 'pachFever', ic: 'plinko', r: 20000, go: s => [s.c.pachFever || 0, 1] },
    { id: 'clawGold', ic: 'hand', r: 20000, go: s => [s.c.clawGold || 0, 1] },
    { id: 'blastStorm', ic: 'rocket', r: 20000, go: s => [s.c.blastStorm || 0, 1] },
    { id: 'board', ic: 'trophy', r: 20000, go: s => [s.c.board || 0, 1] },
    { id: 'hilo10', ic: 'cards', r: 50000, go: s => [s.c.hiloRun || 0, 10] },
    { id: 'keno7', ic: 'keno', r: 60000, go: s => [s.c.kenoHits || 0, 7] },
    { id: 'towerTop', ic: 'tower', r: 80000, go: s => [s.c.towerTop || 0, 1] },
    { id: 'gold', ic: 'medal', r: 100000, go: s => [s.vip, 3] },
    { id: 'diamond', ic: 'medal', r: 2500000, go: s => [s.vip, 5] },
    { id: 'duel1', ic: 'swords', r: 10000, go: s => [s.c.duelWins || 0, 1] },
    { id: 'duel25', ic: 'swords', r: 150000, go: s => [s.c.duelWins || 0, 25] },
    { id: 'duel100', ic: 'swords', r: 750000, go: s => [s.c.duelWins || 0, 100] },
    { id: 'caseStar', ic: 'box', r: 60000, go: s => [s.c.caseStar || 0, 1] },
    { id: 'rpsClean', ic: 'hand', r: 25000, go: s => [s.c.rpsClean || 0, 1] },
    { id: 'snake20', ic: 'snake', r: 40000, go: s => [s.c.snakeBest || 0, 20] },
    { id: 'jackpot', ic: 'pot', r: 60000, go: s => [s.c.jackpotWin || 0, 1] },
    { id: 'race8', ic: 'flag', r: 40000, go: s => [s.c.raceLong || 0, 1] },
    { id: 'upg10', ic: 'upgrader', r: 40000, go: s => [s.c.upg10 || 0, 1] },
    { id: 'orbitMoon', ic: 'orbit', r: 60000, go: s => [s.c.orbitMoon || 0, 1] },
    { id: 'mdLong', ic: 'bomb', r: 40000, go: s => [s.c.mdLong || 0, 1] },
    { id: 'trFlawless', ic: 'bolt', r: 50000, go: s => [s.c.trFlawless || 0, 1] },
    { id: 'bxBig', ic: 'boxes', r: 50000, go: s => [s.c.bxBig || 0, 1] },
    { id: 'memSharp', ic: 'memory', r: 50000, go: s => [s.c.memSharp || 0, 1] },
    { id: 'qdFast', ic: 'draw', r: 50000, go: s => [s.c.qdFast || 0, 1] },
    { id: 'cometAce', ic: 'comet', r: 50000, go: s => [s.c.cometAce || 0, 1] },
    { id: 'fourDiag', ic: 'four', r: 40000, go: s => [s.c.fourDiag || 0, 1] },
    { id: 'sev66', ic: 'dice', r: 60000, go: s => [s.c.sev66 || 0, 1] },
    { id: 'd21Five', ic: 'cards', r: 50000, go: s => [s.c.d21Five || 0, 1] },
    { id: 'comeback', ic: 'heart', r: 50000, go: s => [s.c.comeback || 0, 1] },
    { id: 'rich', ic: 'vault', r: 500000, go: s => [s.st.peak, 100000000] },
    { id: 'night', ic: 'moon', r: 20000, go: s => [s.c.night || 0, 1] },
    { id: 'atlas1', ic: 'atlas', r: 10000, go: s => [E.colN(s), 1] },
    { id: 'atlas50', ic: 'atlas', r: 100000, go: s => [E.colN(s), 50] },
    { id: 'atlas150', ic: 'atlas', r: 500000, go: s => [E.colN(s), 150] },
    { id: 'atlasSet', ic: 'atlas', r: 250000, go: s => [E.setsDone(s), 1] },
    { id: 'atlasMyth', ic: 'atlas', r: 1000000, go: s => [AT.POOL.m.filter(id => s.col[id]).length ? 1 : 0, 1] },
    { id: 'atlasAll', ic: 'atlas', r: 10000000, go: s => [E.colN(s), AT.ITEMS.length] }
  ];
  E.colN = s => AT.ITEMS.reduce((a, i) => a + (s.col[i.id] ? 1 : 0), 0);
  E.setsDone = s => AT.SETS.filter(set => AT.ITEMS.every(i => i.set !== set || s.col[i.id])).length;
  E.cap = (x, k, n) => {
    const C = AT.CAPS.find(c => c.id === k), s = x.s; n = [1, 5, 10].includes(+n) ? +n : 1;
    if (!C) throw err('cap');
    if (C.price * n > s.bal) throw err('funds');
    s.bal -= C.price * n; s.capN[k] = (s.capN[k] || 0) + n;
    const got = [];
    for (let i = 0; i < n; i++) {
      const id = AT.roll(k, x.rnd), it = AT.BY[id], dup = !!s.col[id];
      s.col[id] = (s.col[id] || 0) + 1;
      const sh = dup ? AT.DUP[it.r] : 0; s.sh += sh;
      got.push({ id, dup, sh });
    }
    E.checkAch(x);
    return { got };
  };
  E.craft = (x, id) => {
    const it = AT.BY[id], s = x.s;
    if (!it) throw err('pick');
    if (s.col[id]) throw err('owned');
    const c = AT.CRAFT[it.r]; if (s.sh < c) throw err('shards');
    s.sh -= c; s.col[id] = 1; E.checkAch(x);
    return { id };
  };
  E.achProg = (s, a) => { const [c, m] = a.go(s); return { c: Math.min(c, m), m, done: c >= m }; };
  E.checkAch = x => {
    if (x.achBusy) return; x.achBusy = true;
    const s = x.s;
    E.ACH.forEach(a => {
      if (s.ach[a.id]) return;
      if (E.achProg(s, a).done) { s.ach[a.id] = x.now; s.bal += a.r; x.ev.push({ t: 'ach', id: a.id, r: a.r }); }
    });
    x.achBusy = false;
  };

  const pad = n => String(n).padStart(2, '0');
  E.day = (x, add = 0) => { const d = new Date(x.now + x.tz * 60000 + add * 864e5); return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`; };
  E.rbRate = s => E.TIERS[s.vip].rb;
  E.rb = s => Math.floor(s.rb);
  E.claimRb = x => {
    const s = x.s, v = E.rb(s); if (v < 1) return 0;
    s.rb -= v; s.rbTot += v; s.bal += v; s.st.claimed += v;
    E.checkAch(x); return v;
  };
  E.dailyIn = x => {
    if (x.s.gift.day !== E.day(x)) return 0;
    const loc = x.now + x.tz * 60000, next = (Math.floor(loc / 864e5) + 1) * 864e5 - x.tz * 60000;
    return Math.max(1000, next - x.now);
  };
  E.dailyStreakNext = x => { const g = x.s.gift; if (g.day === E.day(x)) return g.streak + 1; return g.day === E.day(x, -1) ? g.streak + 1 : 1; };
  E.dailyAmt = (x, k) => { const s = x.s, t = E.TIERS[s.vip]; k = Math.min(k || E.dailyStreakNext(x), 8); return Math.floor(t.daily * (1 + (k - 1) * 0.1)); };
  E.claimDaily = x => {
    if (E.dailyIn(x) > 0) return 0;
    const v = E.dailyAmt(x), g = x.s.gift;
    g.streak = E.dailyStreakNext(x); g.day = E.day(x);
    x.s.bal += v; x.s.st.claimed += v;
    E.checkAch(x); return v;
  };
  E.REFILL = { solo: { base: 100000, step: 50000, cd: 3 * 60e3, under: 1000 }, multi: { base: 50000, step: 25000, cd: 15 * 60e3, under: 2000 } };
  E.refillCfg = x => E.REFILL[x.mode === 'multi' ? 'multi' : 'solo'];
  E.refillAmt = x => E.refillCfg(x).base;
  E.refillIn = x => Math.max(0, x.s.refill + E.refillCfg(x).cd - x.now);
  E.canRefill = x => x.s.bal < E.refillCfg(x).under && E.refillIn(x) === 0;
  E.refill = x => {
    if (!E.canRefill(x)) return 0;
    const v = E.refillAmt(x) - x.s.bal; x.s.bal = E.refillAmt(x); x.s.refill = x.now; return v;
  };
  E.pending = x => (E.rb(x.s) >= 100 ? 1 : 0) + (E.dailyIn(x) === 0 ? 1 : 0) + (E.canRefill(x) ? 1 : 0);

  E.mpRate = () => 100000;
  E.maxBuy = s => Math.floor(s.bal / E.mpRate(s));
  E.buy = (x, n) => {
    n = Math.floor(+n); const s = x.s;
    if (!(n >= 1) || n > E.maxBuy(s)) throw err('funds');
    s.bal -= n * E.mpRate(s); s.mp += n; s.mpTot += n;
    E.checkAch(x); return n;
  };
  E.FS = { gap: 2000, pays: [[0, 6800], [500, 1700], [1000, 900], [2000, 400], [5000, 150], [10000, 40], [25000, 8], [100000, 2]] };
  E.fsIn = x => x.s.fsLast ? Math.max(0, x.s.fsLast + E.FS.gap - x.now) : 0;
  E.freeSpin = x => {
    const s = x.s, T = E.FS;
    if (E.fsIn(x) > 0) throw err('slow');
    const tot = T.pays.reduce((a, p) => a + p[1], 0);
    let r = x.rnd() * tot, k = 0;
    T.pays.forEach((p, i) => { if (r >= 0 && (r -= p[1]) < 0) k = i; });
    const v = T.pays[k][0], n = T.pays.length - 1;
    let g;
    if (k) g = [k - 1, k - 1, k - 1];
    else do { g = [0, 1, 2].map(() => Math.floor(x.rnd() * n)); } while (g[0] === g[1] && g[1] === g[2]);
    s.fsLast = x.now; s.fsN = (s.fsN || 0) + 1; s.fsWon = (s.fsWon || 0) + v;
    s.bal += v; if (v) s.st.claimed += v;
    E.checkAch(x);
    return { g, v };
  };

  E.WH = { every: 3600e3, bets: [3, 12, 4, 1, 5, 8, 6, 25, 7, 3, 8, 15, 9, 4, 10, 50, 5, 6, 2, 7, 9, 20, 10, 35] };
  E.whList = () => E.GAMES.filter(g => M.REELS[g]).flatMap(g => Object.keys(M.REELS[g].buys).map(b => [g, b]));
  E.whIn = x => x.s.whAt ? Math.max(0, x.s.whAt + E.WH.every - x.now) : 0;
  E.wheel = x => {
    const s = x.s;
    if (s.wh) throw err('pending');
    if (E.whIn(x) > 0) throw err('wait');
    const i = Math.floor(x.rnd() * E.WH.bets.length), L = E.whList(), j = Math.floor(x.rnd() * L.length);
    s.wh = { g: L[j][0], b: L[j][1], a: E.WH.bets[i] * 100 }; s.whAt = x.now; s.whN = (s.whN || 0) + 1;
    E.checkAch(x);
    return { i, j, wh: s.wh };
  };
  E.whPlay = x => {
    const w = x.s.wh; if (!w) throw err('gone');
    x.s.wh = null;
    return E.gift(x, w.g, w.b, w.a);
  };

  const num = (v, a, b, d) => { v = +v; if (!isFinite(v)) v = d; return Math.max(a, Math.min(b, v)); };
  const shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  E.PLAY = {
    dice(x, amt, p) {
      const tgt = Math.round(num(p.tgt, 2, 98, 50.5) * 100) / 100, over = !!p.over, chance = over ? 100 - tgt : tgt, m = M.diceMult(chance);
      const tok = E.place(x, 'dice', amt), roll = M.diceRoll(x.rnd()), win = over ? roll > tgt : roll < tgt;
      const row = E.settle(x, tok, win ? Math.floor(tok.amt * m) : 0, win ? m : 0, win && chance <= 2 ? { dice2: 1 } : null);
      return { out: { roll, win }, row };
    },
    limbo(x, amt, p) {
      const tg = Math.round(num(p.tgt, 1.01, 1000000, 2) * 100) / 100;
      const tok = E.place(x, 'limbo', amt), r = M.crashPoint(x.rnd()), win = r >= tg;
      const row = E.settle(x, tok, win ? Math.floor(tok.amt * tg) : 0, win ? tg : 0, win && tg >= 100 ? { limbo100: 1 } : null);
      return { out: { r, win }, row };
    },
    plinko(x, amt, p) {
      const rows = M.PLINKO[+p.rows] ? +p.rows : 16, risk = [0, 1, 2].includes(+p.risk) ? +p.risk : 1;
      const tok = E.place(x, 'plinko', amt), path = M.plinkoPath(rows, x.rnd), idx = path.reduce((a, c) => a + c, 0), m = M.PLINKO[rows][risk][idx];
      const row = E.settle(x, tok, Math.floor(tok.amt * m), m, rows === 16 && (idx === 0 || idx === 16) ? { plinkoEdge: 1 } : null);
      return { out: { path, idx, rows, risk }, row };
    },
    keno(x, amt, p) {
      const picks = [...new Set((Array.isArray(p.picks) ? p.picks : []).map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 40))].slice(0, 10);
      if (!picks.length) throw err('picks');
      const tok = E.place(x, 'keno', amt), draw = M.kenoDraw(x.rnd), hits = draw.filter(n => picks.includes(n)).length, m = M.KENO[picks.length][hits];
      const row = E.settle(x, tok, Math.floor(tok.amt * m), m, { kenoHits: hits });
      return { out: { draw, hits, picks }, row };
    },
    cases(x, amt, p) {
      const c = M.CASES[p.c] ? p.c : 'stardust', n = [1, 2, 3, 4].includes(+p.n) ? +p.n : 1, price = Math.floor(Math.round(+amt) / n);
      if (!(price >= 1)) throw err('funds');
      const tok = E.place(x, 'cases', price * n), T = M.CASES[c], items = [];
      let sum = 0;
      for (let i = 0; i < n; i++) { const k = M.caseRoll(c, x.rnd); items.push(k); sum += T.m[k]; }
      const row = E.settle(x, tok, price * sum, sum / n, items.some(k => k >= 7) ? { caseStar: 1 } : null);
      return { out: { c, items, price }, row };
    },
    upgrader(x, amt, p) {
      const m = Math.round(num(p.m, 1.1, 1000, 2) * 100) / 100;
      const tok = E.place(x, 'upgrader', amt), r = Math.floor(x.rnd() * 1e6) / 1e6, win = r < 0.99 / m;
      const row = E.settle(x, tok, win ? Math.floor(tok.amt * m) : 0, win ? m : 0, win && m >= 10 ? { upg10: 1 } : null);
      return { out: { r, win, m }, row };
    },
    slots(x, amt) {
      const tok = E.place(x, 'slots', amt), S = M.SLOT, spins = [];
      let g = M.slotSpin(x.rnd), ev = M.slotEval(g), total = ev.total, fs = ev.fs, played = 0, five = ev.lines.some(l => l.n === 5);
      spins.push(g);
      const flags = {}; if (fs) flags.slotsFs = 1;
      while (fs > 0 && played < 200) {
        fs--; played++;
        g = M.slotSpin(x.rnd); ev = M.slotEval(g); spins.push(g);
        total += ev.total * S.fsMult; fs += ev.fs;
        if (ev.lines.some(l => l.n === 5)) five = true;
      }
      if (five) flags.slots5 = 1;
      const row = E.settle(x, tok, Math.floor(tok.amt * total), total, flags);
      return { out: { spins }, row };
    }
  };

  E.REELS.forEach(id => {
    E.PLAY[id] = (x, amt, p) => {
      const T = M.REELS[id], buy = Object.prototype.hasOwnProperty.call(T.buys, p.buy) ? p.buy : '', cost = buy ? T.buys[buy] : 1, base = Math.floor(Math.round(+amt) / cost);
      if (!(base >= 1)) throw err('funds');
      const tok = E.place(x, id, base * cost), o = T.run(x.rnd, buy), flags = { reelTop: Math.floor(o.x) };
      if (o.fl.bonus && !buy) flags.reelBonus = 1;
      const row = E.settle(x, tok, Math.floor(base * o.x + 1e-6), o.x / cost, flags);
      return { out: { st: o.st, x: o.x, base, buy }, row };
    };
  });

  E.gift = (x, id, buy, base) => {
    const T = M.REELS[id]; if (!T || !Object.prototype.hasOwnProperty.call(T.buys, buy)) throw err('game');
    const worth = Math.round(base * T.buys[buy]), o = T.run(x.rnd, buy), tok = { id: ++x.s.n, g: id, amt: 0 };
    const row = E.settle(x, tok, Math.floor(base * o.x + 1e-6), o.x / T.buys[buy], { reelTop: Math.floor(o.x) });
    return { out: { st: o.st, x: o.x, base, buy, worth }, row, pay: row.p };
  };

  E.SESS = {
    mines: {
      start(x, tok, p) { const n = Math.floor(num(p.n, 1, 24, 3)); return { pub: { n, open: [], picks: 0 }, sec: { mines: shuffle([...Array(25).keys()], x.rnd).slice(0, n) } }; },
      act(x, L, p) {
        const P = L.pub;
        if (p.cash || p.end) {
          if (!P.picks) { if (p.cash) throw err('none'); return { done: true, refund: true, mines: L.sec.mines, row: E.refund(x, L.tok) }; }
          const m = M.minesMult(P.n, P.picks), f = { minesPicks: P.picks }; if (P.n === 24) f.mines24 = 1;
          return { done: true, m, mines: L.sec.mines, row: E.settle(x, L.tok, Math.floor(L.tok.amt * m), m, f) };
        }
        const i = Math.floor(+p.pick);
        if (!(i >= 0 && i < 25) || P.open.includes(i)) throw err('pick');
        P.open.push(i);
        if (L.sec.mines.includes(i)) return { done: true, mine: true, i, mines: L.sec.mines, row: E.settle(x, L.tok, 0, 0, { minesPicks: P.picks }) };
        P.picks++;
        const m = M.minesMult(P.n, P.picks);
        if (P.picks === 25 - P.n) { const f = { minesPicks: P.picks }; if (P.n === 24) f.mines24 = 1; return { done: true, gem: true, i, m, mines: L.sec.mines, row: E.settle(x, L.tok, Math.floor(L.tok.amt * m), m, f) }; }
        return { gem: true, i, m };
      }
    },
    tower: {
      start(x, tok, p) {
        const lvl = [0, 1, 2, 3].includes(+p.lvl) ? +p.lvl : 1, d = M.TOWER[lvl];
        return { pub: { lvl, row: 0 }, sec: { traps: Array.from({ length: M.TOWER_ROWS }, () => shuffle([...Array(d.cols).keys()], x.rnd).slice(0, d.cols - d.safe)) } };
      },
      act(x, L, p) {
        const P = L.pub, d = M.TOWER[P.lvl];
        if (p.cash || p.end) {
          if (!P.row) { if (p.cash) throw err('none'); return { done: true, refund: true, traps: L.sec.traps, row: E.refund(x, L.tok) }; }
          const m = M.towerMult(P.lvl, P.row);
          return { done: true, m, traps: L.sec.traps, row: E.settle(x, L.tok, Math.floor(L.tok.amt * m), m) };
        }
        const c = Math.floor(+p.pick);
        if (!(c >= 0 && c < d.cols)) throw err('pick');
        const r = P.row;
        if (L.sec.traps[r].includes(c)) return { done: true, trap: true, r, c, traps: L.sec.traps, row: E.settle(x, L.tok, 0, 0) };
        P.row++;
        const m = M.towerMult(P.lvl, P.row);
        if (P.row === M.TOWER_ROWS) return { done: true, safe: true, r, c, m, traps: L.sec.traps, row: E.settle(x, L.tok, Math.floor(L.tok.amt * m), m, { towerTop: 1 }) };
        return { safe: true, r, c, m };
      }
    },
    hilo: {
      start(x) { return { pub: { cur: M.card(x.rnd), m: 1, n: 0 }, sec: {} }; },
      act(x, L, p) {
        const P = L.pub;
        if (p.cash || p.end) {
          if (!P.n) { if (p.cash) throw err('none'); return { done: true, refund: true, row: E.refund(x, L.tok) }; }
          return { done: true, m: P.m, row: E.settle(x, L.tok, Math.floor(L.tok.amt * P.m), P.m, { hiloRun: P.n }) };
        }
        if (p.g === 'skip') { P.cur = M.card(x.rnd); return { card: P.cur, skip: true }; }
        const hi = p.g === 'hi'; if (!hi && p.g !== 'lo') throw err('pick');
        const prev = P.cur, step = M.hiloStep(prev.r, hi), card = M.card(x.rnd), ok = M.hiloWin(prev.r, hi, card.r);
        P.cur = card;
        if (!ok) return { done: true, card, ok: false, row: E.settle(x, L.tok, 0, 0, { hiloRun: P.n }) };
        P.m = Math.floor(P.m * step * 100) / 100; P.n++;
        return { card, ok: true, m: P.m };
      }
    }
  };

  E.play = (x, game, amt, p) => {
    const f = E.PLAY[game]; if (!f) throw err('game');
    const r = f(x, amt, p || {});
    r.pay = r.row.a + r.row.p;
    return r;
  };
  E.start = (x, game, amt, p) => {
    const S = E.SESS[game]; if (!S) throw err('game');
    if (x.s.live[game]) E.act(x, game, { end: 1 });
    const tok = E.place(x, game, amt, true), o = S.start(x, tok, p || {});
    x.s.live[game] = { tok, pub: o.pub, sec: o.sec };
    return { pub: o.pub };
  };
  E.act = (x, game, p) => {
    const S = E.SESS[game], L = x.s.live[game];
    if (!S || !L) throw err('none');
    const r = S.act(x, L, p || {});
    if (r.done) { delete x.s.live[game]; if (!r.refund) E.wager(x, game, L.tok.amt); r.pay = r.row.a + r.row.p; } else { r.pay = 0; r.pub = L.pub; }
    return r;
  };
  E.applyShared = (x, items) => (items || []).map(it => {
    const tok = { id: ++x.s.n, g: it.game, amt: +it.bet };
    if (+it.pay !== tok.amt) E.wager(x, it.game, tok.amt);
    return E.settle(x, tok, +it.pay, it.bet > 0 ? +it.m : 0, it.flags || null);
  });

  const pickW = (L, rnd) => { const tot = L.reduce((a, p) => a + p[1], 0); let r = rnd() * tot; for (const p of L) { if ((r -= p[1]) < 0) return p[0]; } return L[L.length - 1][0]; };
  E.ARC = {
    pachinko: { w: [1, 5, 18, 22, 8, 22, 18, 5, 1], v: [10, 3, 0.3, 0.2, 0, 0.2, 0.3, 3, 10], fv: [25, 10, 4, 2, 5, 2, 4, 10, 25], tri: 0.06, balls: 10, big: 15, add: 2, max: 40, buy: 56 },
    claw: { L: [['miss', 6100], ['blue', 2200], ['pink', 1100], ['green', 410], ['gold', 100], ['star', 90]], m: { miss: 0, blue: 1, pink: 2, green: 5, gold: 15 }, B: [['b1', 30], ['b2', 30], ['b3', 20], ['b5', 12], ['b10', 6], ['x2', 2]], bm: { b1: 1, b2: 2, b3: 3, b5: 5, b10: 10 }, grabs: 6, buy: 18.5 },
    blaster: { t: { drone: 2, saucer: 5, squid: 10, titan: 25 }, L: [['drone', 40], ['saucer', 30], ['squid', 18], ['titan', 12]], zaps: [6, 12], rtp: 0.96 }
  };
  E.pachBall = (x, k, fever) => {
    const P = E.ARC.pachinko, path = shuffle([...Array(8)].map((_, i) => i < k ? 1 : 0), x.rnd);
    return { k, path, v: fever ? P.fv[k] : P.v[k] };
  };
  E.pachFever = (x, big) => {
    const P = E.ARC.pachinko, L = P.w.map((w, i) => [i, w]), balls = [];
    let left = big ? P.big : P.balls, tot = 0;
    while (left > 0 && balls.length < P.max) { left--; const b = E.pachBall(x, pickW(L, x.rnd), true); if (b.k === 4) left += P.add; tot += b.v; balls.push(b); }
    return { balls, tot: Math.round(tot * 100) / 100, big: !!big };
  };
  E.pachDigits = (x, win) => {
    if (win) { const d = 1 + Math.floor(x.rnd() * 7); return [d, d, d]; }
    let g; do { g = [0, 1, 2].map(() => 1 + Math.floor(x.rnd() * 7)); if (x.rnd() < 0.3) g[1] = g[0]; } while (g[0] === g[1] && g[1] === g[2]);
    return g;
  };
  E.clawPile = (x, n) => { const C = ['blue', 'pink', 'green', 'gold', 'star']; return [...Array(n)].map(() => C[Math.floor(x.rnd() * C.length)]); };
  E.clawBonus = x => {
    const A = E.ARC.claw, grabs = []; let tot = 0, mult = 1;
    for (let i = 0; i < A.grabs; i++) { const c = pickW(A.B, x.rnd); grabs.push(c); if (c === 'x2') mult *= 2; else tot += A.bm[c]; }
    return { grabs, mult, tot: tot * mult };
  };
  E.blastStorm = x => {
    const B = E.ARC.blaster, n = B.zaps[0] + Math.floor(x.rnd() * (B.zaps[1] - B.zaps[0] + 1)), hits = [];
    let tot = 0; for (let i = 0; i < n; i++) { const a = pickW(B.L, x.rnd); hits.push(a); tot += B.t[a]; }
    return { hits, tot };
  };
  E.blastEV = () => { const B = E.ARC.blaster, tw = B.L.reduce((a, p) => a + p[1], 0), per = B.L.reduce((a, p) => a + B.t[p[0]] * p[1], 0) / tw; return per * (B.zaps[0] + B.zaps[1]) / 2; };
  Object.assign(E.PLAY, {
    pachinko(x, amt, p) {
      const P = E.ARC.pachinko, buy = p.buy === 'fever', tok = E.place(x, 'pachinko', amt), base = buy ? tok.amt / P.buy : tok.amt;
      let ball = null, dg = null, fev = null, m = 0;
      if (buy) { const d = 1 + Math.floor(x.rnd() * 7); dg = [d, d, d]; fev = E.pachFever(x, d === 7); m = fev.tot; }
      else {
        ball = E.pachBall(x, pickW(P.w.map((w, i) => [i, w]), x.rnd), false); m = ball.v;
        if (ball.k === 4) { const win = x.rnd() < P.tri; dg = E.pachDigits(x, win); if (win) { fev = E.pachFever(x, dg[0] === 7); m = fev.tot; } }
      }
      const row = E.settle(x, tok, Math.floor(base * m + 1e-6), base * m / tok.amt, fev ? { pachFever: 1 } : null);
      return { out: { ball, dg, fev, x: m, base, buy }, row };
    },
    claw(x, amt, p) {
      const A = E.ARC.claw, buy = p.buy === 'gold', tok = E.place(x, 'claw', amt), base = buy ? tok.amt / A.buy : tok.amt;
      const c = buy ? 'star' : pickW(A.L, x.rnd), bonus = c === 'star' ? E.clawBonus(x) : null, m = bonus ? bonus.tot : A.m[c];
      const row = E.settle(x, tok, Math.floor(base * m + 1e-6), base * m / tok.amt, bonus ? { clawGold: 1 } : null);
      return { out: { c, bonus, x: m, base, buy, pile: E.clawPile(x, 26), at: Math.floor(x.rnd() * 1000) / 1000 }, row };
    },
    blaster(x, amt, p) {
      const B = E.ARC.blaster, tg = Object.prototype.hasOwnProperty.call(B.t, p.t) || p.t === 'mother' ? p.t : 'drone';
      const tok = E.place(x, 'blaster', amt), m = tg === 'mother' ? E.blastEV() : B.t[tg], hit = x.rnd() < B.rtp / m;
      const storm = hit && tg === 'mother' ? E.blastStorm(x) : null, v = hit ? (storm ? storm.tot : m) : 0;
      const row = E.settle(x, tok, Math.floor(tok.amt * v + 1e-6), v, storm ? { blastStorm: 1 } : null);
      return { out: { t: tg, hit, storm, x: v }, row };
    }
  });

  E.api = (x, action, b) => {
    switch (action) {
      case 'load': case 'sync': return {};
      case 'play': return E.play(x, b.game, b.amt, b.p);
      case 'start': return E.start(x, b.game, b.amt, b.p);
      case 'act': return E.act(x, b.game, b.p);
      case 'claim': return { v: b.k === 'rb' ? E.claimRb(x) : b.k === 'daily' ? E.claimDaily(x) : b.k === 'refill' ? E.refill(x) : 0 };
      case 'buy': return { n: E.buy(x, b.n) };
      case 'free': return E.freeSpin(x);
      case 'wheel': return E.wheel(x);
      case 'whplay': return E.whPlay(x);
      case 'cap': return E.cap(x, String(b.k || ''), b.n);
      case 'craft': return E.craft(x, String(b.id || ''));
    }
    throw err('action');
  };

  globalThis.MVE = E;
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})();
