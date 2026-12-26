MV.B = (() => {
  const E = MV.E, B = { pre: 0, hold: 0, open: new Set(), busy: 0 };
  let chain = Promise.resolve();
  const q = f => { const p = chain.then(f, f); chain = p.catch(() => { }); return p; };
  const multi = () => MV.mode === 'multi';
  const bonus = ev => (ev || []).reduce((a, e) => a + (e.t === 'ach' ? e.r : e.t === 'vip' ? E.TIERS[e.i].bonus : e.t === 'evm' ? e.c || 0 : 0), 0);

  B.merge = srv => {
    if (!srv) return;
    const s = MV.save;
    for (const k in srv) if (k !== 'opt') s[k] = srv[k];
    if (!('wh' in srv)) s.wh = null;
    E.norm(s, Date.now());
    MV.Store.write();
  };

  let lastErr = 0;
  B.fail = code => {
    if (code === 'funds') { MV.emit('nofunds'); MV.audio.play('err'); return; }
    if (code === 'auth') { MV.emit('expired'); return; }
    if (code === 'version') { MV.UI.toast(MV.t('net.ver'), MV.t('net.verD'), 'info', 'refresh', 5000); setTimeout(() => location.reload(), 2500); return; }
    if (code === 'none' || code === 'pick') return;
    if (Date.now() - lastErr < 3000) return; lastErr = Date.now();
    MV.audio.play('err');
    MV.UI.toast(MV.t('net.err'), MV.t('net.errD'), 'bad', 'cloud', 3500);
  };

  const shared = (rows, ev) => {
    if (!rows || !rows.length) return;
    rows.forEach(r => MV.emit('settle', r));
    MV.emit('shared', rows);
    MV.emit('bal');
  };

  const run = (action, body) => {
    if (!multi()) {
      const x = E.ctx(MV.save, { mode: 'solo', rnd: MV.rnd });
      try { const r = E.api(x, action, body || {}); MV.persist(); return Promise.resolve({ r, ev: x.ev }); }
      catch (e) { if (!e.code) throw e; return Promise.resolve({ error: e.code }); }
    }
    B.busy++;
    return q(async () => {
      const j = await MV.Net.fn(Object.assign({ action }, body || {}));
      B.busy--;
      if (!j || typeof j !== 'object') return { error: 'offline' };
      if (j.save) B.merge(j.save);
      if (j.name !== undefined && j.name !== MV.Net.name) { MV.Net.name = j.name; MV.emit('name'); }
      if (j.shared && j.shared.length) shared(j.shared);
      if (!j.error && j.r && j.r.error) j.error = j.r.error;
      return j;
    });
  };

  const held = (j, ms) => {
    const r = j.r, v = (r.pay || 0) + bonus(j.ev);
    if (r.row) B.open.add(r.row.id);
    B.hold += v; MV.emit('bal');
    let fired = false;
    const tm = setTimeout(() => r.done(), ms || 15000);
    r.done = () => {
      if (fired) return; fired = true; clearTimeout(tm);
      B.hold -= v;
      if (r.row) { B.open.delete(r.row.id); MV.emit('settle', r.row); }
      MV.emit('bal'); MV.fire(j.ev);
    };
    return r;
  };
  const instant = j => { MV.emit('bal'); MV.fire(j.ev); return j.r; };

  const funds = amt => { amt = Math.round(+amt); if (!(amt >= 1) || amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return 0; } return amt; };

  B.play = async (game, amt, p, ms) => {
    amt = funds(amt); if (!amt) return null;
    B.pre += amt; MV.emit('bal');
    let j; try { j = await run('play', { game, amt, p }); } finally { B.pre -= amt; }
    if (j.error) { MV.emit('bal'); B.fail(j.error); return null; }
    return held(j, ms);
  };
  B.gift = async id => {
    const j = await run('gift', { id });
    if (j.error) { MV.emit('bal'); if (j.error === 'gone') MV.Bonus.poll(); else B.fail(j.error); return null; }
    return held(j, 420000);
  };
  B.wheel = async () => { const j = await run('wheel', {}); if (j.error) { MV.emit('bal'); B.fail(j.error); return null; } instant(j); return j.r; };
  B.whPlay = async () => {
    const j = await run('whplay', {});
    if (j.error) { MV.emit('bal'); B.fail(j.error); return null; }
    return held(j, 420000);
  };
  B.evt = async k => { const j = await run('evt', { k }); if (j.error) { MV.emit('bal'); B.fail(j.error); return null; } instant(j); MV.emit('cards'); return j.r; };
  B.pack = async k => { const j = await run('pack', { k }); if (j.error) { MV.emit('bal'); MV.emit('cards'); return { error: j.error }; } instant(j); MV.emit('cards'); return j.r; };
  B.card = async id => {
    const j = await run('cdplay', { id });
    if (j.error) { MV.emit('bal'); MV.emit('cards'); if (j.error !== 'gone') B.fail(j.error); return null; }
    return held(j, 420000);
  };
  B.cardSell = async ids => { const j = await run('cdsell', { ids }); MV.emit('cards'); if (j.error) { if (j.error !== 'gone') B.fail(j.error); return 0; } instant(j); return j.r.v; };
  B.push = async (body, amt) => {
    if (amt) { amt = funds(amt); if (!amt) return { error: 'funds' }; B.pre += amt; MV.emit('bal'); }
    let j; try { j = await run('push', body); } finally { if (amt) B.pre -= amt; }
    if (j.error) { MV.emit('bal'); if (j.error !== 'slow') B.fail(j.error); return { error: j.error }; }
    if (j.r.out && j.r.out.tk && j.r.out.tk.length) MV.emit('cards');
    return held(j, 15000);
  };
  B.start = async (game, amt, p) => {
    amt = funds(amt); if (!amt) return null;
    B.pre += amt; MV.emit('bal');
    let j; try { j = await run('start', { game, amt, p }); } finally { B.pre -= amt; }
    if (j.error) { MV.emit('bal'); B.fail(j.error); return null; }
    return instant(j);
  };
  B.act = async (game, p) => {
    const j = await run('act', { game, p });
    if (j.error) { MV.emit('bal'); B.fail(j.error); return { error: j.error }; }
    if (j.r.row) return held(j);
    return instant(j);
  };
  B.live = game => { const L = MV.save.live && MV.save.live[game]; return L ? { amt: L.tok.amt, pub: L.pub } : null; };
  B.claim = async k => { const j = await run('claim', { k }); if (j.error) { B.fail(j.error); return 0; } instant(j); return j.r.v; };
  B.buy = async n => { const j = await run('buy', { n }); if (j.error) { B.fail(j.error); return 0; } instant(j); MV.emit('mp'); return j.r.n; };
  B.free = async () => { const j = await run('free', {}); if (j.error) { if (j.error !== 'slow') B.fail(j.error); return { error: j.error }; } j.r.pay = j.r.v; return held(j, 60000); };
  B.sync = async () => {
    if (!multi()) return null;
    const j = await run('sync');
    if (j.error) { if (j.error === 'auth') B.fail('auth'); return j; }
    MV.emit('bal'); MV.fire(j.ev);
    return j;
  };
  let syncT = 0;
  B.syncSoon = (ms = 1200) => { if (!multi()) return; clearTimeout(syncT); syncT = setTimeout(B.sync, ms); };
  B.load = async () => {
    const j = await run('load');
    if (!j.error) { MV.emit('bal'); MV.fire(j.ev); }
    return j;
  };
  B.rpc = (fn, args) => q(async () => { const j = await MV.Net.rpc(fn, args); if (j && j.bal != null) B.local(j.bal); return j || { error: 'offline' }; });
  B.local = bal => { if (!multi() || bal == null) return; MV.save.bal = +bal; MV.emit('bal'); MV.persist(); };
  return B;
})();
