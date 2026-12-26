(function () {
  const M = globalThis.MVMath;
  const E = { API: 18 };
  const err = code => { const e = new Error(code); e.code = code; return e; };
  E.err = err;
  E.GAMES = ['dice', 'limbo', 'crash', 'mines', 'plinko', 'slots', 'blackjack', 'roulette', 'poker', 'hilo', 'keno', 'pusher', 'tower', 'cases', 'coinflip', 'diceduel', 'battle', 'rps', 'snake', 'jackpot', 'race', 'upgrader', 'orbit', 'minesduel', 'duel21', 'seven', 'four', 'comet', 'trails', 'boxes', 'memory', 'draw', 'titan', 'candy', 'book', 'outlaw', 'dragon', 'temple', 'lagoon', 'carnival', 'frost', 'miner', 'vamp', 'hell', 'hole', 'cherry', 'koi', 'magic', 'pirate', 'panda', 'neon', 'viking', 'kraken', 'sweet', 'alley', 'reef', 'express', 'sleigh', 'fireworks'];
  E.REELS = M.REEL_IDS;
  E.DUELS = ['coinflip', 'diceduel', 'battle', 'rps', 'snake', 'minesduel', 'duel21', 'four', 'comet', 'trails', 'boxes', 'memory', 'draw', 'bbattle'];
  E.SHARED = ['crash', 'roulette', 'blackjack', 'poker', 'jackpot', 'race', 'orbit', 'seven'];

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
  E.EDGE = { dice: 0.01, limbo: 0.01, crash: 0.01, mines: 0.01, plinko: 0.01, hilo: 0.01, keno: 0.01, tower: 0.01, pusher: 0.1, upgrader: 0.01, blackjack: 0.005, poker: 0.01, slots: 0.04, titan: 0.04, candy: 0.04, book: 0.04, outlaw: 0.04, dragon: 0.04, temple: 0.04, lagoon: 0.04, carnival: 0.04, frost: 0.04, miner: 0.04, vamp: 0.04, hell: 0.04, hole: 0.04, cherry: 0.04, koi: 0.04, magic: 0.04, pirate: 0.04, panda: 0.04, neon: 0.04, viking: 0.04, kraken: 0.04, sweet: 0.04, alley: 0.04, reef: 0.04, express: 0.04, sleigh: 0.04, fireworks: 0.04, cases: 0.05, battle: 0.05, bbattle: 0.04, roulette: 0.027, orbit: 0.027, jackpot: 0.03, seven: 0.03, race: 0.04 };
  E.tierOf = w => { let i = 0; E.TIERS.forEach((t, k) => { if (w >= t.need) i = k; }); return i; };

  E.fresh = now => ({
    v: 1, created: now, bal: 100000,
    st: { bets: 0, wins: 0, wager: 0, profit: 0, bestMult: 0, bigWin: 0, streak: 0, bestStreak: 0, low: false, peak: 100000, wDay: 0, claimed: 0 },
    g: {}, hist: [], curve: [100000], vip: 0, rb: 0, rbTot: 0, refill: 0, ach: {}, c: {}, n: 0, mp: 0, mpTot: 0,
    gift: { day: '', streak: 0 }, fsN: 0, fsWon: 0, whN: 0, rfd: 1, live: {}, cards: [], cdN: 0, bkAt: 0, bkN: 0, bkTop: 0
  });
  E.norm = (s, now) => {
    const f = E.fresh(now || Date.now()), old = s.rfd == null;
    for (const k in f) if (s[k] == null) s[k] = f[k];
    for (const k of ['up', 'tk', 'tkLast', 'col', 'sh', 'capN', 'push', 'puDay']) delete s[k];
    if (old) { s.rfd = 1; const sp = Math.max(0, Math.round((s.mpTot || 0) - (s.mp || 0))); if (sp > 0) { s.rfAmt = sp * 100000; s.bal += s.rfAmt; } }
    for (const k of ['st', 'gift']) for (const j in f[k]) if (s[k][j] == null) s[k][j] = f[k][j];
    return s;
  };
  E.pub = s => {
    const o = JSON.parse(JSON.stringify(s));
    for (const g in o.live || {}) delete o.live[g].sec;
    delete o.pile;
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
    E.evTrack(x, tok, payout, mult, flags);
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
    { id: 'bk25', ic: 'packs', r: 25000, go: s => [s.bkN || 0, 25] },
    { id: 'bkLeg', ic: 'packs', r: 50000, go: s => [s.bkTop >= 3 ? 1 : 0, 1] },
    { id: 'wheel24', ic: 'wheel', r: 25000, go: s => [s.whN || 0, 24] },
    { id: 'board', ic: 'trophy', r: 20000, go: s => [s.c.board || 0, 1] },
    { id: 'push500', ic: 'pusher', r: 40000, go: s => [(s.g.pusher || {}).bets || 0, 500] },
    { id: 'pushTk', ic: 'ticket', r: 30000, go: s => [s.c.pushTk || 0, 1] },
    { id: 'pushMoon', ic: 'moon', r: 100000, go: s => [s.c.pushMoon || 0, 1] },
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
  ];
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

  E.WH = { every: 3600e3, bets: [3, 1, 4, 2, 5, 8, 6, 25, 2, 3, 7, 15, 1, 4, 9, 50, 5, 2, 6, 3, 10, 20, 1, 4, 8, 35, 2, 5] };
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

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const BB = { c: [0.2, 0.4, 0.6], r: [1, 1.5, 2], e: [3, 4, 5], l: [10, 15], m: [40, 50] };
  const BW = { c: [0.1, 0.2], r: [1, 2], e: [8, 12], l: [40, 60], m: [200, 300] };
  const TB = { base: { c: 62, r: 26, e: 9.5, l: 2.2, m: 0.3 }, plus: { r: 68, e: 25, l: 6, m: 1 }, epic: { e: 80, l: 17, m: 3 }, wild: { c: 75, r: 15, e: 7, l: 2.5, m: 0.5 } };
  const POOL = { c: [0, 0.6], r: [0, 1], e: [0.15, 1], l: [0.35, 1], m: [0.35, 1] };
  const avg = a => a.reduce((p, q) => p + q, 0) / a.length;
  E.RAR = ['c', 'r', 'e', 'l', 'm'];
  E.BK = { every: 3600e3, keep: 3, max: 60, sell: 0.7, back: 0.97 };
  E.PACKS = [
    { id: 'moon', u: 1, t: ['base', 'base', 'base'], free: true },
    { id: 'comet', u: 1, t: ['base', 'base', 'plus'] },
    { id: 'worm', u: 5, t: ['wild'], b: BW },
    { id: 'nebula', u: 5, t: ['base', 'base', 'base', 'plus'] },
    { id: 'galaxy', u: 30, t: ['base', 'base', 'base', 'plus', 'plus'] },
    { id: 'nova', u: 150, t: ['base', 'base', 'plus', 'plus', 'epic'] }
  ];
  E.bkPool = k => { const L = E.whList().sort((p, q) => M.REELS[p[0]].buys[p[1]] - M.REELS[q[0]].buys[q[1]]), [a, b] = POOL[k]; return L.slice(Math.floor(L.length * a), Math.ceil(L.length * b)); };
  E.PACKS.forEach(P => {
    P.b = P.b || BB;
    P.odds = P.t.map(n => { const W = TB[n], tot = Object.values(W).reduce((p, q) => p + q, 0); return Object.fromEntries(Object.entries(W).map(([k, v]) => [k, v / tot])); });
    P.ev = P.odds.reduce((sum, o) => sum + Object.keys(o).reduce((v, k) => v + o[k] * avg(P.b[k]) * avg(E.bkPool(k).map(([g, b]) => M.REELS[g].buys[b])), 0), 0) * P.u * 100;
    const raw = P.ev / E.BK.back, step = Math.pow(10, Math.floor(Math.log10(raw)) - 1) / 2;
    P.price = P.free ? 0 : Math.round(Math.round(raw / step) * step);
  });
  E.bkFree = x => x.s.bkAt ? clamp(Math.floor((x.now - x.s.bkAt) / E.BK.every), 0, E.BK.keep) : 1;
  E.bkIn = x => { const n = E.bkFree(x); return !x.s.bkAt || n >= E.BK.keep ? 0 : Math.max(0, x.s.bkAt + (n + 1) * E.BK.every - x.now); };
  E.cardWorth = c => M.REELS[c.g] && M.REELS[c.g].buys[c.b] ? Math.round(c.a * M.REELS[c.g].buys[c.b]) : 0;
  E.cardSell = c => Math.floor(E.cardWorth(c) * E.BK.sell);
  E.pack = (x, id) => {
    const s = x.s, P = E.PACKS.find(p => p.id === id);
    if (!P) throw err('pick');
    if (s.cards.length + P.t.length > E.BK.max) throw err('full');
    if (P.free) {
      if (E.bkFree(x) < 1) throw err('wait');
      s.bkAt = s.bkAt ? Math.max(s.bkAt, x.now - E.BK.keep * E.BK.every) + E.BK.every : x.now;
    } else { if (P.price > s.bal) throw err('funds'); s.bal -= P.price; }
    const got = P.odds.map(o => {
      let r = x.rnd(), k = Object.keys(o)[0];
      for (const q in o) { r -= o[q]; if (r < 0) { k = q; break; } }
      const L = E.bkPool(k), [g, b] = L[Math.floor(x.rnd() * L.length)], B = P.b[k];
      return { id: 0, g, b, a: Math.round(B[Math.floor(x.rnd() * B.length)] * P.u * 100), r: k };
    });
    got.sort((p, q) => E.RAR.indexOf(p.r) - E.RAR.indexOf(q.r) || E.cardWorth(p) - E.cardWorth(q));
    got.forEach(c => { c.id = ++s.cdN; s.cards.push(c); s.bkTop = Math.max(s.bkTop, E.RAR.indexOf(c.r)); });
    s.bkN++;
    E.checkAch(x);
    return { got };
  };
  const takeCard = (x, id) => { const i = x.s.cards.findIndex(c => c.id === +id); if (i < 0) throw err('gone'); return x.s.cards.splice(i, 1)[0]; };
  E.cardPlay = (x, id) => { const c = takeCard(x, id); return E.gift(x, c.g, c.b, c.a); };
  E.cardSells = (x, ids) => {
    const want = new Set((Array.isArray(ids) ? ids : []).slice(0, E.BK.max).map(Number)), L = x.s.cards.filter(c => want.has(c.id));
    if (!L.length) throw err('gone');
    const v = L.reduce((a, c) => a + E.cardSell(c), 0);
    x.s.cards = x.s.cards.filter(c => !want.has(c.id)); x.s.bal += v;
    return { v };
  };

  const PU = M.PU;
  E.pushTicket = (x, worth) => {
    const s = x.s, L = E.whList().filter(([g, b]) => worth / M.REELS[g].buys[b] >= 1), [g, b] = L[Math.floor(x.rnd() * L.length)] || E.whList()[0], c = { id: 0, g, b, a: Math.max(1, Math.round(worth / M.REELS[g].buys[b])), r: worth >= 200000 ? 'm' : worth >= 50000 ? 'l' : worth >= 15000 ? 'e' : worth >= 5000 ? 'r' : 'c' };
    if (s.cards.length >= E.BK.max) { const v = E.cardSell(c); s.bal += v; return { c, v }; }
    c.id = ++s.cdN; s.cards.push(c);
    return { c };
  };
  E.push = (x, b) => {
    const s = x.s, id = String(b.m || ''), D = Object.prototype.hasOwnProperty.call(PU.M, id) ? PU.M[id] : null, i = Math.floor(+b.i) || 0, coin = D && D.coins[i];
    if (!coin) throw err('game');
    const key = id + i, all = s.pile = s.pile || {}, drop = b.aim != null && b.op !== 'in', from = b.op === 'in';
    const old = !!all[key];
    let z = old ? PU.dec(all[key]) : PU.start(id, x.rnd, coin <= 2500);
    const ev = [], tk = [];
    if (from && old) z = PU.calm(z, ev);
    const won = ev.some(q => q.e === 'win');
    if (from && !won) { z.w = x.now; all[key] = PU.enc(z); return { s: all[key], coin }; }
    if (drop && s.bal < coin) throw err('funds');
    if (drop && z.b.length + z.q.length > 330) throw err('slow');
    const want = clamp(Math.floor(+b.d) || 0, z.t, z.t + 900);
    z.bk = Math.floor(Math.min(1000, z.bk + Math.max(0, x.now - z.w) * 0.036)); z.w = x.now;
    const adv = Math.min(want - z.t, z.bk + 60); z.bk = Math.max(0, z.bk - adv);
    const to = Math.max(z.t, Math.min(z.t + 1e6, Math.floor(+b.d) || 0));
    if (!from) { PU.run(z, z.t + adv, ev); if (z.sl && z.t < to) PU.still(z, to); }
    if (drop && z.t - z.ld < PU.GAP) PU.run(z, z.ld + PU.GAP, ev);
    let pay = 0, n = 0, moon = 0;
    for (const e of ev) if (e.e === 'win') { n++; pay += Math.round((e.v || 0) * coin); if (e.tk) tk.push(E.pushTicket(x, e.tk * coin)); if (e.b.k === 'm') moon = 1; }
    const out = { pay, n, tk }, flags = {};
    if (tk.length) flags.pushTk = 1;
    if (moon) flags.pushMoon = 1;
    let row = null;
    if (drop) {
      const tok = E.place(x, 'pusher', coin);
      out.o = PU.drop(z, num(b.aim, 24, PU.W - 24, 260), x.rnd);
      row = E.settle(x, tok, pay, null, flags);
    } else if (pay || n) {
      s.bal += pay; s.st.profit += pay;
      const g = s.g.pusher; if (g) g.profit += pay;
      for (const k in flags) E.flag(x, k, flags[k]);
      if (pay > coin) { row = { id: ++s.n, g: 'pusher', a: coin, m: Math.round(pay / coin * 100) / 100, p: pay - coin, t: x.now }; s.hist.unshift(row); if (s.hist.length > 60) s.hist.length = 60; x.rows.push(row); }
      E.checkAch(x);
    }
    all[key] = out.s = PU.enc(z);
    return from ? { out, pay, row, s: out.s, coin } : { out, pay, row };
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
    if (it.game === 'poker') x.s.bal -= +it.pay;
    return E.settle(x, tok, +it.pay, it.bet > 0 ? +it.m : 0, it.flags || null);
  });

  E.ORIG = ['dice', 'limbo', 'mines', 'plinko', 'hilo', 'keno', 'tower', 'cases', 'upgrader'];
  E.EVT = {
    id: 'w26', from: '2026-12-26', to: '2027-01-04', last: '2027-01-11', feat: ['sleigh', 'fireworks'],
    th: { '2026-12-26': 'slot', '2026-12-27': 'pusher', '2026-12-28': 'orig', '2026-12-29': 'slot', '2026-12-30': 'pusher', '2026-12-31': 'eve', '2027-01-01': 'ny', '2027-01-02': 'orig', '2027-01-03': 'slot', '2027-01-04': 'pusher' },
    base: { slot: 120, orig: 60, pusher: 120, any: 150 }, spin: 80, pts: 30, all: 30, coins: 25000,
    door: { pts: 20, coins: 30000, eve: 100000, ny: 202700, card: 150000 },
    pool: [{ k: 'mult', g: 'slot', m: 20 }, { k: 'bets', g: 'pusher', n: 100 }, { k: 'wins', g: 'orig', n: 25 }, { k: 'bonus', n: 2 }, { k: 'mult', g: 'any', m: 50 }, { k: 'wins', g: 'slot', n: 40 }, { k: 'games', n: 4 }, { k: 'mult', g: 'orig', m: 10 }],
    season: [{ id: 'doors', n: 5, p: 80 }, { id: 'daily', n: 12, p: 120 }, { id: 'sleigh', n: 300, p: 80 }, { id: 'fireworks', n: 300, p: 80 }, { id: 'big', n: 1, p: 100 }, { id: 'push', n: 500, p: 80 }, { id: 'bonus', n: 10, p: 100 }, { id: 'games', n: 12, p: 80 }],
    sc: 50000,
    tiers: [{ n: 40, c: 50000 }, { n: 100, w: 30000 }, { n: 180, c: 100000 }, { n: 270, w: 80000 }, { n: 370, c: 200000 }, { n: 480, w: 200000 }, { n: 600, c: 300000 }, { n: 730, w: 500000 }, { n: 880, c: 500000 }, { n: 1050, c: 1000000, w: 1500000 }]
  };
  E.evDay = x => E.day({ now: x.now, tz: E.tzOf(x.now, 'Europe/Paris') });
  E.evOn = x => { const d = E.evDay(x); return d >= E.EVT.from && d <= E.EVT.to; };
  E.evOpen = x => { const d = E.evDay(x); return d >= E.EVT.from && d <= E.EVT.last; };
  E.evIdx = day => Math.round((Date.parse(day + 'T12:00:00Z') - Date.parse(E.EVT.from + 'T12:00:00Z')) / 864e5);
  E.evTheme = day => E.EVT.th[day] || 'slot';
  E.evFeat = day => { const t = E.evTheme(day); return t === 'eve' || t === 'ny' ? 'fireworks' : E.EVT.feat[E.evIdx(day) % 2]; };
  E.evX = day => { const t = E.evTheme(day); return t === 'eve' || t === 'ny' ? 2 : 1; };
  E.evIn = (g, game) => g === 'any' || (g === 'slot' ? !!M.REELS[game] : g === 'orig' ? E.ORIG.includes(game) : g === game);
  E.evDaily = day => {
    const t = E.evTheme(day), g = t === 'eve' || t === 'ny' ? 'any' : t, i = E.evIdx(day);
    const P = E.EVT.pool.filter(q => q.k !== 'bets' || q.g !== g);
    return [{ k: 'bets', g, n: E.EVT.base[g] }, { k: 'spin', id: E.evFeat(day), n: E.EVT.spin }, P[(i * 3 + 1) % P.length]];
  };
  E.evS = x => {
    const s = x.s, day = E.evDay(x);
    if (!s.evt || s.evt.id !== E.EVT.id) s.evt = { id: E.EVT.id, pts: 0, tier: 0, doors: [], sp: {}, sc: [], gs: [], dn: 0, d: null };
    const v = s.evt;
    if (!v.d || v.d.day !== day) v.d = { day, p: [0, 0, 0], c: [0, 0, 0], all: 0, gm: [] };
    return v;
  };
  const evPay = (x, v, pts, coins, e) => { v.pts += pts; x.s.bal += coins; x.ev.push(Object.assign({ t: 'evm', pts, c: coins }, e)); };
  const evSeason = (x, v, id, n) => {
    const S = E.EVT.season.find(q => q.id === id), b = v.sp[id] || 0;
    if (!S || b >= S.n) return;
    v.sp[id] = Math.min(S.n, n);
    if (v.sp[id] >= S.n && !v.sc.includes(id)) { v.sc.push(id); evPay(x, v, S.p, E.EVT.sc, { k: 's', id }); }
  };
  E.evTrack = (x, tok, payout, mult, flags) => {
    if (!(tok.amt >= 100) || !E.evOn(x)) return;
    const v = E.evS(x), d = v.d, g = tok.g, win = payout > tok.amt, bonus = !!(flags && flags.reelBonus), X = E.evX(d.day);
    if (!d.gm.includes(g)) d.gm.push(g);
    if (!v.gs.includes(g)) v.gs.push(g);
    E.evDaily(d.day).forEach((q, i) => {
      const need = q.n || 1;
      if (d.c[i]) return;
      if (q.k === 'games') d.p[i] = Math.min(need, d.gm.length);
      else if ((q.k === 'bets' && E.evIn(q.g, g)) || (q.k === 'spin' && g === q.id) || (q.k === 'wins' && win && E.evIn(q.g, g)) || (q.k === 'mult' && E.evIn(q.g, g) && mult >= q.m) || (q.k === 'bonus' && bonus)) d.p[i] = Math.min(need, d.p[i] + 1);
      if (d.p[i] >= need) {
        d.c[i] = 1; v.dn++;
        evPay(x, v, E.EVT.pts * X, E.EVT.coins, { k: 'd', i });
        evSeason(x, v, 'daily', v.dn);
        if (!d.all && d.c.every(Boolean)) { d.all = 1; evPay(x, v, E.EVT.all * X, 0, { k: 'all' }); }
      }
    });
    if (g === 'sleigh' || g === 'fireworks') evSeason(x, v, g, (v.sp[g] || 0) + 1);
    if (M.REELS[g] && mult >= 100) evSeason(x, v, 'big', 1);
    if (g === 'pusher') evSeason(x, v, 'push', (v.sp.push || 0) + 1);
    if (bonus) evSeason(x, v, 'bonus', (v.sp.bonus || 0) + 1);
    evSeason(x, v, 'games', v.gs.length);
  };
  const evCard = (x, w, n) => {
    const s = x.s, [g, b] = n % 2 ? ['sleigh', 'hold'] : ['fireworks', 'fs'], T = M.REELS[g];
    const c = { id: 0, g, b, a: Math.max(1, Math.round(w / T.buys[b])), r: w >= 1000000 ? 'm' : w >= 200000 ? 'l' : w >= 80000 ? 'e' : w >= 30000 ? 'r' : 'c' };
    if (s.cards.length >= E.BK.max) { const v = Math.floor(E.cardWorth(c) * E.BK.sell); s.bal += v; return { sold: v, g, b }; }
    c.id = ++s.cdN; s.cards.push(c); s.bkTop = Math.max(s.bkTop, E.RAR.indexOf(c.r));
    return c;
  };
  E.evAct = (x, b) => {
    if (!E.evOpen(x)) throw err('over');
    const v = E.evS(x), day = v.d.day, D = E.EVT.door;
    if (b.k === 'door') {
      if (!E.evOn(x)) throw err('over');
      if (v.doors.includes(day)) throw err('done');
      v.doors.push(day);
      const t = E.evTheme(day), coins = t === 'eve' ? D.eve : t === 'ny' ? D.ny : D.coins, out = { coins, pts: D.pts * E.evX(day) };
      v.pts += out.pts; x.s.bal += coins;
      if (t === 'eve' || t === 'ny') out.card = evCard(x, D.card, t === 'eve' ? 0 : 1);
      evSeason(x, v, 'doors', v.doors.length);
      return out;
    }
    if (b.k === 'tier') {
      const got = [];
      while (v.tier < E.EVT.tiers.length && v.pts >= E.EVT.tiers[v.tier].n) {
        const T = E.EVT.tiers[v.tier], o = { i: v.tier, coins: T.c || 0 };
        x.s.bal += o.coins;
        if (T.w) o.card = evCard(x, T.w, v.tier >> 1);
        v.tier++; got.push(o);
      }
      if (!got.length) throw err('wait');
      return { got };
    }
    throw err('pick');
  };
  E.evReady = x => {
    if (!x.s.evt || !E.evOpen(x)) return 0;
    const v = E.evS(x), T = E.EVT.tiers[v.tier];
    return (E.evOn(x) && !v.doors.includes(v.d.day) ? 1 : 0) + (T && v.pts >= T.n ? 1 : 0);
  };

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
      case 'pack': return E.pack(x, String(b.k || ''));
      case 'cdplay': return E.cardPlay(x, b.id);
      case 'push': return E.push(x, b);
      case 'cdsell': return E.cardSells(x, b.ids);
      case 'evt': return E.evAct(x, b);
    }
    throw err('action');
  };

  globalThis.MVE = E;
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
})();
