MV.Online = (() => {
  const URL = 'https://xjkisshnqdxwutppncgr.supabase.co/rest/v1/rpc/';
  const KEY = 'sb_publishable_qit--2VxWqyn__04FTHuFg_u7qnCYbx';
  const call = async (fn, body) => {
    const r = await fetch(URL + fn, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) throw new Error('http ' + r.status);
    return r.json();
  };
  let timer = 0, last = null;
  const O = {
    me: null,
    validName: n => /^[A-Za-z0-9_ .-]{3,16}$/.test((n || '').trim()),
    async sync(name) {
      const s = MV.save, nm = (name || s.name || '').trim();
      if (!O.validName(nm)) return { error: 'name' };
      try {
        const r = await call('mv_sync', { p_key: s.key, p_name: nm, p_points: s.mpTot, p_vip: s.vip });
        if (!r.error) { O.me = r; if (s.name !== r.name) { s.name = r.name; MV.persist(); } MV.flag('board', 1); MV.checkAch(); MV.emit('online', r); }
        return r;
      } catch (e) { MV.log('warn', 'sync ' + e.message); return { error: 'net' }; }
    },
    soon() { if (!MV.save.name) return; clearTimeout(timer); timer = setTimeout(() => O.sync(), 2500); },
    async top() {
      try { last = await call('mv_top', { p_limit: 50 }); return last; }
      catch (e) { MV.log('warn', 'top ' + e.message); return last; }
    }
  };
  return O;
})();
