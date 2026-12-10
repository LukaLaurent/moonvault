(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, N = MV.Net;
  const P = ['h', 'd', 'm', 'a'];
  const reel = g => Object.prototype.hasOwnProperty.call(MM.REELS, g) && MV.Machines.DEF[g];
  const art = g => { const G = MV.games[g]; return reel(g) ? `<span class="tw-pic" style="background:${G.bg}">${MV.ReelArt.img(g, MV.Machines.DEF[g].card[0])}</span>` : `<span class="tw-pic tw-ic" style="background:${UI.grad(G)}">${MV.icon(G.icon)}</span>`; };
  const who = r => r.bot ? `<span class="botn">${MV.icon('bot')}${UI.esc(MV.botName(r.name))}</span>` : `<span class="pn ${N.name && r.name === N.name ? 'me' : ''}">${UI.esc(r.name)}</span>`;
  const ago = ms => { const m = Math.floor((Date.now() - ms) / 60000); return m < 1 ? t('bw.now') : m < 60 ? t('bw.min', { n: m }) : m < 1440 ? t('bw.hr', { n: Math.floor(m / 60) }) : t('bw.day', { n: Math.floor(m / 1440) }); };
  const watch = (r, big) => r.rp ? `<button class="btn ${big ? 'gold' : 'ghost'} tw-w" data-bw="${r.id}" aria-label="${t('bw.watch')}">${MV.icon('replay')}${big ? `<span>${t('bw.watch')}</span>` : ''}</button>` : `<span class="tw-nr mut" title="${t('bw.noRp')}">${MV.icon('replay')}</span>`;
  MV.Wins = {
    mount(box) {
      let p = MV.ls.get('moonvault.bw.p') || 'd', bots = MV.ls.get('moonvault.bw.bots') !== '0', by = MV.ls.get('moonvault.bw.by') === 'm' ? 'm' : 'w', alive = true, seq = 0, list = null;
      if (!P.includes(p)) p = 'd';
      box.innerHTML = `<div class="tw">
        <div class="tw-glow"></div>
        <div class="tw-h"><div class="tw-t"><span class="tw-cup">${MV.icon('trophy')}</span><div><h2>${t('bw.title')}</h2><span class="mut">${t('bw.sub')}</span></div></div>
          <div class="tw-ctl"><div class="seg sm tw-by">${['w', 'm'].map(k => `<button data-by="${k}">${MV.icon(k === 'w' ? 'coin' : 'bolt')}${t('bw.by.' + k)}</button>`).join('')}</div><div class="seg sm tw-p">${P.map(k => `<button data-bp="${k}">${t('bw.p.' + k)}</button>`).join('')}</div>
          <label class="tw-bots"><span>${MV.icon('bot')}${t('bw.bots')}</span><button class="tog" data-bots aria-label="${t('bw.bots')}"></button></label></div></div>
        <div class="tw-body"></div></div>`;
      const body = $('.tw-body', box);
      const sync = () => { box.firstElementChild.classList.toggle('by-m', by === 'm'); $$('[data-by]', box).forEach(b => b.classList.toggle('on', b.dataset.by === by)); $$('[data-bp]', box).forEach(b => b.classList.toggle('on', b.dataset.bp === p)); $('[data-bots]', box).classList.toggle('on', bots); };
      const podium = (r, i) => `<div class="tw-pod r${i + 1}" style="--d:${i * 80}ms">
          <div class="tw-rank">${i === 0 ? MV.icon('crown') : i + 1}</div>${art(r.g)}
          <div class="tw-pg">${t('g.' + r.g)}</div><div class="tw-pw">${who(r)}</div>
          ${by === 'm' ? `<div class="tw-big num">${MV.fmtX(r.m)}</div><div class="tw-amt sm num">${MV.coinSvg()}<b>${MV.fmt(r.w)}</b></div>` : `<div class="tw-amt num">${MV.coinSvg()}<b>${MV.fmt(r.w)}</b></div>`}
          <div class="tw-meta">${by === 'm' ? '' : `<span class="tw-x num">${MV.fmtX(r.m)}</span>`}<span class="mut">${t('bw.bet')} ${MV.fmtShort(r.a)}</span><span class="mut">${ago(r.t)}</span></div>
          ${watch(r, true)}</div>`;
      const line = (r, i) => `<div class="tw-row" style="--d:${(i + 3) * 40}ms"><span class="tw-n num">${i + 4}</span>${art(r.g)}<div class="tw-rg"><b>${t('g.' + r.g)}</b>${who(r)}</div><span class="tw-x num">${MV.fmtX(r.m)}</span><div class="tw-rw num">${MV.coinSvg()}<b>${MV.fmt(r.w)}</b><small class="mut">${ago(r.t)}</small></div>${watch(r, false)}</div>`;
      const draw = () => {
        if (!alive) return;
        if (list === null) { body.innerHTML = `<div class="tw-empty"><div class="spin"></div></div>`; return; }
        const L = list.filter(r => MV.games[r.g]).slice(0, 10);
        if (!L.length) { body.innerHTML = `<div class="tw-empty"><img src="assets/nova-icon.svg" alt="">${t('bw.none')}</div>`; return; }
        body.innerHTML = `<div class="tw-podium">${L.slice(0, 3).map(podium).join('')}</div>${L.length > 3 ? `<div class="tw-list">${L.slice(3).map(line).join('')}</div>` : ''}`;
      };
      const load = async () => {
        const k = ++seq;
        const j = await N.open('wins/top', { p, bots, by: by === 'm' ? 'm' : 'win' }).catch(() => null);
        if (!alive || k !== seq) return;
        list = j && Array.isArray(j.list) ? j.list : (list || []); draw();
      };
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-bp]'); if (b && b.dataset.bp !== p) { p = b.dataset.bp; MV.ls.put('moonvault.bw.p', p); MV.audio.play('click'); sync(); list = null; draw(); load(); return; }
        const y = e.target.closest('[data-by]'); if (y && y.dataset.by !== by) { by = y.dataset.by; MV.ls.put('moonvault.bw.by', by); MV.audio.play('click'); sync(); list = null; draw(); load(); return; }
        if (e.target.closest('[data-bots]')) { bots = !bots; MV.ls.put('moonvault.bw.bots', bots ? '1' : '0'); MV.audio.play('click'); sync(); list = null; draw(); load(); return; }
        const w = e.target.closest('[data-bw]'); if (w) { MV.audio.play('click'); UI.go('replay/w' + w.dataset.bw); }
      });
      sync(); draw(); load();
      const iv = setInterval(() => { if (!document.hidden) load(); }, 30000);
      return () => { alive = false; clearInterval(iv); };
    }
  };
})();
