(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#ffcb52', '#3ad8ff'];
  const fmt = v => v >= 100 ? `${v} ms` : v === -1 ? t('qd.early') : t('qd.none');

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1;
    sh.innerHTML = `<div class="qd" style="--c0:${SC[0]};--c1:${SC[1]}">
      <div class="bx-score"><span class="bx-s s0"><i></i><span class="bx-n"></span><span class="qd-pips"></span></span><span class="bx-s s1"><span class="qd-pips"></span><span class="bx-n"></span><i></i></span></div>
      <button class="qd-zone" aria-label="${t('qd.tap')}"><span class="qd-ring"></span><span class="qd-big"></span><span class="qd-small"></span></button>
      <div class="qd-log"></div>
    </div>`;
    const box = $('.qd', sh), zone = $('.qd-zone', sh), big = $('.qd-big', sh), small = $('.qd-small', sh), log = $('.qd-log', sh), pips = $$('.qd-pips', sh);
    let cur = d, shownAt = 0, tapped = false, key = '', done = false, last = null;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    $$('.bx-n', sh).forEach((el, i) => { el.textContent = nm(i); });
    $$('.bx-s', sh).forEach((el, i) => el.classList.toggle('me', i === me));
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, R = P.r || [];
      pips.forEach((el, i) => { const n = i ? P.sb || 0 : P.sa || 0; el.innerHTML = [0, 1, 2].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join(''); });
      log.innerHTML = R.map((x, i) => `<div class="qd-row ${x[2] === me ? 'w' : x[2] === -1 ? 'n' : 'l'}"><small class="mut">${t('qd.round', { n: i + 1 })}</small><span class="${x[2] === 0 ? 'b' : ''}">${fmt(x[0])}</span><span class="${x[2] === 1 ? 'b' : ''}">${fmt(x[1])}</span></div>`).reverse().slice(0, 4).join('');
      const k = R.length + ':' + P.ph + ':' + d2.st;
      const fresh = k !== key; key = k;
      zone.className = 'qd-zone ' + (d2.st === 'done' ? 'over' : P.ph || '');
      if (d2.st === 'done') {
        if (!done && !final) MV.audio.play(d2.win === me ? 'win' : me >= 0 && d2.win !== -1 ? 'lose' : 'coin');
        done = true;
        big.textContent = d2.win === -1 ? t('qd.draw') : d2.win === me ? t('qd.youWin') : t('qd.wins', { n: nm(d2.win) });
        small.textContent = t('qd.final', { a: P.sa || 0, b: P.sb || 0 });
        zone.disabled = true; box.style.setProperty('--sc', d2.win === -1 ? '#c99a3b' : SC[d2.win]);
        return;
      }
      if (P.ph === 'wait') {
        if (fresh) { tapped = false; shownAt = 0; }
        big.textContent = t('qd.wait'); small.textContent = me >= 0 ? t('qd.waitD') : '';
        zone.disabled = me < 0 || tapped;
      } else if (P.ph === 'go') {
        if (fresh) { shownAt = 0; requestAnimationFrame(() => { shownAt = performance.now(); }); if (!final) MV.audio.play('bet'); }
        big.textContent = t('qd.go'); small.textContent = me >= 0 ? (tapped ? t('qd.sent') : t('qd.goD')) : '';
        zone.disabled = me < 0 || tapped;
      } else if (P.ph === 'show') {
        const x = R[R.length - 1] || [];
        if (fresh && !final && x !== last) { last = x; MV.audio.play(x[2] === me ? 'coin' : x[2] === -1 ? 'click' : me >= 0 ? 'err' : 'click'); }
        big.textContent = x[2] === -1 ? t('qd.noPoint') : x[2] === me ? t('qd.youPt') : t('qd.pt', { n: nm(x[2]) });
        small.textContent = x[0] === -1 || x[1] === -1 ? t('qd.jumped', { n: nm(x[0] === -1 ? 0 : 1) }) : x[2] >= 0 ? `${fmt(x[x[2]])}` : t('qd.noShot');
        zone.disabled = true;
        box.style.setProperty('--sc', x[2] >= 0 ? SC[x[2]] : '#8a90b0');
      }
    };
    const tap = async () => {
      if (zone.disabled || tapped || done || me < 0) return;
      const P = cur.pub || {};
      if (P.ph !== 'wait' && P.ph !== 'go') return;
      tapped = true; zone.disabled = true;
      const ms = P.ph === 'go' && shownAt ? Math.round(performance.now() - shownAt) : 0;
      if (P.ph === 'go') small.textContent = `${Math.max(ms, 0)} ms`; else { big.textContent = t('qd.early'); MV.audio.play('err'); }
      const ok = await ctx.pick(ms);
      if (!ok && sh.isConnected) paint(cur);
    };
    zone.addEventListener('pointerdown', e => { e.preventDefault(); tap(); });
    zone.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
    const onKey = e => { if (e.code === 'Space' && sh.isConnected && !/input|textarea/i.test((e.target && e.target.tagName) || '')) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', onKey);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { document.removeEventListener('keydown', onKey); } };
  };

  MV.register({
    id: 'draw', cat: 'duel', icon: 'draw', col: ['#ffcb52', '#3ad8ff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 50% 30%, #fff1b8, transparent 45%), linear-gradient(160deg, #c2541f, #3b1d8f)',
    art: () => `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" fill="#0a0b22" opacity=".5"/><circle cx="60" cy="60" r="34" fill="none" stroke="#ffcb52" stroke-width="5"/><circle cx="60" cy="60" r="20" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/><circle cx="60" cy="60" r="7" fill="#ff4d6d"/><path d="M60 10v18M60 92v18M10 60h18M92 60h18" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M88 22l6-12M98 30l12-5" stroke="#3ad8ff" stroke-width="4" stroke-linecap="round"/></svg>`,
    tag: () => `<span>${t('qd.tag')}</span>`,
    recTag: d => d.pub && d.pub.r ? `${d.pub.sa || 0} : ${d.pub.sb || 0}` : '',
    sideTag: (d, k) => d.pub && d.pub.r && (d.st === 'live' || d.st === 'done') ? t('qd.pts', { n: k === 'a' ? d.pub.sa || 0 : d.pub.sb || 0 }) : '',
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
  const G = MV.games.draw; G.mount = o => D.mount(o, G);
})();
