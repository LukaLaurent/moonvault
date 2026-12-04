const MV = window.MV = { VERSION: '1.2.0', games: {}, gameOrder: [] };
const MM = window.MVMath;

MV.rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
MV.pick = a => a[Math.floor(MV.rnd() * a.length)];
MV.sleep = ms => new Promise(r => setTimeout(r, ms));
MV.clamp = (v, a, b) => Math.max(a, Math.min(b, v));

MV.log = (level, msg) => { if (!/^(localhost|127.)/.test(location.hostname)) return; try { fetch('/api/log', { method: 'POST', body: JSON.stringify({ level, msg }) }); } catch (e) { } };
window.addEventListener('error', e => MV.log('error', `${e.message} @ ${e.filename}:${e.lineno}`));
window.addEventListener('unhandledrejection', e => MV.log('error', String(e.reason && e.reason.stack || e.reason)));

MV.t = (k, v) => {
  const L = MV.L[MV.save ? MV.save.opt.lang : 'en'] || MV.L.en;
  let s = L[k] != null ? L[k] : MV.L.en[k] != null ? MV.L.en[k] : k;
  if (v) for (const n in v) s = s.split(`{${n}}`).join(v[n]);
  return s;
};

MV.fmt = c => (c / 100).toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
MV.fmtShort = c => {
  const v = c / 100, a = Math.abs(v);
  if (a >= 1e9) return (v / 1e9).toFixed(2) + 'B';
  if (a >= 1e6) return (v / 1e6).toFixed(2) + 'M';
  if (a >= 1e4) return (v / 1e3).toFixed(1) + 'K';
  return MV.fmt(c);
};
MV.fmtX = m => (m >= 1000 ? Math.round(m).toLocaleString('en-US') : m.toFixed(2)) + '×';

MV.ev = {};
MV.on = (n, f) => { (MV.ev[n] = MV.ev[n] || []).push(f); return () => { MV.ev[n] = MV.ev[n].filter(x => x !== f); }; };
MV.emit = (n, d) => (MV.ev[n] || []).forEach(f => { try { f(d); } catch (e) { MV.log('error', e.stack || String(e)); } });

MV.TIERS = [
  { id: 'stardust', need: 0, rb: 0.0010, bonus: 0, daily: 25000, col: '#9aa3d6' },
  { id: 'bronze', need: 100000, rb: 0.0015, bonus: 2500, daily: 50000, col: '#d08b5b' },
  { id: 'silver', need: 500000, rb: 0.0025, bonus: 10000, daily: 100000, col: '#c9d3e6' },
  { id: 'gold', need: 2500000, rb: 0.0035, bonus: 40000, daily: 250000, col: '#ffcb52' },
  { id: 'platinum', need: 10000000, rb: 0.0050, bonus: 150000, daily: 750000, col: '#7fe7e0' },
  { id: 'diamond', need: 50000000, rb: 0.0065, bonus: 600000, daily: 2500000, col: '#7cc4ff' },
  { id: 'obsidian', need: 200000000, rb: 0.0080, bonus: 2000000, daily: 7500000, col: '#b48cff' },
  { id: 'celestial', need: 1000000000, rb: 0.0100, bonus: 8000000, daily: 25000000, col: '#ff8fd8' }
];
MV.tierOf = w => { let i = 0; MV.TIERS.forEach((t, k) => { if (w >= t.need) i = k; }); return i; };

MV.fresh = () => ({
  v: 1, created: Date.now(), bal: 100000,
  opt: { lang: (navigator.language || 'en').startsWith('fr') ? 'fr' : 'en', theme: 'system', sound: true, fast: false, vol: 0.6 },
  st: { bets: 0, wins: 0, wager: 0, profit: 0, bestMult: 0, bigWin: 0, streak: 0, bestStreak: 0, low: false, peak: 100000, wDay: 0, claimed: 0 },
  g: {}, hist: [], curve: [100000], vip: 0, rb: 0, rbTot: 0, daily: { last: 0, streak: 0 }, refill: 0, ach: {}, c: {}, n: 0, fav: [], mp: 0, mpTot: 0, up: { gift: 0, rb: 0, refill: 0, ex: 0 }, gift: { day: '', streak: 0 }, name: '', key: ''
});

