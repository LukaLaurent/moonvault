MV.Bonus = (() => {
  const t = MV.t, UI = MV.UI, N = MV.Net, $ = UI.$, $$ = UI.$$, P = {};
  let got = [], sent = [], want = null, first = true, told = new Set(), paint = () => { };
  const R = id => Object.prototype.hasOwnProperty.call(MM.REELS, id) ? MM.REELS[id] : null;
  const real = e => R(e.game) && Object.prototype.hasOwnProperty.call(R(e.game).buys, e.buy);
  const bname = e => t(`mx.${e.game}.${e.buy}`);
  const pic = (g, ic) => `<span class="rp-pic" style="background:${MV.games[g].bg}">${MV.ReelArt.img(g, ic)}</span>`;
  const icon = e => MV.Machines.DEF[e.game].icon[e.buy];
  const err = j => t('bn.e.' + (j && MV.L.en['bn.e.' + j.error] ? j.error : 'net'));
  const head = s => `<div class="mhead">${MV.icon('gift')}<h3>${s}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div>`;

  P.count = () => got.length;
  P.used = id => { got = got.filter(e => e.id !== id); UI.renderSide(); MV.emit('bonus'); };
  P.take = g => { const e = want && got.find(q => q.id === want); if (!e || e.game !== g) return 0; want = null; return e.id; };
  P.strip = g => MV.mode !== 'multi' ? '' : got.filter(e => e.game === g).map(e => `<button class="bn-play" data-bonus="${e.id}">${MV.ReelArt.img(g, icon(e))}<span><small>${t('bn.from', { n: UI.esc(e.name) })}</small><b>${bname(e)}</b><i>${t('bn.playFree')} · ${t('bn.at')} ${MV.fmtShort(e.base)}</i></span></button>`).join('');
  const play = e => {
    if (!e) return;
    UI.closeModal(); want = e.id;
    if (UI.route === 'g/' + e.game) { const b = $(`[data-bonus="${e.id}"]`); want = null; if (b && !b.disabled) b.click(); } else UI.go('g/' + e.game);
  };

  P.offer = (o = {}) => {
    if (MV.mode !== 'multi' || !N.user()) {
      const m = UI.modal(head(t('bn.offer')) + `<div class="mbody rp-send"><p>${t('bn.login')}</p><button class="btn pri big bn-in">${MV.icon('globe')}${t('rp.signin')}</button></div>`);
      $('.bn-in', m).onclick = () => { UI.closeModal(); MV.Gate.show(true); };
      return;
    }
    let game = o.game || MV.reelList().filter(id => R(id))[0], buy = Object.keys(R(game).buys)[0];
    const m = UI.modal(head(t('bn.offer')) + `<div class="mbody bn-form">
      <label class="bn-f"><span>${t('bn.to')}</span><input class="bn-to" maxlength="16" list="bnNames" placeholder="${t('rp.name')}" autocomplete="off" value="${UI.esc(o.to || '')}"></label><datalist id="bnNames"></datalist>
      <label class="bn-f"><span>${t('bn.machine')}</span><select class="bn-g">${MV.reelList().filter(id => R(id)).map(id => `<option value="${id}" ${id === game ? 'selected' : ''}>${t('g.' + id)}</option>`).join('')}</select></label>
      <div class="bn-f"><span>${t('bn.which')}</span><div class="bn-pick"></div></div>
      <label class="bn-f"><span>${t('bn.bet')}</span><input class="bn-bet num" inputmode="decimal" value="${((o.bet >= 1 ? o.bet : 100) / 100).toFixed(2)}"></label>
      ${MV.admin ? `<label class="bn-free"><input type="checkbox" ${o.free ? 'checked' : ''}><span>${t('bn.free')}</span></label>` : ''}
      <div class="bn-sum bn-val"><span>${t('bn.value')}</span><b class="num"></b></div>
      <div class="bn-sum bn-pay"><span>${t('bn.cost')}</span><b class="num"></b></div>
      <small class="bn-err neg" role="alert"></small>
      <button class="btn gold big bn-go">${MV.icon('gift')}${t('bn.send')}</button></div>`);
    const to = $('.bn-to', m), bet = $('.bn-bet', m), fr = $('.bn-free input', m), go = $('.bn-go', m), er = $('.bn-err', m);
    const base = () => UI.parseAmt(bet.value), cost = () => fr && fr.checked ? 0 : Math.round(base() * R(game).buys[buy]);
    const sum = () => { const v = Math.round(base() * R(game).buys[buy]) || 0, vl = $('.bn-val b', m); vl.innerHTML = MV.coinSvg() + MV.fmt(v); const c = cost(), el = $('.bn-pay b', m); el.innerHTML = c ? MV.coinSvg() + MV.fmt(c) : t('bn.nothing'); el.classList.toggle('neg', c > MV.bal()); };
    const draw = () => {
      $('.bn-pick', m).innerHTML = Object.keys(R(game).buys).map(b => `<button type="button" class="mx-buy ${b === buy ? 'on' : ''}" data-b="${b}" aria-pressed="${b === buy}" style="--ba:${MV.Machines.DEF[game].col[0]};--bb:${MV.Machines.DEF[game].col[1]}">${MV.ReelArt.img(game, MV.Machines.DEF[game].icon[b])}<span><b>${t(`mx.${game}.${b}`)}</b><i class="num">${R(game).buys[b]}×</i></span></button>`).join('');
      sum();
    };
    draw();
    $('.bn-g', m).onchange = e => { game = e.target.value; buy = Object.keys(R(game).buys)[0]; draw(); };
    $('.bn-pick', m).onclick = e => { const b = e.target.closest('[data-b]'); if (b) { MV.audio.play('click'); buy = b.dataset.b; draw(); } };
    bet.oninput = sum; if (fr) fr.onchange = sum;
    N.pub('mv_top', { p_limit: 100 }).then(j => { const d = $('#bnNames', m); if (d && j && Array.isArray(j.rows)) d.innerHTML = j.rows.filter(r => r.name !== N.name).map(r => `<option value="${UI.esc(r.name)}">`).join(''); });
    go.onclick = async () => {
      er.textContent = '';
      if (!to.value.trim()) return to.focus();
      if (base() < 1) return bet.focus();
      if (cost() > MV.bal()) { er.textContent = t('bn.e.funds'); MV.audio.play('err'); return; }
      go.disabled = true;
      const j = await N.call('bonus/send', { game, buy, bet: base(), to: to.value.trim(), free: !!(fr && fr.checked) });
      go.disabled = false;
      if (!j || j.error) { er.textContent = err(j); MV.audio.play('err'); return; }
      MV.audio.play('lvl'); if (m.isConnected) UI.closeModal();
      UI.toast(t('bn.sent', { n: UI.esc(j.to) }), `${t('g.' + game)} · ${t(`mx.${game}.${buy}`)}`, 'good', 'gift', 4000);
      MV.B.sync(); P.poll();
    };
  };

  const popup = e => {
    const m = UI.modal(head(t('bn.gotT')) + `<div class="mbody mx-conf">${MV.ReelArt.img(e.game, icon(e))}<p class="mut">${t('bn.from', { n: UI.esc(e.name) })}</p><h2>${bname(e)}</h2><p class="mut">${t('g.' + e.game)} · ${t('bn.at')} ${MV.fmt(e.base)}</p><p>${t('bn.keep')}</p><div class="bn-two"><button class="btn big" data-close>${t('bn.later')}</button><button class="btn gold big bn-now">${t('bn.play')}</button></div></div>`);
    $('.bn-now', m).onclick = () => play(e);
    MV.audio.play('win'); UI.fx.rain(60);
  };
  P.poll = async () => {
    if (MV.mode !== 'multi' || !N.user() || document.hidden) return;
    const j = await N.call('bonus/list');
    if (!j || !Array.isArray(j.got)) return;
    const was = JSON.stringify([got, sent]);
    got = j.got.filter(real); sent = j.sent.filter(real);
    const fresh = got.filter(e => !told.has(e.id)); fresh.forEach(e => told.add(e.id));
    if (was !== JSON.stringify([got, sent]) || first) { first = false; UI.renderSide(); MV.emit('bonus'); paint(); }
    if (!fresh.length) return;
    if (!$('#modal.on') && !/^g\//.test(UI.route || '')) return popup(fresh[0]);
    UI.toast(t('bn.from', { n: UI.esc(fresh[0].name) }), `${t('g.' + fresh[0].game)} · ${bname(fresh[0])}`, 'good', 'gift', 9000);
    const el = $('#toasts').firstElementChild; el.style.cursor = 'pointer'; el.onclick = () => { el.remove(); UI.closeModal(); UI.go('bonus'); };
    MV.audio.play('gem');
  };

  const none = k => `<div class="empty rp-none"><img src="assets/nova-icon.svg" alt="">${t(k)}</div>`;
  const gotRow = e => `<div class="rp-row">${pic(e.game, icon(e))}<div class="rp-i"><b>${bname(e)}</b><small class="mut">${t('g.' + e.game)} · ${t('bn.at')} ${MV.fmtShort(e.base)}</small><small class="mut">${t('bn.from', { n: UI.esc(e.name) })}</small></div><button class="btn gold" data-bp="${e.id}">${t('bn.play')}</button></div>`;
  const sentRow = e => `<div class="rp-row">${pic(e.game, icon(e))}<div class="rp-i"><b>${UI.esc(e.name)}</b><small class="mut">${t('g.' + e.game)} · ${bname(e)} · ${t('bn.at')} ${MV.fmtShort(e.base)}</small></div><span class="bn-res ${e.used ? 'num' : 'mut'}">${e.used ? `${t('bn.won')} ${MV.fmtShort(e.win || 0)}` : t('bn.wait')}</span></div>`;
  MV.Pages.bonus = box => {
    paint = () => {
      box.innerHTML = `<div class="page-h bn-top"><h1>${t('bn.nav')}</h1><button class="btn gold big bn-new">${MV.icon('gift')}${t('bn.offer')}</button></div><div class="rp-cols"><div class="card rp-card"><h3>${MV.icon('gift')}${t('bn.got')}</h3><div class="rp-list">${got.map(gotRow).join('') || none('bn.noneGot')}</div></div><div class="card rp-card"><h3>${MV.icon('send')}${t('bn.mine')}</h3><div class="rp-list">${sent.map(sentRow).join('') || none('bn.noneSent')}</div></div></div>`;
    };
    paint(); P.poll();
    const click = e => { const b = e.target.closest('[data-bp]'); if (b) { MV.audio.play('click'); play(got.find(q => q.id === +b.dataset.bp)); } if (e.target.closest('.bn-new')) { MV.audio.play('click'); P.offer(); } };
    box.addEventListener('click', click);
    return { destroy() { paint = () => { }; box.removeEventListener('click', click); } };
  };
  P.boot = () => { if (MV.mode === 'multi') { setTimeout(P.poll, 4500); setInterval(P.poll, 20000); document.addEventListener('visibilitychange', () => { if (!document.hidden) P.poll(); }); } };
  return P;
})();
