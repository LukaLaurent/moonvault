(() => {
  const t = MV.t, UI = MV.UI, D = MV.Duel, N = MV.Net;
  MV.Waiting = {
    mount(box) {
      if (MV.mode !== 'multi') return () => { };
      let duels = [], bj = [], alive = true, ready = false, last = '';
      box.innerHTML = `<div class="sec-h"><h2>${MV.icon('users')}${t('wr.title')}</h2><span class="dl-cnt num"></span><span class="more">${t('wr.sub')}</span></div><div class="dl-open wr-list"></div>`;
      const list = UI.$('.wr-list', box), cnt = UI.$('.dl-cnt', box);
      const gi = g => `<span class="tg wr-g" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>`;
      const note = d => {
        if (!d.bo) return t('wr.real');
        const s = Math.ceil((d.until - N.now()) / 1000);
        return s > 0 ? t('wr.bot', { s }) : t('wr.start');
      };
      const render = () => {
        if (!alive) return;
        const L = duels.filter(d => MV.games[d.game]).sort((a, b) => (D.side(b) ? 1 : 0) - (D.side(a) ? 1 : 0) || b.id - a.id);
        cnt.textContent = L.length + bj.length;
        const h = L.map(d => {
          const g = MV.games[d.game], me = !!D.side(d);
          return `<div class="dl-card wr ${me ? 'mine' : ''}" style="--ga:${g.col[0]}">${gi(g)}<div class="dl-ct"><b>${t('g.' + d.game)}</b><span class="wr-p">${D.who(d.a)}</span>${g.tag ? `<span class="mut">${g.tag(d)}</span>` : ''}<span class="mut" data-wn="${d.id}"></span></div><div class="wr-r"><div class="dl-ca num">${MV.coinSvg()}${MV.fmtShort(d.amt)}</div><button class="btn ${me ? '' : 'pri'}" data-wj="${d.id}">${t(me ? 'wr.view' : 'dl.join')}</button></div></div>`;
        }).join('') + bj.map(b => {
          const g = MV.games.blackjack;
          return `<div class="dl-card wr" style="--ga:${g.col[0]}">${gi(g)}<div class="dl-ct"><b>${t('g.blackjack')}</b><span class="wr-p">${UI.esc(b.names.map(n => n === N.name ? t('you') : n).join(', '))}</span><span class="mut">${t('wr.table', { n: t('mp2.tbl.' + b.id) })}, ${t('wr.seats', { n: b.names.length })}</span></div><div class="wr-r">${+b.bet ? `<div class="dl-ca num">${MV.coinSvg()}${MV.fmtShort(+b.bet)}</div>` : ''}<button class="btn pri" data-wb>${t('wr.view')}</button></div></div>`;
        }).join('') || `<div class="empty">${ready ? `<img src="assets/nova-icon.svg" alt="">${t('wr.none')}` : '<div class="spin"></div>'}</div>`;
        if (h !== last) { last = h; list.innerHTML = h; }
        tick();
      };
      const tick = () => UI.$$('[data-wn]', list).forEach(e => { const d = duels.find(x => x.id === +e.dataset.wn); if (d) e.textContent = note(d); });
      const take = d => {
        duels = duels.filter(x => x.id !== d.id);
        if (d.st === 'open' && !d.a.bot) duels.push(d);
        render();
      };
      const load = async () => {
        const j = await N.rpc('mv_waiting', {});
        if (!alive || !j || j.error) return;
        duels = j.duels || []; bj = j.bj || []; ready = true; render();
      };
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-wj]');
        if (b) {
          const d = duels.find(x => x.id === +b.dataset.wj); if (!d) return;
          MV.audio.play('click');
          if (!D.side(d)) {
            if (!N.name) return MV.Gate.name();
            if (d.amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
            D.pend = { id: d.id, g: d.game, t: Date.now() };
          }
          UI.go('g/' + d.game);
        } else if (e.target.closest('[data-wb]')) { MV.audio.play('click'); UI.go('g/blackjack'); }
      });
      render();
      const off = D.api().on((d, ev) => { if (ev === 'joined') load(); else if (d) take(d); });
      const stop = MV.MP.poll(load, () => N.live() ? 8000 : 3000);
      const iv = setInterval(tick, 500);
      return () => { alive = false; off(); stop(); clearInterval(iv); };
    }
  };
})();
