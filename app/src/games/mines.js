MV.register({
  id: 'mines', icon: 'mines', col: ['#ffcb52', '#ff7a3d'], edge: '1%', max: '5,000,000×',
  bg: 'radial-gradient(circle at 30% 25%, #ffe9a8, transparent 55%), linear-gradient(160deg, #f5a623, #d9482b)',
  art: () => `<svg viewBox="0 0 120 120"><g fill="#fff" fill-opacity=".22"><rect x="8" y="8" width="30" height="30" rx="7"/><rect x="45" y="8" width="30" height="30" rx="7"/><rect x="82" y="8" width="30" height="30" rx="7"/><rect x="8" y="45" width="30" height="30" rx="7"/><rect x="82" y="45" width="30" height="30" rx="7"/><rect x="8" y="82" width="30" height="30" rx="7"/><rect x="45" y="82" width="30" height="30" rx="7"/></g><rect x="45" y="45" width="30" height="30" rx="7" fill="#1a1540" fill-opacity=".5"/><path d="M60 49l9 9-9 13-9-13z" fill="#2ef2a6"/><path d="M60 49l9 9h-18z" fill="#bfffe6"/><rect x="82" y="82" width="30" height="30" rx="7" fill="#1a1540" fill-opacity=".5"/><circle cx="96" cy="99" r="8" fill="#ff4d6d"/><path d="M101 92l4-4" stroke="#ffcb52" stroke-width="3" stroke-linecap="round"/></svg>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save;
    const st = s.mines = s.mines || { n: 3 };
    let game = null, busy = false;
    stage.innerHTML = `<div class="m-wrap"><div class="m-grid">${Array.from({ length: 25 }, (_, i) => `<button class="tile" data-i="${i}" aria-label="${t('mines.tile')} ${i + 1}"><span class="tf"></span></button>`).join('')}</div><div class="m-pop num"></div></div>`;
    const grid = $('.m-grid', stage), pop = $('.m-pop', stage);
    const gemSvg = `<svg viewBox="0 0 40 40"><defs><linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfffe6"/><stop offset=".5" stop-color="#2ef2a6"/><stop offset="1" stop-color="#0a9e6b"/></linearGradient></defs><path d="M20 4l13 11-13 21L7 15z" fill="url(#gm)"/><path d="M20 4l13 11H7z" fill="#e8fff6" opacity=".7"/><path d="M7 15h26L20 36z" fill="#000" opacity=".12"/></svg>`;
    const mineSvg = `<svg viewBox="0 0 40 40"><circle cx="19" cy="22" r="11" fill="#ff4d6d"/><circle cx="15" cy="18" r="3.5" fill="#fff" opacity=".6"/><path d="M26 14l5-5" stroke="#ffcb52" stroke-width="3" stroke-linecap="round"/><circle cx="32" cy="8" r="3" fill="#ffcb52"/></svg>`;
    const bp = UI.betPanel(panel, { game: 'mines', auto: false, custom: () => main() });
    bp.extra.innerHTML = `
      ${UI.field(t('mines.mines'), `<select class="sel mN keep">${Array.from({ length: 24 }, (_, i) => `<option value="${i + 1}" ${i + 1 === st.n ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>`)}
      <div class="m-info"><div><span>${t('mines.gems')}</span><b class="num mG"></b></div><div><span>${t('mines.next')}</span><b class="num mNx"></b></div></div>
      ${UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`, '<span class="num mX"></span>')}
      <button class="btn mRand" style="width:100%">${MV.icon('shuffle')}${t('mines.random')}</button>`;
    const sel = $('.mN', panel), rand = $('.mRand', panel);
    const info = () => {
      const n = game ? game.n : +sel.value, picks = game ? game.picks : 0, a = game ? game.amt : bp.amt();
      $('.mG', panel).textContent = 25 - n - picks;
      $('.mNx', panel).textContent = picks < 25 - n ? MV.fmtX(MM.minesMult(n, picks + 1)) : '-';
      const cur = picks ? MM.minesMult(n, picks) : 0;
      $('.mX', panel).textContent = cur ? MV.fmtX(cur) : '';
      $('.pw', panel).innerHTML = UI.money(picks ? Math.floor(a * cur) - a : 0);
      rand.disabled = !game;
      sel.disabled = !!game;
      if (game) { bp.setLabel(picks ? `${t('mines.cash')} <span class="num">${MV.fmt(Math.floor(a * cur))}</span>` : t('mines.pick'), picks ? 'gold' : 'vio'); bp.btn.disabled = !picks || busy; }
      else { bp.setLabel(t('bp.bet')); bp.btn.disabled = busy; }
    };
    sel.addEventListener('change', () => { st.n = +sel.value; MV.persist(); info(); });
    const reset = () => { $$('.tile', grid).forEach(b => { b.className = 'tile'; b.querySelector('.tf').innerHTML = ''; b.disabled = false; }); pop.className = 'm-pop num'; };
    const start = async () => {
      if (busy) return; busy = true; bp.btn.disabled = true;
      const R = await MV.B.start('mines', bp.amt(), { n: +sel.value }); busy = false;
      if (!R) { info(); return; }
      reset(); MV.audio.play('bet');
      game = { amt: bp.amt(), n: R.pub.n, open: new Set(), picks: 0 };
      grid.classList.add('live'); bp.lock(true); info();
    };
    const revealAll = (mines, hit) => {
      if (!mines) return;
      const M = new Set(mines);
      $$('.tile', grid).forEach(b => {
        const i = +b.dataset.i; if (game.open.has(i)) return;
        b.classList.add('flip', 'dim', M.has(i) ? 'mine' : 'gem');
        b.querySelector('.tf').innerHTML = M.has(i) ? mineSvg : gemSvg;
        if (i === hit) b.classList.remove('dim');
        b.disabled = true;
      });
    };
    const finish = (R, hit) => {
      revealAll(R.mines, hit);
      R.done();
      if (R.row.p > 0) { pop.innerHTML = `${MV.fmtX(R.row.m)}<small>+${MV.fmt(R.row.p)}</small>`; pop.className = 'm-pop num on'; MV.audio.play('win'); UI.celebrate(R.row, grid); }
      game = null; grid.classList.remove('live'); bp.lock(false); info();
    };
    const lost = () => { game = null; reset(); grid.classList.remove('live'); bp.lock(false); info(); };
    const cash = async () => {
      if (!game || busy || !game.picks) return; busy = true; bp.btn.disabled = true;
      const R = await MV.B.act('mines', { cash: 1 }); busy = false;
      if (R.error) { if (R.error === 'none') lost(); else info(); return; }
      finish(R);
    };
    const pick = async i => {
      if (!game || game.open.has(i) || busy) return;
      const b = grid.children[i]; b.disabled = true; b.classList.add('wait');
      busy = true;
      const R = await MV.B.act('mines', { pick: i }); busy = false; b.classList.remove('wait');
      if (R.error) { b.disabled = false; if (R.error === 'none') lost(); return; }
      game.open.add(i);
      if (R.mine) {
        b.classList.add('flip', 'mine', 'boom'); b.querySelector('.tf').innerHTML = mineSvg;
        MV.audio.play('boom'); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
        finish(R, i); return;
      }
      game.picks++;
      b.classList.add('flip', 'gem'); b.querySelector('.tf').innerHTML = gemSvg;
      MV.audio.play('gem');
      UI.fly(MV.fmtX(MM.minesMult(game.n, game.picks)), 'pos', b);
      if (R.row) finish(R); else info();
    };
    const main = () => { if (!game) start(); else if (game.picks) cash(); };
    grid.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b && game) pick(+b.dataset.i); });
    rand.addEventListener('click', () => { if (!game) return; const free = [...Array(25).keys()].filter(i => !game.open.has(i)); pick(MV.pick(free)); });
    const L = MV.B.live('mines');
    if (L) {
      game = { amt: L.amt, n: L.pub.n, open: new Set(L.pub.open), picks: L.pub.picks };
      sel.value = L.pub.n; bp.setAmt(L.amt); grid.classList.add('live'); bp.lock(true);
      L.pub.open.forEach(i => { const b = grid.children[i]; b.classList.add('flip', 'gem'); b.querySelector('.tf').innerHTML = gemSvg; b.disabled = true; });
    }
    info();
    return { destroy() { if (game) MV.B.act('mines', { end: 1 }).then(R => { if (R && R.done) R.done(); }); bp.destroy(); } };
  }
});
