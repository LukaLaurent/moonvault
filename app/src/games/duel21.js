(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const SC = ['#8c6bff', '#ffcb52'];
  const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const moon = `<svg viewBox="0 0 24 24"><path d="M17 15A7 7 0 0 1 9 7a7 7 0 1 0 8 8z" fill="#ffcb52"/></svg>`;
  const cardHtml = (c, back) => { const r = c % 13 + 1, s = Math.floor(c / 13); return `<div class="pcard ${back ? 'back' : ''} ${s === 1 || s === 2 ? 'red' : ''}"><div class="in"><div class="face"><span class="ck">${RK[r]}<i>${SU[s]}</i></span><span class="cs">${SU[s]}</span><span class="ck br">${RK[r]}<i>${SU[s]}</i></span></div><div class="bk">${moon}</div></div></div>`; };

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1, top = me === 0 ? 1 : me === 1 ? 0 : 1;
    sh.innerHTML = `<div class="b21">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      ${[top, 1 - top].map(k => `<div class="hand b21-h" data-k="${k}" style="--sc:${SC[k]}"><div class="b21-n"><span class="b21-who"></span><span class="b21-st"></span><b class="bj-tot num"></b></div><div class="bj-cards"></div></div>`).join('')}
      <div class="b21-act ${me < 0 ? 'off' : ''}"><button class="btn big" data-v="1">${MV.icon('plus')}${t('d21.hit')}</button><button class="btn big pri" data-v="0">${MV.icon('hand')}${t('d21.stand')}</button></div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh), act = $('.b21-act', sh), box = $('.b21', sh);
    const hand = k => sh.querySelector(`.b21-h[data-k="${k}"]`);
    let cur = d, pending = false, done = false;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, H = P.h || [[], []], S = P.s || [false, false];
      [0, 1].forEach(k => {
        const el = hand(k), host = $('.bj-cards', el), n = host.children.length, tot = D.tot(H[k]);
        $('.b21-who', el).innerHTML = D.who(k ? d2.b : d2.a);
        (H[k] || []).slice(n).forEach((c, j) => {
          host.insertAdjacentHTML('beforeend', cardHtml(c, !final));
          if (!final) { const cd = host.lastElementChild; setTimeout(() => { cd.classList.remove('back'); MV.audio.play('card'); }, 60 + j * 160); }
        });
        $('.bj-tot', el).textContent = H[k] && H[k].length ? tot : '';
        $('.b21-st', el).textContent = d2.st === 'done' ? '' : tot > 21 ? '' : S[k] ? t('d21.stood') : '';
        el.classList.toggle('act', d2.st === 'live' && P.tn === k);
        el.classList.toggle('win', d2.st === 'done' && d2.win === k);
        el.classList.toggle('lose', d2.st === 'done' && d2.win === 1 - k);
        el.classList.toggle('push', d2.st === 'done' && d2.win === -1);
      });
      if (d2.st === 'done') {
        done = true;
        const w = d2.win, r = P.r || [D.tot(H[0]), D.tot(H[1])];
        if (w === -1) say.textContent = t('d21.push', { n: r[0] });
        else if (P.bust != null) say.textContent = P.bust === me ? t('d21.youBust') : t('d21.bust', { n: nm(P.bust) });
        else say.textContent = w === me ? t('d21.youBeat', { a: r[w], b: r[1 - w] }) : t('d21.beat', { n: nm(w), a: r[w], b: r[1 - w] });
        sub.textContent = t('d21.final', { a: r[0], b: r[1] });
        box.style.setProperty('--sc', w === -1 ? '#c99a3b' : SC[w]);
      } else if (d2.st === 'live') {
        say.textContent = P.tn === me ? t('d21.yourTurn') : t('d21.turn', { n: nm(P.tn) });
        sub.textContent = t('d21.sub');
        box.style.setProperty('--sc', SC[P.tn]);
      }
      const live = d2.st === 'live' && P.tn === me && !pending && !done;
      act.classList.toggle('off', me < 0 || done);
      $$('button', act).forEach(b => { b.disabled = !live; });
    };
    act.addEventListener('click', async e => {
      const b = e.target.closest('[data-v]'); if (!b || b.disabled || pending) return;
      pending = true; $$('button', act).forEach(x => { x.disabled = true; }); MV.audio.play('click');
      const ok = await ctx.pick(+b.dataset.v);
      pending = false;
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const P = cur.pub || {}, left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = P.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot ? Math.min(100, left / 8000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && P.tn === me && left < 3000);
    }, 100);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'duel21', cat: 'duel', icon: 'cards', col: ['#2ef2a6', '#8c6bff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 30% 20%, #8dffd2, transparent 55%), linear-gradient(160deg, #0f9b6c, #2b3fb8)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-12 44 64)"><rect x="18" y="28" width="52" height="72" rx="8" fill="#fff" opacity=".9"/><path d="M44 52c-6-8-16-2-12 6 2 4 12 12 12 12s10-8 12-12c4-8-6-14-12-6z" fill="#ff4d6d"/></g><g transform="rotate(10 76 60)"><rect x="50" y="22" width="52" height="72" rx="8" fill="#fff"/><path d="M76 40c-8 10-16 14-16 22 0 6 7 9 13 5l-3 9h12l-3-9c6 4 13 1 13-5 0-8-8-12-16-22z" fill="#1a1540"/></g><circle cx="92" cy="92" r="17" fill="#ffcb52" stroke="#fff" stroke-width="3"/><path d="M84 87c0-4 7-5 7-1 0 3-7 6-7 10h8M97 84l3-2v15" stroke="#3a2300" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    tag: () => `<span>${t('d21.tag')}</span>`,
    recTag: d => d.pub && d.pub.r ? `${d.pub.r[0]} : ${d.pub.r[1]}` : '',
    sideTag: (d, k) => d.pub && d.pub.h && (d.st === 'live' || d.st === 'done') ? String(D.tot(d.pub.h[k === 'a' ? 0 : 1])) : '',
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
  const G = MV.games.duel21; G.mount = o => D.mount(o, G);
})();
