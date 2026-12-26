MV.Evt = (() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, E = window.MVE, V = E.EVT, P = {};
  const X = () => MV.x();
  P.open = () => E.evOpen(X());
  P.on = () => E.evOn(X());
  P.ready = () => E.evReady(X());
  P.state = () => E.evS(X());
  const pts = n => `<span class="ev-pts">${MV.icon('snow')}<b class="num">${n}</b></span>`;
  const coins = v => `<span class="ev-c">${MV.coinSvg()}<b class="num">${MV.fmtShort(v)}</b></span>`;
  const left = () => E.evIdx(V.to) - E.evIdx(E.evDay(X())) + 1;
  const dayLabel = d => new Date(d + 'T12:00:00Z').toLocaleDateString(MV.opt.lang === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const days = () => Array.from({ length: E.evIdx(V.to) + 1 }, (_, i) => new Date(Date.parse(V.from + 'T12:00:00Z') + i * 864e5).toISOString().slice(0, 10));
  const TH = { slot: 'slots', pusher: 'pusher', orig: 'dice', eve: 'star', ny: 'gift' };
  const gname = id => t('g.' + id);
  P.mission = q => {
    if (q.k === 'spin') return t('ev.m.spin', { n: q.n, g: gname(q.id) });
    if (q.k === 'bets' || q.k === 'wins' || q.k === 'mult') return t(`ev.m.${q.k}.${q.g}`, { n: q.n, m: q.m });
    return t('ev.m.' + q.k, { n: q.n });
  };
  const bar = (p, n) => `<div class="ev-bar"><i style="width:${Math.min(100, p / n * 100).toFixed(1)}%"></i></div><span class="ev-prog num">${Math.min(p, n)}/${n}</span>`;
  const cardName = c => c.sold != null ? t('ev.sold', { v: MV.fmt(c.sold) }) : `${t(`mx.${c.g}.${c.b}`)} · ${t('g.' + c.g)}`;
  const cardImg = c => MV.ReelArt.img(c.g, MV.Machines.DEF[c.g].icon[c.b]);
  const tierCard = i => { const T = V.tiers[i], c = T.w ? (i >> 1) % 2 ? 'sleigh' : 'fireworks' : ''; return c; };

  P.banner = () => {
    if (!P.open()) return '';
    const v = P.state(), on = P.on(), nx = V.tiers[v.tier], r = P.ready();
    return `<section class="ev-ban" data-go="event">
      <div class="ev-ban-t"><span class="ev-k">${MV.icon('snow')}${t(on ? 'ev.k' : 'ev.kEnd')}</span><h2>${t('ev.title')}</h2><p>${on ? t(left() === 1 ? 'ev.banP1' : 'ev.banP', { n: left() }) : t('ev.endP')}</p></div>
      <div class="ev-ban-r">${pts(v.pts)}${nx ? `<div class="ev-ban-bar">${bar(v.pts, nx.n)}</div>` : `<span class="mut">${t('ev.allTiers')}</span>`}<button class="btn gold">${MV.icon('gift')}${t(r ? 'ev.banGo' : 'ev.banOpen')}${r ? `<i class="badge">${r}</i>` : ''}</button></div>
    </section>`;
  };

  MV.Pages.event = box => {
    if (!P.open()) { UI.go(''); return; }
    const draw = () => {
      const x = X(), v = E.evS(x), d = v.d, day = d.day, on = E.evOn(x), th = E.evTheme(day), fe = E.evFeat(day), mx = E.evX(day), L = E.evDaily(day), nx = V.tiers[v.tier], doorOk = on && !v.doors.includes(day);
      const tiers = V.tiers.map((T, i) => {
        const got = i < v.tier, can = !got && v.pts >= T.n, g = tierCard(i);
        return `<div class="ev-tier ${got ? 'got' : ''} ${can ? 'can' : ''}"><span class="ev-tn num">${T.n}</span><div class="ev-tr">${T.c ? coins(T.c) : ''}${T.w ? `<span class="ev-card">${MV.ReelArt.img(g, MV.Machines.DEF[g].icon[g === 'sleigh' ? 'hold' : 'fs'])}<small>${t('ev.card')} ${MV.fmtShort(T.w)}</small></span>` : ''}</div>${got ? `<span class="ev-ok">${MV.icon('check')}</span>` : ''}</div>`;
      }).join('');
      const daily = L.map((q, i) => `<div class="ev-m ${d.c[i] ? 'done' : ''}"><span class="ev-mi">${MV.icon(d.c[i] ? 'check' : q.k === 'spin' ? 'slots' : q.k === 'mult' ? 'rocket' : q.k === 'bonus' ? 'star' : q.k === 'games' ? 'compass' : 'dice')}</span><div class="ev-mt"><b>${P.mission(q)}</b>${bar(d.p[i], q.n || 1)}</div><div class="ev-mr">${pts(V.pts * mx)}${coins(V.coins)}</div></div>`).join('')
        + `<div class="ev-m all ${d.all ? 'done' : ''}"><span class="ev-mi">${MV.icon(d.all ? 'check' : 'crown')}</span><div class="ev-mt"><b>${t('ev.m.all')}</b>${bar(d.c.filter(Boolean).length, 3)}</div><div class="ev-mr">${pts(V.all * mx)}</div></div>`;
      const season = V.season.map(S => { const p = v.sp[S.id] || 0, done = v.sc.includes(S.id); return `<div class="ev-m ${done ? 'done' : ''}"><span class="ev-mi">${MV.icon(done ? 'check' : 'flag')}</span><div class="ev-mt"><b>${t('ev.s.' + S.id, { n: S.n, g: gname(S.id) })}</b>${bar(p, S.n)}</div><div class="ev-mr">${pts(S.p)}${coins(V.sc)}</div></div>`; }).join('');
      const cal = days().map(k => { const o = v.doors.includes(k), now = k === day, past = k < day; return `<div class="ev-day ${o ? 'open' : ''} ${now ? 'now' : ''} ${past && !o ? 'miss' : ''}"><small>${dayLabel(k)}</small>${MV.icon(o ? 'check' : TH[E.evTheme(k)] || 'gift')}<span>${t('ev.th.' + E.evTheme(k))}</span></div>`; }).join('');
      box.innerHTML = `<div class="ev-page">
        <section class="ev-head"><div class="ev-head-t"><span class="ev-k">${MV.icon('snow')}${t(on ? 'ev.k' : 'ev.kEnd')}</span><h1>${t('ev.title')}</h1><p>${on ? t(left() === 1 ? 'ev.sub1' : 'ev.sub', { n: left() }) : t('ev.endP')}</p></div>
          <div class="ev-score"><small>${t('ev.pts')}</small>${pts(v.pts)}${nx ? `<span class="mut">${v.pts >= nx.n ? t('ev.ready') : t('ev.next', { n: nx.n - v.pts })}</span>` : `<span class="mut">${t('ev.allTiers')}</span>`}</div></section>
        <div class="card ev-track"><div class="ev-h"><h3>${t('ev.track')}</h3><button class="btn gold ev-claim" ${nx && v.pts >= nx.n ? '' : 'disabled'}>${MV.icon('gift')}${t('ev.claim')}</button></div><div class="ev-tiers">${tiers}</div></div>
        ${on ? `<div class="ev-today">
          <div class="card ev-theme th-${th}"><small class="mut">${t('ev.today')} · ${dayLabel(day)}</small><h3>${MV.icon(TH[th])}${t('ev.th.' + th)}</h3><p>${t('ev.thD.' + th)}</p>
            <button class="btn ev-feat" data-go="g/${fe}"><span class="gdot" style="background:${UI.grad(MV.games[fe])}">${MV.icon('slots')}</span>${t('ev.feat', { g: gname(fe) })}</button></div>
          <div class="card ev-door ${doorOk ? 'ready' : ''}"><small class="mut">${t('ev.doorK')}</small><h3>${MV.icon('gift')}${t('ev.door')}</h3><p>${t(th === 'eve' || th === 'ny' ? 'ev.doorBig' : 'ev.doorD')}</p>
            <button class="btn gold big ev-open" ${doorOk ? '' : 'disabled'}>${doorOk ? t('ev.doorGo') : t('ev.doorDone')}</button></div>
        </div>
        <div class="card"><div class="ev-h"><h3>${t('ev.daily')}</h3><span class="mut">${t('ev.dailyD')}</span></div>${daily}</div>` : ''}
        <div class="card"><div class="ev-h"><h3>${t('ev.season')}</h3><span class="mut">${t('ev.seasonD')}</span></div>${season}</div>
        <div class="card"><div class="ev-h"><h3>${t('ev.cal')}</h3></div><div class="ev-cal">${cal}</div></div>
        <p class="mut ev-note">${t('ev.note')}</p>
      </div>`;
    };
    const show = (title, list) => {
      MV.audio.play('lvl'); UI.fx.burst(innerWidth / 2, 220, 60, 8);
      list.forEach((o, i) => setTimeout(() => UI.toast(title, [o.coins ? '+' + MV.fmt(o.coins) : '', o.pts ? `+${o.pts} ${t('ev.ptsS')}` : '', o.card ? cardName(o.card) : ''].filter(Boolean).join(' · '), 'good', 'gift', 5000), i * 350));
    };
    box.onclick = async e => {
      if (e.target.closest('.ev-claim')) {
        const r = await MV.B.evt('tier'); if (!r) return;
        show(t('ev.claimed'), r.got); draw(); UI.renderSide();
      } else if (e.target.closest('.ev-open')) {
        const r = await MV.B.evt('door'); if (!r) return;
        show(t('ev.doorGot'), [r]); draw(); UI.renderSide();
      }
    };
    draw();
    const off = MV.on('evm', () => { if (UI.route === 'event') draw(); });
    return { destroy: off };
  };

  MV.on('evm', e => {
    const k = e.k === 'd' ? 'ev.tD' : e.k === 's' ? 'ev.tS' : 'ev.tA';
    MV.audio.play('lvl');
    UI.toast(t(k), [`+${e.pts} ${t('ev.ptsS')}`, e.c ? '+' + MV.fmt(e.c) : ''].filter(Boolean).join(' · '), 'good', 'snow', 4500);
    UI.renderSide();
  });

  let flakes = null;
  P.theme = () => {
    const want = P.open() && MV.opt.snow !== false;
    document.body.classList.toggle('winter', want);
    if (want && !flakes) flakes = snow();
    if (!want && flakes) { flakes.stop(); flakes = null; }
  };
  const snow = () => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return { stop() { } };
    const c = document.createElement('canvas'); c.className = 'ev-snow'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c);
    const g = c.getContext('2d'); let W = 0, H = 0, dead = false;
    const fit = () => { const r = devicePixelRatio || 1; W = innerWidth; H = innerHeight; c.width = W * r; c.height = H * r; g.setTransform(r, 0, 0, r, 0, 0); };
    fit(); addEventListener('resize', fit);
    const F = Array.from({ length: Math.min(70, Math.round(innerWidth / 18)) }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, s: .25 + Math.random() * .6, w: Math.random() * 6.28 }));
    let last = performance.now();
    const tick = now => {
      if (dead) return;
      const dt = Math.min(60, now - last) / 16.7; last = now;
      if (!document.hidden) {
        g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.75)';
        for (const f of F) {
          f.y += f.s * dt / H * 1.6; f.w += .02 * dt; f.x += Math.sin(f.w) * .0004 * dt;
          if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); }
          g.beginPath(); g.arc(f.x * W, f.y * H, f.r, 0, 6.283); g.fill();
        }
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return { stop() { dead = true; removeEventListener('resize', fit); c.remove(); } };
  };
  return P;
})();
