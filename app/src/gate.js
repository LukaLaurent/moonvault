MV.Gate = (() => {
  const G = {}, t = MV.t, UI = MV.UI, N = MV.Net;
  G.glogo = '<svg class="glogo" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  G.valid = n => /^[A-Za-z0-9_ .-]{3,16}$/.test(n) && !/^bot/i.test(n);

  G.setMode = m => { MV.Store.write(); MV.ls.put('moonvault.mode', m); location.hash = '#/'; location.reload(); };
  G.online = () => { if (N.user()) return G.setMode('multi'); MV.ls.put('moonvault.mode', 'multi'); N.signIn(); };

  G.show = closable => {
    const old = UI.$('.gate'); if (old) old.remove();
    const li = k => `<li>${MV.icon('check')}${t(k)}</li>`;
    const el = UI.h(`<div class="gate" role="dialog" aria-modal="true"><div class="gate-in">
      ${closable ? `<button class="ibtn gate-x" data-gx aria-label="${t('close')}">${MV.icon('close')}</button>` : ''}
      <div class="gate-h"><img src="assets/icon.svg" alt=""><div class="boot-name">Moon<b>Vault</b></div><p class="mut">${t('gate.sub')}</p></div>
      <div class="gate-grid">
        <div class="gate-c on"><div class="gc-i">${MV.icon('globe')}</div><span class="gc-k">${t('gate.rec')}</span><h3>${t('gate.on')}</h3><ul>${li('gate.on1')}${li('gate.on2')}${li('gate.on3')}${li('gate.on4')}</ul><button class="gbtn" data-gm="multi">${G.glogo}<span>${t('acc.google')}</span></button></div>
        <div class="gate-c"><div class="gc-i">${MV.icon('device')}</div><span class="gc-k mut">${t('gate.off')}</span><h3>${t('gate.solo')}</h3><ul>${li('gate.so1')}${li('gate.so2')}${li('gate.so3')}</ul><button class="btn big" data-gm="solo">${MV.icon('user')}${t('gate.soloB')}</button></div>
      </div>
      <p class="gate-f mut">${t('gate.later')}<br>${t('foot.fake')}</p>
    </div></div>`);
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-gm]');
      if (b) { MV.audio.play('click'); if (b.dataset.gm === 'multi') G.online(); else if (MV.mode === 'solo') close(); else G.setMode('solo'); return; }
      if (e.target.closest('[data-gx]') || (closable && e.target === el)) close();
    });
    const close = () => { el.classList.remove('in'); setTimeout(() => el.remove(), 300); };
  };

  let naming = false;
  G.name = edit => {
    if (MV.mode !== 'multi' || naming) return;
    naming = true;
    const box = UI.modal(`<div class="nm-m">${edit ? `<button class="ibtn gp-x" data-close aria-label="${t('close')}">${MV.icon('close')}</button>` : ''}<div class="acc-hero">${MV.icon('podium')}</div><h2>${edit ? t('lb2.rename') : t('nm.t')}</h2><p class="mut">${t('nm.d')}</p><div class="amt"><input class="nmIn" maxlength="16" placeholder="${t('lb2.name')}" value="${edit && N.name ? UI.esc(N.name) : ''}" aria-label="${t('lb2.name')}"></div><small class="nmErr neg"></small><button class="btn pri big nmGo">${t('nm.go')}</button></div>`);
    const m = box.parentElement, inp = UI.$('.nmIn', box), er = UI.$('.nmErr', box), go = UI.$('.nmGo', box);
    if (!edit) m.onclick = null;
    const w = setInterval(() => { if (!m.classList.contains('on') || !box.isConnected) { clearInterval(w); naming = false; } }, 400);
    setTimeout(() => inp.focus(), 60);
    const send = async () => {
      const v = inp.value.trim();
      if (!G.valid(v)) { er.textContent = /^bot/i.test(v) ? t('nm.bot') : t('lb2.bad'); MV.audio.play('err'); return; }
      go.disabled = true; er.textContent = '';
      let j = await N.rpc('mv_set_name', { p_name: v });
      if (j && j.error === 'none') { await MV.B.load(); j = await N.rpc('mv_set_name', { p_name: v }); }
      go.disabled = false;
      if (!j || j.error) { er.textContent = t('lb2.e.' + ((j && j.error) || 'net')); MV.audio.play('err'); return; }
      N.name = j.name; MV.emit('name');
      UI.closeModal(); naming = false;
      MV.audio.play('coin'); UI.toast(t('nm.ok', { n: UI.esc(j.name) }), t('nm.okD'), 'good', 'podium', 3500);
      MV.B.sync();
    };
    go.onclick = send;
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
  };

  G.avatar = (cls = '') => {
    const u = N.user() || {}, ini = UI.esc(((N.name || u.name || '?').trim()[0] || '?').toUpperCase());
    return `<span class="av ${cls}">${u.pic ? `<img src="${UI.esc(u.pic)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}<b>${ini}</b></span>`;
  };
  G.chip = () => {
    if (MV.mode === 'multi') return `<button class="achip" data-act="acc" aria-label="${t('acc.title')}">${G.avatar()}<i class="adot"></i></button>`;
    return `<button class="gsign" data-act="gsign" title="${t('gate.on')}">${G.glogo}<span>${t('gate.onS')}</span><i class="gdot"></i></button>`;
  };
  G.panel = () => {
    const u = N.user() || {};
    UI.modal(`<div class="acc-m"><button class="ibtn gp-x" data-close aria-label="${t('close')}">${MV.icon('close')}</button>${G.avatar('big')}<h2>${UI.esc(N.name || t('nm.none'))}</h2><p class="mut">${UI.esc(u.name || '')}</p><div class="acc-st st-on"><i></i><div><b>${t('gate.on')}</b><span>${t('acc.onD')}</span></div></div><div class="acc-acts"><button class="btn" data-ga="name">${MV.icon('edit')}${t('lb2.rename')}</button><button class="btn" data-ga="solo">${MV.icon('device')}${t('gate.toSolo')}</button><button class="btn red" data-ga="out">${MV.icon('logout')}${t('acc.out')}</button></div></div>`);
  };
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-ga]'); if (!b) return;
    MV.audio.play('click');
    const a = b.dataset.ga;
    UI.closeModal();
    if (a === 'name') G.name(true);
    if (a === 'solo') G.setMode('solo');
    if (a === 'out') { await N.signOut(); G.setMode(null); }
  });
  G.expired = () => {
    UI.toast(t('acc.exp'), t('acc.expD'), 'bad', 'cloud', 5000);
    setTimeout(() => { MV.ls.put('moonvault.session', null); G.setMode(null); }, 2200);
  };
  return G;
})();