MV.Store = {
  key: 'moonvault.save',
  load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.key)); } catch (e) { MV.log('warn', 'save unreadable'); }
    const f = MV.fresh();
    if (!s || s.v !== 1) s = f;
    for (const k in f) if (s[k] == null) s[k] = f[k];
    for (const k in f.opt) if (s.opt[k] == null) s.opt[k] = f.opt[k];
    for (const k in f.st) if (s.st[k] == null) s.st[k] = f.st[k];
    for (const k in f.up) if (s.up[k] == null) s.up[k] = f.up[k];
    if (!s.key) s.key = [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join('');
    MV.save = s;
  },
  write() { const A = MV.Auth; if (A && (!A.user() || A.ready())) MV.save.ts = Date.now(); try { localStorage.setItem(this.key, JSON.stringify(MV.save)); } catch (e) { } if (A) A.dirty(); },
  wipe() { localStorage.removeItem(this.key); MV.Store.load(); MV.Store.write(); MV.emit('bal'); MV.emit('reset'); }
};
let saveT = 0;
MV.persist = () => { clearTimeout(saveT); saveT = setTimeout(() => MV.Store.write(), 250); };

MV.setBal = c => { MV.save.bal = Math.max(0, Math.round(c)); MV.emit('bal'); MV.persist(); };

MV.place = (game, amt) => {
  const s = MV.save; amt = Math.round(amt);
  if (!(amt >= 1) || amt > s.bal) { MV.emit('nofunds'); MV.audio.play('err'); return null; }
  s.bal -= amt;
  MV.wager(game, amt);
  MV.emit('bal');
  return { id: ++s.n, g: game, amt, t: Date.now() };
};
MV.raise = (tok, extra) => {
  const s = MV.save; extra = Math.round(extra);
  if (extra > s.bal) { MV.emit('nofunds'); MV.audio.play('err'); return false; }
  s.bal -= extra; tok.amt += extra; MV.wager(tok.g, extra); MV.emit('bal'); return true;
};
MV.wager = (game, amt) => {
  const s = MV.save, before = MV.tierOf(s.st.wager);
  s.st.wager += amt; s.st.wDay += amt;
  s.rb += amt * MV.TIERS[before].rb * (1 + 0.1 * s.up.rb);
  const g = s.g[game] = s.g[game] || { bets: 0, wager: 0, profit: 0, best: 0, bigWin: 0 };
  g.wager += amt;
  const after = MV.tierOf(s.st.wager);
  if (after > s.vip) {
    for (let i = s.vip + 1; i <= after; i++) s.bal += MV.TIERS[i].bonus;
    s.vip = after; MV.emit('vip', after); MV.checkAch();
  }
};

