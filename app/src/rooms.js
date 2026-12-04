MV.Rooms = (() => {
  const R = {}, multi = () => MV.mode === 'multi';
  const botAmt = (a, b) => Math.round(Math.pow(10, a + MV.rnd() * b));
  const pickBot = not => { const L = MV.BOTS.filter(n => !not.includes(n)); return L.length ? MV.pick(L) : MV.pick(MV.BOTS); };
  R.isMe = b => !!b && (multi() ? !!b.u && b.u === (MV.Net.user() || {}).id : b.u === 'me');
  R.now = () => multi() ? MV.Net.now() : Date.now();

  const keepToks = () => { MV.save.rm = [...JP.toks(), ...RC.toks(), ...OB.toks(), ...SV.toks()]; MV.persist(); };
  R.boot = () => { if (multi()) return; (MV.save.rm || []).forEach(tok => MV.settle(tok, tok.amt, 1)); MV.save.rm = []; MV.persist(); };

  const sim = (spec) => {
    const L = { st: null, subs: new Set(), iv: 0, toks: [] };
    const emit = () => { const s = spec.pub(L); L.subs.forEach(f => { try { f(s); } catch (e) { MV.log('error', e.stack); } }); };
    const tick = () => { if (spec.tick(L, Date.now())) emit(); };
    const start = () => { if (!L.iv) { spec.init(L, Date.now()); L.iv = setInterval(tick, 100); } };
    return {
      toks: () => L.toks.map(x => x.tok),
      get: async () => { start(); return spec.pub(L); },
      bet: async (...a) => { start(); const j = spec.bet(L, Date.now(), ...a); if (j.ok) { keepToks(); emit(); j.st = spec.pub(L); } return j; },
      on: f => { start(); L.subs.add(f); return () => L.subs.delete(f); }
    };
  };

  const JP = sim({
    init(L, n) { if (!L.r) L.r = this.fresh(n, 1); },
    fresh: (n, id) => ({ id, st: 'open', close: n + 30000, end: null, total: 0, ticket: null, win: null, bets: [], hist: [] }),
    pub: L => ({ now: Date.now(), round: { id: L.r.id, st: L.r.st, close: L.r.close, end: L.r.end, total: L.r.total, ticket: L.r.st !== 'open' ? L.r.ticket : null, win: L.r.st !== 'open' ? L.r.win : null }, bets: L.r.bets.map(b => ({ ...b })), hist: (L.hist || []).slice() }),
    addBot(L) { L.bid = (L.bid || 0) + 1; const b = { id: L.bid, n: pickBot(L.r.bets.filter(x => x.bot).map(x => x.n)), bot: true, amt: botAmt(2, 2.6) }; L.r.bets.push(b); L.r.total += b.amt; },
    tick(L, n) {
      const r = L.r;
      if (r.st === 'open') {
        let ch = false;
        if (n < r.close - 1000 && MV.rnd() < (r.bets.length < 2 ? 0.03 : 0.009)) { this.addBot(L); ch = true; }
        if (n >= r.close) {
          while (r.bets.length < 2) this.addBot(L);
          const x = Math.floor(MV.rnd() * r.total); let acc = 0;
          for (const b of r.bets) { acc += b.amt; if (x < acc) { r.win = b.id; break; } }
          r.ticket = Math.round(x / r.total * 1e6) / 1e6; r.st = 'spin'; r.end = n + 7000; ch = true;
        }
        return ch;
      }
      if (r.st === 'spin' && n >= r.end) {
        const mine = r.bets.find(b => b.u === 'me');
        if (mine && L.toks.length) {
          const won = r.win === mine.id, pay = won ? Math.floor(r.total * 0.97) : 0;
          L.toks.forEach((x, i) => MV.settle(x.tok, i === 0 ? pay : 0, i === 0 && won ? pay / mine.amt : 0, i === 0 && won ? { jackpotWin: 1 } : null));
          L.toks = []; keepToks();
        }
        const w = r.bets.find(b => b.id === r.win);
        L.hist = [{ n: w.n, bot: w.bot, u: w.u, total: r.total, amt: w.amt }, ...(L.hist || [])].slice(0, 10);
        r.st = 'done'; return true;
      }
      if (r.st === 'done' && n >= r.end + 4000) { L.r = this.fresh(n, r.id + 1); return true; }
      return false;
    },
    bet(L, n, amt) {
      const r = L.r;
      if (r.st !== 'open' || n > r.close - 300) return { error: 'closed' };
      const tok = MV.place('jackpot', amt); if (!tok) return { error: 'quiet' };
      L.toks.push({ tok });
      let b = r.bets.find(x => x.u === 'me');
      if (b) b.amt += amt; else { L.bid = (L.bid || 0) + 1; b = { id: L.bid, n: '', u: 'me', bot: false, amt }; r.bets.push(b); }
      r.total += amt;
      return { ok: true };
    }
  });

  const RC = sim({
    init(L, n) { if (!L.r) L.r = this.fresh(n, 1); },
    fresh(n, id) {
      const w = Array.from({ length: 6 }, () => Math.exp(Math.sqrt(-2 * Math.log(Math.max(MV.rnd(), 1e-9))) * Math.cos(2 * Math.PI * MV.rnd()) * 0.75));
      const s = w.reduce((a, b) => a + b, 0);
      let p = w.map(v => Math.max(Math.round(v / s * 1e4) / 1e4, 0.025));
      const s2 = p.reduce((a, b) => a + b, 0); p = p.map(v => Math.round(v / s2 * 1e4) / 1e4);
      return { id, st: 'bet', betEnd: n + 15000, runEnd: n + 23000, p, odds: p.map(v => Math.max(1.05, Math.floor(0.96 / v * 100) / 100)), win: null, seed: Math.floor(MV.rnd() * 2147483647), bets: [] };
    },
    pub: L => ({ now: Date.now(), round: { id: L.r.id, st: L.r.st, betEnd: L.r.betEnd, runEnd: L.r.runEnd, odds: L.r.odds.slice(), win: L.r.st !== 'bet' ? L.r.win : null, seed: L.r.st !== 'bet' ? L.r.seed : null }, bets: L.r.bets.map(b => ({ ...b })), hist: (L.hist || []).slice() }),
    pick(p) { const x = MV.rnd(); let acc = 0; for (let i = 0; i < 6; i++) { acc += p[i]; if (x < acc) return i; } return 5; },
    tick(L, n) {
      const r = L.r;
      if (r.st === 'bet') {
        let ch = false;
        if (n < r.betEnd - 1000 && MV.rnd() < 0.02) { r.bets.push({ n: MV.pick(MV.BOTS), bot: true, k: MV.rnd() < 0.35 ? Math.floor(MV.rnd() * 6) : this.pick(r.p), amt: botAmt(2, 2.4) }); ch = true; }
        if (n >= r.betEnd) { r.win = this.pick(r.p); r.st = 'run'; ch = true; }
        return ch;
      }
      if (r.st === 'run' && n >= r.runEnd) {
        L.toks.forEach(x => { const won = x.k === r.win, o = r.odds[x.k]; MV.settle(x.tok, won ? Math.floor(x.tok.amt * o) : 0, won ? o : 0, won && o >= 8 ? { raceLong: 1 } : null); });
        L.toks = []; keepToks();
        L.hist = [{ k: r.win, o: r.odds[r.win] }, ...(L.hist || [])].slice(0, 14);
        r.st = 'done'; return true;
      }
      if (r.st === 'done' && n >= r.runEnd + 4000) { L.r = this.fresh(n, r.id + 1); return true; }
      return false;
    },
    bet(L, n, k, amt) {
      const r = L.r;
      if (r.st !== 'bet' || n > r.betEnd - 300) return { error: 'closed' };
      if (!(k >= 0 && k <= 5)) return { error: 'bad' };
      const tok = MV.place('race', amt); if (!tok) return { error: 'quiet' };
      L.toks.push({ tok, k });
      const b = r.bets.find(x => x.u === 'me' && x.k === k);
      if (b) b.amt += amt; else r.bets.push({ n: '', u: 'me', bot: false, k, amt });
      return { ok: true };
    }
  });

  const OB = sim({
    init(L, n) { if (!L.r) L.r = this.fresh(n, 1); },
    fresh: (n, id) => ({ id, st: 'bet', betEnd: n + 15000, runEnd: n + 21000, idx: null, bets: [] }),
    pub: L => ({ now: Date.now(), round: { id: L.r.id, st: L.r.st, betEnd: L.r.betEnd, runEnd: L.r.runEnd, idx: L.r.st !== 'bet' ? L.r.idx : null }, bets: L.r.bets.map(b => ({ ...b })), hist: (L.hist || []).slice() }),
    tick(L, n) {
      const r = L.r;
      if (r.st === 'bet') {
        let ch = false;
        if (n < r.betEnd - 1000 && MV.rnd() < 0.03) { const x = MV.rnd(); r.bets.push({ n: MV.pick(MV.BOTS), bot: true, k: x < 0.45 ? 0 : x < 0.75 ? 1 : x < 0.93 ? 2 : 3, amt: botAmt(2, 2.4) }); ch = true; }
        if (n >= r.betEnd) { r.idx = Math.floor(MV.rnd() * 37); r.st = 'run'; ch = true; }
        return ch;
      }
      if (r.st === 'run' && n >= r.runEnd) {
        const kk = MM.ORB_COL(r.idx), m = MM.ORB_MULT[kk];
        L.toks.forEach(x => { const won = x.k === kk; MV.settle(x.tok, won ? Math.floor(x.tok.amt * m) : 0, won ? m : 0, won && kk === 3 ? { orbitMoon: 1 } : null); });
        L.toks = []; keepToks();
        L.hist = [r.idx, ...(L.hist || [])].slice(0, 20);
        r.st = 'done'; return true;
      }
      if (r.st === 'done' && n >= r.runEnd + 3000) { L.r = this.fresh(n, r.id + 1); return true; }
      return false;
    },
    bet(L, n, k, amt) {
      const r = L.r;
      if (r.st !== 'bet' || n > r.betEnd - 300) return { error: 'closed' };
      if (!(k >= 0 && k <= 3)) return { error: 'bad' };
      const tok = MV.place('orbit', amt); if (!tok) return { error: 'quiet' };
      L.toks.push({ tok, k });
      const b = r.bets.find(x => x.u === 'me' && x.k === k);
      if (b) b.amt += amt; else r.bets.push({ n: '', u: 'me', bot: false, k, amt });
      return { ok: true };
    }
  });

  const SV = sim({
    init(L, n) { if (!L.r) L.r = this.fresh(n, 1); },
    fresh: (n, id) => ({ id, st: 'bet', betEnd: n + 15000, runEnd: n + 19000, d: null, bets: [] }),
    pub: L => ({ now: Date.now(), round: { id: L.r.id, st: L.r.st, betEnd: L.r.betEnd, runEnd: L.r.runEnd, d: L.r.st !== 'bet' ? L.r.d.slice() : null }, bets: L.r.bets.map(b => ({ ...b })), hist: (L.hist || []).map(x => x.slice()) }),
    tick(L, n) {
      const r = L.r;
      if (r.st === 'bet') {
        let ch = false;
        if (n < r.betEnd - 1000 && MV.rnd() < 0.03) { const x = MV.rnd(); r.bets.push({ n: MV.pick(MV.BOTS), bot: true, k: x < 0.38 ? 0 : x < 0.58 ? 1 : x < 0.9 ? 2 : 3, amt: botAmt(2, 2.4) }); ch = true; }
        if (n >= r.betEnd) { r.d = [1 + Math.floor(MV.rnd() * 6), 1 + Math.floor(MV.rnd() * 6)]; r.st = 'run'; ch = true; }
        return ch;
      }
      if (r.st === 'run' && n >= r.runEnd) {
        const [a, b] = r.d;
        L.toks.forEach(x => { const won = MM.sevWin(x.k, a, b), m = MM.SEV_MULT[x.k]; MV.settle(x.tok, won ? Math.floor(x.tok.amt * m) : 0, won ? m : 0, won && x.k === 3 && a === 6 ? { sev66: 1 } : null); });
        L.toks = []; keepToks();
        L.hist = [r.d.slice(), ...(L.hist || [])].slice(0, 20);
        r.st = 'done'; return true;
      }
      if (r.st === 'done' && n >= r.runEnd + 3000) { L.r = this.fresh(n, r.id + 1); return true; }
      return false;
    },
    bet(L, n, k, amt) {
      const r = L.r;
      if (r.st !== 'bet' || n > r.betEnd - 300) return { error: 'closed' };
      if (!(k >= 0 && k <= 3)) return { error: 'bad' };
      const tok = MV.place('seven', amt); if (!tok) return { error: 'quiet' };
      L.toks.push({ tok, k });
      const b = r.bets.find(x => x.u === 'me' && x.k === k);
      if (b) b.amt += amt; else r.bets.push({ n: '', u: 'me', bot: false, k, amt });
      return { ok: true };
    }
  });

  const online = (topic, getFn, betFn) => {
    const N = MV.Net, B = MV.B;
    const subs = new Set(); let off = null;
    const ensure = () => {
      if (off) return;
      off = N.sub(topic, (ev, p) => {
        if (ev === 'st') subs.forEach(f => f(p));
        if (ev === 'joined') get().then(j => { if (j && !j.error) subs.forEach(f => f(j)); });
      });
    };
    const get = async () => { const t0 = Date.now(), j = await N.rpc(getFn); if (j && j.now) N.clock(j.now, t0); return j; };
    return {
      get,
      bet: async (...a) => B.rpc(betFn, a.length > 1 ? { p_k: a[0], p_amt: a[1] } : { p_amt: a[0] }),
      on: f => { ensure(); subs.add(f); return () => { subs.delete(f); if (!subs.size && off) { off(); off = null; } }; }
    };
  };
  const ON = { jackpot: online('jackpot', 'mv_jp_get', 'mv_jp_bet'), race: online('race', 'mv_race_get', 'mv_race_bet'), orbit: online('orbit', 'mv_orb_get', 'mv_orb_bet'), seven: online('seven', 'mv_sev_get', 'mv_sev_bet') };
  R.api = g => multi() ? ON[g] : { jackpot: JP, race: RC, orbit: OB, seven: SV }[g];
  return R;
})();
