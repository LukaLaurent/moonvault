MV.register({
  id: 'keno', icon: 'keno', col: ['#2ef2a6', '#1f8bff'], edge: '1%', max: '940×',
  bg: 'radial-gradient(circle at 30% 20%, #a6ffd9, transparent 55%), linear-gradient(160deg, #12c987, #1f5bd6)',
  art: () => { let c = ''; const on = [1, 6, 8, 12, 13, 18]; for (let i = 0; i < 20; i++) { const x = 14 + (i % 5) * 20, y = 18 + Math.floor(i / 5) * 22; c += `<rect x="${x}" y="${y}" width="16" height="18" rx="4" fill="${on.includes(i) ? (i % 2 ? '#ffcb52' : '#fff') : 'rgba(255,255,255,.25)'}"/>`; } return `<svg viewBox="0 0 120 120">${c}<circle cx="92" cy="96" r="14" fill="#ffcb52" stroke="#fff" stroke-width="3"/><text x="92" y="101" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="13" fill="#1a1540">7</text></svg>`; },
  payouts: () => `<div class="gd-tbl keno">${[3, 5, 7, 10].map(n => `<div class="gd-tr"><b>${MV.t('keno.picks', { n })}</b>${MM.KENO[n].map((m, k) => m ? `<span class="num">${k}: ${m}×</span>` : '').join('')}</div>`).join('')}</div>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save;
    const st = s.keno = s.keno || { picks: [3, 7, 12, 18, 25, 33] };
    stage.innerHTML = `<div class="k-grid">${Array.from({ length: 40 }, (_, i) => `<button class="k-n num" data-n="${i + 1}"><span>${i + 1}</span></button>`).join('')}</div><div class="k-pay"></div>`;
    const grid = $('.k-grid', stage), pay = $('.k-pay', stage);
    let busy = false;
    const paint = (hits) => {
      $$('.k-n', grid).forEach(b => b.classList.toggle('pick', st.picks.includes(+b.dataset.n)));
      const T = MM.KENO[st.picks.length];
      pay.innerHTML = T ? T.map((m, k) => `<div class="k-p ${hits === k ? (m ? 'hit' : 'miss') : ''}"><b class="num">${m ? m + '×' : '0×'}</b><span>${t('keno.hits', { n: k })}</span></div>`).join('') : `<div class="k-empty mut">${t('keno.pick')}</div>`;
      if (bp) bp.btn.disabled = !st.picks.length || busy;
    };
    const clearDraw = () => $$('.k-n', grid).forEach(b => b.classList.remove('drawn', 'hit'));
    let bp;
    bp = UI.betPanel(panel, {
      game: 'keno', auto: true,
      onBet: async amt => {
        if (!st.picks.length) return null;
        busy = true; lockPicks(true);
        const R = await MV.B.play('keno', amt, { picks: st.picks });
        if (!R) { busy = false; lockPicks(false); return null; }
        MV.audio.play('bet'); clearDraw(); paint();
        const draw = R.out.draw; let hits = 0;
        for (const n of draw) {
          const b = grid.children[n - 1], hit = st.picks.includes(n);
          b.classList.add('drawn'); if (hit) { b.classList.add('hit'); hits++; MV.audio.play('gem'); } else MV.audio.play('tick');
          await MV.sleep(s.opt.fast ? 35 : 120);
        }
        const m = MM.KENO[st.picks.length][hits];
        const row = R.row; R.done();
        paint(hits); MV.audio.play(m > 1 ? 'win' : m ? 'click' : 'lose');
        if (m > 1) UI.celebrate(row, pay);
        busy = false; lockPicks(false); paint(hits);
        return { win: m > 1, profit: row.p };
      }
    });
    bp.extra.innerHTML = `<div class="row2"><button class="btn kAuto">${MV.icon('shuffle')}${t('keno.auto')}</button><button class="btn kClear">${MV.icon('close')}${t('rou.clear')}</button></div><div class="mut s-note">${t('keno.note')}</div>`;
    const lockPicks = b => { grid.classList.toggle('locked', b); $('.kAuto', panel).disabled = b; $('.kClear', panel).disabled = b; };
    grid.addEventListener('click', e => {
      const b = e.target.closest('.k-n'); if (!b || busy || bp.auto()) return;
      const n = +b.dataset.n, i = st.picks.indexOf(n);
      if (i >= 0) st.picks.splice(i, 1); else if (st.picks.length < 10) st.picks.push(n); else { MV.audio.play('err'); return; }
      clearDraw(); MV.audio.play('chip'); MV.persist(); paint();
    });
    panel.addEventListener('click', e => {
      if (busy) return;
      if (e.target.closest('.kAuto')) { const n = st.picks.length || 10; const a = MM.kenoDraw(MV.rnd); st.picks = a.slice(0, n); clearDraw(); MV.persist(); paint(); MV.audio.play('chip'); }
      if (e.target.closest('.kClear')) { st.picks = []; clearDraw(); MV.persist(); paint(); MV.audio.play('click'); }
    });
    paint();
    return { destroy() { bp.destroy(); } };
  }
});
