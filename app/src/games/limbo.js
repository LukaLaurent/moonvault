MV.register({
  id: 'limbo', icon: 'limbo', col: ['#ff7a3d', '#ff3d7a'], edge: '1%', max: '1,000,000×',
  bg: 'radial-gradient(circle at 50% 30%, #ffb36b, transparent 55%), linear-gradient(160deg, #ff6a3d, #c4246b)',
  art: () => `<svg viewBox="0 0 120 120"><defs><radialGradient id="la1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#ffd1a6"/></radialGradient></defs><circle cx="60" cy="60" r="46" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="6"/><circle cx="60" cy="60" r="32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6"/><circle cx="60" cy="60" r="18" fill="url(#la1)"/><text x="60" y="67" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="19" fill="#c4246b">2×</text><path d="M88 20l6-6M98 30l8-3M26 92l-8 6" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
    const st = s.limbo = s.limbo || { tgt: 2 };
    stage.innerHTML = `
      <div class="hist-row"></div>
      <div class="l-core"><div class="l-rings"><i></i><i></i><i></i></div><div class="l-num num">1.00×</div><div class="l-sub mut"></div></div>
      <div class="d-inputs two">
        ${UI.field(t('limbo.target'), `<div class="amt"><input class="num lTgt" inputmode="decimal"><span class="suf">×</span></div>`)}
        ${UI.field(t('dice.chance'), `<div class="amt"><input class="num lCh" inputmode="decimal"><span class="suf">%</span></div>`)}
      </div>`;
    const num = $('.l-num', stage), core = $('.l-core', stage), hist = $('.hist-row', stage), sub = $('.l-sub', stage);
    let bp;
    const sync = () => {
      st.tgt = MV.clamp(Math.round(st.tgt * 100) / 100, 1.01, 1000000);
      $('.lTgt', stage).value = st.tgt.toFixed(2);
      $('.lCh', stage).value = (99 / st.tgt).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
      sub.textContent = t('limbo.need', { x: MV.fmtX(st.tgt) });
      if (bp) bp.extra.querySelector('.pw').innerHTML = UI.money(Math.floor(bp.amt() * st.tgt) - bp.amt());
      MV.persist();
    };
    $('.lTgt', stage).addEventListener('change', e => { st.tgt = parseFloat(e.target.value) || 2; sync(); });
    $('.lCh', stage).addEventListener('change', e => { const c = MV.clamp(parseFloat(e.target.value) || 49.5, 0.000099, 98.0198); st.tgt = 99 / c; sync(); });
    bp = UI.betPanel(panel, {
      game: 'limbo', auto: true, onAmt: () => sync(),
      onBet: async amt => {
        const tok = MV.place('limbo', amt); if (!tok) return null;
        MV.audio.play('bet');
        const r = MM.crashPoint(MV.rnd()), tg = st.tgt, win = r >= tg;
        core.classList.remove('win', 'lose'); core.classList.add('go');
        const dur = s.opt.fast ? 140 : 520, t0 = performance.now();
        await new Promise(res => { const step = n => { const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 4); num.textContent = (1 + (r - 1) * e).toFixed(2) + '×'; k < 1 ? requestAnimationFrame(step) : res(); }; requestAnimationFrame(step); });
        num.textContent = MV.fmtX(r);
        core.classList.remove('go'); void core.offsetWidth; core.classList.add(win ? 'win' : 'lose');
        const row = MV.settle(tok, win ? Math.floor(amt * tg) : 0, win ? tg : 0, win && tg >= 100 ? { limbo100: 1 } : null);
        MV.audio.play(win ? 'win' : 'lose');
        if (win) UI.celebrate(row, core);
        const pill = UI.h(`<span class="pill ${win ? 'w' : 'l'} num">${MV.fmtX(r)}</span>`);
        hist.prepend(pill); while (hist.children.length > 12) hist.lastElementChild.remove();
        return { win, profit: row.p };
      }
    });
    bp.extra.innerHTML = UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`);
    sync();
    return { destroy() { bp.destroy(); } };
  }
});
