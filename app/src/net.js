MV.Net = (() => {
  const BASE = 'https://hkveaniqidjcsnoobfkj.supabase.co', KEY = 'sb_publishable_oalk24hHGApcc-vmEls2qg_RqQKKkzl';
  const AK = 'moonvault.session', BK = 'moonvault.back';
  const get = MV.ls.get, put = MV.ls.put;
  const jwt = tk => { try { return JSON.parse(decodeURIComponent(escape(atob(tk.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } };
  const N = { name: null, skew: 0 };

  N.user = () => { const a = get(AK); return a && a.user; };
  N.now = () => Date.now() + N.skew;
  N.clock = (srv, t0) => { if (!srv) return; const t1 = Date.now(); N.skew = srv - (t0 + t1) / 2; };

  N.signIn = () => {
    try { sessionStorage.setItem(BK, location.hash || '#/'); } catch (e) { }
    location.href = `${BASE}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}`;
  };
  N.catch = () => {
    const h = location.hash;
    if (!/access_token=|error_description=/.test(h)) return '';
    const p = new URLSearchParams(h.slice(1));
    let back = '#/'; try { back = sessionStorage.getItem(BK) || '#/'; sessionStorage.removeItem(BK); } catch (e) { }
    history.replaceState(null, '', location.pathname + location.search + back);
    const tk = p.get('access_token');
    if (!tk) { MV.log('warn', 'auth ' + p.get('error_description')); return 'err'; }
    N.keep({ access_token: tk, refresh_token: p.get('refresh_token'), expires_in: +p.get('expires_in') || 3600 });
    return 'in';
  };
  N.keep = j => {
    const c = jwt(j.access_token), m = c.user_metadata || {};
    put(AK, { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000, user: { id: c.sub, name: m.full_name || m.name || '', pic: m.avatar_url || m.picture || '' } });
  };

  let refreshing = null;
  const token = async force => {
    const a = get(AK);
    if (!a) return null;
    if (!force && Date.now() < a.expires_at - 60000) return a.access_token;
    if (!refreshing) refreshing = (async () => {
      try {
        const r = await fetch(`${BASE}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: a.refresh_token }) });
        if (r.status === 400 || r.status === 401) { put(AK, null); return null; }
        if (!r.ok) return a.access_token;
        N.keep(await r.json());
        const tk = get(AK).access_token;
        RT.auth(tk);
        return tk;
      } catch (e) { return a.access_token; }
    })().finally(() => { refreshing = null; });
    return refreshing;
  };
  N.token = token;

  const post = async (url, body, auth, again) => {
    const h = { apikey: KEY, 'Content-Type': 'application/json' };
    if (auth) { const tk = await token(); if (!tk) return { error: 'auth' }; h.Authorization = 'Bearer ' + tk; }
    let r;
    const ab = new AbortController(), tm = setTimeout(() => ab.abort(), 20000);
    try { r = await fetch(url, { method: 'POST', headers: h, body: JSON.stringify(body || {}), signal: ab.signal }); }
    catch (e) { return { error: 'offline' }; }
    finally { clearTimeout(tm); }
    if (r.status === 401) { if (auth && !again && await token(true)) return post(url, body, auth, true); return { error: 'auth' }; }
    let j = null; try { j = await r.json(); } catch (e) { }
    if (j == null) return r.ok ? null : { error: 'offline' };
    if (!r.ok && (typeof j !== 'object' || !j.error)) return { error: r.status >= 500 ? 'offline' : 'bad' };
    return j;
  };
  N.fn = body => post(`${BASE}/functions/v1/mv`, Object.assign({ api: MV.E.API }, body), true);
  N.rpc = (fn, args) => post(`${BASE}/rest/v1/rpc/${fn}`, args, true);
  N.pub = (fn, args) => post(`${BASE}/rest/v1/rpc/${fn}`, args, false);
  N.room = async room => { const t0 = Date.now(), j = await N.rpc('mv_room', { p_room: room }); if (j && j.now) N.clock(j.now, t0); return j; };

  N.signOut = async () => {
    const a = get(AK);
    put(AK, null);
    if (a) try { await fetch(`${BASE}/auth/v1/logout`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + a.access_token } }); } catch (e) { }
  };

  const RT = { ws: null, open: false, topics: {}, ref: 0, hb: 0, tries: 0, idle: 0 };
  const send = m => { if (RT.ws && RT.ws.readyState === 1) RT.ws.send(JSON.stringify(m)); };
  const join = async tp => {
    const tk = await token();
    const h = RT.topics[tp]; if (!h || !tk) return;
    h.ref = String(++RT.ref);
    send({ topic: 'realtime:' + tp, event: 'phx_join', payload: { config: { broadcast: { self: false, ack: false }, presence: { key: '' }, private: true }, access_token: tk }, ref: h.ref, join_ref: h.ref });
  };
  const connect = () => {
    if (RT.ws) return;
    clearTimeout(RT.idle);
    const ws = RT.ws = new WebSocket(`${BASE.replace('https', 'wss')}/realtime/v1/websocket?apikey=${KEY}&vsn=1.0.0`);
    ws.onopen = () => { RT.open = true; RT.tries = 0; Object.keys(RT.topics).forEach(join); RT.hb = setInterval(() => send({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(++RT.ref) }), 25000); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      const tp = String(m.topic || '').replace(/^realtime:/, ''), h = RT.topics[tp];
      if (!h) return;
      if (m.event === 'broadcast' && m.payload) h.on(m.payload.event, m.payload.payload);
      else if (m.event === 'phx_reply' && m.ref === h.ref) h.on(m.payload && m.payload.status === 'ok' ? 'joined' : 'denied', m.payload);
      else if (m.event === 'phx_error' || m.event === 'phx_close') setTimeout(() => { if (RT.topics[tp] && RT.open) join(tp); }, 2000);
    };
    ws.onclose = () => {
      clearInterval(RT.hb); RT.ws = null; RT.open = false;
      if (Object.keys(RT.topics).length) { RT.tries++; setTimeout(connect, Math.min(15000, 1000 * RT.tries)); Object.values(RT.topics).forEach(h => h.on('lost')); }
    };
  };
  RT.auth = tk => { if (!RT.open) return; Object.keys(RT.topics).forEach(tp => send({ topic: 'realtime:' + tp, event: 'access_token', payload: { access_token: tk }, ref: String(++RT.ref) })); };
  N.sub = (tp, on) => {
    RT.topics[tp] = { on, ref: '' };
    if (RT.open) join(tp); else connect();
    return () => {
      if (!RT.topics[tp]) return;
      delete RT.topics[tp];
      send({ topic: 'realtime:' + tp, event: 'phx_leave', payload: {}, ref: String(++RT.ref) });
      if (!Object.keys(RT.topics).length) RT.idle = setTimeout(() => { if (!Object.keys(RT.topics).length && RT.ws) RT.ws.close(); }, 20000);
    };
  };
  N.cast = (tp, ev, payload) => { if (RT.topics[tp]) send({ topic: 'realtime:' + tp, event: 'broadcast', payload: { type: 'broadcast', event: ev, payload }, ref: String(++RT.ref) }); };
  N.live = () => RT.open;
  return N;
})();
