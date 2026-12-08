MV.Net = (() => {
  const CLIENT = '772853634340-1chtqhdl05jo9sdchu41nldnjcntsnhq.apps.googleusercontent.com';
  const AK = 'moonvault.session', BK = 'moonvault.back', LK = 'moonvault.login';
  const get = MV.ls.get, put = MV.ls.put;
  const rand = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
  const N = { name: null, skew: 0 };

  N.user = () => { const a = get(AK); return a && a.v === 2 ? a.user : null; };
  N.now = () => Date.now() + N.skew;
  N.clock = (srv, t0) => { if (!srv) return; const t1 = Date.now(); N.skew = srv - (t0 + t1) / 2; };

  N.signIn = () => {
    try { sessionStorage.setItem(BK, location.hash || '#/'); } catch (e) { }
    const w = { nonce: rand(), state: rand() };
    put(LK, w);
    location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: CLIENT, redirect_uri: location.origin + '/', response_type: 'id_token', scope: 'openid profile', prompt: 'select_account', nonce: w.nonce, state: w.state });
  };
  N.catch = async () => {
    const h = location.hash;
    if (!/(^#|&)(id_token|error)=/.test(h)) return '';
    const p = new URLSearchParams(h.slice(1)), w = get(LK) || {};
    put(LK, null);
    let back = '#/'; try { back = sessionStorage.getItem(BK) || '#/'; sessionStorage.removeItem(BK); } catch (e) { }
    history.replaceState(null, '', location.pathname + location.search + back);
    if (!p.get('id_token') || !w.state || p.get('state') !== w.state) { MV.log('warn', 'auth ' + (p.get('error') || 'state')); return 'err'; }
    const j = await post('login', { credential: p.get('id_token'), nonce: w.nonce });
    if (!j || !j.id) { MV.log('warn', 'auth ' + (j && j.error)); return 'err'; }
    put(AK, { v: 2, user: { id: j.id, name: j.name || '', pic: j.pic || '' } });
    return 'in';
  };

  const post = async (path, body) => {
    let r;
    const ab = new AbortController(), tm = setTimeout(() => ab.abort(), 20000);
    try { r = await fetch('/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}), signal: ab.signal }); }
    catch (e) { return { error: 'offline' }; }
    finally { clearTimeout(tm); }
    if (r.status === 401) { if (path !== 'login') put(AK, null); return { error: 'auth' }; }
    let j = null; try { j = await r.json(); } catch (e) { }
    if (j == null) return r.ok ? null : { error: 'offline' };
    if (r.status >= 500 || r.status === 429) return { error: 'offline' };
    if (!r.ok && (typeof j !== 'object' || !j.error)) return j.r ? j : { error: 'bad' };
    return j;
  };
  const authed = (path, body) => N.user() ? post(path, body) : Promise.resolve({ error: 'auth' });
  N.call = authed;
  N.open = post;
  N.fn = body => authed('mv', Object.assign({ api: MV.E.API }, body));
  N.rpc = (fn, args) => authed('rpc', { fn, args: args || {} });
  N.pub = (fn, args) => post('rpc', { fn, args: args || {} });
  N.room = async room => { const t0 = Date.now(), j = await N.rpc('mv_room', { p_room: room }); if (j && j.now) N.clock(j.now, t0); return j; };

  N.signOut = async () => { put(AK, null); await post('logout'); };

  const RT = { ws: null, open: false, topics: {}, tries: 0, idle: 0 };
  const send = m => { if (RT.ws && RT.ws.readyState === 1) RT.ws.send(JSON.stringify(m)); };
  const join = tp => send({ a: 'join', t: tp });
  const connect = () => {
    if (RT.ws) return;
    clearTimeout(RT.idle);
    const ws = RT.ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/api/ws');
    ws.onopen = () => { RT.open = true; RT.tries = 0; Object.keys(RT.topics).forEach(join); };
    ws.onmessage = e => {
      let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      const h = RT.topics[m.t];
      if (h) h.on(m.e, m.p);
    };
    ws.onclose = () => {
      RT.ws = null; RT.open = false;
      if (Object.keys(RT.topics).length) { RT.tries++; setTimeout(connect, Math.min(15000, 1000 * RT.tries)); Object.values(RT.topics).forEach(h => h.on('lost')); }
    };
  };
  N.sub = (tp, on) => {
    RT.topics[tp] = { on };
    if (RT.open) join(tp); else connect();
    return () => {
      if (!RT.topics[tp]) return;
      delete RT.topics[tp];
      send({ a: 'leave', t: tp });
      if (!Object.keys(RT.topics).length) RT.idle = setTimeout(() => { if (!Object.keys(RT.topics).length && RT.ws) RT.ws.close(); }, 20000);
    };
  };
  N.cast = (tp, ev, payload) => { if (RT.topics[tp]) send({ a: 'cast', t: tp, e: ev, p: payload }); };
  N.live = () => RT.open;
  return N;
})();
