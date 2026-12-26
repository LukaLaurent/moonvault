const MV = window.MV = { VERSION: '2.29.5', games: {}, gameOrder: [], NEW_GAMES: ['sleigh', 'fireworks', 'poker', 'pusher', 'sweet', 'alley', 'reef', 'bbattle', 'express', 'cherry', 'koi', 'magic', 'pirate', 'panda', 'neon', 'viking', 'kraken', 'vamp', 'hell', 'hole', 'temple', 'lagoon', 'carnival', 'frost', 'miner', 'titan', 'candy', 'book', 'outlaw', 'dragon', 'snake', 'trails', 'draw', 'boxes', 'memory', 'comet', 'four'] };
const MM = window.MVMath;

MV.rnd = () => crypto.getRandomValues(new Uint32Array(1))[0] / 4294967296;
MV.pick = a => a[Math.floor(MV.rnd() * a.length)];
MV.LIVE = ['crash', 'roulette', 'blackjack', 'poker'];
MV.isMp = id => !!(MV.games[id] && (MV.games[id].cat || MV.LIVE.includes(id)));
MV.mpRank = id => MV.games[id].cat === 'duel' ? 1 : 0;
MV.isClub = id => !!(MV.games[id] && MV.games[id].club);
MV.clubList = () => MV.gameOrder.filter(MV.isClub);
MV.mpList = () => MV.gameOrder.filter(id => MV.isMp(id) && !MV.isClub(id)).sort((a, b) => MV.mpRank(a) - MV.mpRank(b));
MV.isReel = id => !!(MV.games[id] && MV.games[id].reel);
MV.soloList = () => MV.gameOrder.filter(id => !MV.isMp(id) && !MV.isReel(id));
MV.reelList = () => MV.gameOrder.filter(MV.isReel);
MV.isNew = id => (MV.NEW_GAMES || []).includes(id) && !((MV.ls && MV.ls.get('moonvault.seen')) || []).includes(id);
MV.markSeen = id => { if (!MV.isNew(id)) return; const a = MV.ls.get('moonvault.seen') || []; a.push(id); MV.ls.put('moonvault.seen', a); };
MV.sleep = ms => new Promise(r => setTimeout(r, ms));
MV.awake = async () => { while (document.hidden && MV.save.opt.bg === false) await MV.sleep(400); };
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

const E = MV.E = window.MVE;
MV.TIERS = E.TIERS;
MV.tierOf = E.tierOf;
MV.ACH = E.ACH;
MV.SHARED = E.SHARED;

MV.defOpt = () => ({ lang: (navigator.language || 'en').startsWith('fr') ? 'fr' : 'en', theme: 'system', sound: true, fast: false, vol: 0.6, bg: true });
const lsGet = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
const lsPut = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
MV.ls = { get: lsGet, put: lsPut };

MV.Store = {
  key: () => MV.mode === 'multi' ? 'moonvault.multi' : 'moonvault.save',
  load() {
    const solo = lsGet('moonvault.save');
    const o = MV.opt = Object.assign(MV.defOpt(), (solo && solo.opt) || {}, lsGet('moonvault.opt') || {});
    let s = lsGet(MV.Store.key());
    if (!s || s.v !== 1) s = E.fresh(Date.now());
    E.norm(s, Date.now());
    if (s.pk > 0) s.bal += s.pk;
    delete s.pk;
    s.opt = o;
    MV.save = s;
  },
  write() { lsPut(MV.Store.key(), MV.save); lsPut('moonvault.opt', MV.opt); },
  wipe() { lsPut('moonvault.save', null); MV.Store.load(); MV.Store.write(); MV.emit('bal'); MV.emit('reset'); }
};
let saveT = 0;
MV.persist = () => { clearTimeout(saveT); saveT = setTimeout(() => MV.Store.write(), 250); };

MV.held = () => (MV.B ? MV.B.pre + MV.B.hold : 0);
MV.bal = () => Math.max(0, MV.save.bal - MV.held());
MV.x = () => E.ctx(MV.save, { mode: MV.mode === 'multi' ? 'multi' : 'solo', rnd: MV.rnd });
MV.fire = ev => (ev || []).forEach(e => { if (e.t === 'ach') MV.emit('ach', E.ACH.find(a => a.id === e.id)); else if (e.t === 'vip') MV.emit('vip', e.i); else if (e.t === 'evm') MV.emit('evm', e); });
MV.local = f => { const x = MV.x(); let r; try { r = f(x); } catch (e) { if (!e.code) throw e; if (e.code === 'funds') { MV.emit('nofunds'); MV.audio.play('err'); } return null; } MV.emit('bal'); MV.fire(x.ev); MV.persist(); return r; };

