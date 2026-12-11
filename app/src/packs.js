(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, E = window.MVE, P = MV.Packs = {};
  MV.ICONS.packs = '<rect x="8" y="4" width="11" height="15" rx="2"/><path d="M8 7l-3.200 1a1.500 1.500 0 0 0-1 1.900l3 9.200a1.500 1.500 0 0 0 1.900 1l3.300-1.100"/><path d="M13.500 8l1 2.300 2.300 1-2.300 1-1 2.300-1-2.300-2.300-1 2.300-1z" fill="currentColor"/>';
  Object.assign(MV.L.en, {
    'bk.nav': 'Boosters', 'bk.top': 'Free booster', 'bk.sub': 'Open boosters to get bonus cards. Each card is one slot bonus at a set bet: play it for free or sell it.',
    'bk.p.moon': 'Moon Booster', 'bk.p.comet': 'Comet Booster', 'bk.p.worm': 'Wormhole Booster', 'bk.p.nebula': 'Nebula Booster', 'bk.p.galaxy': 'Galaxy Booster', 'bk.p.nova': 'Supernova Booster',
    'bk.d.moon': 'One free every hour, up to {k} saved', 'bk.d.comet': 'One card is Rare or better', 'bk.d.worm': 'Almost nothing or a fortune', 'bk.d.nebula': 'One card is Rare or better', 'bk.d.galaxy': 'Two cards are Rare or better', 'bk.d.nova': 'One card is Epic or better',
    'bk.r.c': 'Common', 'bk.r.r': 'Rare', 'bk.r.e': 'Epic', 'bk.r.l': 'Legendary', 'bk.r.m': 'Cosmic',
    'bk.n1': '1 card', 'bk.nn': '{n} cards', 'bk.open': 'Open', 'bk.free': 'Free', 'bk.freeN': 'Open ({n} free)', 'bk.next': 'Next in {t}', 'bk.odds': 'Odds', 'bk.oddsR': 'Card', 'bk.oddsB': 'Bet per spin', 'bk.oddsC': 'Chance per booster', 'bk.oddsN': 'The bonus can be any of the {n} slot bonuses. Common cards get the smaller ones, Legendary and Cosmic cards the bigger ones.',
    'bk.bet': 'Bet', 'bk.worth': 'Worth', 'bk.mine': 'My cards', 'bk.none': 'No card yet. Open a booster to get your first ones.', 'bk.play': 'Play', 'bk.sell': 'Sell', 'bk.sellAll': 'Sell all', 'bk.sellD': 'Sell {n} cards for {v}? You cannot get them back.', 'bk.sellOne': 'Sell this card for {v}?', 'bk.sold': 'Cards sold', 'bk.cancel': 'Cancel',
    'bk.tap': 'Tap to open', 'bk.flip': 'Tap the cards to turn them', 'bk.all': 'Turn all', 'bk.got': 'Total worth {v}', 'bk.keep': 'Keep the cards', 'bk.again': 'Open another', 'bk.full': 'Your card collection is full', 'bk.fullD': 'You can hold {n} cards. Play or sell some first.',
    'bk.ban': 'Bonus boosters', 'bk.banD': 'Open cards and play the slot bonuses inside for free.', 'bk.banR': 'Your free booster is ready.', 'bk.strip': 'Bonus card', 'bk.back': 'My cards ({n})', 'bk.hidden': 'Hidden card', 'bk.s.r': 'Rarity', 'bk.s.w': 'Value', 'bk.s.n': 'Newest',
    'ach.bk25': 'Pack Opener', 'achd.bk25': 'Open 25 boosters.', 'ach.bkLeg': 'Golden Pull', 'achd.bkLeg': 'Get a Legendary or Cosmic card from a booster.'
  });
  Object.assign(MV.L.fr, {
    'bk.nav': 'Boosters', 'bk.top': 'Booster gratuit', 'bk.sub': 'Ouvrez des boosters pour obtenir des cartes bonus. Chaque carte est un bonus de machine à une mise fixe : jouez-la gratuitement ou vendez-la.',
    'bk.p.moon': 'Booster Lune', 'bk.p.comet': 'Booster Comète', 'bk.p.worm': 'Booster Trou de ver', 'bk.p.nebula': 'Booster Nébuleuse', 'bk.p.galaxy': 'Booster Galaxie', 'bk.p.nova': 'Booster Supernova',
    'bk.d.moon': 'Un gratuit par heure, jusqu\'à {k} en réserve', 'bk.d.comet': 'Une carte Rare ou mieux', 'bk.d.worm': 'Presque rien ou une fortune', 'bk.d.nebula': 'Une carte Rare ou mieux', 'bk.d.galaxy': 'Deux cartes Rares ou mieux', 'bk.d.nova': 'Une carte Épique ou mieux',
    'bk.r.c': 'Commune', 'bk.r.r': 'Rare', 'bk.r.e': 'Épique', 'bk.r.l': 'Légendaire', 'bk.r.m': 'Cosmique',
    'bk.n1': '1 carte', 'bk.nn': '{n} cartes', 'bk.open': 'Ouvrir', 'bk.free': 'Gratuit', 'bk.freeN': 'Ouvrir ({n})', 'bk.next': 'Prochain dans {t}', 'bk.odds': 'Chances', 'bk.oddsR': 'Carte', 'bk.oddsB': 'Mise par tour', 'bk.oddsC': 'Chance par booster', 'bk.oddsN': 'Le bonus peut être n\'importe lequel des {n} bonus de machine. Les cartes communes donnent les plus petits, les légendaires et cosmiques les plus gros.',
    'bk.bet': 'Mise', 'bk.worth': 'Valeur', 'bk.mine': 'Mes cartes', 'bk.none': 'Aucune carte. Ouvrez un booster pour obtenir les premières.', 'bk.play': 'Jouer', 'bk.sell': 'Vendre', 'bk.sellAll': 'Tout vendre', 'bk.sellD': 'Vendre {n} cartes pour {v} ? Vous ne pourrez pas les récupérer.', 'bk.sellOne': 'Vendre cette carte pour {v} ?', 'bk.sold': 'Cartes vendues', 'bk.cancel': 'Annuler',
    'bk.tap': 'Touchez pour ouvrir', 'bk.flip': 'Touchez les cartes pour les retourner', 'bk.all': 'Tout retourner', 'bk.got': 'Valeur totale {v}', 'bk.keep': 'Garder les cartes', 'bk.again': 'En ouvrir un autre', 'bk.full': 'Votre collection est pleine', 'bk.fullD': 'Vous pouvez garder {n} cartes. Jouez ou vendez-en d\'abord.',
    'bk.ban': 'Boosters bonus', 'bk.banD': 'Ouvrez des cartes et jouez gratuitement les bonus de machine.', 'bk.banR': 'Votre booster gratuit est prêt.', 'bk.strip': 'Carte bonus', 'bk.back': 'Mes cartes ({n})', 'bk.hidden': 'Carte cachée', 'bk.s.r': 'Rareté', 'bk.s.w': 'Valeur', 'bk.s.n': 'Récentes',
    'ach.bk25': 'Déballeur', 'achd.bk25': 'Ouvrez 25 boosters.', 'ach.bkLeg': 'Tirage en or', 'achd.bkLeg': 'Obtenez une carte légendaire ou cosmique dans un booster.'
  });

  const COL = { moon: ['#8fa2ff', '#39409c', '#141a4d'], comet: ['#6ff0ff', '#1f7fb8', '#0a2a52'], worm: ['#4dffc3', '#0d7a68', '#04211f'], nebula: ['#ff9be4', '#a0309c', '#34104f'], galaxy: ['#b59bff', '#5a35cf', '#170d45'], nova: ['#ffe27a', '#f0652c', '#5c1010'] };
  const rank = r => E.RAR.indexOf(r);
  const ok = c => MM.REELS[c.g] && MM.REELS[c.g].buys[c.b] && MV.Machines.DEF[c.g];
  const list = () => (MV.save.cards || []).filter(ok);
  const coin = v => `<span class="bk-v num">${MV.coinSvg()}${v}</span>`;
  const short = v => MV.fmtShort(v).replace(/[.,]00$/, '').replace(/\.0K$/, 'K');
  const clock = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  let seq = 0, want = 0, sort = 'r';
  P.free = () => MV.save && MV.save.cards ? E.bkFree(MV.x()) : 0;
  P.count = () => list().length;

  const star = (n, R, r, cx, cy) => Array.from({ length: n * 2 }, (_, i) => { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r : R; return `${i ? 'L' : 'M'}${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}`; }).join('') + 'z';
  const dust = (k, n) => {
    let h = 7; for (const c of k) h = h * 31 + c.charCodeAt(0) >>> 0;
    const r = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0) / 4294967296;
    return Array.from({ length: n }, () => `<circle cx="${(12 + r() * 176).toFixed(1)}" cy="${(38 + r() * 206).toFixed(1)}" r="${(.5 + r() * 1.3).toFixed(1)}" fill="#fff" opacity="${(.25 + r() * .6).toFixed(2)}"/>`).join('');
  };
  const GLYPH = {
    moon: (u, a) => `<circle cx="100" cy="122" r="62" fill="url(#${u}g)" opacity=".8"/><path d="M118 76a50 50 0 1 0 30 70a42 42 0 0 1-30-70z" fill="#fff6d8"/><circle cx="76" cy="114" r="7" fill="#d9c98f" opacity=".6"/><circle cx="92" cy="150" r="9" fill="#d9c98f" opacity=".5"/><circle cx="72" cy="140" r="4" fill="#d9c98f" opacity=".6"/><path d="${star(4, 14, 3.5, 140, 98)}" fill="#fff"/><path d="${star(4, 8, 2.2, 160, 122)}" fill="${a}"/>`,
    comet: (u, a) => `<path d="M172 56L58 138l28 36z" fill="url(#${u}t)"/><path d="M152 60L70 146l12 14z" fill="#fff" opacity=".5"/><circle cx="76" cy="152" r="42" fill="url(#${u}g)"/><circle cx="76" cy="152" r="23" fill="#eafcff"/><circle cx="70" cy="147" r="5" fill="#9adcf0"/><circle cx="84" cy="158" r="4" fill="#9adcf0"/><path d="${star(4, 11, 3, 140, 152)}" fill="#fff"/>`,
    worm: (u, a) => `<circle cx="100" cy="122" r="70" fill="url(#${u}g)" opacity=".7"/>` + [62, 50, 39, 29, 20].map((r, i) => `<ellipse cx="100" cy="122" rx="${r}" ry="${(r * .72).toFixed(1)}" fill="none" stroke="${i % 2 ? '#fff' : a}" stroke-width="${(5 - i * .7).toFixed(1)}" opacity="${(.35 + i * .13).toFixed(2)}" transform="rotate(${i * 17 - 20} 100 122)"/>`).join('') + `<ellipse cx="100" cy="122" rx="13" ry="10" fill="#02100f"/>`,
    nebula: (u, a) => [[84, 108, 54, 38, 20], [122, 128, 50, 42, -30], [96, 148, 56, 32, 8], [112, 96, 40, 32, 60]].map(([x, y, rx, ry, r], i) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${u}${i % 2 ? 'h' : 'g'})" transform="rotate(${r} ${x} ${y})"/>`).join('') + `<path d="${star(4, 26, 4, 100, 122)}" fill="#fff"/><path d="${star(4, 11, 2.5, 136, 92)}" fill="#fff"/><path d="${star(4, 9, 2.4, 66, 148)}" fill="#ffe6fa"/>`,
    galaxy: (u, a) => {
      let o = `<circle cx="100" cy="122" r="70" fill="url(#${u}g)" opacity=".55"/>`;
      for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 60; i++) { const k = i / 60, g = arm * Math.PI + k * 4, d = 10 + k * 66, w = Math.sin(i * 12.9) * 8; o += `<circle cx="${(100 + Math.cos(g) * d + w).toFixed(1)}" cy="${(122 + Math.sin(g) * d * .6 + w * .6).toFixed(1)}" r="${(5 - k * 3).toFixed(1)}" fill="${i % 3 ? '#fff' : a}" opacity="${(1 - k * .55).toFixed(2)}"/>`; }
      return `<g transform="rotate(-22 100 122)">${o}<ellipse cx="100" cy="122" rx="17" ry="12" fill="#fff8e0"/></g>`;
    },
    nova: (u, a) => `<circle cx="100" cy="122" r="76" fill="url(#${u}g)"/><path d="${star(12, 70, 22, 100, 122)}" fill="${a}" opacity=".85"/><path d="${star(8, 48, 14, 100, 122)}" fill="#fff" opacity=".95"/><circle cx="100" cy="122" r="16" fill="#fff"/>`
  };
  const edge = (() => {
    const top = [], bot = [];
    for (let i = 0; i <= 20; i++) { const x = (6 + i * 9.4).toFixed(1); top.push(`${x} ${i % 2 ? 4 : 9}`); bot.push(`${x} ${i % 2 ? 280 : 275}`); }
    return 'M' + top.join('L') + 'L' + bot.reverse().join('L') + 'z';
  })();
  const ribs = Array.from({ length: 24 }, (_, i) => `M${10 + i * 8} 8v24M${10 + i * 8} 252v24`).join('');
  const stops = L => L.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
  const pack = k => {
    const u = 'bk' + (++seq), [a, b, c] = COL[k], w = t('bk.p.' + k).toUpperCase(), fs = Math.min(17, 235 / w.length).toFixed(1);
    return `<svg class="bk-svg" viewBox="0 0 200 284" aria-hidden="true"><defs>
      <linearGradient id="${u}b" x1="0" y1="0" x2="1" y2="1">${stops([[0, b, 1], [.55, c, 1], [1, b, 1]])}</linearGradient>
      <radialGradient id="${u}g">${stops([[0, a, .95], [1, a, 0]])}</radialGradient>
      <radialGradient id="${u}h">${stops([[0, '#7bd8ff', .8], [1, '#7b5cff', 0]])}</radialGradient>
      <linearGradient id="${u}t" x1="1" y1="0" x2="0" y2="1">${stops([[0, a, 0], [1, a, 1]])}</linearGradient>
      <linearGradient id="${u}f">${stops([[0, '#fff', .28], [.12, '#fff', 0], [.8, '#000', 0], [1, '#000', .4]])}</linearGradient>
      <linearGradient id="${u}s" x1="0" y1="0" x2="1" y2="1">${stops([[.3, '#fff', 0], [.42, '#fff', .22], [.5, '#fff', 0]])}</linearGradient>
      <clipPath id="${u}c"><path d="${edge}"/></clipPath></defs>
      <g clip-path="url(#${u}c)"><rect width="200" height="284" fill="url(#${u}b)"/>${dust(k, 46)}${GLYPH[k](u, a)}<path d="M6 34h188M6 250h188" stroke="#fff" stroke-opacity=".28" stroke-width="1.5"/><path d="${ribs}" stroke="#fff" stroke-opacity=".13" stroke-width="3"/><rect x="14" y="206" width="172" height="34" rx="10" fill="#05060f" fill-opacity=".62" stroke="${a}" stroke-opacity=".8" stroke-width="1.5"/><text x="100" y="224" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI,system-ui,sans-serif" font-weight="900" font-size="${fs}" fill="#fff">${w}</text><rect width="200" height="284" fill="url(#${u}f)"/><rect width="200" height="284" fill="url(#${u}s)"/></g></svg>`;
  };
  const face = c => `<span class="bk-card r-${c.r}"><span class="bk-in" style="background:${MV.games[c.g].bg}"><span class="bk-hd"><span>${t('bk.r.' + c.r)}</span></span><span class="bk-pic">${MV.ReelArt.img(c.g, MV.Machines.DEF[c.g].icon[c.b])}</span><span class="bk-ft"><b>${t(`mx.${c.g}.${c.b}`)}</b><small>${t('g.' + c.g)}</small><span class="bk-bet"><i>${t('bk.bet')}</i>${coin(MV.fmtShort(c.a))}</span><em>${t('bk.worth')} <span class="num">${MV.fmtShort(E.cardWorth(c))}</span></em></span></span></span>`;

  P.strip = g => {
    const L = list().filter(c => c.g === g).sort((p, q) => E.cardWorth(q) - E.cardWorth(p)), n = P.count();
    return L.slice(0, 3).map(c => `<button class="bn-play bk-play" data-bonus="c${c.id}">${MV.ReelArt.img(g, MV.Machines.DEF[g].icon[c.b])}<span><small>${t('bk.strip')} · ${t('bk.r.' + c.r)}</small><b>${t(`mx.${g}.${c.b}`)}</b><i>${t('bn.playFree')} · ${t('bn.at')} ${MV.fmtShort(c.a)}</i></span></button>`).join('') + (n ? `<button class="btn bk-link" data-go="boosters">${MV.icon('packs')}${t('bk.back', { n })}</button>` : '');
  };
  P.take = g => { const c = want && list().find(q => q.id === want); if (!c || c.g !== g) return 0; want = 0; return 'c' + c.id; };
  P.banner = () => {
    const n = P.free();
    return `<div class="card at-ban bk-ban" data-go="boosters" tabindex="0"><div class="bk-ban-a">${pack('nebula')}${pack('moon')}${pack('galaxy')}</div><div class="at-ban-t"><b>${t('bk.ban')}</b><span class="mut">${t(n ? 'bk.banR' : 'bk.banD')}</span></div><button class="btn gold">${MV.icon('packs')}${t(n ? 'bk.top' : 'bk.open')}</button></div>`;
  };

  let ov = null, busy = false, late = null;
  const flush = () => { if (late && !busy && !ov) { const f = late; late = null; f(); } };
  const close = again => { if (ov) { ov.remove(); ov = null; } if (!again) flush(); };
  const fail = code => {
    if (code === 'full') { MV.audio.play('err'); UI.toast(t('bk.full'), t('bk.fullD', { n: E.BK.max }), 'info', 'packs', 4500); }
    else if (code !== 'wait') MV.B.fail(code);
  };
  const price = p => p.free ? t('bk.free') : coin(short(p.price));
  const can = p => p.free ? P.free() > 0 : MV.bal() >= p.price;
  const open = async k => {
    if (busy) return; busy = true;
    const p = E.PACKS.find(q => q.id === k);
    let r; try { r = await MV.B.pack(k); } finally { busy = false; }
    UI.renderSide(); UI.syncWh();
    if (r.error) { close(); return fail(r.error); }
    if (UI.route === 'boosters') show(p, r.got); else late = null;
  };
  const show = (p, got) => {
    close(true);
    const top = rank(got[got.length - 1].r), left = new Set(got.map((_, i) => i));
    const me = ov = document.createElement('div');
    const alive = () => ov === me;
    me.className = 'bk-ov'; me.setAttribute('role', 'dialog'); me.setAttribute('aria-label', t('bk.p.' + p.id));
    me.style.setProperty('--pc', COL[p.id][0]);
    me.innerHTML = `<div class="bk-stage"><div class="bk-halo"></div><button class="bk-pack" aria-label="${t('bk.tap')}"><span class="bk-half a">${pack(p.id)}</span><span class="bk-half b">${pack(p.id)}</span></button><b class="bk-hint">${t('bk.tap')}</b></div>`;
    document.body.appendChild(me);
    MV.audio.play('whoosh');
    const end = () => {
      if (!alive()) return;
      const total = got.reduce((a, c) => a + E.cardWorth(c), 0);
      $('.bk-foot', me).innerHTML = `<div class="bk-sum">${t('bk.got', { v: coin(MV.fmt(total)) })}</div><div class="bk-acts"><button class="btn big bk-done">${t('bk.keep')}</button><button class="btn gold big bk-more" ${can(p) ? '' : 'disabled'}>${MV.icon('packs')}${p.free ? t('bk.freeN', { n: P.free() }) : `${t('bk.again')} ${price(p)}`}</button></div>`;
      const more = $('.bk-more', me);
      $('.bk-done', me).onclick = () => { MV.audio.play('click'); close(); };
      more.onclick = () => { MV.audio.play('click'); more.disabled = true; open(p.id); };
    };
    const reveal = i => {
      if (!left.has(i)) return; left.delete(i);
      const el = $$('.bk-flip', me)[i], c = got[i], k = rank(c.r);
      el.classList.add('on'); el.setAttribute('aria-label', `${t('bk.r.' + c.r)}, ${t(`mx.${c.g}.${c.b}`)}`);
      MV.audio.play('card');
      setTimeout(() => {
        if (!alive()) return;
        MV.audio.play(['tick', 'coin', 'gem', 'fanfare', 'big'][k]);
        if (k >= 2) UI.fx.at(el, 20 + k * 20, 4 + k * 2);
        if (k >= 3) { el.classList.add('wow'); UI.fx.rain(k === 4 ? 130 : 60); }
      }, 280);
      if (!left.size) setTimeout(end, 750);
    };
    const deal = () => {
      me.innerHTML = `<div class="bk-deal"><div class="bk-hand n${got.length}">${got.map((c, i) => `<button class="bk-flip r-${c.r}" style="--i:${i}" data-f="${i}" aria-label="${t('bk.hidden')}"><span class="bk-turn"><span class="bk-back">${MV.logoSvg()}</span><span class="bk-front">${face(c)}</span></span></button>`).join('')}</div><div class="bk-foot"><div class="bk-sum">${t('bk.flip')}</div><div class="bk-acts"><button class="btn big bk-all">${t('bk.all')}</button></div></div></div>`;
      $('.bk-hand', me).onclick = e => { const b = e.target.closest('[data-f]'); if (b) reveal(+b.dataset.f); };
      $('.bk-all', me).onclick = e => { e.currentTarget.disabled = true; [...left].forEach((i, n) => setTimeout(() => alive() && reveal(i), n * 420)); };
    };
    const pk = $('.bk-pack', me);
    pk.onclick = () => {
      pk.onclick = null; me.classList.add('rip', 'top' + top);
      MV.audio.play('antic');
      setTimeout(() => { if (!alive()) return; me.classList.add('go'); MV.audio.play('zap'); UI.fx.at(pk, 50 + top * 25, 9); }, 620);
      setTimeout(() => { if (alive()) deal(); }, 1350);
    };
    pk.focus({ preventScroll: true });
  };

  const head = s => `<div class="mhead">${MV.icon('packs')}<h3>${s}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div>`;
  const oddsModal = p => {
    const pct = v => { const x = v * 100; return (x >= 99.95 ? '100' : x >= 10 ? x.toFixed(0) : x >= 1 ? x.toFixed(1) : x.toFixed(2)) + '%'; };
    const rows = E.RAR.map(r => {
      const c = 1 - p.odds.reduce((a, o) => a * (1 - (o[r] || 0)), 1), B = p.b[r].map(v => Math.round(v * p.u * 100));
      return c > 0 ? `<div class="bk-od r-${r}"><b>${t('bk.r.' + r)}</b><span class="num">${short(B[0])} - ${short(B[B.length - 1])}</span><span class="num">${pct(c)}</span></div>` : '';
    }).join('');
    UI.modal(head(t('bk.p.' + p.id)) + `<div class="mbody"><div class="bk-od bk-oh"><span>${t('bk.oddsR')}</span><span>${t('bk.oddsB')}</span><span>${t('bk.oddsC')}</span></div>${rows}<p class="mut bk-on">${t('bk.oddsN', { n: E.whList().length })}</p></div>`);
  };
  const sellModal = (L, one) => {
    const v = L.reduce((a, c) => a + E.cardSell(c), 0);
    const m = UI.modal(head(t(one ? 'bk.sell' : 'bk.sellAll')) + `<div class="mbody bk-conf">${one ? face(L[0]) : ''}<p>${t(one ? 'bk.sellOne' : 'bk.sellD', { n: L.length, v: coin(MV.fmt(v)) })}</p><div class="row2"><button class="btn big" data-close>${t('bk.cancel')}</button><button class="btn gold big bk-ok">${t('bk.sell')}</button></div></div>`);
    const b = $('.bk-ok', m);
    b.onclick = async () => {
      b.disabled = true;
      const got = await MV.B.cardSell(L.map(c => c.id));
      UI.closeModal();
      if (got) { MV.audio.play('coin'); UI.toast(t('bk.sold'), '+' + MV.fmt(got), 'ok', 'coin', 2500); UI.renderSide(); }
    };
  };

  MV.Pages.boosters = box => {
    box.innerHTML = `<div class="bk-page"><h1 class="h1">${t('bk.nav')}</h1><p class="sub">${t('bk.sub')}</p><div class="bk-shelf">${E.PACKS.map(p => `<div class="card bk-tile" style="--pc:${COL[p.id][0]}" data-p="${p.id}"><button class="bk-odds" data-odds="${p.id}" aria-label="${t('bk.odds')}" title="${t('bk.odds')}">${MV.icon('info')}</button><button class="bk-art" data-open-pack="${p.id}" aria-label="${t('bk.open')} ${t('bk.p.' + p.id)}">${pack(p.id)}</button><b>${t('bk.p.' + p.id)}</b><span class="bk-n">${p.t.length === 1 ? t('bk.n1') : t('bk.nn', { n: p.t.length })}</span><small class="mut">${t('bk.d.' + p.id, { k: E.BK.keep })}</small><button class="btn ${p.free ? 'gold' : ''} bk-buy" data-open-pack="${p.id}"></button></div>`).join('')}</div><div class="bk-mine"></div></div>`;
    const mine = $('.bk-mine', box);
    const shelf = () => {
      const x = MV.x(), n = E.bkFree(x);
      E.PACKS.forEach(p => {
        const el = $(`[data-p="${p.id}"]`, box), b = $('.bk-buy', el);
        el.classList.toggle('ready', !!p.free && n > 0);
        const h = p.free ? (n ? `${MV.icon('gift')}${t('bk.freeN', { n })}` : `${MV.icon('clock')}${t('bk.next', { t: clock(E.bkIn(x)) })}`) : `${t('bk.open')} ${price(p)}`;
        if (b._h !== h) { b._h = h; b.innerHTML = h; }
        b.disabled = !!p.free && !n; b.classList.toggle('poor', !can(p));
      });
    };
    const draw = () => {
      if (busy || ov) { late = draw; return; }
      const L = list().sort((p, q) => sort === 'n' ? q.id - p.id : sort === 'w' ? E.cardWorth(q) - E.cardWorth(p) : rank(q.r) - rank(p.r) || E.cardWorth(q) - E.cardWorth(p));
      mine.innerHTML = `<div class="bk-mh"><h2>${MV.icon('packs')}${t('bk.mine')} <span class="mut num">${L.length}/${E.BK.max}</span></h2>${L.length ? `<div class="bk-mc"><div class="seg sm">${['r', 'w', 'n'].map(k => `<button data-sort="${k}" class="${k === sort ? 'on' : ''}">${t('bk.s.' + k)}</button>`).join('')}</div><button class="btn bk-sa">${t('bk.sellAll')}</button></div>` : ''}</div>${L.length ? `<div class="bk-grid">${L.map(c => `<div class="bk-cell">${face(c)}<button class="btn gold" data-pl="${c.id}">${MV.icon('slots')}${t('bk.play')}</button><button class="btn bk-sl" data-sl="${c.id}">${t('bk.sell')} ${MV.fmtShort(E.cardSell(c))}</button></div>`).join('')}</div>` : `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('bk.none')}</div>`}`;
    };
    box.onclick = e => {
      const q = s => e.target.closest(s), find = id => list().find(c => c.id === +id);
      let b;
      if ((b = q('[data-odds]'))) { MV.audio.play('click'); oddsModal(E.PACKS.find(p => p.id === b.dataset.odds)); }
      else if ((b = q('[data-open-pack]'))) {
        const p = E.PACKS.find(z => z.id === b.dataset.openPack);
        if (p.free && !P.free()) return;
        MV.audio.play('click');
        if (!can(p)) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        open(p.id);
      }
      else if ((b = q('[data-sort]'))) { sort = b.dataset.sort; MV.audio.play('click'); draw(); }
      else if (q('.bk-sa')) { MV.audio.play('click'); const L = list(); if (L.length) sellModal(L); }
      else if ((b = q('[data-sl]'))) { MV.audio.play('click'); const c = find(b.dataset.sl); if (c) sellModal([c], true); }
      else if ((b = q('[data-pl]'))) { MV.audio.play('click'); const c = find(b.dataset.pl); if (c) { want = c.id; UI.go('g/' + c.g); } }
    };
    shelf(); draw();
    const iv = setInterval(shelf, 1000), o1 = MV.on('cards', draw), o2 = MV.on('bal', shelf);
    return { destroy() { clearInterval(iv); o1(); o2(); late = null; close(true); } };
  };
  let was = null;
  setInterval(() => { if (!MV.save) return; const n = P.free(); if (was !== null && n !== was) { UI.renderSide(); UI.syncWh(); } was = n; }, 15000);
})();
