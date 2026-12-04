MV.register({
  id: 'hilo', icon: 'hilo', col: ['#3ad8ff', '#5b3fe0'], edge: '1%', max: '1,000,000×',
  bg: 'radial-gradient(circle at 50% 25%, #9ae9ff, transparent 55%), linear-gradient(160deg, #1fa7e6, #4a2bb5)',
  art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-8 60 64)"><rect x="34" y="24" width="52" height="74" rx="9" fill="#fff"/><text x="44" y="46" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="18" fill="#1a1540">Q</text><path d="M60 54l-12 14 12 14 12-14z" fill="#e8264a"/></g><path d="M100 30l10 12H90z" fill="#2ef2a6"/><path d="M100 92l10-12H90z" fill="#ff4d6d"/><rect x="97" y="42" width="6" height="12" rx="2" fill="#2ef2a6"/><rect x="97" y="68" width="6" height="12" rx="2" fill="#ff4d6d"/></svg>`,
  payouts: () => { const t = MV.t; return `<div class="gd-tbl"><div class="gd-th"><span>${t('hilo.card')}</span><span>${t('hilo.hi')}</span><span>${t('hilo.lo')}</span></div>${[1, 4, 7, 10, 13].map(r => `<div class="gd-tr"><b>${['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'][r]}</b><span class="num">${MM.hiloStep(r, true).toFixed(2)}×</span><span class="num">${MM.hiloStep(r, false).toFixed(2)}×</span></div>`).join('')}</div>`; },
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
    const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    stage.innerHTML = `<div class="h-wrap"><div class="h-side lo"><span>${MV.icon('chev')}</span><b>${t('hilo.loS')}</b><small class="num hLoP"></small></div><div class="h-card"></div><div class="h-side hi"><span>${MV.icon('chev')}</span><b>${t('hilo.hiS')}</b><small class="num hHiP"></small></div></div><div class="h-mult num"></div><div class="h-trail"></div>`;
    const cardEl = $('.h-card', stage), trail = $('.h-trail', stage), multEl = $('.h-mult', stage);
    let G = null, busy = false, cur = MM.card(MV.rnd);
    const cardHtml = (c, cls = '') => `<div class="pcard ${cls} ${c.s === 1 || c.s === 2 ? 'red' : ''}"><div class="in"><div class="face"><span class="ck">${RK[c.r]}<i>${SU[c.s]}</i></span><span class="cs">${SU[c.s]}</span><span class="ck br">${RK[c.r]}<i>${SU[c.s]}</i></span></div><div class="bk"><svg viewBox="0 0 24 24"><path d="M17 15A7 7 0 0 1 9 7a7 7 0 1 0 8 8z" fill="#ffcb52"/></svg></div></div></div>`;
    const show = async (c, flip) => {
      cardEl.innerHTML = cardHtml(c, flip ? 'back' : '');
      if (flip) { await MV.sleep(30); cardEl.firstElementChild.classList.remove('back'); MV.audio.play('card'); await MV.sleep(s.opt.fast ? 150 : 420); }
    };
    const bp = UI.betPanel(panel, { game: 'hilo', auto: false, custom: () => main() });
    bp.extra.innerHTML = `<div class="h-acts"><button class="btn hBtn" data-g="hi"><span class="h-ar up">${MV.icon('chev')}</span><span><b>${t('hilo.hi')}</b><small class="num hHi"></small></span></button><button class="btn hBtn" data-g="lo"><span class="h-ar down">${MV.icon('chev')}</span><span><b>${t('hilo.lo')}</b><small class="num hLo"></small></span></button></div><button class="btn hSkip" style="width:100%">${MV.icon('shuffle')}${t('hilo.skip')}</button>` + UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`, '<span class="num hX"></span>');
    const info = () => {
      const r = cur.r, live = G && !G.busy;
      $('.hHi', panel).textContent = `${MV.fmtX(MM.hiloStep(r, true))} · ${(MM.hiloP(r, true) * 100).toFixed(1)}%`;
      $('.hLo', panel).textContent = `${MV.fmtX(MM.hiloStep(r, false))} · ${(MM.hiloP(r, false) * 100).toFixed(1)}%`;
      $('.hHiP', stage).textContent = (MM.hiloP(r, true) * 100).toFixed(1) + '%';
      $('.hLoP', stage).textContent = (MM.hiloP(r, false) * 100).toFixed(1) + '%';
      panel.querySelectorAll('.hBtn').forEach(b => b.disabled = !live);
      $('.hSkip', panel).disabled = !live;
      const m = G ? G.m : 1;
      $('.hX', panel).textContent = G && G.n ? MV.fmtX(m) : '';
      $('.pw', panel).innerHTML = UI.money(G && G.n ? Math.floor(G.amt * m) - G.amt : 0);
      multEl.textContent = G ? MV.fmtX(m) : ''; multEl.classList.toggle('on', !!(G && G.n));
      if (G) { bp.setLabel(G.n ? `${t('mines.cash')} <span class="num">${MV.fmt(Math.floor(G.amt * m))}</span>` : t('hilo.guess'), G.n ? 'gold' : 'vio'); bp.btn.disabled = !G.n || G.busy; }
      else { bp.setLabel(t('bp.bet')); bp.btn.disabled = busy; }
    };
    const start = async () => {
      if (busy) return; busy = true; bp.btn.disabled = true;
      const R = await MV.B.start('hilo', bp.amt()); busy = false;
      if (!R) { info(); return; }
      MV.audio.play('bet'); bp.lock(true);
      G = { amt: bp.amt(), m: 1, n: 0, busy: true }; trail.innerHTML = ''; stage.classList.remove('lost');
      cur = R.pub.cur; await show(cur, true);
      trail.insertAdjacentHTML('beforeend', `<div class="h-t start">${cardHtml(cur)}</div>`);
      G.busy = false; info();
    };
    const finish = R => {
      R.done();
      if (R.row.p > 0) { MV.audio.play('win'); UI.celebrate(R.row, cardEl); } else if (!R.refund) { MV.audio.play('lose'); stage.classList.add('lost'); }
      G = null; bp.lock(false); info();
    };
    const lost = () => { G = null; bp.lock(false); info(); };
    const cash = async () => {
      if (!G || G.busy || !G.n) return; G.busy = true; info();
      const R = await MV.B.act('hilo', { cash: 1 });
      if (R.error) { if (R.error === 'none') lost(); else { G.busy = false; info(); } return; }
      finish(R);
    };
    const guess = async hi => {
      if (!G || G.busy) return; G.busy = true; info();
      const R = await MV.B.act('hilo', { g: hi ? 'hi' : 'lo' });
      if (R.error) { if (R.error === 'none') lost(); else { G.busy = false; info(); } return; }
      cur = R.card;
      await show(cur, true);
      trail.insertAdjacentHTML('beforeend', `<div class="h-t ${R.ok ? 'ok' : 'bad'}"><i>${MV.icon('chev', hi ? 'up' : 'down')}</i>${cardHtml(cur)}</div>`);
      trail.scrollLeft = trail.scrollWidth;
      if (!R.ok) { G.busy = false; return finish(R); }
      G.m = R.m; G.n++; G.busy = false;
      MV.audio.play('gem'); UI.fly(MV.fmtX(G.m), 'pos', cardEl); info();
    };
    const skip = async () => {
      if (!G || G.busy) return; G.busy = true; info();
      const R = await MV.B.act('hilo', { g: 'skip' });
      if (R.error) { if (R.error === 'none') lost(); else { G.busy = false; info(); } return; }
      cur = R.card;
      await show(cur, true);
      trail.insertAdjacentHTML('beforeend', `<div class="h-t skip"><i>${MV.icon('shuffle')}</i>${cardHtml(cur)}</div>`); trail.scrollLeft = trail.scrollWidth;
      G.busy = false; info();
    };
    const main = () => { if (!G) start(); else if (G.n && !G.busy) cash(); };
    panel.addEventListener('click', e => {
      const b = e.target.closest('[data-g]'); if (b && !b.disabled) guess(b.dataset.g === 'hi');
      if (e.target.closest('.hSkip')) skip();
    });
    const L = MV.B.live('hilo');
    if (L) { G = { amt: L.amt, m: L.pub.m, n: L.pub.n, busy: false }; cur = L.pub.cur; bp.setAmt(L.amt); bp.lock(true); trail.innerHTML = `<div class="h-t start">${cardHtml(cur)}</div>`; }
    show(cur); info();
    return { destroy() { if (G) MV.B.act('hilo', { end: 1 }).then(R => { if (R && R.done) R.done(); }); bp.destroy(); } };
  }
});
