(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const H = ['✊', '✋', '✌️'];
  const KEY = ['rps.rock', 'rps.paper', 'rps.scissors'];
  const board = mine => `<div class="rps">
    <div class="rps-score"><b class="num sa">0</b><div class="rps-pips"></div><b class="num sb">0</b></div>
    <div class="rps-arena"><div class="rps-hand a"><span>?</span></div><div class="rps-mid"><b class="rps-say"></b><small class="mut rps-sub"></small></div><div class="rps-hand b"><span>?</span></div></div>
    ${mine ? `<div class="rps-btns">${H.map((h, i) => `<button class="rps-b" data-rp="${i}"><span>${h}</span><b>${t(KEY[i])}</b></button>`).join('')}</div>` : ''}
    <div class="rps-timer"><div class="c-bar"><i></i></div></div>
  </div>`;
  const pips = d => { const r = d.pub.r || []; return Array.from({ length: Math.max(3, r.length + (d.st === 'live' && d.pub.ph === 'pick' ? 1 : 0)) }, (_, i) => { const x = r[i]; if (!x) return `<i class="${i === r.length ? 'cur' : ''}"></i>`; const res = (x[0] - x[1] + 3) % 3; return `<i class="${res === 1 ? 'a' : res === 2 ? 'b' : 'd'}"></i>`; }).join(''); };

  const mk = (sh, d, ctx) => {
    const mine = !!ctx.side;
    sh.innerHTML = board(mine);
    let shown = -1, my = null, myRound = -1, cur = d;
    const hands = $$('.rps-hand', sh), say = $('.rps-say', sh), sub = $('.rps-sub', sh), bar = $('.rps-timer i', sh);
    const setHand = (el, v, cls) => { el.className = 'rps-hand ' + (el.classList.contains('a') ? 'a ' : 'b ') + (cls || ''); el.firstElementChild.textContent = v == null ? '?' : H[v]; };
    const btns = () => $$('[data-rp]', sh).forEach(b => { const i = +b.dataset.rp; b.disabled = !(cur.st === 'live' && cur.pub.ph === 'pick') || my != null; b.classList.toggle('on', my === i); });
    const draw = (d, final) => {
      cur = d; const r = d.pub.r || [];
      $('.sa', sh).textContent = d.pub.sa || 0; $('.sb', sh).textContent = d.pub.sb || 0;
      $('.rps-pips', sh).innerHTML = pips(d);
      if (myRound !== r.length) { my = null; myRound = r.length; }
      if ((d.pub.ph === 'show' || final) && r.length && shown !== r.length) {
        shown = r.length;
        const [pa, pb] = r[r.length - 1], res = (pa - pb + 3) % 3;
        setHand(hands[0], pa, 'show ' + (res === 1 ? 'win' : res === 2 ? 'lose' : 'tie'));
        setHand(hands[1], pb, 'show ' + (res === 2 ? 'win' : res === 1 ? 'lose' : 'tie'));
        const meWon = (res === 1 && ctx.side === 'a') || (res === 2 && ctx.side === 'b');
        say.textContent = res === 0 ? t('rps.tie') : (D.isMe(res === 1 ? d.a : d.b) ? t('rps.youTake') : t('rps.takes', { n: UI.esc(D.nm(res === 1 ? d.a : d.b)) }));
        sub.textContent = `${t(KEY[pa])} ${t('dl.vs')} ${t(KEY[pb])}`;
        MV.audio.play(res === 0 ? 'click' : ctx.side ? (meWon ? 'gem' : 'lose') : 'card');
      } else if (d.pub.ph === 'pick' && !final) {
        const meA = ctx.side === 'a', meB = ctx.side === 'b';
        setHand(hands[0], meA ? my : null, 'wait ' + (d.pub.wpa || (meA && my != null) ? 'ready' : ''));
        setHand(hands[1], meB ? my : null, 'wait ' + (d.pub.wpb || (meB && my != null) ? 'ready' : ''));
        const oppReady = meA ? d.pub.wpb : meB ? d.pub.wpa : false;
        say.textContent = ctx.side ? (my != null ? t('rps.waitOpp') : t('rps.pick')) : t('rps.watch');
        sub.textContent = oppReady ? t('rps.oppReady') : t('rps.round', { r: r.length + 1 });
      }
      btns();
    };
    sh.addEventListener('click', async e => {
      const b = e.target.closest('[data-rp]'); if (!b || b.disabled) return;
      my = +b.dataset.rp; myRound = (cur.pub.r || []).length; MV.audio.play('chip'); draw(cur);
      const ok = await ctx.pick(my);
      if (!ok && sh.isConnected) { my = null; btns(); }
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, tot = cur.pub.ph === 'pick' ? 10000 : 2600;
      bar.style.width = (cur.st === 'live' ? Math.min(100, left / tot * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.pub.ph === 'pick' && left < 3500 && my == null && !!ctx.side);
    }, 100);
    const onKey = e => { if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return; const i = { Digit1: 0, Digit2: 1, Digit3: 2, KeyR: 0, KeyP: 1, KeyS: 2 }[e.code]; if (i == null) return; const b = sh.querySelector(`[data-rp="${i}"]`); if (b && !b.disabled) b.click(); };
    document.addEventListener('keydown', onKey);
    draw(d);
    return { keep: true, update: draw, final: d2 => draw(d2, true), destroy() { clearInterval(iv); document.removeEventListener('keydown', onKey); } };
  };

  MV.register({
    id: 'rps', cat: 'duel', icon: 'hand', col: ['#2ef2a6', '#3ad8ff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 70% 25%, #a8ffe0, transparent 55%), linear-gradient(160deg, #12c987, #1f8bff)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-14 34 40)"><path d="M14 34c0-9 6-15 15-16 4-6 13-7 18-2 7 0 12 6 11 13 4 4 4 12-1 16-3 8-11 12-20 11-13 0-23-9-23-22z" fill="#fff"/><path d="M28 30c4-3 9-3 13 0M33 42c5-2 10-2 14 1" stroke="#12a878" stroke-width="3" fill="none" stroke-linecap="round"/></g><g transform="rotate(10 88 46)"><rect x="68" y="18" width="40" height="52" rx="7" fill="#fff"/><path d="M76 32h24M76 42h24M76 52h16" stroke="#1f8bff" stroke-width="3.5" stroke-linecap="round"/></g><g transform="translate(60 86) rotate(-30)"><circle cx="-14" cy="12" r="9" fill="none" stroke="#ffe08a" stroke-width="6"/><circle cx="14" cy="12" r="9" fill="none" stroke="#ffe08a" stroke-width="6"/><path d="M-8 5L18-26M8 5L-18-26" stroke="#fff" stroke-width="6.5" stroke-linecap="round"/><circle cx="0" cy="-3" r="3" fill="#12a878"/></g></svg>`,
    tag: () => `<span>${t('rps.tag')}</span>`,
    recTag: d => d.pub ? `${d.pub.sa || 0} : ${d.pub.sb || 0}` : '',
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), pick: async () => false, now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, pick: async () => false, now: () => Date.now() });
      v.final(d);
      await D.sleep(1500);
      v.destroy();
    }
  });
  const G = MV.games.rps; G.mount = o => D.mount(o, G);
})();