MV.settle = (tok, payout, mult, extra) => {
  const s = MV.save; payout = Math.max(0, Math.floor(payout));
  s.bal += payout;
  const profit = payout - tok.amt, win = payout > tok.amt;
  if (mult == null) mult = tok.amt ? payout / tok.amt : 0;
  s.st.bets++; s.st.profit += profit;
  const g = s.g[tok.g]; g.bets++; g.profit += profit;
  if (win) {
    s.st.wins++; s.st.streak++; s.st.bestStreak = Math.max(s.st.bestStreak, s.st.streak);
    s.st.bestMult = Math.max(s.st.bestMult, mult); s.st.bigWin = Math.max(s.st.bigWin, profit);
    g.best = Math.max(g.best, mult); g.bigWin = Math.max(g.bigWin, profit);
  } else if (payout < tok.amt) s.st.streak = 0;
  if (s.bal < 1000) s.st.low = true;
  if (s.st.low && s.bal >= 100000 && win) s.c.comeback = 1;
  s.st.peak = Math.max(s.st.peak, s.bal);
  const h = new Date().getHours(); if (h < 5) s.c.night = 1;
  s.c['played_' + tok.g] = 1;
  const row = { id: tok.id, g: tok.g, a: tok.amt, m: mult, p: profit, t: Date.now() };
  s.hist.unshift(row); if (s.hist.length > 60) s.hist.length = 60;
  s.curve.push(s.bal); if (s.curve.length > 400) s.curve.splice(0, s.curve.length - 400);
  if (extra) for (const k in extra) MV.flag(k, extra[k]);
  MV.emit('bal'); MV.emit('settle', row);
  MV.checkAch(); MV.persist();
  return row;
};
MV.flag = (k, v) => { const c = MV.save.c; c[k] = Math.max(c[k] || 0, v === true ? 1 : v); };

MV.ACH = [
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
  { id: 'explorer', ic: 'compass', r: 40000, go: s => [MV.gameOrder.filter(g => s.c['played_' + g]).length, MV.gameOrder.length || 8] },
  { id: 'dice2', ic: 'dice', r: 30000, go: s => [s.c.dice2 || 0, 1] },
  { id: 'limbo100', ic: 'limbo', r: 30000, go: s => [s.c.limbo100 || 0, 1] },
  { id: 'crash10', ic: 'crash', r: 30000, go: s => [s.c.crash10 || 0, 1] },
  { id: 'mines15', ic: 'mines', r: 40000, go: s => [s.c.minesPicks || 0, 15] },
  { id: 'mines24', ic: 'mines', r: 60000, go: s => [s.c.mines24 || 0, 1] },
  { id: 'plinkoEdge', ic: 'plinko', r: 60000, go: s => [s.c.plinkoEdge || 0, 1] },
  { id: 'slots5', ic: 'slots', r: 40000, go: s => [s.c.slots5 || 0, 1] },
  { id: 'slotsFs', ic: 'slots', r: 25000, go: s => [s.c.slotsFs || 0, 1] },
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
  { id: 'upgrade', ic: 'gift', r: 20000, go: s => [Object.values(s.up).reduce((a, b) => a + b, 0) > 0 ? 1 : 0, 1] },
  { id: 'board', ic: 'trophy', r: 20000, go: s => [s.c.board || 0, 1] },
  { id: 'wheelTop', ic: 'wheel', r: 60000, go: s => [s.c.wheelTop || 0, 1] },
  { id: 'hilo10', ic: 'cards', r: 50000, go: s => [s.c.hiloRun || 0, 10] },
  { id: 'keno7', ic: 'keno', r: 60000, go: s => [s.c.kenoHits || 0, 7] },
  { id: 'towerTop', ic: 'tower', r: 80000, go: s => [s.c.towerTop || 0, 1] },
  { id: 'gold', ic: 'medal', r: 100000, go: s => [s.vip, 3] },
  { id: 'diamond', ic: 'medal', r: 2500000, go: s => [s.vip, 5] },
  { id: 'comeback', ic: 'heart', r: 50000, go: s => [s.c.comeback || 0, 1] },
  { id: 'rich', ic: 'vault', r: 500000, go: s => [s.st.peak, 100000000] },
  { id: 'night', ic: 'moon', r: 20000, go: s => [s.c.night || 0, 1] }
];
MV.achProg = a => { const [c, m] = a.go(MV.save); return { c: Math.min(c, m), m, done: c >= m }; };
let achBusy = false;
MV.checkAch = () => {
  if (achBusy) return; achBusy = true;
  const s = MV.save;
  MV.ACH.forEach(a => {
    if (s.ach[a.id]) return;
    if (MV.achProg(a).done) { s.ach[a.id] = Date.now(); s.bal += a.r; MV.emit('ach', a); }
  });
  achBusy = false; MV.persist();
};

