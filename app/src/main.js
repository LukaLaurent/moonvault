(() => {
  const UI = MV.UI, t = MV.t;
  MV.Store.load();
  const back = MV.Auth.catch();
  const mq = matchMedia('(prefers-color-scheme: dark)');
  MV.applyTheme = () => {
    const o = MV.save.opt, th = o.theme === 'system' ? (mq.matches ? 'dark' : 'light') : o.theme;
    document.documentElement.dataset.theme = th; document.documentElement.lang = o.lang;
  };
  mq.addEventListener('change', MV.applyTheme);
  UI.renderFoot = () => { document.getElementById('foot').innerHTML = `${t('foot.fake')}<br><span class="sig">MoonVault ${MV.VERSION}</span>`; };

  MV.on('bal', () => UI.updateBal());
  MV.on('ach', a => {
    MV.audio.play('coin');
    UI.toast(t('ach.toast', { n: t('ach.' + a.id) }), `+${MV.fmt(a.r)}`, '', a.ic, 4500);
    UI.fx.burst(innerWidth - 180, 120, 50, 7);
    UI.renderSide();
  });
  MV.on('vip', i => {
    const T = MV.TIERS[i];
    setTimeout(() => {
      MV.audio.play('lvl'); UI.fx.rain(140);
      UI.modal(`<div class="lvlup">${UI.medal(i, 'medal')}<h2 style="color:${T.col}">${t('tier.' + T.id)}</h2><p>${t('vip.up', { p: (T.rb * 100).toFixed(2) })}</p><div class="rw" style="justify-content:center"><b class="num" style="font-size:24px;display:flex;align-items:center;gap:8px">${MV.coinSvg()}+${MV.fmt(T.bonus)}</b></div><button class="btn gold big" data-close>${t('vip.nice')}</button></div>`);
      UI.renderTop(); UI.renderSide();
    }, 600);
  });
  let lastNo = 0;
  MV.on('nofunds', () => {
    if (Date.now() - lastNo < 1500) return; lastNo = Date.now();
    UI.toast(t('nf.t'), MV.rewards.canRefill() ? t('nf.refill') : t('nf.d'), 'bad', 'coin', 3000);
  });

  MV.on('mp', () => { MV.Online.soon(); UI.renderSide(); });
  MV.on('auth', () => { const w = document.querySelector('.accw'); if (w) w.innerHTML = MV.Auth.chip(); if (UI.route === 'settings') UI.render(); });
  MV.on('reload', () => { MV.applyTheme(); UI.renderTop(); UI.renderFoot(); UI.render(); UI.renderSide(); MV.checkAch(); if (MV.save.name) MV.Online.soon(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) MV.Auth.flush(true); else MV.Auth.check(); });
  window.addEventListener('online', () => MV.Auth.check());
  window.addEventListener('pagehide', () => MV.Auth.flush(true));
  MV.applyTheme();
  UI.renderTop(); UI.renderFoot();
  window.addEventListener('hashchange', UI.render);
  UI.render();
  for (let i = 0; i < 14; i++) { const b = MV.botBet(); b.t = Date.now() - (14 - i) * 1800; UI.feed.unshift(b); }
  const botLoop = () => { UI.pushBot(); setTimeout(botLoop, 700 + Math.random() * 1800); };
  setTimeout(botLoop, 1500);
  setInterval(() => { if (UI.route !== 'settings') UI.renderSide(); UI.updateBal(); }, 15000);
  window.addEventListener('beforeunload', () => MV.Store.write());
  MV.checkAch();
  MV.log('info', `start v${MV.VERSION}`);
  setTimeout(() => document.getElementById('boot').classList.add('out'), 900);
  setTimeout(() => UI.giftPopup(), 1500);
  setInterval(() => UI.giftPopup(), 60000);
  if (MV.save.name) MV.Online.soon();
  if (back === 'err') setTimeout(() => UI.toast(t('acc.fail'), t('acc.failD'), 'bad', 'cloud', 5000), 1200);
  if (MV.Auth.user()) MV.Auth.start(back === 'in');
  setInterval(() => { if (MV.Auth.user() && MV.Auth.state === 'err') MV.Auth.check(); }, 60000);
})();
