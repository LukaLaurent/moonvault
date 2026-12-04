MV.Duel = (() => {
  const t = MV.t, D = { FEE: 0.98 };
  const M = MM;
  const BOT_JOIN = 15000;

  D.pays = d => {
    if (d.game === 'battle') {
      const va = +d.pub.va || 0, vb = +d.pub.vb || 0;
      return d.win === 0 ? [va + vb, 0] : d.win === 1 ? [0, va + vb] : [va, vb];
    }
    const pot = d.amt * 2;
    return d.win === 0 ? [Math.floor(pot * D.FEE), 0] : d.win === 1 ? [0, Math.floor(pot * D.FEE)] : [d.amt, d.amt];
  };
  D.flags = (d, side) => {
    const f = {}, i = side === 'a' ? 0 : 1;
    if (d.win === i) f['+duelWins'] = 1;
    if (d.game === 'rps' && d.win === i && (i ? +d.pub.sa : +d.pub.sb) === 0) f.rpsClean = 1;
    if (d.game === 'snake') f.snakeBest = +(i ? d.pub.bs : d.pub.as) || 0;
    if (d.game === 'battle' && (d.pub[i ? 'ib' : 'ia'] || []).some(k => k >= 7)) f.caseStar = 1;
    if (d.game === 'minesduel' && d.win === i && (d.pub.o || []).length >= 13) f.mdLong = 1;
    if (d.game === 'four' && d.win === i && d.pub.ln && [6, 8].includes(d.pub.ln[1] - d.pub.ln[0])) f.fourDiag = 1;
    if (d.game === 'comet' && d.win === i && d.pub.g && d.pub.g[1 - i].filter(v => v === 0).length <= 3) f.cometAce = 1;
    if (d.game === 'duel21' && d.win === i && ((d.pub.h || [])[i] || []).length >= 5) f.d21Five = 1;
    return f;
  };
  D.tot = h => { let s = 0, a = 0; (h || []).forEach(c => { const r = c % 13 + 1; if (r === 1) { s += 11; a++; } else s += Math.min(10, r); }); while (s > 21 && a) { s -= 10; a--; } return s; };
  D.snakeBot = r => 6 + Math.floor((r() + r() + r()) / 3 * 22);
  const botAmt = () => Math.round(Math.pow(10, 1 + MV.rnd() * 3)) * 10;
  const botName = not => { const L = MV.BOTS.filter(n => !(not || []).includes(n)); return MV.pick(L.length ? L : MV.BOTS); };

  const Local = (() => {
    const L = { duels: [], subs: new Set(), id: 1, iv: 0 };
    const now = () => Date.now();
    const pub = d => { const o = JSON.parse(JSON.stringify(Object.assign({}, d, { dt: 0 }))); delete o.tok; delete o.sec; delete o.due; delete o.dt; return o; };
    const emit = d => L.subs.forEach(f => { try { f(pub(d)); } catch (e) { MV.log('error', e.stack); } });
    const keep = () => { MV.save.dl = L.duels.filter(d => d.tok).map(d => d.due ? { tok: d.tok, due: d.due } : d.tok); MV.persist(); };
    const claim = d => {
      if (!d || !d.tok || !d.due) return;
      const tok = d.tok, u = d.due; delete d.tok; delete d.due; clearTimeout(d.dt);
      d.row = MV.settle(tok, u.pay, u.m, u.f); keep();
    };
    const finish = (d, win, extra) => {
      d.st = 'done'; d.win = win; Object.assign(d.pub, extra || {}); d.done = now(); d.until = null;
      if (d.tok) {
        const side = d.a.me ? 'a' : 'b', pay = D.pays(d)[side === 'a' ? 0 : 1];
        d.due = { pay, m: d.tok.amt ? pay / d.tok.amt : 0, f: D.flags(d, side) };
        d.dt = setTimeout(() => claim(d), 30000); keep();
      }
      emit(d);
    };
    const resolve = d => {
      const r = MV.rnd;
      if (d.game === 'coinflip') { const x = r() < 0.5 ? 0 : 1; finish(d, x === d.p.side ? 0 : 1, { r: x }); }
      else if (d.game === 'diceduel') {
        const rolls = []; let a, b;
        do { const q = [1, 2, 3, 4].map(() => 1 + Math.floor(r() * 6)); rolls.push(q); a = q[0] + q[1]; b = q[2] + q[3]; } while (a === b && rolls.length < 12);
        finish(d, a > b ? 0 : a < b ? 1 : -1, { rolls });
      } else if (d.game === 'battle') {
        const C = M.CASES[d.p.c], pr = d.amt / d.p.n, ia = [], ib = []; let sa = 0, sb = 0;
        for (let i = 0; i < d.p.n; i++) { const x = M.caseRoll(d.p.c, r), y = M.caseRoll(d.p.c, r); ia.push(x); ib.push(y); sa += C.m[x]; sb += C.m[y]; }
        sa = Math.round(sa * 100) / 100; sb = Math.round(sb * 100) / 100;
        finish(d, sa > sb ? 0 : sa < sb ? 1 : -1, { ia, ib, va: Math.floor(sa * pr), vb: Math.floor(sb * pr) });
      } else if (d.game === 'snake') { const a = +d.pub.as || 0, b = +d.pub.bs || 0; finish(d, a > b ? 0 : a < b ? 1 : -1); }
    };
    const rpsRound = d => {
      const pa = d.sec.pa != null ? d.sec.pa : Math.floor(MV.rnd() * 3), pb = d.sec.pb != null ? d.sec.pb : Math.floor(MV.rnd() * 3), res = (pa - pb + 3) % 3;
      d.pub.r.push([pa, pb]); if (res === 1) d.pub.sa++; if (res === 2) d.pub.sb++;
      d.pub.ph = 'show'; delete d.pub.wpa; delete d.pub.wpb; d.sec = {}; d.until = now() + 2600; emit(d);
    };
    const rpsNext = d => {
      if (d.pub.sa >= 2 || d.pub.sb >= 2 || d.pub.r.length >= 9) finish(d, d.pub.sa > d.pub.sb ? 0 : d.pub.sb > d.pub.sa ? 1 : -1);
      else { d.pub.ph = 'pick'; d.until = now() + 10000; emit(d); }
    };
    const mdWait = bot => bot ? 700 + MV.rnd() * 1300 : 8000;
    const mdStep = (d, side, v) => {
      if (d.st !== 'live' || d.game !== 'minesduel') return;
      const o = d.pub.o;
      if (v == null) { const free = Array.from({ length: 25 }, (_, i) => i).filter(i => !o.some(x => x[0] === i)); v = MV.pick(free); }
      o.push([v, side]);
      if (d.sec.mines.includes(v)) { finish(d, 1 - side, { boom: v, mines: d.sec.mines.slice() }); return; }
      d.pub.tn = 1 - side; d.until = now() + mdWait(d.pub.tn ? !!(d.b && d.b.bot) : !!d.a.bot); emit(d);
    };
    const mdStart = d => {
      const all = Array.from({ length: 25 }, (_, i) => i);
      for (let i = 24; i > 0; i--) { const j = Math.floor(MV.rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      d.sec = { mines: all.slice(0, 3) }; d.st = 'live'; d.pub = { o: [], n: 3, tn: MV.rnd() < 0.5 ? 0 : 1 };
      d.until = now() + mdWait(d.pub.tn ? !!(d.b && d.b.bot) : !!d.a.bot);
      if (d.a.bot && d.b && d.b.bot) { while (d.st === 'live') mdStep(d, d.pub.tn, null); return; }
      emit(d);
    };
    const bjBot = (d, side) => side ? !!(d.b && d.b.bot) : !!d.a.bot;
    const bjEnd = d => { const ta = D.tot(d.pub.h[0]), tb = D.tot(d.pub.h[1]); finish(d, ta > tb ? 0 : tb > ta ? 1 : -1, { r: [ta, tb] }); };
    const bjStep = (d, side, v) => {
      if (d.st !== 'live' || d.game !== 'duel21') return;
      const h = d.pub.h, s = d.pub.s, t = D.tot(h[side]), u = D.tot(h[1 - side]);
      if (v == null) v = bjBot(d, side) ? (t <= 11 ? 1 : s[1 - side] ? (t < u ? 1 : 0) : t < 17 ? 1 : 0) : 0;
      if (v === 1) {
        h[side].push(d.sec.deck[d.sec.i++]);
        const nt = D.tot(h[side]);
        if (nt > 21) { finish(d, 1 - side, { bust: side, r: [D.tot(h[0]), D.tot(h[1])] }); return; }
        if (nt === 21) s[side] = true;
      } else s[side] = true;
      if (s[0] && s[1]) { bjEnd(d); return; }
      d.pub.tn = s[1 - side] ? side : 1 - side; d.until = now() + mdWait(bjBot(d, d.pub.tn)); emit(d);
    };
    const bjStart = d => {
      const dk = Array.from({ length: 52 }, (_, i) => i);
      for (let i = 51; i > 0; i--) { const j = Math.floor(MV.rnd() * (i + 1)); [dk[i], dk[j]] = [dk[j], dk[i]]; }
      const h = [[dk[0], dk[2]], [dk[1], dk[3]]], s = [D.tot(h[0]) === 21, D.tot(h[1]) === 21];
      d.sec = { deck: dk, i: 4 }; d.st = 'live';
      d.pub = { h, s, tn: s[0] && !s[1] ? 1 : s[1] && !s[0] ? 0 : MV.rnd() < 0.5 ? 0 : 1 };
      d.until = now() + mdWait(bjBot(d, d.pub.tn));
      if (s[0] && s[1]) { bjEnd(d); return; }
      if (d.a.bot && d.b && d.b.bot) { while (d.st === 'live') bjStep(d, d.pub.tn, null); return; }
      emit(d);
    };
    const fwWait = bot => bot ? 800 + MV.rnd() * 1200 : 12000;
    const fwStep = (d, side, v) => {
      if (d.st !== 'live' || d.game !== 'four') return;
      const b = d.pub.b;
      if (v == null || M.fourDrop(b, v) < 0) v = M.fourBot(b, side, MV.rnd);
      const i = M.fourDrop(b, v); if (i < 0) return;
      b[i] = side; d.pub.last = i; d.pub.n = (d.pub.n || 0) + 1;
      const ln = M.fourLine(b, i);
      if (ln) { finish(d, side, { ln }); return; }
      if (!b.includes(-1)) { finish(d, -1); return; }
      d.pub.tn = 1 - side; d.until = now() + fwWait(bjBot(d, d.pub.tn)); emit(d);
    };
    const fwStart = d => {
      d.sec = {}; d.st = 'live'; d.pub = { b: Array(42).fill(-1), tn: MV.rnd() < 0.5 ? 0 : 1, n: 0 };
      d.until = now() + fwWait(bjBot(d, d.pub.tn));
      if (d.a.bot && d.b && d.b.bot) { while (d.st === 'live') fwStep(d, d.pub.tn, null); return; }
      emit(d);
    };
    const cmWait = bot => bot ? 700 + MV.rnd() * 900 : 10000;
    const cmStep = (d, side, v) => {
      if (d.st !== 'live' || d.game !== 'comet') return;
      const o = 1 - side, g = d.pub.g[o];
      if (v == null || !(v >= 0 && v < 25) || g[v] >= 0) v = M.cometBot(g, MV.rnd);
      if (v < 0) return;
      const r = M.cometShot(g, d.sec.f[o], v);
      d.pub.last = [o, v]; d.pub.n = (d.pub.n || 0) + 1;
      if (r.all) { finish(d, side, { f: d.sec.f }); return; }
      d.pub.tn = r.hit ? side : o; d.until = now() + cmWait(bjBot(d, d.pub.tn)); emit(d);
    };
    const cmStart = d => {
      d.sec = { f: [M.cometFleet(MV.rnd), M.cometFleet(MV.rnd)] }; d.st = 'live';
      d.pub = { g: [Array(25).fill(-1), Array(25).fill(-1)], tn: MV.rnd() < 0.5 ? 0 : 1, n: 0 };
      d.until = now() + cmWait(bjBot(d, d.pub.tn));
      if (d.a.bot && d.b && d.b.bot) { while (d.st === 'live') cmStep(d, d.pub.tn, null); return; }
      emit(d);
    };
    const botJoin = d => {
      d.b = { n: botName([d.a.n]), bot: true };
      if (d.game === 'rps') {
        d.st = 'live'; d.pub.ph = 'pick';
        if (d.a.bot) { while (d.st === 'live') { d.pub.ph = 'pick'; rpsRound(d); rpsNext(d); } return; }
        d.until = now() + 10000; emit(d);
      } else if (d.game === 'minesduel') mdStart(d);
      else if (d.game === 'duel21') bjStart(d);
      else if (d.game === 'four') fwStart(d);
      else if (d.game === 'comet') cmStart(d);
      else if (d.game === 'snake') { d.pub.bs = D.snakeBot(MV.rnd); resolve(d); }
      else resolve(d);
    };
    const newBot = g => {
      const pr = botAmt(), d = { id: L.id++, game: g, amt: pr, p: {}, a: { n: botName(L.duels.filter(x => x.st === 'open').map(x => x.a.n)), bot: true }, b: null, st: 'open', pub: {}, sec: {}, win: null, t: now(), until: now() + 30000 + MV.rnd() * 120000, bo: true };
      if (g === 'coinflip') d.p.side = MV.rnd() < 0.5 ? 0 : 1;
      if (g === 'battle') { const n = 1 + Math.floor(MV.rnd() * 3); d.p = { c: MV.pick(M.CASE_IDS), n }; d.amt = pr * n; }
      if (g === 'rps') d.pub = { r: [], sa: 0, sb: 0, ph: 'wait' };
      if (g === 'minesduel') d.pub = { o: [], n: 3 };
      if (g === 'snake') d.pub = { as: D.snakeBot(MV.rnd) };
      L.duels.push(d); emit(d);
    };
    const tick = () => {
      const n = now();
      MV.E.DUELS.forEach(g => {
        const c = L.duels.filter(d => d.game === g && d.st === 'open' && d.a.bot).length, want = g === 'rps' || g === 'snake' || g === 'minesduel' || g === 'duel21' || g === 'four' || g === 'comet' ? 2 : 3;
        if (c < want && (c === 0 || MV.rnd() < 0.04)) newBot(g);
      });
      L.duels.forEach(d => {
        if (d.until == null || d.until > n) return;
        if (d.st === 'open') botJoin(d);
        else if (d.st === 'live') { if (d.game === 'minesduel') mdStep(d, d.pub.tn, null); else if (d.game === 'duel21') bjStep(d, d.pub.tn, null); else if (d.game === 'four') fwStep(d, d.pub.tn, null); else if (d.game === 'comet') cmStep(d, d.pub.tn, null); else if (d.pub.ph === 'pick') rpsRound(d); else rpsNext(d); }
        else if (d.st === 'play_a') { d.pub.as = 0; d.st = 'open'; d.until = n + 2500 + MV.rnd() * 2500; emit(d); }
        else if (d.st === 'play_b') { d.pub.bs = 0; resolve(d); }
      });
      const done = L.duels.filter(d => d.st === 'done' || d.st === 'cancel');
      if (done.length > 40) L.duels = L.duels.filter(d => !done.slice(0, done.length - 40).includes(d));
    };
    const start = () => { if (!L.iv) { L.iv = setInterval(tick, 250); tick(); } };
    const view = (d, g) => d.game === g;
    const mineSt = ['play_a', 'open', 'play_b', 'live'];
    const withSeed = d => { const o = pub(d); if ((d.st === 'play_a' && d.a.me) || (d.st === 'play_b' && d.b && d.b.me)) o.seed = d.sec.seed; return o; };
    const API = {
      list: async g => { start(); return { now: now(), open: L.duels.filter(d => view(d, g) && d.st === 'open').sort((x, y) => x.a.bot - y.a.bot || y.id - x.id).map(pub), mine: L.duels.filter(d => (d.a.me || (d.b && d.b.me)) && mineSt.includes(d.st)).map(withSeed), recent: L.duels.filter(d => view(d, g) && d.st === 'done').sort((x, y) => y.done - x.done).slice(0, 12).map(pub) }; },
      get: async id => { const d = L.duels.find(x => x.id === id); return d ? { now: now(), d: withSeed(d) } : { error: 'gone' }; },
      create: async (g, amt, p, bot) => {
        start();
        if (L.duels.filter(d => d.a.me && (d.st === 'open' || d.st === 'play_a')).length >= 3) return { error: 'many' };
        const tok = MV.place(g, amt); if (!tok) return { error: 'quiet' };
        const d = { id: L.id++, game: g, amt, p: {}, a: { n: '', me: true }, b: null, st: 'open', pub: {}, sec: {}, win: null, t: now(), until: now() + 1800 + MV.rnd() * 2600, bo: true, tok };
        if (g === 'coinflip') d.p.side = p.side === 1 ? 1 : 0;
        if (g === 'battle') d.p = { c: p.c, n: p.n };
        if (g === 'rps') d.pub = { r: [], sa: 0, sb: 0, ph: 'wait' };
        if (g === 'minesduel') d.pub = { o: [], n: 3 };
        let seed = null;
        if (g === 'snake') { seed = Math.floor(MV.rnd() * 2147483647); d.sec.seed = seed; d.st = 'play_a'; d.until = now() + 150000; }
        L.duels.push(d); keep(); emit(d);
        return { ok: true, d: pub(d), seed };
      },
      join: async id => {
        const d = L.duels.find(x => x.id === id);
        if (!d || d.st !== 'open') return { error: 'gone' };
        if (d.a.me) return { error: 'self' };
        const tok = MV.place(d.game, d.amt); if (!tok) return { error: 'quiet' };
        d.tok = tok; d.b = { n: '', me: true };
        let seed = null;
        if (d.game === 'rps') { d.st = 'live'; d.pub.ph = 'pick'; d.until = now() + 10000; emit(d); }
        else if (d.game === 'minesduel') mdStart(d);
        else if (d.game === 'duel21') bjStart(d);
        else if (d.game === 'four') fwStart(d);
        else if (d.game === 'comet') cmStart(d);
        else if (d.game === 'snake') { seed = Math.floor(MV.rnd() * 2147483647); d.sec.seed = seed; d.st = 'play_b'; d.until = now() + 150000; emit(d); }
        else resolve(d);
        keep();
        return { ok: true, d: pub(d), seed };
      },
      cancel: async id => {
        const d = L.duels.find(x => x.id === id);
        if (!d || !d.a.me || d.st !== 'open' || d.game === 'snake') return { error: 'gone' };
        d.st = 'cancel'; d.until = null;
        if (d.tok) { MV.settle(d.tok, d.tok.amt, 1); delete d.tok; keep(); }
        emit(d); return { ok: true };
      },
      pick: async (id, v) => {
        const d = L.duels.find(x => x.id === id);
        if (d && d.game === 'comet') {
          if (d.st !== 'live') return { error: 'wait' };
          const sd = d.a.me ? 0 : d.b && d.b.me ? 1 : -1;
          if (sd < 0) return { error: 'seat' };
          if (d.pub.tn !== sd) return { error: 'wait' };
          if (!(v >= 0 && v < 25) || d.pub.g[1 - sd][v] >= 0) return { error: 'twice' };
          cmStep(d, sd, v);
          return { ok: true, d: pub(d) };
        }
        if (d && d.game === 'four') {
          if (d.st !== 'live') return { error: 'wait' };
          const sd = d.a.me ? 0 : d.b && d.b.me ? 1 : -1;
          if (sd < 0) return { error: 'seat' };
          if (d.pub.tn !== sd) return { error: 'wait' };
          if (M.fourDrop(d.pub.b, v) < 0) return { error: 'twice' };
          fwStep(d, sd, v);
          return { ok: true, d: pub(d) };
        }
        if (d && d.game === 'duel21') {
          if (d.st !== 'live') return { error: 'wait' };
          const sd = d.a.me ? 0 : d.b && d.b.me ? 1 : -1;
          if (sd < 0) return { error: 'seat' };
          if (d.pub.tn !== sd) return { error: 'wait' };
          if (v !== 0 && v !== 1) return { error: 'bad' };
          bjStep(d, sd, v);
          return { ok: true, d: pub(d) };
        }
        if (d && d.game === 'minesduel') {
          if (d.st !== 'live') return { error: 'wait' };
          const sd = d.a.me ? 0 : d.b && d.b.me ? 1 : -1;
          if (sd < 0) return { error: 'seat' };
          if (d.pub.tn !== sd) return { error: 'wait' };
          if (!(v >= 0 && v <= 24) || d.pub.o.some(x => x[0] === v)) return { error: 'twice' };
          mdStep(d, sd, v);
          return { ok: true, d: pub(d) };
        }
        if (!d || d.st !== 'live' || d.pub.ph !== 'pick') return { error: 'wait' };
        const side = d.a.me ? 'pa' : 'pb';
        if (d.sec[side] != null) return { error: 'twice' };
        d.sec[side] = v; d.pub['w' + side] = true;
        rpsRound(d);
        return { ok: true, d: pub(d) };
      },
      score: async (id, inputs) => {
        const d = L.duels.find(x => x.id === id);
        if (!d || !['play_a', 'play_b'].includes(d.st)) return { error: 'gone' };
        const sc = M.snakeRun(d.sec.seed, inputs);
        if (d.st === 'play_a') { d.pub.as = sc; d.st = 'open'; d.until = now() + 2000 + MV.rnd() * 3000; emit(d); }
        else { d.pub.bs = sc; resolve(d); }
        return { ok: true, d: pub(d) };
      },
      on: f => { L.subs.add(f); return () => L.subs.delete(f); },
      claim: async id => { claim(L.duels.find(x => x.id === id)); },
      boot: () => {
        (MV.save.dl || []).forEach(x => x && x.due ? MV.settle(x.tok, x.due.pay, x.due.m, x.due.f) : MV.settle(x, x.amt, 1));
        MV.save.dl = []; MV.persist();
      }
    };
    return API;
  })();

  const Online = (() => {
    const N = MV.Net, B = MV.B;
    const subs = new Set(); let off = null;
    const ensure = () => {
      if (off) return;
      off = N.sub('duels', (ev, p) => {
        if (ev === 'd') (p.d || []).forEach(d => subs.forEach(f => f(d)));
        if (ev === 'joined' || ev === 'lost') subs.forEach(f => f(null, ev));
      });
    };
    return {
      list: g => B.rpc('mv_duel_list', { p_game: g }),
      get: id => N.rpc('mv_duel_get', { p_id: id }),
      create: (g, amt, p, bot) => B.rpc('mv_duel_new', { p_game: g, p_amt: amt, p_p: p, p_bot: bot }),
      join: id => B.rpc('mv_duel_join', { p_id: id }),
      cancel: id => B.rpc('mv_duel_cancel', { p_id: id }),
      pick: (id, v) => N.rpc('mv_duel_pick', { p_id: id, p_v: v }),
      score: async (id, inputs) => { const j = await N.fn({ action: 'snake', id, inputs }); return j && j.r ? j.r : j || { error: 'offline' }; },
      on: f => { ensure(); subs.add(f); return () => { subs.delete(f); if (!subs.size && off) { off(); off = null; } }; }
    };
  })();

  D.api = () => MV.mode === 'multi' ? Online : Local;
  D.boot = () => { if (MV.mode === 'solo') Local.boot(); };
  D.isMe = s => !!s && (MV.mode === 'multi' ? !!s.u && s.u === (MV.Net.user() || {}).id : !!s.me);
  D.side = d => D.isMe(d.a) ? 'a' : d.b && D.isMe(d.b) ? 'b' : null;
  D.nm = s => !s ? '' : s.bot ? MV.botName(s.n) : D.isMe(s) ? t('you') : s.n;
  D.av = (s, cls = '') => {
    if (!s) return `<span class="dl-av empty ${cls}">?</span>`;
    if (s.bot) return `<span class="dl-av bot ${cls}">${MV.icon('bot')}</span>`;
    if (D.isMe(s) && MV.mode === 'multi') return MV.Gate.avatar('dl-av ' + cls);
    if (D.isMe(s)) return `<span class="dl-av me ${cls}">${MV.icon('user')}</span>`;
    return `<span class="dl-av ${cls}" style="background:${MV.UI.avCol(s.n)}">${MV.UI.esc(s.n[0].toUpperCase())}</span>`;
  };
  D.who = s => s && s.bot ? `<span class="botn">${MV.icon('bot')}${MV.UI.esc(MV.botName(s.n))}</span>` : `<span class="pn ${D.isMe(s) ? 'me' : ''}">${MV.UI.esc(D.nm(s))}</span>`;

  return D;
})();
