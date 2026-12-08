(() => {
  const UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$, N = MV.Net, P = MV.Pages;
  MV.admin = false;
  let banEl = null;

  const ago = ms => { const m = Math.floor(ms / 60000); return m < 1 ? t('adm.now') : m < 60 ? t('adm.min', { n: m }) : m < 1440 ? t('adm.hr', { n: Math.floor(m / 60) }) : t('adm.day', { n: Math.floor(m / 1440) }); };
  const until = (ms, forever) => forever ? t('adm.forever') : UI.dur(Math.max(0, ms - N.now()));

  const banShow = j => {
    const html = `<div class="ban-box"><img src="assets/nova-icon.svg" alt=""><h2>${t(j.forever ? 'ban.t2' : 'ban.t')}</h2><p class="mut">${j.forever ? t('ban.d2') : t('ban.d', { n: `<b class="num ban-left">${until(j.ban)}</b>` })}</p>${j.why ? `<div class="ban-why"><small class="mut">${t('ban.why')}</small><b>${UI.esc(j.why)}</b></div>` : ''}<div class="ban-b"><button class="btn" data-ban="solo">${MV.icon('device')}${t('ban.solo')}</button><button class="btn" data-ban="out">${MV.icon('logout')}${t('acc.out')}</button></div></div>`;
    if (!banEl) {
      banEl = UI.h(`<div class="ban-ov" role="dialog" aria-modal="true"></div>`);
      document.body.appendChild(banEl);
      banEl.addEventListener('click', async e => {
        const b = e.target.closest('[data-ban]'); if (!b) return;
        if (b.dataset.ban === 'solo') MV.Gate.setMode('solo');
        else { await N.signOut(); MV.Gate.setMode(null); }
      });
      banEl._iv = setInterval(() => { const l = $('.ban-left', banEl); if (!l) return; const left = banEl._until - N.now(); l.textContent = UI.dur(Math.max(0, left)); if (left <= 0) me(); }, 1000);
    }
    banEl._until = j.ban;
    banEl.innerHTML = html;
  };
  const banHide = () => { if (!banEl) return; clearInterval(banEl._iv); banEl.remove(); banEl = null; };

  const me = async () => {
    if (MV.mode !== 'multi' || document.hidden) return;
    const j = await N.rpc('mv_me');
    if (!j || j.error) return;
    if (!!j.admin !== MV.admin) { MV.admin = !!j.admin; UI.renderSide(); }
    if (j.ban) banShow(j); else banHide();
    if (j.notice && !j.ban) UI.vaultBack(j.notice);
    if (j.gift) {
      MV.B.sync();
      if (j.gift > 0) { MV.audio.play('win'); UI.toast(t('adm.gotT'), t('adm.gotD', { n: MV.fmt(j.gift) }), 'good', 'gift', 6000); UI.fx.rain(80); }
    }
  };
  MV.me = me;
  if (MV.mode === 'multi') {
    setTimeout(me, 1500); setInterval(me, 30000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) me(); });
  }

  P.admin = box => {
    if (!MV.admin) { box.innerHTML = `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('adm.no')}</div>`; return; }
    let data = null, q = '', f = 'all', qT = 0, alive = true;
    box.innerHTML = `<div class="adm">
      <div class="lb-head"><div><h1 class="h1">${t('adm.title')}</h1><p class="sub">${t('adm.sub')}</p></div><div class="adm-top"><button class="btn" data-go="bonus">${MV.icon('gift')}${t('bn.mine')}</button><button class="btn admRef">${MV.icon('refresh')}${t('lb2.refresh')}</button></div></div>
      <div class="adm-stats"></div>
      <div class="adm-bar"><label class="adm-q">${MV.icon('search')}<input type="search" placeholder="${t('adm.search')}" aria-label="${t('adm.search')}"></label><div class="seg adm-f">${['all', 'on', 'ban'].map(k => `<button data-f="${k}" class="${k === f ? 'on' : ''}">${t('adm.f.' + k)}</button>`).join('')}</div></div>
      <div class="adm-list"><div class="empty"><div class="spin"></div></div></div>
    </div>`;
    const list = $('.adm-list', box), stats = $('.adm-stats', box);
    const banned = r => !!r.ban;
    const draw = () => {
      if (!data) return;
      const R = data.rows.filter(r => f === 'all' || (f === 'on' ? r.on : banned(r)));
      stats.innerHTML = [['users', t('adm.online'), data.online, 'mint'], ['user', t('adm.total'), data.total, 'violet'], ['ban', t('adm.banned'), data.rows.filter(banned).length, 'red']].map(([ic, l, v, c]) => `<div class="card adm-st ${c}"><span class="adm-si">${MV.icon(ic)}</span><div><small class="mut">${l}</small><b class="num">${v}</b></div></div>`).join('');
      list.innerHTML = R.length ? R.map(r => {
        const nm = r.name || t('adm.noname'), self = r.admin;
        return `<div class="card adm-row ${r.on ? 'on' : ''} ${banned(r) ? 'is-ban' : ''}" data-uid="${r.uid}">
          <span class="av" style="background:${UI.avCol(nm)}">${UI.esc(nm[0].toUpperCase())}<i class="adm-dot"></i></span>
          <div class="adm-who"><b>${r.name ? UI.esc(r.name) : `<span class="mut">${nm}</span>`}${self ? `<span class="adm-pill boss">${MV.icon('shield')}${t('adm.admin')}</span>` : ''}${banned(r) ? `<span class="adm-pill ban">${MV.icon('ban')}${r.forever ? t('adm.bannedP') : t('adm.susp', { n: until(r.ban) })}</span>` : ''}</b>
            <small class="mut">${r.on ? `<span class="adm-onl">${t('adm.isOn')}</span>` : r.seen ? t('adm.seen', { n: ago(data.now - r.seen) }) : t('adm.never')} · ${t('adm.joined', { n: ago(data.now - r.made) })}</small></div>
          <div class="adm-num"><span class="money">${MV.coinSvg()}<span class="num">${MV.fmtShort(r.bal)}</span></span><span class="adm-vip">${UI.medal(r.vip || 0)}</span></div>
          <div class="adm-act">
            <button class="ibtn" data-a="give" title="${t('adm.give')}" aria-label="${t('adm.give')}">${MV.icon('gift')}</button>
            ${r.name ? `<button class="ibtn" data-a="bonus" title="${t('bn.offer')}" aria-label="${t('bn.offer')}">${MV.icon('slots')}</button>` : ''}
            ${self ? '' : banned(r) ? `<button class="ibtn" data-a="unban" title="${t('adm.unban')}" aria-label="${t('adm.unban')}">${MV.icon('check')}</button>` : `<button class="ibtn" data-a="kick" title="${t('adm.kick')}" aria-label="${t('adm.kick')}">${MV.icon('clock')}</button><button class="ibtn" data-a="ban" title="${t('adm.ban')}" aria-label="${t('adm.ban')}">${MV.icon('ban')}</button>`}
            ${self ? '' : `<button class="ibtn danger" data-a="del" title="${t('adm.del')}" aria-label="${t('adm.del')}">${MV.icon('trash')}</button>`}
          </div></div>`;
      }).join('') : `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('adm.none')}</div>`;
    };
    const load = async () => {
      const j = await N.rpc('mv_adm_list', { p_q: q });
      if (!alive) return;
      if (!j || j.error) { list.innerHTML = `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('lb2.offline')}</div>`; return; }
      data = j; draw();
    };
    const done = (j, ok) => {
      if (!j || j.error) { MV.audio.play('err'); const msg = t('adm.e.' + (j && j.error)); UI.toast(t('adm.fail'), msg.startsWith('adm.e.') ? '' : msg, 'bad', 'info', 3500); return false; }
      MV.audio.play('coin'); UI.toast(ok, '', 'good', 'check', 3000); UI.closeModal(); load(); return true;
    };
    const head = (ic, title, r) => `<div class="mhead">${MV.icon(ic)}<h3>${title}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div><div class="adm-tgt"><span class="av" style="background:${UI.avCol(r.name || '?')}">${UI.esc((r.name || '?')[0].toUpperCase())}</span><b>${UI.esc(r.name || t('adm.noname'))}</b><span class="money">${MV.coinSvg()}<span class="num">${MV.fmt(r.bal)}</span></span></div>`;
    const why = `<label class="adm-in"><small class="mut">${t('adm.why')}</small><input type="text" maxlength="120" class="admWhy" placeholder="${t('adm.whyP')}"></label>`;
    const act = (a, r) => {
      if (a === 'bonus') MV.Bonus.offer({ to: r.name });
      else if (a === 'give') {
        const m = UI.modal(`${head('gift', t('adm.give'), r)}<div class="mbody adm-m"><label class="adm-in"><small class="mut">${t('adm.amt')}</small><input type="number" step="1" class="admAmt num" value="1000" inputmode="numeric"></label><div class="adm-chips">${[100, 1000, 10000, 100000, -1000].map(v => `<button class="chip btn-chip" data-v="${v}">${v > 0 ? '+' : ''}${v.toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US')}</button>`).join('')}</div><small class="mut">${t('adm.giveD')}</small><button class="btn gold big admGo">${MV.icon('gift')}${t('adm.giveB')}</button></div>`, 'adm-modal');
        const inp = $('.admAmt', m);
        m.addEventListener('click', async e => {
          const c = e.target.closest('[data-v]'); if (c) { inp.value = c.dataset.v; return; }
          if (!e.target.closest('.admGo')) return;
          const v = Math.round(parseFloat(inp.value) * 100); if (!v) { inp.focus(); return; }
          e.target.closest('.admGo').disabled = true;
          if (!done(await N.rpc('mv_adm_give', { p_uid: r.uid, p_amt: v }), t('adm.gaveOk', { n: MV.fmt(Math.abs(v)), u: UI.esc(r.name || '') }))) e.target.closest('.admGo').disabled = false;
        });
      } else if (a === 'kick') {
        const D = [[5, '5m'], [15, '15m'], [60, '1h'], [360, '6h'], [1440, '24h'], [10080, '7d']];
        let pick = 60;
        const m = UI.modal(`${head('clock', t('adm.kick'), r)}<div class="mbody adm-m"><small class="mut">${t('adm.kickD')}</small><div class="adm-chips adm-dur">${D.map(([v, l]) => `<button class="chip btn-chip ${v === pick ? 'on' : ''}" data-m="${v}">${t('adm.d.' + l)}</button>`).join('')}</div>${why}<button class="btn pri big admGo">${MV.icon('clock')}${t('adm.kickB')}</button></div>`, 'adm-modal');
        m.addEventListener('click', async e => {
          const c = e.target.closest('[data-m]'); if (c) { pick = +c.dataset.m; $$('[data-m]', m).forEach(x => x.classList.toggle('on', x === c)); return; }
          if (!e.target.closest('.admGo')) return;
          done(await N.rpc('mv_adm_ban', { p_uid: r.uid, p_min: pick, p_why: $('.admWhy', m).value }), t('adm.kickOk', { u: UI.esc(r.name || '') }));
        });
      } else if (a === 'ban') {
        const m = UI.modal(`${head('ban', t('adm.ban'), r)}<div class="mbody adm-m"><small class="mut">${t('adm.banD')}</small>${why}<button class="btn danger big admGo">${MV.icon('ban')}${t('adm.banB')}</button></div>`, 'adm-modal');
        m.addEventListener('click', async e => { if (e.target.closest('.admGo')) done(await N.rpc('mv_adm_ban', { p_uid: r.uid, p_min: null, p_why: $('.admWhy', m).value }), t('adm.banOk', { u: UI.esc(r.name || '') })); });
      } else if (a === 'unban') {
        N.rpc('mv_adm_ban', { p_uid: r.uid, p_min: 0 }).then(j => done(j, t('adm.unbanOk', { u: UI.esc(r.name || '') })));
      } else if (a === 'del') {
        const m = UI.modal(`${head('trash', t('adm.del'), r)}<div class="mbody adm-m"><div class="adm-warn">${MV.icon('info')}<span>${t('adm.delD')}</span></div><label class="adm-in"><small class="mut">${t('adm.delType', { n: UI.esc(r.name || 'DELETE') })}</small><input type="text" class="admConf" autocomplete="off"></label><button class="btn danger big admGo" disabled>${MV.icon('trash')}${t('adm.delB')}</button></div>`, 'adm-modal');
        const go = $('.admGo', m), want = r.name || 'DELETE';
        $('.admConf', m).addEventListener('input', e => { go.disabled = e.target.value.trim() !== want; });
        go.addEventListener('click', async () => { go.disabled = true; done(await N.rpc('mv_adm_delete', { p_uid: r.uid }), t('adm.delOk', { u: UI.esc(r.name || '') })); });
      }
    };
    box.addEventListener('click', e => {
      if (e.target.closest('.admRef')) { MV.audio.play('click'); load(); return; }
      const fb = e.target.closest('[data-f]'); if (fb) { f = fb.dataset.f; $$('[data-f]', box).forEach(x => x.classList.toggle('on', x === fb)); draw(); return; }
      const b = e.target.closest('[data-a]'); if (!b || !data) return;
      const r = data.rows.find(x => x.uid === b.closest('[data-uid]').dataset.uid); if (!r) return;
      MV.audio.play('click'); act(b.dataset.a, r);
    });
    $('.adm-q input', box).addEventListener('input', e => { clearTimeout(qT); qT = setTimeout(() => { q = e.target.value.trim(); load(); }, 300); });
    load();
    const iv = setInterval(() => { if (!document.hidden && !$('#modal.on')) load(); }, 15000);
    return { destroy() { alive = false; clearInterval(iv); clearTimeout(qT); } };
  };
})();
