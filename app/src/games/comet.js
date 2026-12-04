(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#8c6bff', '#ffcb52'];
  const sky = (k, big) => `<div class="cm-sky ${big ? 'big' : 'small'}" data-k="${k}"><div class="cm-lab"><span class="cm-who"></span><small class="cm-left"></small></div><div class="cm-grid">${Array.from({ length: 25 }, (_, i) => `<button class="cm-c" data-i="${i}" tabindex="${big ? 0 : -1}" aria-label="${t('cm.cell', { r: Math.floor(i / 5) + 1, c: i % 5 + 1 })}"></button>`).join('')}</div></div>`;
  const left = g => 5 - (g || []).filter(v => v >= 1).length;

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1, tg = me >= 0 ? 1 - me : 1;
    sh.innerHTML = `<div class="cm">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      <div class="cm-skies">${sky(tg, true)}${sky(1 - tg, false)}</div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const box = $('.cm', sh), say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh), big = $('.cm-sky.big', sh);
    const skyOf = k => sh.querySelector(`.cm-sky[data-k="${k}"]`);
    let cur = d, pending = false, done = false, prev = null;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    const owner = k => k === me ? t('cm.yourSky') : t('cm.sky', { n: D.nm(k ? cur.b : cur.a) });
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, G = P.g || [[], []];
      [0, 1].forEach(k => {
        const el = skyOf(k), g = G[k] || [], cells = $('.cm-grid', el).children, F = P.f && P.f[k] ? P.f[k].flat() : [];
        $('.cm-who', el).textContent = owner(k);
        $('.cm-left', el).textContent = t('cm.left', { n: left(g) });
        for (let i = 0; i < 25; i++) {
          const c = cells[i], v = g[i] == null ? -1 : g[i], was = prev && prev[k] ? prev[k][i] : v;
          c.className = 'cm-c' + (v === 0 ? ' miss' : v === 1 ? ' hit' : v === 2 ? ' dead' : '') + (v < 0 && F.includes(i) ? ' ghost' : '');
          if (prev && was !== v && !final) {
            c.classList.add('fresh');
            if (v === 0) MV.audio.play('tick'); else if (v === 1) MV.audio.play('boom'); else if (v === 2 && was === 1) MV.audio.play('lvl'); else if (v === 2) MV.audio.play('boom');
          }
          c.classList.toggle('last', !!(P.last && P.last[0] === k && P.last[1] === i && d2.st === 'live'));
        }
        el.classList.toggle('aim', d2.st === 'live' && P.tn === 1 - k);
      });
      prev = G.map(g => (g || []).slice());
      box.classList.toggle('over', d2.st === 'done');
      if (d2.st === 'done') {
        if (!done && !final) MV.audio.play(d2.win === me ? 'win' : me >= 0 ? 'lose' : 'coin');
        done = true;
        say.textContent = d2.win === me ? t('cm.youWin') : t('cm.wins', { n: nm(d2.win) });
        sub.textContent = t('cm.shots', { n: P.n || 0 });
        box.style.setProperty('--sc', SC[d2.win] || '#c99a3b');
      } else if (d2.st === 'live') {
        const again = P.last && P.n && (G[P.last[0]] || [])[P.last[1]] >= 1;
        say.textContent = P.tn === me ? (again ? t('cm.again') : t('cm.yourTurn')) : again ? t('cm.turnAgain', { n: nm(P.tn) }) : t('cm.turn', { n: nm(P.tn) });
        sub.textContent = t('cm.sub');
        box.style.setProperty('--sc', SC[P.tn]);
      }
      const live = d2.st === 'live' && P.tn === me && !pending && !done;
      big.classList.toggle('live', live);
      $$('.cm-c', big).forEach((c, i) => { c.disabled = !live || (G[tg] || [])[i] >= 0; });
    };
    big.addEventListener('click', async e => {
      const x = e.target.closest('[data-i]'); if (!x || x.disabled || pending) return;
      pending = true; big.classList.remove('live'); $$('.cm-c', big).forEach(y => { y.disabled = true; });
      x.classList.add('aimed');
      const ok = await ctx.pick(+x.dataset.i);
      pending = false; x.classList.remove('aimed');
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const P = cur.pub || {}, lf = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = P.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot ? Math.min(100, lf / 10000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && P.tn === me && lf < 3500);
    }, 100);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'comet', cat: 'duel', icon: 'comet', col: ['#ff8a3d', '#8c6bff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 75% 25%, #ffc27a, transparent 50%), linear-gradient(160deg, #3b1d8f, #0d1a4a)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="16" y="16" width="88" height="88" rx="14" fill="#08102e" opacity=".6"/>${Array.from({ length: 16 }, (_, i) => { const x = 27 + (i % 4) * 22, y = 27 + Math.floor(i / 4) * 22, s = { 1: 'm', 6: 'h', 7: 'h', 12: 'm', 9: 'm' }[i]; return s === 'h' ? `<circle cx="${x}" cy="${y}" r="8" fill="#ff8a3d"/><circle cx="${x}" cy="${y}" r="4" fill="#ffe1a8"/>` : s === 'm' ? `<circle cx="${x}" cy="${y}" r="3" fill="#fff" opacity=".55"/>` : `<rect x="${x - 8}" y="${y - 8}" width="16" height="16" rx="4" fill="#fff" opacity=".12"/>`; }).join('')}<path d="M64 52L100 18" stroke="#ffd27a" stroke-width="5" stroke-linecap="round" opacity=".7"/><path d="M64 52L92 34" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".6"/></svg>`,
    tag: () => `<span>${t('cm.tag')}</span>`,
    recTag: d => d.pub && d.pub.n ? t('cm.shots', { n: d.pub.n }) : '',
    sideTag: (d, k) => d.pub && d.pub.g && (d.st === 'live' || d.st === 'done') ? t('cm.left', { n: left(d.pub.g[k === 'a' ? 0 : 1]) }) : '',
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
  const G = MV.games.comet; G.mount = o => D.mount(o, G);
})();
