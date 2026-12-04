(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, C = MV.CaseUI;
  const board = d => `<div class="bt-head"><span class="bt-case">${C.caseArt(d.p.c)}<b>${t('case.' + d.p.c)}</b><span class="mut num">× ${d.p.n}</span></span><span class="bt-rd mut num"></span></div><div class="bt-board"><div class="bt-col a"><div class="bt-reel"></div><div class="bt-got"></div><div class="bt-tot num">${MV.coinSvg()}<span>0.00</span></div></div><div class="bt-col b"><div class="bt-reel"></div><div class="bt-got"></div><div class="bt-tot num">${MV.coinSvg()}<span>0.00</span></div></div></div>`;
  const chip = (c, i, pr) => `<span class="bt-it ${C.TIER(i)}" style="--ic:${C.COL[i]}" title="${C.name(i)}">${C.art(i)}<small class="num">${MV.fmtShort(Math.floor(MM.CASES[c].m[i] * pr))}</small></span>`;

  MV.register({
    id: 'battle', cat: 'duel', icon: 'box', col: ['#ff6fcf', '#8c6bff'], edge: '5%', max: '2,000×',
    bg: 'radial-gradient(circle at 25% 20%, #ffb3e6, transparent 55%), linear-gradient(160deg, #d43aa0, #4b2bd6)',
    art: () => `<svg viewBox="0 0 120 120"><defs><linearGradient id="btA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd1ef"/></linearGradient><linearGradient id="btB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9e3d"/></linearGradient></defs><g transform="rotate(-10 34 70)"><path d="M34 44l26 12v28L34 96 8 84V56z" fill="url(#btA)"/><path d="M8 56l26 12 26-12M34 68v28" stroke="#d43aa0" stroke-width="2.5" fill="none"/></g><g transform="rotate(10 86 70)"><path d="M86 44l26 12v28L86 96 60 84V56z" fill="url(#btB)"/><path d="M60 56l26 12 26-12M86 68v28" stroke="#b8650a" stroke-width="2.5" fill="none"/></g><path d="M60 10l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z" fill="#fff"/></svg>`,
    feeKey: 'bt.fee',
    def: { c: 'nebula', n: 2 },
    opts: {
      html: st => UI.field(t('case.pick'), C.picker(st)) + UI.field(t('bt.rounds'), `<div class="seg btN">${[1, 2, 3, 4, 5].map(n => `<button data-n="${n}" class="${st.n === n ? 'on' : ''}">${n}</button>`).join('')}</div>`, t('bt.roundsH')),
      bind: (el, st, ch) => el.addEventListener('click', e => {
        const c = e.target.closest('[data-case]'); if (c && !c.disabled) { st.c = c.dataset.case; $$('[data-case]', el).forEach(x => x.classList.toggle('on', x === c)); MV.audio.play('click'); ch(); }
        const n = e.target.closest('.btN [data-n]'); if (n && !n.disabled) { st.n = +n.dataset.n; $$('.btN [data-n]', el).forEach(x => x.classList.toggle('on', x === n)); MV.audio.play('click'); ch(); }
      })
    },
    cost: (amt, st) => amt * st.n,
    params: st => ({ c: st.c, n: st.n }),
    again: (d, side, st) => { st.c = d.p.c; st.n = d.p.n; },
    tag: d => `<span class="bt-tag">${C.caseArt(d.p.c, 'sm')}${t('case.' + d.p.c)} × ${d.p.n}</span>`,
    recTag: d => d.pub && d.pub.va != null ? `${MV.fmtShort(+d.pub.va)} : ${MV.fmtShort(+d.pub.vb)}` : '',
    final: (sh, d) => {
      sh.innerHTML = board(d); const pr = d.amt / d.p.n;
      ['a', 'b'].forEach(k => {
        const col = $('.bt-col.' + k, sh), L = d.pub['i' + k] || [];
        $('.bt-got', col).innerHTML = L.map(i => chip(d.p.c, i, pr)).join('');
        $('.bt-tot span', col).textContent = MV.fmt(+d.pub['v' + k] || 0);
        const best = L.length ? Math.max(...L) : 0;
        $('.bt-reel', col).innerHTML = `<div class="creel v done fin ${C.TIER(best)}"><div class="reel-s">${C.tile(d.p.c, best, 'win hit')}</div></div>`;
      });
      $$('.bt-col', sh).forEach((el, i) => { el.classList.toggle('w', d.win === i); el.classList.toggle('l', d.win === 1 - i); });
    },
    async reveal(sh, d, o) {
      sh.innerHTML = board(d);
      const pr = d.amt / d.p.n, ia = d.pub.ia || [], ib = d.pub.ib || [], m = MM.CASES[d.p.c].m;
      const cols = $$('.bt-col', sh), rd = $('.bt-rd', sh); let sa = 0, sb = 0;
      for (let r = 0; r < ia.length; r++) {
        if (!sh.isConnected) return;
        rd.textContent = t('bt.round', { r: r + 1, n: ia.length });
        await Promise.all([C.reel($('.bt-reel', cols[0]), d.p.c, ia[r], { vert: true, dur: o.fast ? 1100 : 2600 }), C.reel($('.bt-reel', cols[1]), d.p.c, ib[r], { vert: true, dur: o.fast ? 1100 : 2600 })]);
        sa += m[ia[r]]; sb += m[ib[r]];
        $('.bt-got', cols[0]).insertAdjacentHTML('beforeend', chip(d.p.c, ia[r], pr));
        $('.bt-got', cols[1]).insertAdjacentHTML('beforeend', chip(d.p.c, ib[r], pr));
        UI.countTo($('.bt-tot span', cols[0]), Math.floor((sa - m[ia[r]]) * pr), Math.floor(sa * pr));
        UI.countTo($('.bt-tot span', cols[1]), Math.floor((sb - m[ib[r]]) * pr), Math.floor(sb * pr));
        cols[0].classList.toggle('lead', sa > sb); cols[1].classList.toggle('lead', sb > sa);
        await D.sleep(700);
      }
      $('.bt-tot span', cols[0]).textContent = MV.fmt(+d.pub.va || 0);
      $('.bt-tot span', cols[1]).textContent = MV.fmt(+d.pub.vb || 0);
      cols.forEach((el, i) => { el.classList.remove('lead'); el.classList.toggle('w', d.win === i); el.classList.toggle('l', d.win === 1 - i); });
      rd.textContent = d.win === -1 ? t('dl.draw') : (D.isMe(d.win === 0 ? d.a : d.b) ? t('bt.youTake', { v: MV.fmt((+d.pub.va || 0) + (+d.pub.vb || 0)) }) : t('bt.takes', { n: UI.esc(D.nm(d.win === 0 ? d.a : d.b)), v: MV.fmt((+d.pub.va || 0) + (+d.pub.vb || 0)) }));
      await D.sleep(300);
    }
  });
  const G = MV.games.battle; G.mount = o => D.mount(o, G);
  G.payouts = () => C.odds((MV.save.battle && MV.save.battle.c) || 'nebula');
})();
