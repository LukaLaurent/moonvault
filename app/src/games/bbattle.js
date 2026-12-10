(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const R = () => MM.REELS, buys = g => R()[g] ? R()[g].buys : {};
  const list = () => MV.reelList().filter(g => R()[g] && MV.Machines.DEF[g]);
  const icon = (g, b) => MV.ReelArt.img(g, MV.Machines.DEF[g].icon[b]);
  const bname = (g, b) => t(`mx.${g}.${b}`);
  const fix = st => { const L = list(); if (!L.includes(st.g)) st.g = L[0]; if (!Object.prototype.hasOwnProperty.call(buys(st.g), st.b)) st.b = Object.keys(buys(st.g))[0]; return st; };
  const head = d => `<div class="bb-head">${icon(d.p.g, d.p.b)}<div><b>${bname(d.p.g, d.p.b)}</b><span class="mut">${t('g.' + d.p.g)} · ${t('bn.at')} ${MV.fmtShort(+d.p.base || Math.round(d.amt / (d.p.n || 1)))}</span></div></div>`;
  const col = (d, k) => `<div class="bb-col ${k}"><div class="bb-who"><b>${UI.esc(D.nm(d[k]))}</b><span class="bb-tot num">${MV.coinSvg()}<span>?</span></span></div><div class="bb-st"><div class="gstage"></div></div></div>`;
  const board = d => `${head(d)}<div class="bb-board">${col(d, 'a')}<div class="bb-vs">${t('dl.vs')}</div>${col(d, 'b')}</div><div class="bb-msg mut"></div>`;
  const steps = async d => {
    if (MV.mode !== 'multi') return D.bbSteps[d.id] || null;
    for (let i = 0; i < 4; i++) { const j = await MV.Net.open('bonus/battle', { id: d.id }).catch(() => null); if (j && Array.isArray(j.sa)) return j; await MV.sleep(600); }
    return null;
  };
  const marks = (sh, d) => {
    $$('.bb-col', sh).forEach((el, i) => { el.classList.toggle('w', d.win === i); el.classList.toggle('l', d.win === 1 - i); $('.bb-tot span', el).textContent = MV.fmt(+d.pub[i ? 'vb' : 'va'] || 0); });
    const pot = (+d.pub.va || 0) + (+d.pub.vb || 0), m = $('.bb-msg', sh);
    m.textContent = d.win === -1 ? t('dl.draw') : D.isMe(d.win === 0 ? d.a : d.b) ? t('bt.youTake', { v: MV.fmt(pot) }) : t('bt.takes', { n: D.nm(d.win === 0 ? d.a : d.b), v: MV.fmt(pot) });
  };
  const still = (sh, d) => $$('.bb-st .gstage', sh).forEach((el, i) => { el.innerHTML = `<div class="bb-art">${icon(d.p.g, d.p.b)}<b class="num">${MV.fmtX(+d.pub[i ? 'xb' : 'xa'] || 0)}</b></div>`; });

  MV.register({
    id: 'bbattle', cat: 'duel', club: true, icon: 'slots', col: ['#ffcb52', '#ff3d7f'], edge: '4%', max: '50,000×',
    bg: 'radial-gradient(circle at 30% 20%, #ffe08a, transparent 55%), linear-gradient(160deg, #f0702a, #8a1fb0)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-8 34 62)"><rect x="8" y="32" width="50" height="56" rx="10" fill="#1a1245" stroke="#ffcb52" stroke-width="4"/><rect x="15" y="44" width="36" height="22" rx="5" fill="#fff"/><text x="33" y="60" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="15" fill="#d81e48">7</text><rect x="18" y="72" width="30" height="8" rx="4" fill="#ffcb52"/></g><g transform="rotate(8 86 62)"><rect x="62" y="32" width="50" height="56" rx="10" fill="#1a1245" stroke="#ff6fcf" stroke-width="4"/><rect x="69" y="44" width="36" height="22" rx="5" fill="#fff"/><text x="87" y="60" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="15" fill="#8c6bff">7</text><rect x="72" y="72" width="30" height="8" rx="4" fill="#ff6fcf"/></g><circle cx="60" cy="24" r="14" fill="#ffcb52"/><text x="60" y="29" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="13" fill="#3a2300">VS</text></svg>`,
    feeKey: 'bb.fee',
    def: { g: 'titan', b: 'fs' },
    opts: {
      html: st => { fix(st); return UI.field(t('bn.machine'), `<select class="sel bbG">${list().map(g => `<option value="${g}" ${g === st.g ? 'selected' : ''}>${t('g.' + g)}</option>`).join('')}</select>`) + UI.field(t('bn.which'), `<div class="bb-buys">${Object.keys(buys(st.g)).map(b => `<button data-bb="${b}" class="${b === st.b ? 'on' : ''}">${icon(st.g, b)}<span><b>${bname(st.g, b)}</b><i class="num">${buys(st.g)[b]}×</i></span></button>`).join('')}</div>`, t('bb.betH')); },
      bind: (el, st, ch) => {
        const redraw = () => { const w = $('.bb-buys', el); if (w) w.innerHTML = Object.keys(buys(st.g)).map(b => `<button data-bb="${b}" class="${b === st.b ? 'on' : ''}">${icon(st.g, b)}<span><b>${bname(st.g, b)}</b><i class="num">${buys(st.g)[b]}×</i></span></button>`).join(''); };
        el.addEventListener('change', e => { if (!e.target.closest('.bbG')) return; st.g = e.target.value; st.b = ''; fix(st); redraw(); MV.audio.play('click'); ch(); });
        el.addEventListener('click', e => { const b = e.target.closest('[data-bb]'); if (!b || b.disabled) return; st.b = b.dataset.bb; $$('[data-bb]', el).forEach(x => x.classList.toggle('on', x === b)); MV.audio.play('click'); ch(); });
      }
    },
    cost: (amt, st) => Math.round(amt * (buys(fix(st).g)[st.b] || 1)),
    params: st => { fix(st); return { g: st.g, b: st.b }; },
    again: (d, side, st) => { st.g = d.p.g; st.b = d.p.b; },
    tag: d => `<span class="bt-tag bb-tag">${icon(d.p.g, d.p.b)}<span>${bname(d.p.g, d.p.b)}</span></span>`,
    recTag: d => d.pub && d.pub.va != null ? `${MV.fmtShort(+d.pub.va)} : ${MV.fmtShort(+d.pub.vb)}` : '',
    final: (sh, d) => { sh.innerHTML = board(d); still(sh, d); marks(sh, d); },
    async reveal(sh, d, o) {
      sh.innerHTML = board(d);
      const S = await steps(d);
      if (!S || !sh.isConnected) { still(sh, d); marks(sh, d); return; }
      const base = +d.p.base || Math.round(d.amt / (d.p.n || 1)), engs = [];
      const run = $$('.bb-st .gstage', sh).map((stage, i) => {
        const eng = MV.Machine(d.p.g, MV.Machines.DEF[d.p.g], { stage, panel: null, replay: true }); engs.push(eng);
        eng.speed(MV.save.opt.fast ? 1 : 2.1);
        return eng.play({ st: i ? S.sb : S.sa, x: +d.pub[i ? 'xb' : 'xa'] || 0, base, buy: d.p.b }).catch(e => MV.log('error', e.stack)).then(() => { if (sh.isConnected) $('.bb-tot span', $$('.bb-col', sh)[i]).textContent = MV.fmt(+d.pub[i ? 'vb' : 'va'] || 0); });
      });
      const stop = setInterval(() => { if (!sh.isConnected) { engs.forEach(e => e.skip()); clearInterval(stop); } }, 500);
      await Promise.all(run); clearInterval(stop);
      engs.forEach(e => e.destroy());
      if (!sh.isConnected) return;
      marks(sh, d);
      await MV.sleep(300);
    }
  });
  const G = MV.games.bbattle; G.mount = o => D.mount(o, G);
  G.payouts = () => `<div class="gd-tbl"><div class="gd-th"><span>${t('gd.result')}</span><span>${t('lb.payout')}</span></div><div class="gd-tr"><b>${t('gd.dWin')}</b><span>${t('bb.payW')}</span></div><div class="gd-tr"><b>${t('gd.dTie')}</b><span>${t('bb.payT')}</span></div><div class="gd-tr"><b>${t('gd.dLose')}</b><span>0</span></div></div>`;
})();
