(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#8c6bff', '#ffcb52'];
  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1;
    sh.innerHTML = `<div class="fw" style="--gc:${SC[Math.max(0, me)]}">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      <div class="fw-board"><div class="fw-grid">${Array.from({ length: 42 }, () => `<div class="fw-c"></div>`).join('')}</div><div class="fw-hit">${Array.from({ length: 7 }, (_, c) => `<button class="fw-col" data-c="${c}" aria-label="${t('fw.col', { n: c + 1 })}"><i class="fw-ghost"></i></button>`).join('')}</div></div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const box = $('.fw', sh), say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh), cells = $('.fw-grid', sh).children, hit = $('.fw-hit', sh);
    let cur = d, pending = false, done = false, first = true;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, b = P.b || [];
      b.forEach((v, i) => {
        const c = cells[i]; if (!c || v < 0 || c.firstChild) return;
        const anim = !first;
        c.innerHTML = `<i class="fw-d s${v} ${anim ? 'drop' : ''}" style="--r:${Math.floor(i / 7) + 1}"></i>`;
        if (anim) MV.audio.play('card');
      });
      first = false;
      $$('.fw-c', sh).forEach((c, i) => { c.classList.toggle('last', i === P.last && d2.st === 'live'); c.classList.toggle('win', !!(P.ln && P.ln.includes(i))); });
      box.classList.toggle('over', d2.st === 'done');
      if (d2.st === 'done') {
        if (!done && !final && P.ln) MV.audio.play(d2.win === me ? 'win' : me >= 0 ? 'lose' : 'coin');
        done = true;
        say.textContent = d2.win === -1 ? t('fw.draw') : d2.win === me ? t('fw.youWin') : t('fw.wins', { n: nm(d2.win) });
        sub.textContent = t('fw.moves', { n: P.n || 0 });
        box.style.setProperty('--sc', d2.win === -1 ? '#c99a3b' : SC[d2.win]);
      } else if (d2.st === 'live') {
        say.textContent = P.tn === me ? t('fw.yourTurn') : t('fw.turn', { n: nm(P.tn) });
        sub.textContent = t('fw.sub');
        box.style.setProperty('--sc', SC[P.tn]);
      }
      const live = d2.st === 'live' && P.tn === me && !pending && !done;
      hit.classList.toggle('live', live);
      $$('.fw-col', hit).forEach(x => { x.disabled = !live || MM.fourDrop(b, +x.dataset.c) < 0; });
    };
    hit.addEventListener('click', async e => {
      const x = e.target.closest('[data-c]'); if (!x || x.disabled || pending) return;
      pending = true; hit.classList.remove('live'); $$('.fw-col', hit).forEach(y => { y.disabled = true; });
      const ok = await ctx.pick(+x.dataset.c);
      pending = false;
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const P = cur.pub || {}, left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = P.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot ? Math.min(100, left / 12000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && P.tn === me && left < 4000);
    }, 100);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'four', cat: 'duel', icon: 'four', col: ['#8c6bff', '#3ad8ff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 30% 20%, #9ad8ff, transparent 55%), linear-gradient(160deg, #2a6cf0, #2a1a7a)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="12" y="22" width="96" height="80" rx="14" fill="#0b1240" opacity=".55"/>${Array.from({ length: 20 }, (_, i) => { const r = Math.floor(i / 5), c = i % 5, x = 26 + c * 17, y = 38 + r * 17, on = { 15: 0, 11: 0, 7: 0, 3: 0, 16: 1, 17: 1, 12: 1, 18: 1, 10: 1, 13: 1 }[i]; return `<circle cx="${x}" cy="${y}" r="6.5" fill="${on === 0 ? '#ffcb52' : on === 1 ? '#c7b8ff' : '#fff'}" opacity="${on == null ? 0.18 : 1}"/>`; }).join('')}<path d="M26 89L77 38" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/></svg>`,
    tag: () => `<span>${t('fw.tag')}</span>`,
    recTag: d => d.pub && d.pub.n ? t('fw.moves', { n: d.pub.n }) : '',
    sideTag: (d, k) => `<span class="fw-tag"><i class="fw-dot s${k === 'a' ? 0 : 1}"></i>${t('fw.stars')}</span>`,
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), pick: async () => false, now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, pick: async () => false, now: () => Date.now() });
      v.final(d);
      await D.sleep(1900);
      v.destroy();
    }
  });
  const G = MV.games.four; G.mount = o => D.mount(o, G);
})();
