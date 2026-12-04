(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#8c6bff', '#ffcb52'];
  const gem = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l13 11-13 21L7 15z" fill="#2ef2a6"/><path d="M20 4l13 11H7z" fill="#e8fff6" opacity=".7"/><path d="M7 15h26L20 36z" fill="#000" opacity=".15"/></svg>`;
  const bomb = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="19" cy="22" r="11" fill="#ff4d6d"/><circle cx="15" cy="18" r="3.5" fill="#fff" opacity=".6"/><path d="M26 14l5-5" stroke="#ffcb52" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="8" r="3" fill="#ffcb52"/></svg>`;
  const safeOf = (d, k) => (d.pub.o || []).filter(x => x[1] === k && x[0] !== d.pub.boom).length;

  const mk = (sh, d, ctx) => {
    const mine = !!ctx.side, me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1;
    sh.innerHTML = `<div class="md">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      <div class="md-grid m-grid">${Array.from({ length: 25 }, (_, i) => `<button class="tile" data-md="${i}" aria-label="${t('mines.tile')} ${i + 1}"><span class="tf"></span><i class="md-who"></i></button>`).join('')}</div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const grid = $('.md-grid', sh), tiles = grid.children, say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh);
    let cur = d, seen = 0, pending = false, done = false;
    const nm = k => k === me ? t("you") : D.nm(k ? cur.b : cur.a);
    const paint = (d2, final) => {
      cur = d2; const o = d2.pub.o || [], boom = d2.pub.boom;
      o.forEach(([i, k], n) => {
        const b = tiles[i]; if (!b) return;
        const isBoom = i === boom && d2.st === 'done';
        if (!b.classList.contains('flip')) {
          b.classList.add('flip', isBoom ? 'mine' : 'gem'); if (isBoom) b.classList.add('boom');
          $('.tf', b).innerHTML = isBoom ? bomb : gem;
          b.style.setProperty('--sc', SC[k]); b.classList.add('who');
          if (n >= seen && !final) MV.audio.play(isBoom ? 'boom' : 'gem');
        } else if (isBoom && !b.classList.contains('mine')) { b.classList.remove('gem'); b.classList.add('mine', 'boom'); $('.tf', b).innerHTML = bomb; MV.audio.play('boom'); }
      });
      seen = o.length;
      if (d2.st === 'done' && (final || d2.pub.mines)) {
        done = true;
        (d2.pub.mines || []).forEach(i => { const b = tiles[i]; if (b && !b.classList.contains('flip')) { b.classList.add('flip', 'mine', 'dim'); $('.tf', b).innerHTML = bomb; } });
        const loser = 1 - d2.win;
        say.textContent = d2.win === -1 ? t('dl.draw') : loser === me ? t('md.youBoom') : t('md.boom', { n: nm(loser) });
        sub.textContent = t('md.picks', { n: (d2.pub.o || []).length });
      } else if (d2.st === 'live') {
        const my = d2.pub.tn === me;
        say.textContent = my ? t('md.yourTurn') : t('md.turn', { n: nm(d2.pub.tn) });
        sub.textContent = t('md.left', { n: 25 - o.length, m: d2.pub.n || 3 });
        sh.querySelector('.md').style.setProperty('--sc', SC[d2.pub.tn]);
      }
      const live = d2.st === 'live' && d2.pub.tn === me && !pending && !done;
      grid.classList.toggle('live', live);
      $$('.tile', grid).forEach(b => { b.disabled = !live || b.classList.contains('flip'); });
    };
    sh.addEventListener('click', async e => {
      const b = e.target.closest('[data-md]'); if (!b || b.disabled || pending) return;
      pending = true; grid.classList.remove('live'); b.classList.add('pend'); MV.audio.play('click');
      const ok = await ctx.pick(+b.dataset.md);
      b.classList.remove('pend'); pending = false;
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = cur.pub.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot ? Math.min(100, left / 8000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && cur.pub.tn === me && left < 3000);
    }, 100);
    paint(d, !mine && d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'minesduel', cat: 'duel', icon: 'bomb', col: ['#ff4d6d', '#8c6bff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 70% 25%, #ffb0c0, transparent 55%), linear-gradient(160deg, #e0335a, #5a2fd6)',
    art: () => `<svg viewBox="0 0 120 120">${[0, 1, 2].map(r => [0, 1, 2].map(c => { const x = 18 + c * 30, y = 18 + r * 30, k = r * 3 + c; return `<rect x="${x}" y="${y}" width="24" height="24" rx="6" fill="#fff" opacity="${[0, 4, 8].includes(k) ? 0.95 : 0.3}"/>`; }).join('')).join('')}<g transform="translate(78 48)"><circle cx="0" cy="4" r="9" fill="#ff4d6d" stroke="#fff" stroke-width="2.5"/><path d="M6 -3l5-5" stroke="#ffcb52" stroke-width="3" stroke-linecap="round"/></g><path d="M30 24l6 5-6 9-6-9z" fill="#2ef2a6"/><path d="M90 84l6 5-6 9-6-9z" fill="#2ef2a6"/></svg>`,
    tag: () => `<span>${t('md.tag')}</span>`,
    recTag: d => d.pub && d.pub.o ? t('md.picks', { n: d.pub.o.length }) : '',
    sideTag: (d, k) => d.st === 'live' || d.st === 'done' ? t('md.safe', { n: safeOf(d, k === 'a' ? 0 : 1) }) : '',
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), pick: async () => false, now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, pick: async () => false, now: () => Date.now() });
      v.final(d);
      await D.sleep(1700);
      v.destroy();
    }
  });
  const G = MV.games.minesduel; G.mount = o => D.mount(o, G);
})();