MV.rewards = {
  rate() { return MV.TIERS[MV.save.vip].rb * (1 + 0.1 * MV.save.up.rb); },
  rb() { return Math.floor(MV.save.rb); },
  claimRb() {
    const v = this.rb(); if (v < 1) return 0;
    MV.save.rb -= v; MV.save.rbTot += v; MV.save.bal += v; MV.save.st.claimed += v;
    MV.emit('bal'); MV.checkAch(); MV.persist(); return v;
  },
  today(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },
  dailyIn() { if (MV.save.gift.day !== this.today()) return 0; const n = new Date(); n.setHours(24, 0, 0, 0); return Math.max(1000, n - Date.now()); },
  dailyStreakNext() { if (MV.save.gift.day === this.today()) return MV.save.gift.streak + 1; const y = new Date(); y.setDate(y.getDate() - 1); return MV.save.gift.day === this.today(y) ? MV.save.gift.streak + 1 : 1; },
  giftMult() { return 1 + 0.25 * MV.save.up.gift; },
  dailyAmt(k) {
    const s = MV.save, t = MV.TIERS[s.vip]; k = Math.min(k || this.dailyStreakNext(), 8);
    return Math.floor(t.daily * this.giftMult() * (1 + (k - 1) * 0.1));
  },
  claimDaily() {
    if (this.dailyIn() > 0) return 0;
    const v = this.dailyAmt(), g = MV.save.gift;
    g.streak = this.dailyStreakNext(); g.day = this.today();
    MV.save.bal += v; MV.save.st.claimed += v;
    MV.emit('bal'); MV.checkAch(); MV.persist(); return v;
  },
  refillAmt() { return 100000 + 50000 * MV.save.up.refill; },
  refillIn() { return Math.max(0, MV.save.refill + 3 * 60e3 - Date.now()); },
  canRefill() { return MV.save.bal < 1000 && this.refillIn() === 0; },
  refill() {
    if (!this.canRefill()) return 0;
    const v = this.refillAmt() - MV.save.bal; MV.save.bal = this.refillAmt(); MV.save.refill = Date.now();
    MV.emit('bal'); MV.persist(); return v;
  },
  pending() { return (this.rb() >= 100 ? 1 : 0) + (this.dailyIn() === 0 ? 1 : 0) + (this.canRefill() ? 1 : 0); }
};

MV.UPG = [
  { id: 'gift', ic: 'gift', max: 30, base: 5, g: 1.32, col: ['#ffe08a', '#f5b02e'] },
  { id: 'rb', ic: 'refresh', max: 15, base: 12, g: 1.45, col: ['#8c6bff', '#3ad8ff'] },
  { id: 'refill', ic: 'heart', max: 10, base: 4, g: 1.5, col: ['#2ef2a6', '#12b8c9'] },
  { id: 'ex', ic: 'swap', max: 5, base: 25, g: 2, col: ['#ff6fcf', '#8c6bff'] }
];
MV.points = {
  rate() { return Math.round(100000 * (1 - 0.04 * MV.save.up.ex)); },
  maxBuy() { return Math.floor(MV.save.bal / this.rate()); },
  buy(n) {
    n = Math.floor(n); if (n < 1 || n > this.maxBuy()) return 0;
    const s = MV.save; s.bal -= n * this.rate(); s.mp += n; s.mpTot += n;
    MV.emit('bal'); MV.emit('mp'); MV.checkAch(); MV.persist(); return n;
  },
  cost(u) { return Math.round(u.base * Math.pow(u.g, MV.save.up[u.id])); },
  up(id) {
    const u = MV.UPG.find(x => x.id === id), s = MV.save;
    if (!u || s.up[id] >= u.max) return false;
    const c = this.cost(u); if (s.mp < c) return false;
    s.mp -= c; s.up[id]++; MV.emit('mp'); MV.checkAch(); MV.persist(); return true;
  }
};

