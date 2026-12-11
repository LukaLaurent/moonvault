(async () => {
  const UI = MV.UI, t = MV.t, N = MV.Net, B = MV.B;
  const back = await N.catch();
  let mode = MV.ls.get('moonvault.mode');
  if (back === 'in') { mode = 'multi'; MV.ls.put('moonvault.mode', 'multi'); }
  if (mode === 'multi' && !N.user()) mode = null;
  if (mode !== 'multi' && mode !== 'solo') mode = null;
  MV.mode = mode;
  MV.Store.load();
  MV.Duel.boot();
  MV.Rooms.boot();
  document.documentElement.dataset.mode = mode || 'none';
  const mq = matchMedia('(prefers-color-scheme: dark)');
  MV.applyTheme = () => {
    const o = MV.save.opt, th = o.theme === 'system' ? (mq.matches ? 'dark' : 'light') : o.theme;
    document.documentElement.dataset.theme = th; document.documentElement.lang = o.lang;
  };
  mq.addEventListener('change', MV.applyTheme);
  UI.renderFoot = () => { document.getElementById('foot').innerHTML = `${t('foot.fake')}<br><span class="sig">MoonVault ${MV.VERSION}</span>`; };

  MV.on('bal', () => UI.updateBal());
  MV.on('ach', a => {
    if (!a) return;
    MV.audio.play('coin');
    UI.toast(t('ach.toast', { n: t('ach.' + a.id) }), `+${MV.fmt(a.r)}`, '', a.ic, 4500);
    UI.fx.burst(innerWidth - 180, 120, 50, 7);
    UI.renderSide();
  });
  MV.on('vip', i => {
    const T = MV.TIERS[i];
    setTimeout(() => {
      MV.audio.play('lvl'); UI.fx.rain(140);
      UI.modal(`<div class="lvlup">${UI.medal(i, 'medal')}<h2 style="color:${T.col}">${t('tier.' + T.id)}</h2><p>${t('vip.up', { p: +(T.rb * 100).toFixed(1) })}</p><div class="rw" style="justify-content:center"><b class="num" style="font-size:24px;display:flex;align-items:center;gap:8px">${MV.coinSvg()}+${MV.fmt(T.bonus)}</b></div><button class="btn gold big" data-close>${t('vip.nice')}</button></div>`);
      UI.renderTop(); UI.renderSide();
    }, 600);
  });
  let lastNo = 0;
  MV.on('nofunds', () => {
    if (Date.now() - lastNo < 1500) return; lastNo = Date.now();
    UI.toast(t('nf.t'), MV.rewards.canRefill() ? t('nf.refill') : t('nf.d'), 'bad', 'coin', 3000);
  });
  MV.on('mp', () => UI.renderSide());
  MV.on('atlas', () => UI.renderSide());
  MV.on('name', () => { UI.renderTop(); if (UI.route === 'settings' || UI.route === 'board') UI.render(); });
  MV.on('expired', () => MV.Gate.expired());

  MV.applyTheme();
  UI.renderTop(); UI.renderFoot();
  window.addEventListener('hashchange', UI.render);
  UI.render();
  for (let i = 0; i < 14; i++) { const b = MV.botBet(); b.t = Date.now() - (14 - i) * 1800; UI.feed.unshift(b); }
  const botLoop = () => { UI.pushBot(); setTimeout(botLoop, (mode === 'multi' ? 1600 : 700) + Math.random() * 2400); };
  setTimeout(botLoop, 1500);
  setInterval(() => { if (UI.route !== 'settings') UI.renderSide(); UI.updateBal(); }, 15000);
  window.addEventListener('beforeunload', () => MV.Store.write());
  MV.log('info', `start v${MV.VERSION} ${mode}`);
  setTimeout(() => document.getElementById('boot').classList.add('out'), 900);
  setInterval(() => UI.giftPopup(), 60000);

  if (mode === 'solo') { MV.checkAch(); setTimeout(() => UI.giftPopup(), 1500); }
  const open = () => /^(replay\/|bonus-ranking)/.test(decodeURIComponent(location.hash.replace(/^#\/?/, '')));
  const gate = () => { if (!open()) return MV.Gate.show(false); const f = () => { if (open()) return; window.removeEventListener('hashchange', f); MV.Gate.show(false); }; window.addEventListener('hashchange', f); };
  if (!mode) setTimeout(gate, 700);
  MV.Replay.boot(); MV.Bonus.boot();
  if (back === 'err') setTimeout(() => UI.toast(t('acc.fail'), t('acc.failD'), 'bad', 'cloud', 5000), 1200);

  if (mode === 'multi') {
    let since = 0;
    const feed = async () => {
      if (document.hidden) return;
      const L = await N.pub('mv_feed', { p_since: since });
      if (!Array.isArray(L) || !L.length) return;
      const first = !since;
      since = Math.max(since, ...L.map(r => r.id));
      L.slice().reverse().forEach(r => { if (r.name === N.name) return; const row = { name: r.name, g: r.g, a: +r.a, m: +r.m, p: +r.p, t: first ? r.t : Date.now() }; UI.feed.unshift(row); if (!first) MV.emit('feed', row); });
      if (UI.feed.length > 50) UI.feed.length = 50;
      if (first) MV.emit('feed', UI.feed[0]);
    };
    const hello = () => { if (!document.hidden) N.rpc('mv_hello'); };
    const start = async () => {
      const j = await B.load();
      if (j.error) {
        if (j.error === 'auth') return;
        UI.toast(t('net.err'), t('net.errD'), 'bad', 'cloud', 4000);
        setTimeout(start, 15000);
        return;
      }
      UI.renderTop(); UI.renderSide(); if (['', 'vip', 'points', 'stats', 'ach'].includes(UI.route)) UI.render();
      if (!N.name) MV.Gate.name(false);
      else setTimeout(() => UI.giftPopup(), 1200);
      if (back === 'in') { MV.audio.play('win'); UI.toast(t('acc.hi', { n: UI.esc(N.name || (N.user() || {}).name || '') }), t('acc.hiD'), 'good', 'globe', 4500); }
    };
    start();
    feed(); setInterval(feed, 6000);
    hello(); setInterval(hello, 60000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { B.sync(); hello(); } });
  }
})();
