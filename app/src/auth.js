MV.Auth = (() => {
  const BASE = 'https://xjkisshnqdxwutppncgr.supabase.co', KEY = 'sb_publishable_qit--2VxWqyn__04FTHuFg_u7qnCYbx';
  const AK = 'moonvault.auth', MK = 'moonvault.mockcloud', BK = 'moonvault.back';
  const get = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const put = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const mock = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]mock\b/.test(location.search);
  const jwt = tk => { try { return JSON.parse(decodeURIComponent(escape(atob(tk.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))))); } catch (e) { return {}; } };
  const A = { state: 'off', at: 0, mock };
  let ready = false, timer = 0, busy = null;
  const set = st => { A.state = st; MV.emit('auth', st); };
  A.user = () => { const a = get(AK); return a && a.user; };
  A.ready = () => ready;

  A.signIn = () => {
    if (mock) { put(AK, { access_token: 'mock', expires_at: 9e15, user: { id: 'mock', email: 'player@example.com', name: 'Test Player', pic: '' } }); A.start(true); return; }
    try { sessionStorage.setItem(BK, location.hash || '#/'); } catch (e) { }
    location.href = `${BASE}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}`;
  };

  A.catch = () => {
    const h = location.hash;
    if (!/access_token=|error_description=/.test(h)) return '';
    const p = new URLSearchParams(h.slice(1));
    let back = '#/'; try { back = sessionStorage.getItem(BK) || '#/'; sessionStorage.removeItem(BK); } catch (e) { }
    history.replaceState(null, '', location.pathname + location.search + back);
    const tk = p.get('access_token');
    if (!tk) { MV.log('warn', 'auth ' + p.get('error_description')); return 'err'; }
    const j = jwt(tk), m = j.user_metadata || {};
    put(AK, { access_token: tk, refresh_token: p.get('refresh_token'), expires_at: Date.now() + (+p.get('expires_in') || 3600) * 1000, user: { id: j.sub, email: j.email || m.email || '', name: m.full_name || m.name || '', pic: m.avatar_url || m.picture || '' } });
    return 'in';
  };

  const token = async () => {
    const a = get(AK);
    if (!a) return null;
    if (mock || Date.now() < a.expires_at - 60000) return a.access_token;
    try {
      const r = await fetch(`${BASE}/auth/v1/token?grant_type=refresh_token`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: a.refresh_token }) });
      if (r.status === 400 || r.status === 401) { put(AK, null); return null; }
      if (!r.ok) return a.access_token;
      const j = await r.json();
      put(AK, Object.assign({}, a, { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: Date.now() + j.expires_in * 1000 }));
      return j.access_token;
    } catch (e) { return a.access_token; }
  };
  const rest = async (path, opt = {}) => {
    const tk = await token();
    if (!tk) throw new Error('auth');
    const r = await fetch(`${BASE}/rest/v1/${path}`, Object.assign({}, opt, { headers: Object.assign({ apikey: KEY, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, opt.headers || {}) }));
    if (r.status === 401) { put(AK, null); throw new Error('auth'); }
    if (!r.ok) throw new Error('http ' + r.status);
    return r;
  };
  const pull = async () => {
    if (mock) return get(MK);
    const j = await (await rest('mv_saves?select=data')).json();
    return j[0] ? j[0].data : null;
  };
  const push = async keepalive => {
    const d = JSON.parse(JSON.stringify(MV.save));
    if (mock) { put(MK, d); }
    else await rest('mv_saves?on_conflict=user_id', { method: 'POST', keepalive: !!keepalive, headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: JSON.stringify({ user_id: A.user().id, data: d, updated_at: new Date().toISOString() }) });
    A.at = Date.now();
  };
  const adopt = c => {
    c.opt = MV.save.opt;
    localStorage.setItem(MV.Store.key, JSON.stringify(c));
    MV.Store.load(); MV.emit('reload');
  };
  const played = s => s.st.bets > 0 || s.mpTot > 0;
  const fail = e => {
    MV.log('warn', 'cloud ' + e.message);
    if (e.message === 'auth') { ready = false; set('off'); MV.UI.toast(MV.t('acc.exp'), MV.t('acc.expD'), 'bad', 'cloud', 5000); }
    else set('err');
  };

  A.start = async fresh => {
    if (!A.user() || busy) return busy;
    busy = (async () => {
      set('sync');
      try {
        const c = await pull(), s = MV.save;
        if (!c) await push();
        else if (c.key === s.key) { if ((c.ts || 0) > (s.ts || 0)) adopt(c); else if ((s.ts || 0) > (c.ts || 0)) await push(); else A.at = Date.now(); }
        else if (!played(s)) adopt(c);
        else {
          set('ask');
          const pick = await A.ask(c);
          if (pick === 'skip') { put(AK, null); ready = false; set('off'); MV.UI.toast(MV.t('acc.cancel'), MV.t('acc.cancelD'), '', 'cloud', 4000); return; }
          if (pick === 'cloud') adopt(c); else await push();
        }
        ready = true; set('on');
        if (fresh) { MV.audio.play('win'); MV.UI.toast(MV.t('acc.hi', { n: A.user().name || A.user().email }), MV.t('acc.hiD'), 'good', 'cloud', 4500); }
      } catch (e) { fail(e); }
    })().finally(() => { busy = null; });
    return busy;
  };

  A.dirty = () => {
    if (!ready || !A.user()) return;
    clearTimeout(timer);
    timer = setTimeout(A.flush, 4000);
  };
  A.flush = async keepalive => {
    clearTimeout(timer);
    if (!ready || !A.user()) return;
    if (!keepalive) set('sync');
    try { await push(keepalive); set('on'); } catch (e) { fail(e); }
  };
  A.check = async () => {
    if (!A.user()) return;
    if (!ready) return A.start();
    try {
      const c = await pull(), s = MV.save;
      if (c && c.key === s.key && (c.ts || 0) > (s.ts || 0)) { adopt(c); A.at = Date.now(); }
    } catch (e) { fail(e); }
  };
  A.signOut = async () => {
    await A.flush();
    const a = get(AK);
    put(AK, null); ready = false; set('off');
    if (a && !mock) try { await fetch(`${BASE}/auth/v1/logout`, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + a.access_token } }); } catch (e) { }
    MV.UI.toast(MV.t('acc.outT'), MV.t('acc.outD'), '', 'cloud', 4000);
  };

  A.ask = c => new Promise(res => {
    const UI = MV.UI, t = MV.t;
    const card = (s, who, pick, ic) => `<div class="sv-card"><div class="sv-h">${MV.icon(ic)}<b>${t(who)}</b></div><div class="sv-bal">${MV.coinSvg()}<span class="num">${MV.fmt(s.bal)}</span></div><div class="sv-st"><span>${UI.medal(s.vip || 0)}${t('tier.' + MV.TIERS[s.vip || 0].id)}</span><span>${MV.mpIcon()}<b class="num">${MV.fmtMp(s.mp || 0)}</b></span><span class="mut">${t('acc.bets', { n: (s.st && s.st.bets || 0).toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US') })}</span></div><button class="btn ${pick === 'cloud' ? 'gold' : 'vio'} big" data-pick="${pick}">${t('acc.keep')}</button></div>`;
    const box = UI.modal(`<div class="sv-ask"><div class="sv-ic">${MV.icon('cloud')}</div><h2>${t('acc.ask')}</h2><p class="mut">${t('acc.askD')}</p><div class="sv-grid">${card(c, 'acc.cloud', 'cloud', 'cloud')}${card(MV.save, 'acc.local', 'local', 'device')}</div></div>`);
    const m = box.parentElement;
    let done = false;
    const end = v => { if (done) return; done = true; clearInterval(w); UI.closeModal(); res(v); };
    m.onclick = e => { const b = e.target.closest('[data-pick]'); if (b) end(b.dataset.pick); };
    const w = setInterval(() => { if (!m.classList.contains('on')) end('skip'); }, 400);
  });

  A.glogo = '<svg class="glogo" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  A.avatar = (cls = '') => {
    const u = A.user() || {}, ini = UIinit(u);
    return `<span class="av ${cls}">${u.pic ? `<img src="${MV.UI.esc(u.pic)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<b>${ini}</b></span>`;
  };
  const UIinit = u => MV.UI.esc(((u.name || u.email || '?').trim()[0] || '?').toUpperCase());
  A.chip = () => {
    const t = MV.t;
    if (!A.user()) return `<button class="gsign" data-act="gsign" title="${t('acc.why')}">${A.glogo}<span>${t('acc.in')}</span><i class="gdot"></i></button>`;
    return `<button class="achip st-${A.state}" data-act="acc" aria-label="${t('acc.title')}">${A.avatar()}<i class="adot"></i></button>`;
  };
  A.since = () => {
    const s = Math.floor((Date.now() - A.at) / 1000);
    if (!A.at) return '';
    if (s < 45) return MV.t('acc.now');
    if (s < 3600) return MV.t('acc.min', { n: Math.max(1, Math.round(s / 60)) });
    return MV.t('acc.hr', { n: Math.round(s / 3600) });
  };
  A.panel = () => {
    const UI = MV.UI, t = MV.t, u = A.user();
    if (!u) {
      UI.modal(`<div class="acc-m"><div class="acc-hero">${MV.icon('cloud')}</div><h2>${t('acc.save')}</h2><p class="mut">${t('acc.why')}</p><ul class="acc-l"><li>${MV.icon('check')}${t('acc.p1')}</li><li>${MV.icon('check')}${t('acc.p2')}</li><li>${MV.icon('check')}${t('acc.p3')}</li></ul><button class="gbtn" data-act="gsign">${A.glogo}<span>${t('acc.google')}</span></button><small class="mut">${t('acc.opt')}</small></div>`);
      return;
    }
    const st = () => A.state === 'sync' ? t('acc.sync') : A.state === 'err' ? t('acc.err') : t('acc.last', { t: A.since() || t('acc.now') });
    UI.modal(`<div class="acc-m">${A.avatar('big')}<h2>${UI.esc(u.name || t('acc.title'))}</h2><p class="mut">${UI.esc(u.email || '')}</p><div class="acc-st st-${A.state}"><i></i><div><b>${t('acc.on')}</b><span class="accS">${st()}</span></div></div><div class="row2"><button class="btn" data-acc="save">${MV.icon('cloud')}${t('acc.saveB')}</button><button class="btn red" data-acc="out">${MV.icon('logout')}${t('acc.out')}</button></div></div>`);
    clearInterval(UI.modalT);
    UI.modalT = setInterval(() => { const e = document.querySelector('.accS'); if (e) e.textContent = st(); const b = document.querySelector('.acc-st'); if (b) b.className = 'acc-st st-' + A.state; }, 1000);
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-acc]'); if (!b) return;
    if (b.dataset.acc === 'save') { b.disabled = true; await A.flush(); b.disabled = false; }
    if (b.dataset.acc === 'out') { MV.UI.closeModal(); await A.signOut(); }
  });
  return A;
})();
