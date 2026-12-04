MV.register({
  id: 'mines', icon: 'mines', col: ['#ffcb52', '#ff7a3d'], edge: '1%', max: '5,000,000×',
  bg: 'radial-gradient(circle at 30% 25%, #ffe9a8, transparent 55%), linear-gradient(160deg, #f5a623, #d9482b)',
  art: () => `<svg viewBox="0 0 120 120"><g fill="#fff" fill-opacity=".22"><rect x="8" y="8" width="30" height="30" rx="7"/><rect x="45" y="8" width="30" height="30" rx="7"/><rect x="82" y="8" width="30" height="30" rx="7"/><rect x="8" y="45" width="30" height="30" rx="7"/><rect x="82" y="45" width="30" height="30" rx="7"/><rect x="8" y="82" width="30" height="30" rx="7"/><rect x="45" y="82" width="30" height="30" rx="7"/></g><rect x="45" y="45" width="30" height="30" rx="7" fill="#1a1540" fill-opacity=".5"/><path d="M60 49l9 9-9 13-9-13z" fill="#2ef2a6"/><path d="M60 49l9 9h-18z" fill="#bfffe6"/><rect x="82" y="82" width="30" height="30" rx="7" fill="#1a1540" fill-opacity=".5"/><circle cx="96" cy="99" r="8" fill="#ff4d6d"/><path d="M101 92l4-4" stroke="#ffcb52" stroke-width="3" stroke-linecap="round"/></svg>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save;
    const st = s.mines = s.mines || { n: 3 };
    let game = null;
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
      const n = game ? game.n : +sel.value, picks = game ? game.picks : 0, a = game ? game.tok.amt : bp.amt();
      $('.mG', panel).textContent = 25 - n - picks;
      $('.mNx', panel).textContent = picks < 25 - n ? MV.fmtX(MM.minesMult(n, picks + 1)) : '-';
      const cur = picks ? MM.minesMult(n, picks) : 0;
      $('.mX', panel).textContent = cur ? MV.fmtX(cur) : '';
      $('.pw', panel).innerHTML = UI.money(picks ? Math.floor(a * cur) - a : 0);
      rand.disabled = !game;
      sel.disabled = !!game;
      if (game) { bp.setLabel(picks ? `${t('mines.cash')} <span class="num">${MV.fmt(Math.floor(a * cur))}</span>` : t('mines.pick'), picks ? 'gold' : 'vio'); bp.btn.disabled = !picks; }
      else { bp.setLabel(t('bp.bet')); bp.btn.disabled = false; }
    };
    sel.addEventListener('change', () => { st.n = +sel.value; MV.persist(); info(); });
    const reset = () => { $$('.tile', grid).forEach(b => { b.className = 'tile'; b.querySelector('.tf').innerHTML = ''; b.disabled = false; }); pop.className = 'm-pop num'; };
    const start = () => {
      const tok = MV.place('mines', bp.amt()); if (!tok) return;
      reset(); MV.audio.play('bet');
      const n = +sel.value, idx = [...Array(25).keys()];
      for (let i = 24; i > 0; i--) { const j = Math.floor(MV.rnd() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; }
      game = { tok, n, mines: new Set(idx.slice(0, n)), open: new Set(), picks: 0 };
      grid.classList.add('live'); bp.lock(true); info();
    };
    const revealAll = (hit) => {
      $$('.tile', grid).forEach(b => {
        const i = +b.dataset.i; if (game.open.has(i)) return;
        b.classList.add('flip', 'dim', game.mines.has(i) ? 'mine' : 'gem');
        b.querySelector('.tf').innerHTML = game.mines.has(i) ? mineSvg : gemSvg;
        if (i === hit) b.classList.remove('dim');
        b.disabled = true;
      });
    };
    const end = (win) => {
      const g = game, m = win ? MM.minesMult(g.n, g.picks) : 0;
      revealAll(g.hit);
      const extra = { minesPicks: g.picks }; if (win && g.n === 24) extra.mines24 = 1;
      const row = MV.settle(g.tok, win ? Math.floor(g.tok.amt * m) : 0, m, extra);
      if (win) { pop.innerHTML = `${MV.fmtX(m)}<small>+${MV.fmt(row.p)}</small>`; pop.className = 'm-pop num on'; MV.audio.play('win'); UI.celebrate(row, grid); }
      game = null; grid.classList.remove('live'); bp.lock(false); info();
    };
    const pick = i => {
      if (!game || game.open.has(i)) return;
      const b = grid.children[i]; b.disabled = true;
      game.open.add(i);
      if (game.mines.has(i)) {
        b.classList.add('flip', 'mine', 'boom'); b.querySelector('.tf').innerHTML = mineSvg;
        MV.audio.play('boom'); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
        game.hit = i; end(false); return;
      }
      game.picks++;
      b.classList.add('flip', 'gem'); b.querySelector('.tf').innerHTML = gemSvg;
      MV.audio.play('gem');
      UI.fly(MV.fmtX(MM.minesMult(game.n, game.picks)), 'pos', b);
      if (game.picks === 25 - game.n) end(true); else info();
    };
    const main = () => { if (!game) start(); else if (game.picks) end(true); };
    grid.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b && game) pick(+b.dataset.i); });
    rand.addEventListener('click', () => { if (!game) return; const free = [...Array(25).keys()].filter(i => !game.open.has(i)); pick(MV.pick(free)); });
    info();
    return { destroy() { if (game && game.picks) end(true); else if (game) { MV.settle(game.tok, game.tok.amt, 1); } bp.destroy(); } };
  }
});
