MV.register({
  id: 'upgrader', icon: 'upgrader', col: ['#2ef2a6', '#3a8dff'], edge: '1%', max: '1,000×',
  bg: 'radial-gradient(circle at 50% 35%, #7dffd0, transparent 55%), linear-gradient(160deg, #19c98f, #2e5bd6)',
  art: () => `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="42" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="10"/><path d="M60 18a42 42 0 0 1 36.4 21" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round"/><path d="M60 60L86 30" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="60" cy="60" r="9" fill="#fff"/><path d="M60 92V74M52 80l8-8 8 8" stroke="#fff" stroke-opacity=".8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save, CU = MV.CaseUI;
    const st = s.upgrader = s.upgrader || { m: 2 };
    const PRE = [1.5, 2, 3, 5, 10, 25, 100, 500];
    const tier = m => PRE.filter(v => m >= v).length;
    const R = 84, C = 2 * Math.PI * R;
    stage.innerHTML = `
      <div class="hist-row"></div>
      <div class="up-stage">
        <div class="up-card from"><span class="up-k">${t('up.from')}</span><div class="up-art">${MV.icon('coin')}</div><b class="num upFrom"></b></div>
        <div class="up-ring">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle cx="100" cy="100" r="${R}" class="up-track"/>
            <circle cx="100" cy="100" r="${R}" class="up-arc"/>
            <g class="up-ticks">${Array.from({ length: 40 }, (_, i) => `<line x1="100" y1="${i % 5 ? 29 : 26}" x2="100" y2="33" transform="rotate(${i * 9} 100 100)"/>`).join('')}</g>
          </svg>
          <div class="up-needle"><i></i></div>
          <div class="up-mid"><b class="num upCh"></b><span>${t('up.chance')}</span></div>
        </div>
        <div class="up-card to"><span class="up-k">${t('up.to')}</span><div class="up-art upToArt"></div><b class="num upTo"></b><span class="up-m num"></span></div>
      </div>
      <div class="up-pre">${PRE.map((m, i) => `<button class="up-p" data-m="${m}" style="--ic:${CU.COL[i + 1]}">${CU.art(i + 1, 'p')}<span class="num">${MV.fmtX(m)}</span></button>`).join('')}</div>
      <div class="d-inputs two">
        ${UI.field(t('limbo.target'), `<div class="amt"><input class="num uM" inputmode="decimal"><span class="suf">×</span></div>`)}
        ${UI.field(t('dice.chance'), `<div class="amt"><input class="num uC" inputmode="decimal"><span class="suf">%</span></div>`)}
      </div>`;
    const ring = $('.up-ring', stage), arc = $('.up-arc', stage), needle = $('.up-needle', stage), hist = $('.hist-row', stage);
    const from = $('.up-card.from', stage), to = $('.up-card.to', stage);
    let bp, start = 0, ang = 0, busy = false;
    const setArc = () => {
      const ch = 0.99 / st.m;
      arc.style.strokeDasharray = `${Math.max(0.6, ch * C)} ${C}`;
      arc.setAttribute('transform', `rotate(${start - 90} 100 100)`);
    };
    const sync = () => {
      st.m = MV.clamp(Math.round(st.m * 100) / 100, 1.1, 1000);
      const ch = 99 / st.m, k = tier(st.m), a = bp ? bp.amt() : 0;
      $('.uM', stage).value = st.m.toFixed(2);
      $('.uC', stage).value = ch.toFixed(4).replace(/0+$/, '').replace(/\.$/, '');
      $('.upCh', stage).textContent = (ch >= 10 ? ch.toFixed(1) : ch.toFixed(2)) + '%';
      $('.upFrom', stage).innerHTML = UI.money(a);
      $('.upTo', stage).innerHTML = UI.money(Math.floor(a * st.m));
      $('.up-m', stage).textContent = CU.name(k) + ' ' + MV.fmtX(st.m);
      $('.upToArt', stage).innerHTML = CU.art(k, 'u');
      to.style.setProperty('--ic', CU.COL[k]);
      stage.querySelectorAll('.up-p').forEach(b => b.classList.toggle('on', +b.dataset.m === st.m));
      if (!busy) setArc();
      if (bp) bp.extra.querySelector('.pw').innerHTML = UI.money(Math.floor(a * st.m) - a);
      MV.persist();
    };
    stage.querySelectorAll('.up-p').forEach(b => b.addEventListener('click', () => { if (busy) return; st.m = +b.dataset.m; sync(); }));
    $('.uM', stage).addEventListener('change', e => { st.m = parseFloat(e.target.value) || 2; sync(); });
    $('.uC', stage).addEventListener('change', e => { const c = MV.clamp(parseFloat(e.target.value) || 49.5, 0.099, 90); st.m = 99 / c; sync(); });
    const spin = (target, dur) => new Promise(res => {
      const a0 = ang, t0 = performance.now();
      const step = n => {
        const k = Math.min(1, (n - t0) / dur), e = 1 - Math.pow(1 - k, 4);
        ang = a0 + (target - a0) * e; needle.style.transform = `rotate(${ang}deg)`;
        if (k < 1) requestAnimationFrame(step); else res();
      };
      requestAnimationFrame(step);
    });
    bp = UI.betPanel(panel, {
      game: 'upgrader', auto: true, onAmt: () => sync(),
      onBet: async amt => {
        busy = true;
        MV.audio.play('bet');
        ring.classList.remove('win', 'lose'); from.classList.remove('burn'); to.classList.remove('got');
        const R2 = await MV.B.play('upgrader', amt, { m: st.m });
        if (!R2) { busy = false; return null; }
        const r = R2.out.r, win = R2.out.win, fast = s.opt.fast;
        start = Math.floor(Math.random() * 360); setArc();
        const base = Math.ceil(ang / 360) * 360 + (fast ? 360 : 1440);
        ring.classList.add('go');
        await spin(base + start + r * 360, fast ? 420 : 2600);
        ring.classList.remove('go'); void ring.offsetWidth;
        ring.classList.add(win ? 'win' : 'lose');
        (win ? to : from).classList.add(win ? 'got' : 'burn');
        const row = R2.row; R2.done();
        MV.audio.play(win ? 'win' : 'lose');
        if (win) UI.celebrate(row, ring);
        const pill = UI.h(`<span class="pill ${win ? 'w' : 'l'} num">${MV.fmtX(R2.out.m)}</span>`);
        hist.prepend(pill); while (hist.children.length > 12) hist.lastElementChild.remove();
        busy = false;
        return { win, profit: row.p };
      }
    });
    bp.extra.innerHTML = UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`);
    sync();
    return { destroy() { bp.destroy(); } };
  }
});
