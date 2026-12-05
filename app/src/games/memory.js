(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#2ef2a6', '#ff6fcf'];
  const FACES = [['moon', '#ffcb52'], ['star', '#ff8a3d'], ['comet', '#3ad8ff'], ['rocket', '#ff4d6d'], ['crown', '#f5d76e'], ['flame', '#ff6b3d'], ['heart', '#ff6fcf'], ['bolt', '#8c6bff']];

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1;
    sh.innerHTML = `<div class="mm" style="--c0:${SC[0]};--c1:${SC[1]}">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      <div class="bx-score"><span class="bx-s s0"><i></i><span class="bx-n"></span><b class="num">0</b></span><span class="bx-s s1"><b class="num">0</b><span class="bx-n"></span><i></i></span></div>
      <div class="mm-grid">${Array.from({ length: 16 }, (_, i) => `<button class="mm-c" data-i="${i}" aria-label="${t('mm.card', { n: i + 1 })}"><span class="mm-in"><span class="mm-back">${MV.icon('moon')}</span><span class="mm-face"></span></span></button>`).join('')}</div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const box = $('.mm', sh), say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh), grid = $('.mm-grid', sh), cs = $$('.mm-c', sh), sc = $$('.bx-s b', sh);
    let cur = d, pending = false, done = false, prev = null;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    $$('.bx-n', sh).forEach((el, i) => { el.textContent = nm(i); });
    $$('.bx-s', sh).forEach((el, i) => el.classList.toggle('me', i === me));
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, K = P.k || [], F = P.f || [], lay = P.lay;
      let flip = false, hit = false;
      cs.forEach((c, i) => {
        const face = lay ? lay[i] : F[i] == null ? -1 : F[i], up = face >= 0, own = K[i] == null ? -1 : K[i];
        if (up && c.dataset.f !== String(face)) { const fc = FACES[face]; $('.mm-face', c).innerHTML = MV.icon(fc[0]); $('.mm-face', c).style.setProperty('--fc', fc[1]); c.dataset.f = face; }
        c.className = 'mm-c' + (up ? ' up' : '') + (own >= 0 ? ' got s' + own : '') + (P.hit && P.hit.includes(i) && !final ? ' pop' : '') + ((P.up || []).includes(i) && P.ph === 'show' ? ' miss' : '');
        if (prev && up && prev[i] < 0 && !final) flip = true;
        if (P.hit && P.hit.includes(i) && prev && prev.hitKey !== P.hit.join() && !final) hit = true;
      });
      if (hit) MV.audio.play('coin'); else if (flip) MV.audio.play('card');
      prev = cs.map((c, i) => (lay ? lay[i] : F[i] == null ? -1 : F[i])); prev.hitKey = P.hit ? P.hit.join() : '';
      const s2 = P.s || [0, 0]; sc[0].textContent = s2[0]; sc[1].textContent = s2[1];
      box.classList.toggle('over', d2.st === 'done');
      if (d2.st === 'done') {
        if (!done && !final) MV.audio.play(d2.win === me ? 'win' : me >= 0 && d2.win !== -1 ? 'lose' : 'coin');
        done = true;
        say.textContent = d2.win === -1 ? t('mm.draw') : d2.win === me ? t('mm.youWin') : t('mm.wins', { n: nm(d2.win) });
        sub.textContent = t('mm.final', { a: s2[0], b: s2[1] });
        box.style.setProperty('--sc', d2.win === -1 ? '#c99a3b' : SC[d2.win]);
      } else if (d2.st === 'live') {
        const mine = P.tn === me;
        say.textContent = P.ph === 'show' ? t('mm.miss') : mine ? ((P.up || []).length === 1 ? t('mm.second') : P.hit ? t('mm.again') : t('mm.yourTurn')) : t('mm.turn', { n: nm(P.tn) });
        sub.textContent = t('mm.sub');
        box.style.setProperty('--sc', SC[P.tn]);
      }
      const live = d2.st === 'live' && P.tn === me && P.ph === 'pick' && !pending && !done;
      grid.classList.toggle('live', live);
      cs.forEach((c, i) => { c.disabled = !live || K[i] >= 0 || (P.up || []).includes(i); });
    };
    grid.addEventListener('click', async e => {
      const x = e.target.closest('[data-i]'); if (!x || x.disabled || pending) return;
      pending = true; grid.classList.remove('live'); cs.forEach(y => { y.disabled = true; });
      x.classList.add('aimed');
      const ok = await ctx.pick(+x.dataset.i);
      pending = false; x.classList.remove('aimed');
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const P = cur.pub || {}, left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = P.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot && P.ph === 'pick' ? Math.min(100, left / 8000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && P.tn === me && P.ph === 'pick' && left < 3000);
    }, 100);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'memory', cat: 'duel', icon: 'memory', col: ['#2ef2a6', '#ff6fcf'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 70% 25%, #ffd6f2, transparent 45%), linear-gradient(160deg, #6b2fbf, #0f9e8b)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-10 44 62)"><rect x="20" y="30" width="46" height="62" rx="9" fill="#2a1d6b" stroke="#8c6bff" stroke-width="3"/><circle cx="43" cy="61" r="11" fill="#ffcb52"/><circle cx="48" cy="57" r="9" fill="#2a1d6b"/></g><g transform="rotate(9 78 60)"><rect x="54" y="28" width="46" height="62" rx="9" fill="#fff"/><path d="M77 44l4.5 9.2 10.1 1.5-7.3 7.1 1.7 10-9-4.8-9 4.8 1.7-10-7.3-7.1 10.1-1.5z" fill="#ff8a3d"/></g><circle cx="96" cy="96" r="7" fill="#2ef2a6"/><circle cx="24" cy="100" r="4" fill="#ff6fcf"/></svg>`,
    tag: () => `<span>${t('mm.tag')}</span>`,
    recTag: d => d.pub && d.pub.s ? `${d.pub.s[0]} : ${d.pub.s[1]}` : '',
    sideTag: (d, k) => d.pub && d.pub.s && (d.st === 'live' || d.st === 'done') ? t('mm.pairs', { n: d.pub.s[k === 'a' ? 0 : 1] }) : '',
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), pick: async () => false, now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, pick: async () => false, now: () => Date.now() });
      v.final(d);
      await D.sleep(1600);
      v.destroy();
    }
  });
  const G = MV.games.memory; G.mount = o => D.mount(o, G);
})();
