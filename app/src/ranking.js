(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, DIR = 'assets/bonus/', SORTS = ['best', 'price', 'avg', 'luck'];
  Object.assign(MV.L.en, {
    'br.title': 'Bonus ranking', 'br.sub': '{n} of each bonus, at {b} coins per spin', 'br.best': 'Biggest win', 'br.price': 'Win vs price', 'br.avg': 'Average return', 'br.luck': 'Profit chance',
    'br.best.d': 'Ranked by the biggest win.', 'br.price.d': 'Ranked by the biggest win compared to the bonus price.', 'br.avg.d': 'Ranked by the share of the price paid back on average over these runs.', 'br.luck.d': 'Ranked by how often the bonus pays more than its price.',
    'br.cost': 'Price {n}', 'br.times': '{n} the price', 'br.back': 'Bonus ranking', 'br.spin': 'Bet per spin', 'br.top': 'Best replays', 'br.name': 'Win #{n} of {m}', 'br.err': 'The ranking did not load. Try again in a moment.'
  });
  Object.assign(MV.L.fr, {
    'br.title': 'Classement des bonus', 'br.sub': '{n} essais de chaque bonus, à {b} jetons par tour', 'br.best': 'Plus gros gain', 'br.price': 'Gain / prix', 'br.avg': 'Retour moyen', 'br.luck': 'Chance de profit',
    'br.best.d': 'Classé par plus gros gain.', 'br.price.d': 'Classé par plus gros gain par rapport au prix du bonus.', 'br.avg.d': 'Classé par part du prix rendue en moyenne sur ces essais.', 'br.luck.d': 'Classé par fréquence à laquelle le bonus rapporte plus que son prix.',
    'br.cost': 'Prix {n}', 'br.times': '{n} le prix', 'br.back': 'Classement des bonus', 'br.spin': 'Mise par tour', 'br.top': 'Meilleurs replays', 'br.name': 'Gain n°{n} sur {m}', 'br.err': 'Le classement ne charge pas. Réessayez dans un instant.'
  });
  const valid = e => Object.prototype.hasOwnProperty.call(MM.REELS, e.g) && MV.Machines.DEF[e.g];
  const json = async f => { const r = await fetch(DIR + f + '?v=' + MV.VERSION); if (!r.ok) throw new Error('http ' + r.status); return r.json(); };
  const num = n => n.toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US');
  const pct = v => (v * 100).toFixed(1) + '%';
  const bn = e => t(`mx.${e.g}.${e.b}`);
  const pic = e => `<span class="tw-pic" style="background:${MV.games[e.g].bg}">${MV.ReelArt.img(e.g, MV.Machines.DEF[e.g].icon[e.b])}</span>`;
  const VAL = { best: e => e.top[0], price: e => e.top[0] / e.price, avg: e => e.avg / e.price, luck: e => e.won };
  const SHOW = { best: e => MV.fmtX(e.top[0]), price: e => MV.fmtX(e.top[0] / e.price), avg: e => pct(e.avg / e.price), luck: e => pct(e.won) };
  let data = null, by = 'best', last = '';

  MV.Ranking = {
    async replay(id) {
      const [, g, b, k] = id.split('.');
      const [D, L] = await Promise.all([data || json('index.json'), json(`${g}.${b}.json`)]);
      data = D; const e = D.list.find(q => q.g === g && q.b === b), o = L[+k - 1];
      if (!e || !o) return null;
      last = `${g}.${b}`;
      return { game: g, out: o, a: Math.round(D.base * e.price), spin: D.base, sub: `${bn(e)} · ${t('br.name', { n: +k, m: num(D.n) })}`, nofwd: true, back: true };
    }
  };

  MV.Pages['bonus-ranking'] = box => {
    let alive = true;
    const win = x => MV.fmt(Math.floor(data.base * x + 1e-6));
    const go = (e, i) => `data-go="replay/b.${e.g}.${e.b}.${i + 1}"`;
    const pod = (e, i) => `<div class="tw-pod r${i + 1}" style="--d:${i * 80}ms"><div class="tw-rank">${i === 0 ? MV.icon('crown') : i + 1}</div>${pic(e)}
      <div class="tw-pg">${bn(e)}</div><div class="tw-pw mut">${t('g.' + e.g)}</div><div class="tw-big num">${SHOW[by](e)}</div>
      <div class="tw-amt sm num">${MV.coinSvg()}<b>${win(e.top[0])}</b></div><div class="tw-meta"><span class="mut">${t('br.cost', { n: win(e.price) })}</span></div>
      <button class="btn gold tw-w" ${go(e, 0)}>${MV.icon('replay')}<span>${t('rp.watch')}</span></button></div>`;
    const row = (e, i) => `<div class="b5-row" data-k="${e.g}.${e.b}"><span class="tw-n num">${i + 1}</span>${pic(e)}<div class="b5-name"><b>${bn(e)}</b><span class="mut">${t('g.' + e.g)}</span><small class="mut num">${t('br.cost', { n: win(e.price) })}</small></div>
      <div class="b5-st">${SORTS.map(s => `<span class="${s === by ? 'on' : ''}"><small>${t('br.' + s)}</small><b class="num">${SHOW[s](e)}</b></span>`).join('')}</div>
      <div class="b5-rp"><small class="mut">${t('br.top')}</small><div>${e.top.map((x, k) => `<button class="btn ${k ? '' : 'gold'}" ${go(e, k)} title="${win(x)}" aria-label="${t('rp.watch')} ${MV.fmtX(x)}">${MV.icon('replay')}<span class="num">${MV.fmtX(x)}</span></button>`).join('')}</div></div></div>`;
    const draw = () => {
      const L = data.list.filter(valid).sort((p, q) => VAL[by](q) - VAL[by](p) || VAL.price(q) - VAL.price(p));
      $('.tw-body', box).innerHTML = `<p class="mut b5-d">${t(`br.${by}.d`)}</p><div class="tw-podium">${L.slice(0, 3).map(pod).join('')}</div><div class="b5-list">${L.map(row).join('')}</div>`;
      $$('[data-s]', box).forEach(b => { b.classList.toggle('on', b.dataset.s === by); b.setAttribute('aria-pressed', b.dataset.s === by); });
    };
    const start = () => {
      box.innerHTML = `<div class="tw b5"><div class="tw-glow"></div><div class="tw-h"><div class="tw-t"><span class="tw-cup">${MV.icon('trophy')}</span><div><h2>${t('br.title')}</h2><span class="mut">${t('br.sub', { n: num(data.n), b: num(data.base / 100) })}</span></div></div><div class="seg sm b5-seg">${SORTS.map(s => `<button data-s="${s}">${t('br.' + s)}</button>`).join('')}</div></div><div class="tw-body"></div></div>`;
      $('.b5-seg', box).onclick = ev => { const b = ev.target.closest('[data-s]'); if (!b || b.dataset.s === by) return; by = b.dataset.s; MV.audio.play('click'); draw(); };
      draw();
      const el = last && $(`[data-k="${last}"]`, box); last = '';
      if (el) setTimeout(() => { if (alive) { el.scrollIntoView({ block: 'center' }); el.classList.add('hit'); } }, 60);
    };
    if (data) start();
    else { box.innerHTML = `<div class="empty"><div class="spin"></div></div>`; json('index.json').then(j => { data = j; if (alive) start(); }).catch(() => { if (alive) box.innerHTML = `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('br.err')}</div>`; }); }
    return { destroy() { alive = false; } };
  };
})();
