MV.Replay = (() => {
  const t = MV.t, UI = MV.UI, N = MV.Net, $ = UI.$, SK = 'moonvault.plays', P = {};
  let list = [], inbox = [];
  try { list = JSON.parse(sessionStorage.getItem(SK)) || []; } catch (e) { }
  MV.ICONS.replay = '<circle cx="12" cy="12" r="8.5"/><path d="M10 8.500l5.500 3.500-5.500 3.500z" fill="currentColor"/>';
  MV.ICONS.send = '<path d="M20.500 3.500L3.500 10.500l6.500 3 3 6.500z"/><path d="M20.500 3.500L10 13.500"/>';
  const real = g => Object.prototype.hasOwnProperty.call(MM.REELS, g);
  const link = id => location.origin + '/#/replay/' + id;
  const err = j => t('rp.e.' + (j && MV.L.en['rp.e.' + j.error] ? j.error : 'net'));

  P.keep = (g, res) => {
    list.unshift({ k: res.row.id, g, out: res.out, a: res.out.worth || res.row.a, p: res.row.p - (res.out.worth || 0), t: Date.now(), on: MV.mode === 'multi' ? (N.user() || {}).id : '' });
    list = list.slice(0, 20);
    for (let n = list.length; n > 0; n = Math.floor(n / 2)) { try { sessionStorage.setItem(SK, JSON.stringify(list.slice(0, n))); break; } catch (e) { } }
  };
  const ago = v => new Date(v).toLocaleTimeString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
  const day = v => new Date(v).toLocaleDateString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US', { day: 'numeric', month: 'short' });
  const pic = g => `<span class="rp-pic" style="background:${MV.games[g].bg}">${MV.ReelArt.img(g, MV.Machines.DEF[g].card[0])}</span>`;
  const row = e => `<div class="rp-row">${pic(e.g)}<div class="rp-i"><b>${t('g.' + e.g)}</b><small class="mut num">${ago(e.t)} · ${t('rp.bet')} ${MV.fmtShort(e.a)}</small></div><b class="num rp-x ${e.p > 0 ? 'pos' : ''}">${MV.fmtX(e.a ? (e.a + e.p) / e.a : 0)}</b><div class="rp-b"><button class="btn" data-rw="${e.k}">${MV.icon('replay')}<span>${t('rp.watch')}</span></button><button class="btn pri" data-rs="${e.k}">${MV.icon('send')}<span>${t('rp.send')}</span></button></div></div>`;
  const none = k => `<div class="empty rp-none"><img src="assets/nova-icon.svg" alt="">${t(k)}</div>`;
  const rows = () => list.filter(e => real(e.g)).map(row).join('') || none('rp.none');
  const wire = el => el.addEventListener('click', e => {
    const w = e.target.closest('[data-rw]'), s = e.target.closest('[data-rs]');
    if (w) { MV.audio.play('click'); UI.closeModal(); UI.go('replay/my-' + w.dataset.rw); }
    if (s) { MV.audio.play('click'); P.send(list.find(q => String(q.k) === s.dataset.rs)); }
  });
  const head = (ic, s) => `<div class="mhead">${MV.icon(ic)}<h3>${s}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div>`;

  P.recent = () => { const m = UI.modal(head('replay', t('rp.mine')) + `<div class="mbody rp-list">${rows()}</div>`, 'wide'); wire($('.rp-list', m)); };

  P.send = async (e, id) => {
    if (!id) {
      if (!e) return;
      if (MV.mode !== 'multi' || e.on !== (N.user() || {}).id) {
        const m = UI.modal(head('send', t('rp.sendT')) + `<div class="mbody rp-send"><p>${t(MV.mode === 'multi' ? 'rp.e.gone' : 'rp.login')}</p>${MV.mode === 'multi' ? '' : `<button class="btn pri big rp-in">${MV.icon('globe')}${t('rp.signin')}</button>`}</div>`);
        const b = $('.rp-in', m); if (b) b.onclick = () => { UI.closeModal(); MV.Gate.show(true); };
        return;
      }
      if (e.sid) id = e.sid;
      else {
        const j = await N.call('replay/share', { row: e.k });
        if (!j || j.error) { MV.audio.play('err'); UI.toast(t('rp.sendT'), err(j), 'bad', 'send', 4000); return; }
        id = e.sid = j.id;
      }
    }
    const on = MV.mode === 'multi' && N.user();
    const m = UI.modal(head('send', t('rp.sendT')) + `<div class="mbody rp-send"><p>${t('rp.link')} <span class="mut">${t('rp.keep')}</span></p><div class="rp-link"><input readonly value="${link(id)}" aria-label="${t('rp.copy')}"></div><div class="rp-two"><button class="btn pri rp-copy">${MV.icon('stack')}${t('rp.copy')}</button>${navigator.share ? `<button class="btn rp-sh">${MV.icon('send')}${t('rp.share')}</button>` : ''}</div>${on ? `<label class="rp-to"><span>${t('rp.to')}</span><div class="rp-link"><input class="rp-n" maxlength="16" list="rpNames" placeholder="${t('rp.name')}" autocomplete="off"><button class="btn gold rp-go">${t('rp.send')}</button></div><datalist id="rpNames"></datalist></label><small class="rp-e neg" role="alert"></small>` : ''}</div>`);
    const inp = $('.rp-link input', m); inp.onclick = () => inp.select();
    $('.rp-copy', m).onclick = async () => { try { await navigator.clipboard.writeText(link(id)); } catch (x) { inp.select(); document.execCommand('copy'); } MV.audio.play('coin'); UI.toast(t('rp.copied'), '', 'good', 'send', 2500); };
    const sh = $('.rp-sh', m); if (sh) sh.onclick = () => navigator.share({ title: 'MoonVault', text: t('rp.txt'), url: link(id) }).catch(() => { });
    if (!on) return;
    const n = $('.rp-n', m), go = $('.rp-go', m), er = $('.rp-e', m);
    N.pub('mv_top', { p_limit: 100 }).then(j => { const d = $('#rpNames', m); if (d && j && Array.isArray(j.rows)) d.innerHTML = j.rows.filter(r => r.name !== N.name).map(r => `<option value="${UI.esc(r.name)}">`).join(''); });
    const send = async () => {
      const to = n.value.trim(); if (!to) return n.focus();
      go.disabled = true; er.textContent = '';
      const j = await N.call('replay/send', { id, to });
      go.disabled = false;
      if (!j || j.error) { er.textContent = err(j); MV.audio.play('err'); return; }
      n.value = ''; MV.audio.play('lvl'); UI.toast(t('rp.sent', { n: UI.esc(j.to) }), '', 'good', 'send', 3500);
    };
    go.onclick = send; n.onkeydown = e => { if (e.key === 'Enter') send(); };
  };

  const gotRow = e => `<button class="rp-row rp-got ${e.seen ? '' : 'new'}" data-go="replay/${e.id}">${pic(e.game)}<div class="rp-i"><b>${UI.esc(e.name)}</b><small class="mut num">${t('g.' + e.game)} · ${day(e.at)}</small></div><span class="btn">${MV.icon('replay')}<span>${t('rp.watch')}</span></span></button>`;
  P.unseen = () => inbox.filter(e => !e.seen).length;
  let told = new Set(), first = true;
  P.poll = async () => {
    if (MV.mode !== 'multi' || !N.user() || document.hidden) return;
    const j = await N.call('replay/inbox');
    if (!j || !Array.isArray(j.list)) return;
    const L = j.list.filter(e => real(e.game)), was = P.unseen(); inbox = L;
    L.filter(e => !e.seen && !told.has(e.n)).slice(0, 2).forEach(e => {
      UI.toast(t('rp.from', { n: UI.esc(e.name) }), `${t('g.' + e.game)}. ${t('rp.open')}`, 'good', 'replay', 9000);
      const el = $('#toasts').firstElementChild; el.style.cursor = 'pointer'; el.onclick = () => { UI.closeModal(); UI.go('replay/' + e.id); el.remove(); };
      MV.audio.play('gem');
    });
    L.forEach(e => told.add(e.n));
    if (was !== P.unseen() || first) { first = false; UI.renderSide(); if (UI.route === 'replays') paint(); }
  };
  const seen = async id => { if (!inbox.some(e => !e.seen && (!id || e.id === id))) return; inbox.forEach(e => { if (!id || e.id === id) e.seen = true; }); UI.renderSide(); N.call('replay/seen', id ? { id } : {}); };
  let paint = () => { };

  MV.Pages.replays = box => {
    paint = () => {
      box.innerHTML = `<div class="page-h"><h1>${t('rp.nav')}</h1></div><div class="rp-cols">${MV.mode === 'multi' ? `<div class="card rp-card"><h3>${MV.icon('send')}${t('rp.got')}</h3><div class="rp-list">${inbox.map(gotRow).join('') || none('rp.noneGot')}</div></div>` : ''}<div class="card rp-card"><h3>${MV.icon('replay')}${t('rp.mine')}</h3><div class="rp-list rp-mine">${rows()}</div></div></div>`;
      wire($('.rp-mine', box));
    };
    paint(); P.poll().then(() => setTimeout(seen, 2500));
    return { destroy() { paint = () => { }; } };
  };

  MV.Pages.replay = (box, id) => {
    let eng = null, dead = false, pace = +MV.ls.get('moonvault.pace') || 1; if (![1, 2, 4, 8].includes(pace)) pace = 1;
    const own = /^my-/.test(id || ''), e = own && list.find(q => 'my-' + q.k === id);
    const fail = () => { if (!dead) box.innerHTML = `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('rp.gone')}</div>`; };
    const open = d => {
      if (dead) return; if (!d || !real(d.game) || !d.out || !Array.isArray(d.out.st)) return fail();
      const g = d.game, win = Math.floor(d.out.base * d.out.x + 1e-6);
      box.innerHTML = `<div class="rp-page"><div class="rp-top">${pic(g)}<div class="rp-i"><h1>${t('g.' + g)}</h1><span class="mut">${d.sub ? d.sub : d.name ? t('rp.by', { n: `<b>${UI.esc(d.name)}</b>` }) : t('rp.you')}</span></div><div class="rp-st">${d.spin ? `<span><small>${t('br.spin')}</small><b class="num">${MV.fmt(d.spin)}</b></span>` : ''}<span><small>${t(d.spin ? 'bn.value' : 'rp.bet')}</small><b class="num">${MV.fmt(d.a)}</b></span><span class="rp-won"><small>${t('rp.won')}</small><b class="num">?</b></span></div></div><div class="card rp-stage"><div class="gstage"></div><button class="rp-cover"><i>${MV.icon('replay')}</i><b>${t('rp.watch')}</b></button></div><div class="rp-bar"><span class="mut">${t('rp.speed')}</span><div class="rp-seg" role="group" aria-label="${t('rp.speed')}">${[1, 2, 4, 8].map(v => `<button class="num ${v === pace ? 'on' : ''}" data-pace="${v}" aria-pressed="${v === pace}">${v}×</button>`).join('')}</div><button class="btn rp-skip" disabled>${MV.icon('bolt')}${t('rp.skip')}</button></div><div class="rp-act"><button class="btn pri big rp-again" disabled>${MV.icon('refresh')}${t('rp.again')}</button>${d.back ? `<button class="btn big" data-go="bonus-ranking">${MV.icon('trophy')}${t('br.back')}</button>` : ''}<button class="btn big rp-fwd">${MV.icon('send')}${t('rp.send')}</button><button class="btn gold big" data-go="g/${g}">${MV.icon('slots')}${t('rp.play')}</button></div></div>`;
      const stage = $('.gstage', box), cover = $('.rp-cover', box), again = $('.rp-again', box);
      eng = MV.Machine(g, MV.Machines.DEF[g], { stage, panel: null, replay: true });
      const skip = $('.rp-skip', box); eng.speed(pace);
      $('.rp-seg', box).onclick = ev => { const b = ev.target.closest('[data-pace]'); if (!b) return; MV.audio.play('click'); pace = +b.dataset.pace; MV.ls.put('moonvault.pace', pace); eng.speed(pace); UI.$$('[data-pace]', box).forEach(q => { const on = q === b; q.classList.toggle('on', on); q.setAttribute('aria-pressed', on); }); };
      skip.onclick = () => { MV.audio.play('click'); eng.skip(); };
      const run = async () => {
        MV.audio.play('click'); cover.style.display = 'none'; again.disabled = true; skip.disabled = false; const w = $('.rp-won', box); w.classList.remove('on', 'pos'); $('b', w).textContent = '?';
        const ok = await eng.play(d.out).catch(x => { MV.log('error', x.stack); return true; }); if (!ok || dead) return;
        again.disabled = false; skip.disabled = true; $('b', w).textContent = MV.fmt(win); w.classList.add('on'); w.classList.toggle('pos', win > d.a);
      };
      cover.onclick = run; again.onclick = run;
      if (d.nofwd) $('.rp-fwd', box).remove();
      else $('.rp-fwd', box).onclick = () => { MV.audio.play('click'); if (e) P.send(e); else P.send(null, id); };
    };
    if (own) { if (e) open({ game: e.g, out: e.out, a: e.a }); else fail(); }
    else if (/^w\d{1,15}$/.test(id || '')) { box.innerHTML = `<div class="empty">${t('mx.load')}</div>`; N.open('wins/replay', { id: +id.slice(1) }).then(d => { if (d && !d.error) { d.name = d.bot ? MV.botName(d.name) : d.name; d.nofwd = true; } open(d && !d.error ? d : null); }).catch(fail); }
    else if (/^b\.[a-z]+\.[a-z]+\.[1-3]$/.test(id || '')) { box.innerHTML = `<div class="empty">${t('mx.load')}</div>`; MV.Ranking.replay(id).then(open).catch(fail); }
    else if (!/^[A-Za-z0-9_-]{8,24}$/.test(id || '')) fail();
    else { box.innerHTML = `<div class="empty">${t('mx.load')}</div>`; N.open('replay/get', { id }).then(d => { open(d && !d.error ? d : null); seen(id); }).catch(fail); }
    return { destroy() { dead = true; if (eng) eng.destroy(); } };
  };

  P.boot = () => { if (MV.mode === 'multi') { setTimeout(P.poll, 3500); setInterval(P.poll, 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) P.poll(); }); } };
  return P;
})();
