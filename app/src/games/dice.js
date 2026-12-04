MV.register({
  id: 'dice', icon: 'dice', col: ['#7b5cff', '#3ad8ff'], edge: '1%', max: '9,900×',
  bg: 'radial-gradient(circle at 30% 20%, #6d8bff, transparent 60%), linear-gradient(160deg, #5b3fe0, #1fa7e6)',
  art: () => `<svg viewBox="0 0 120 120"><defs><linearGradient id="da1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d4d8ff"/></linearGradient><linearGradient id="da2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9e3d"/></linearGradient></defs><g transform="rotate(-14 48 66)"><rect x="18" y="36" width="58" height="58" rx="14" fill="url(#da1)"/><circle cx="33" cy="51" r="5.5" fill="#5b3fe0"/><circle cx="47" cy="65" r="5.5" fill="#5b3fe0"/><circle cx="61" cy="79" r="5.5" fill="#5b3fe0"/><circle cx="61" cy="51" r="5.5" fill="#5b3fe0"/><circle cx="33" cy="79" r="5.5" fill="#5b3fe0"/></g><g transform="rotate(16 84 44)"><rect x="62" y="20" width="42" height="42" rx="11" fill="url(#da2)"/><circle cx="73" cy="31" r="4.2" fill="#7a3a00"/><circle cx="93" cy="51" r="4.2" fill="#7a3a00"/></g></svg>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
    const st = s.dice = s.dice || { tgt: 50.5, over: true };
    stage.innerHTML = `
      <div class="hist-row"></div>
      <div class="d-wrap">
        <div class="d-rail"><div class="d-res"><div class="d-bub num">50.00</div></div></div>
        <div class="d-track"><div class="d-fill"></div><input type="range" class="d-range" min="0" max="100" step="0.5" aria-label="${t('dice.target')}"></div>
        <div class="d-scale num"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
      </div>
      <div class="d-inputs">
        ${UI.field(t('dice.mult'), `<div class="amt"><input class="num dMult" inputmode="decimal"><span class="suf">×</span></div>`)}
        ${UI.field(t('dice.rollOver'), `<button class="amt d-flip"><span class="num dTgt"></span>${MV.icon('swap')}</button>`)}
        ${UI.field(t('dice.chance'), `<div class="amt"><input class="num dChance" inputmode="decimal"><span class="suf">%</span></div>`)}
      </div>`;
    const range = $('.d-range', stage), fill = $('.d-fill', stage), bub = $('.d-bub', stage), res = $('.d-res', stage);
    const hist = $('.hist-row', stage);
    const chance = () => st.over ? 100 - st.tgt : st.tgt;
    const mult = () => MM.diceMult(chance());
    let bp;
    const sync = (skip) => {
      st.tgt = MV.clamp(Math.round(st.tgt * 100) / 100, 2, 98);
      range.value = st.tgt;
      const p = st.tgt;
      fill.style.background = st.over ? `linear-gradient(90deg, var(--red) ${p}%, var(--mint) ${p}%)` : `linear-gradient(90deg, var(--mint) ${p}%, var(--red) ${p}%)`;
      $('.dTgt', stage).textContent = st.tgt.toFixed(2);
      $('.d-flip', stage).closest('.fld').querySelector('label span').textContent = st.over ? t('dice.rollOver') : t('dice.rollUnder');
      if (skip !== 'm') $('.dMult', stage).value = mult().toFixed(4);
      if (skip !== 'c') $('.dChance', stage).value = chance().toFixed(2);
      if (bp) bp.extra.querySelector('.pw').innerHTML = UI.money(Math.floor(bp.amt() * mult()) - bp.amt());
      MV.persist();
    };
    range.addEventListener('input', () => { st.tgt = MV.clamp(+range.value, 2, 98); sync(); MV.audio.play('tick'); });
    $('.d-flip', stage).addEventListener('click', () => { st.over = !st.over; st.tgt = 100 - st.tgt; sync(); MV.audio.play('click'); });
    $('.dMult', stage).addEventListener('change', e => { const m = MV.clamp(parseFloat(e.target.value) || 2, 1.0102, 49.5); const c = 99 / m; st.tgt = st.over ? 100 - c : c; sync(); });
    $('.dChance', stage).addEventListener('change', e => { const c = MV.clamp(parseFloat(e.target.value) || 50, 2, 98); st.tgt = st.over ? 100 - c : c; sync(); });

    bp = UI.betPanel(panel, {
      game: 'dice', auto: true, label: t('bp.bet'),
      onAmt: () => sync(),
      onBet: async amt => {
        const tok = MV.place('dice', amt); if (!tok) return null;
        MV.audio.play('bet');
        const roll = MM.diceRoll(MV.rnd()), win = st.over ? roll > st.tgt : roll < st.tgt, m = mult();
        const fast = s.opt.fast;
        res.classList.remove('win', 'lose'); res.classList.add('show');
        res.style.transition = `left ${fast ? 0.12 : 0.38}s cubic-bezier(.2,.9,.3,1.2)`;
        res.style.left = roll + '%';
        const t0 = performance.now(), dur = fast ? 120 : 380, from = parseFloat(bub.textContent) || 50;
        await new Promise(r => { const step = n => { const k = Math.min(1, (n - t0) / dur); bub.textContent = (from + (roll - from) * (1 - Math.pow(1 - k, 3))).toFixed(2); k < 1 ? requestAnimationFrame(step) : r(); }; requestAnimationFrame(step); });
        bub.textContent = roll.toFixed(2);
        res.classList.add(win ? 'win' : 'lose');
        const row = MV.settle(tok, win ? Math.floor(amt * m) : 0, win ? m : 0, win && chance() <= 2 ? { dice2: 1 } : null);
        MV.audio.play(win ? 'win' : 'lose');
        if (win) UI.celebrate(row, res);
        const pill = UI.h(`<span class="pill ${win ? 'w' : 'l'} num">${roll.toFixed(2)}</span>`);
        hist.prepend(pill); while (hist.children.length > 12) hist.lastElementChild.remove();
        return { win, profit: row.p };
      }
    });
    bp.extra.innerHTML = UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`);
    sync();
    return { destroy() { bp.destroy(); } };
  }
});