MV.place = (game, amt) => MV.local(x => E.place(x, game, amt));
MV.raise = (tok, extra) => !!MV.local(x => { E.raise(x, tok, extra); return true; });
MV.settle = (tok, payout, mult, extra) => MV.local(x => { const row = E.settle(x, tok, payout, mult, extra); MV.emit('settle', row); return row; });
MV.achProg = a => E.achProg(MV.save, a);
MV.checkAch = () => MV.local(x => E.checkAch(x));

MV.rewards = {
  cfg() { return E.refillCfg(MV.x()); },
  rate() { return E.rbRate(MV.save); },
  rb() { return E.rb(MV.save); },
  dailyIn() { return E.dailyIn(MV.x()); },
  dailyStreakNext() { return E.dailyStreakNext(MV.x()); },
  dailyAmt(k) { return E.dailyAmt(MV.x(), k); },
  refillAmt() { return E.refillAmt(MV.x()); },
  refillIn() { return E.refillIn(MV.x()); },
  canRefill() { return E.canRefill(MV.x()); },
  pending() { return E.pending(MV.x()); }
};

MV.points = {
  rate() { return E.mpRate(MV.save); },
  maxBuy() { return Math.floor(MV.bal() / E.mpRate(MV.save)); }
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
    stop: () => { tone(150, 0.09, 'sine', 0, 0.5, 70); noise(0.05, 0, 0.18, 1800); },
    whoosh: () => noise(0.3, 0, 0.14, 1500),
    pop: () => { tone(500 + Math.random() * 200, 0.1, 'sine', 0, 0.35, 1400); noise(0.08, 0, 0.12, 3000); },
    zap: () => { noise(0.35, 0, 0.5, 1800); tone(1800, 0.3, 'sawtooth', 0, 0.14, 120); },
    shot: () => { noise(0.28, 0, 0.9, 400); tone(220, 0.2, 'square', 0, 0.25, 50); },
    antic: () => { tone(220, 1, 'sawtooth', 0, 0.07, 880); tone(330, 1, 'triangle', 0, 0.14, 1320); },
    scatter: () => [784, 1175, 1568].forEach((f, i) => tone(f, 0.3, 'sine', i * 0.05, 0.4)),
    gong: () => { tone(98, 1.6, 'sine', 0, 0.8); tone(147, 1.3, 'triangle', 0, 0.3); tone(233, 0.9, 'sine', 0, 0.2); noise(0.4, 0, 0.12, 2500); },
    fanfare: () => [[392, 0], [523, 0.14], [659, 0.28], [784, 0.42], [1047, 0.6], [784, 0.6], [523, 0.6]].forEach(([f, a]) => tone(f, 0.5, 'triangle', a, 0.3)),
    lock: () => { tone(880, 0.07, 'square', 0, 0.12); tone(1320, 0.14, 'sine', 0.05, 0.3); },
    err: () => tone(160, 0.18, 'square', 0, 0.15),
    lvl: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.35, 'triangle', i * 0.11, 0.35)),
    rise: () => tone(300, 0.4, 'sine', 0, 0.12, 900)
  };
  return { play(n) { if (!MV.save || !MV.save.opt.sound) return; try { S[n] && S[n](); } catch (e) { } } };
})();

MV.register = g => { MV.games[g.id] = g; MV.gameOrder.push(g.id); };

MV.BOTS = ['Paula', 'Kevin', 'Chloe', 'Max', 'Emma', 'Hugo', 'Ines', 'Leo', 'Lucie', 'Noah', 'Clara', 'Yanis', 'Zoe', 'Sam', 'Milo', 'Elsa', 'Lola', 'Tom', 'Remi', 'Nina', 'Mia', 'Adam', 'Rose', 'Jules', 'Sarah', 'Enzo', 'Lea', 'Theo', 'Manon', 'Lucas'];
MV.botName = n => MV.t('bot.name', { n });
MV.botBet = () => {
  const g = MV.pick(MV.gameOrder.filter(id => !MV.games[id].cat)), r = MV.rnd();
  const amt = Math.round(Math.pow(10, 1 + MV.rnd() * (r < 0.1 ? 5 : 3.4))) * 10;
  let m = 0;
  const q = MV.rnd();
  if (q < 0.52) m = 0; else if (q < 0.9) m = 1.1 + MV.rnd() * 2.5; else if (q < 0.985) m = 3 + MV.rnd() * 30; else m = 40 + MV.rnd() * 900;
  m = Math.round(m * 100) / 100;
  return { bot: MV.pick(MV.BOTS), g, a: amt, m, p: Math.round(amt * m) - amt, t: Date.now() };
};