MV.audio = (() => {
  let ctx = null, master = null;
  const ensure = () => {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.connect(ctx.destination); }
    if (ctx.state === 'suspended') ctx.resume();
    master.gain.value = MV.save.opt.vol * 0.35;
    return ctx;
  };
  const tone = (f, d, type = 'sine', at = 0, vol = 1, slide) => {
    const c = ensure(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.05);
  };
  const noise = (d, at = 0, vol = 0.5, hp = 800) => {
    const c = ensure(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length);
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
    s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start(c.currentTime + at);
  };
  const S = {
    click: () => tone(900, 0.05, 'triangle', 0, 0.25),
    bet: () => { tone(520, 0.08, 'triangle', 0, 0.35); tone(780, 0.1, 'triangle', 0.05, 0.3); },
    win: () => [660, 880, 1320].forEach((f, i) => tone(f, 0.16, 'triangle', i * 0.07, 0.4)),
    rise: () => { tone(180, 0.55, 'sawtooth', 0, 0.06, 900); tone(360, 0.55, 'triangle', 0.05, 0.12, 1800); noise(0.5, 0, 0.12, 3000); },
    big: () => [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, 0.25, 'square', i * 0.08, 0.18)),
    lose: () => tone(220, 0.25, 'sawtooth', 0, 0.12, 110),
    tick: () => tone(1500, 0.025, 'square', 0, 0.08),
    peg: () => tone(1200 + Math.random() * 600, 0.04, 'sine', 0, 0.12),
    gem: () => { tone(1046, 0.12, 'sine', 0, 0.35); tone(1568, 0.18, 'sine', 0.06, 0.3); },
    boom: () => { noise(0.6, 0, 0.7, 200); tone(120, 0.5, 'sawtooth', 0, 0.3, 40); },
    card: () => noise(0.07, 0, 0.35, 2500),
    chip: () => { tone(2400, 0.04, 'square', 0, 0.12); tone(3100, 0.05, 'square', 0.02, 0.08); },
    coin: () => [1318, 1760].forEach((f, i) => tone(f, 0.12, 'square', i * 0.06, 0.15)),
    err: () => tone(160, 0.18, 'square', 0, 0.15),
    lvl: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', i * 0.11, 0.35)),
    rise: () => tone(300, 0.4, 'sine', 0, 0.12, 900)
  };
  return { play(n) { if (!MV.save || !MV.save.opt.sound) return; try { S[n] && S[n](); } catch (e) { } } };
})();

MV.register = g => { MV.games[g.id] = g; MV.gameOrder.push(g.id); };

MV.BOTS = ['Nebula', 'Kairo', 'MintFox', 'Zed', 'Orion7', 'luckyLou', 'Vesper', 'Kobi', 'Astra', 'Ripley', 'NoxNox', 'Juno', 'PixelPanda', 'Sora', 'Mako', 'Lyra', 'Bramble', 'Quill', 'Tessa', 'Ember', 'Wren', 'Volt', 'Cosmo', 'Indigo', 'Rune', 'Saffi', 'Hex', 'Milo', 'Odessa', 'Pip'];
MV.botBet = () => {
  const g = MV.pick(MV.gameOrder), r = MV.rnd();
  const amt = Math.round(Math.pow(10, 1 + MV.rnd() * (r < 0.1 ? 5 : 3.4))) * 10;
  let m = 0;
  const q = MV.rnd();
  if (q < 0.52) m = 0; else if (q < 0.9) m = 1.1 + MV.rnd() * 2.5; else if (q < 0.985) m = 3 + MV.rnd() * 30; else m = 40 + MV.rnd() * 900;
  m = Math.round(m * 100) / 100;
  return { bot: MV.pick(MV.BOTS), g, a: amt, m, p: Math.round(amt * m) - amt, t: Date.now() };
};
