(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const die = (v, cls = '') => `<div class="dd-die ${cls}">${Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[v].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`;
  const setDie = (el, v) => { [...el.children].forEach((p, i) => p.classList.toggle('on', PIPS[v].includes(i))); };
  const board = () => `<div class="dd-board"><div class="dd-side a"><div class="dd-dice">${die(1)}${die(1)}</div><b class="dd-sum num">-</b></div><div class="dd-msg"></div><div class="dd-side b"><div class="dd-dice">${die(1)}${die(1)}</div><b class="dd-sum num">-</b></div></div>`;
  const show = (sh, q, win) => {
    const ds = $$('.dd-die', sh), sums = $$('.dd-sum', sh);
    q.forEach((v, i) => setDie(ds[i], v));
    sums[0].textContent = q[0] + q[1]; sums[1].textContent = q[2] + q[3];
    $$('.dd-side', sh).forEach((el, i) => { el.classList.toggle('w', win === i); el.classList.toggle('l', win === 1 - i); });
  };

  MV.register({
    id: 'diceduel', cat: 'duel', icon: 'dice', col: ['#3ad8ff', '#8c6bff'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 70% 20%, #9be9ff, transparent 55%), linear-gradient(160deg, #1fa7e6, #5b3fe0)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-16 36 62)"><rect x="8" y="34" width="54" height="54" rx="13" fill="#fff"/><circle cx="22" cy="48" r="5" fill="#1f5bd6"/><circle cx="35" cy="61" r="5" fill="#1f5bd6"/><circle cx="48" cy="74" r="5" fill="#1f5bd6"/></g><g transform="rotate(14 84 58)"><rect x="58" y="30" width="54" height="54" rx="13" fill="#ffe08a"/><circle cx="72" cy="44" r="5" fill="#7a3a00"/><circle cx="98" cy="44" r="5" fill="#7a3a00"/><circle cx="72" cy="70" r="5" fill="#7a3a00"/><circle cx="98" cy="70" r="5" fill="#7a3a00"/></g><text x="60" y="112" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="20" fill="#fff">VS</text></svg>`,
    tag: () => `<span>${t('dd.tag')}</span>`,
    recTag: d => { const q = d.pub && d.pub.rolls && d.pub.rolls[d.pub.rolls.length - 1]; return q ? `${q[0] + q[1]} : ${q[2] + q[3]}` : ''; },
    final: (sh, d) => { sh.innerHTML = board(); const q = d.pub.rolls[d.pub.rolls.length - 1]; show(sh, q, d.win); },
    async reveal(sh, d, o) {
      sh.innerHTML = board();
      const ds = $$('.dd-die', sh), msg = $('.dd-msg', sh), rolls = d.pub.rolls || [];
      for (let k = 0; k < rolls.length; k++) {
        const q = rolls[k], last = k === rolls.length - 1;
        msg.className = 'dd-msg'; msg.textContent = k ? t('dd.again') : '';
        $$('.dd-side', sh).forEach(el => el.classList.remove('w', 'l'));
        $$('.dd-sum', sh).forEach(el => el.textContent = '-');
        ds.forEach(el => el.classList.add('roll'));
        const t0 = performance.now(), dur = o.fast ? 500 : 1300;
        await new Promise(res => { const step = () => { if (!sh.isConnected) return res(); const k2 = (performance.now() - t0) / dur; ds.forEach(el => setDie(el, 1 + Math.floor(Math.random() * 6))); if (k2 < 1) setTimeout(step, 70 + k2 * 120); else res(); }; MV.audio.play('tick'); step(); });
        ds.forEach(el => el.classList.remove('roll'));
        MV.audio.play('card');
        const a = q[0] + q[1], b = q[2] + q[3];
        show(sh, q, last ? (a > b ? 0 : a < b ? 1 : -1) : -1);
        if (!last) { msg.className = 'dd-msg on'; msg.textContent = t('dd.tie'); await D.sleep(1100); }
      }
      await D.sleep(400);
    }
  });
  const G = MV.games.diceduel; G.mount = o => D.mount(o, G);
})();
