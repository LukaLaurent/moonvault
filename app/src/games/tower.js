MV.register({
  id: 'tower', icon: 'tower', col: ['#b48cff', '#ff4d6d'], edge: '1%', max: '19,486×',
  bg: 'radial-gradient(circle at 50% 15%, #e0ccff, transparent 55%), linear-gradient(160deg, #8c6bff, #c4246b)',
  art: () => { let r = ''; for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) { const safe = (x + y) % 3 !== 1; r += `<rect x="${24 + x * 25}" y="${16 + y * 19}" width="21" height="15" rx="4" fill="${y > 2 ? (safe ? '#2ef2a6' : '#ff4d6d') : 'rgba(255,255,255,.28)'}"/>`; } return `<svg viewBox="0 0 120 120">${r}<path d="M60 4l4 6h-8z" fill="#ffcb52"/><circle cx="60" cy="112" r="4" fill="#fff"/></svg>`; },
  payouts: () => `<div class="gd-tbl"><div class="gd-th"><span>${MV.t('tower.diff')}</span><span>${MV.t('tower.safe')}</span>${[1, 5, 9].map(n => `<span>${MV.t('tower.fl', { n })}</span>`).join('')}</div>${MM.TOWER.map((d, i) => `<div class="gd-tr"><b>${MV.t('tower.' + d.id)}</b><span>${d.safe}/${d.cols}</span><span class="num">${MV.fmtX(MM.towerMult(i, 1))}</span><span class="num">${MV.fmtX(MM.towerMult(i, 5))}</span><span class="num">${MV.fmtX(MM.towerMult(i, 9))}</span></div>`).join('')}</div>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save, N = MM.TOWER_ROWS;
    const st = s.tower = s.tower || { lvl: 1 };
    stage.innerHTML = `<div class="t-wrap"><div class="t-board"></div></div>`;
    const board = $('.t-board', stage);
    let G = null, busy = false;
    const star = `<svg viewBox="0 0 40 40"><path d="M20 4l4.8 10.2 11.2 1.3-8.3 7.6 2.3 11L20 28.5 10 34.1l2.3-11L4 15.5l11.2-1.3z" fill="#ffcb52" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg>`;
    const skull = `<svg viewBox="0 0 40 40"><path d="M20 5c-8 0-13 5.5-13 12.5 0 4 2 7 4.5 8.5V31h17v-5c2.5-1.5 4.5-4.5 4.5-8.5C33 10.5 28 5 20 5z" fill="#ff4d6d"/><circle cx="14.5" cy="18" r="3.5" fill="#1a1030"/><circle cx="25.5" cy="18" r="3.5" fill="#1a1030"/><path d="M16 31v4M20 31v4M24 31v4" stroke="#ff4d6d" stroke-width="2.5"/></svg>`;
    const build = () => {
      const d = MM.TOWER[G ? G.lvl : st.lvl];
      board.style.setProperty('--cols', d.cols);
      board.innerHTML = Array.from({ length: N }, (_, ri) => { const r = N - 1 - ri; return `<div class="t-row" data-r="${r}"><span class="t-m num">${MV.fmtX(MM.towerMult(G ? G.lvl : st.lvl, r + 1))}</span>${Array.from({ length: d.cols }, (_, c) => `<button class="t-cell" data-c="${c}"></button>`).join('')}</div>`; }).join('');
      rows();
    };
    const rowEl = r => board.querySelector(`.t-row[data-r="${r}"]`);
    const rows = () => { $$('.t-row', board).forEach(e => { const r = +e.dataset.r; e.classList.toggle('act', !!G && !G.over && r === G.row); e.classList.toggle('done', !!G && r < G.row); }); };
    const bp = UI.betPanel(panel, { game: 'tower', auto: false, custom: () => main() });
    bp.extra.innerHTML = UI.field(t('tower.diff'), `<div class="seg tDiff">${MM.TOWER.map((d, i) => `<button data-d="${i}" class="${st.lvl === i ? 'on' : ''}">${t('tower.' + d.id)}</button>`).join('')}</div>`) + `<div class="m-info"><div><span>${t('tower.floor')}</span><b class="num tF"></b></div><div><span>${t('mines.next')}</span><b class="num tN"></b></div></div>` + UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`, '<span class="num tX"></span>') + `<button class="btn tRand" style="width:100%">${MV.icon('shuffle')}${t('mines.random')}</button>`;
    const info = () => {
      const lvl = G ? G.lvl : st.lvl, row = G ? G.row : 0, a = G ? G.amt : bp.amt(), cur = row ? MM.towerMult(lvl, row) : 0;
      $('.tF', panel).textContent = `${row} / ${N}`;
      $('.tN', panel).textContent = row < N ? MV.fmtX(MM.towerMult(lvl, row + 1)) : '-';
      $('.tX', panel).textContent = cur ? MV.fmtX(cur) : '';
      $('.pw', panel).innerHTML = UI.money(row ? Math.floor(a * cur) - a : 0);
      $('.tRand', panel).disabled = !G;
      $$('.tDiff button', panel).forEach(b => b.disabled = !!G);
      if (G) { bp.setLabel(row ? `${t('mines.cash')} <span class="num">${MV.fmt(Math.floor(a * cur))}</span>` : t('tower.climb'), row ? 'gold' : 'vio'); bp.btn.disabled = !row || busy; }
      else { bp.setLabel(t('bp.bet')); bp.btn.disabled = busy; }
    };
    const start = async () => {
      if (busy) return; busy = true; bp.btn.disabled = true;
      const R = await MV.B.start('tower', bp.amt(), { lvl: st.lvl }); busy = false;
      if (!R) { info(); return; }
      G = { amt: bp.amt(), lvl: R.pub.lvl, row: 0, over: false };
      MV.audio.play('bet'); bp.lock(true); build(); board.classList.add('live'); info();
    };
    const reveal = traps => {
      if (!traps) return;
      for (let r = 0; r < N; r++) { const e = rowEl(r); e.querySelectorAll('.t-cell').forEach((b, c) => { if (b.classList.contains('open')) return; const trap = traps[r].includes(c); b.classList.add('ghost', trap ? 'trap' : 'safe'); b.innerHTML = trap ? skull : star; }); }
    };
    const finish = R => {
      G.over = true; reveal(R.traps); rows();
      R.done();
      if (R.row.p > 0) { MV.audio.play('win'); UI.celebrate(R.row, board); }
      G = null; board.classList.remove('live'); bp.lock(false); info();
    };
    const lost = () => { G = null; board.classList.remove('live'); bp.lock(false); build(); info(); };
    const cash = async () => {
      if (!G || busy || !G.row) return; busy = true; bp.btn.disabled = true;
      const R = await MV.B.act('tower', { cash: 1 }); busy = false;
      if (R.error) { if (R.error === 'none') lost(); else info(); return; }
      finish(R);
    };
    const pick = async c => {
      if (!G || G.over || busy) return;
      busy = true;
      const r = G.row, b = rowEl(r).children[c + 1];
      b.classList.add('wait');
      const R = await MV.B.act('tower', { pick: c }); busy = false; b.classList.remove('wait');
      if (R.error) { if (R.error === 'none') lost(); return; }
      b.classList.add('open', R.trap ? 'trap' : 'safe'); b.innerHTML = R.trap ? skull : star;
      if (R.trap) { MV.audio.play('boom'); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); finish(R); return; }
      G.row = r + 1; MV.audio.play('gem'); UI.fly(MV.fmtX(MM.towerMult(G.lvl, G.row)), 'pos', b);
      if (R.row) return finish(R);
      rows(); info();
    };
    const main = () => { if (!G) start(); else if (G.row) cash(); };
    board.addEventListener('click', e => { const b = e.target.closest('.t-cell'); if (!b || !G) return; const r = +b.closest('.t-row').dataset.r; if (r === G.row) pick(+b.dataset.c); });
    panel.addEventListener('click', e => {
      const d = e.target.closest('[data-d]'); if (d && !d.disabled) { st.lvl = +d.dataset.d; $$('.tDiff button', panel).forEach(x => x.classList.toggle('on', x === d)); MV.persist(); build(); info(); MV.audio.play('click'); }
      if (e.target.closest('.tRand') && G) pick(Math.floor(MV.rnd() * MM.TOWER[G.lvl].cols));
    });
    const L = MV.B.live('tower');
    if (L) { G = { amt: L.amt, lvl: L.pub.lvl, row: L.pub.row, over: false }; bp.setAmt(L.amt); bp.lock(true); board.classList.add('live'); }
    build(); info();
    return { destroy() { if (G) MV.B.act('tower', { end: 1 }).then(R => { if (R && R.done) R.done(); }); bp.destroy(); } };
  }
});
