MV.Pages = {};
(() => {
  const P = MV.Pages, UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$;

  const players = id => { const m = Math.floor(Date.now() / 60000); let h = 0; for (const c of id + m) h = (h * 33 + c.charCodeAt(0)) % 997; return 120 + h * 3; };

  P.lobby = box => {
    const s = MV.save, v = UI.vipProg(), R = MV.rewards;
    const tags = { crash: 'hot', plinko: 'hot' };
    MV.NEW_GAMES.forEach(id => { if (MV.isNew(id)) tags[id] = 'new'; });
    const card = id => {
      const g = MV.games[id], tg = tags[id];
      return `<div class="gcard" data-go="g/${id}" tabindex="0"><div class="gbg" style="background:${g.bg || UI.grad(g)}"></div><div class="gart">${g.art()}</div>${tg ? `<span class="gtag ${tg}">${t('tag.' + tg)}</span>` : ''}<span class="gplay"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor"/></svg></span><div class="gname"><div class="gplayers"><i></i><span class="num">${players(id).toLocaleString()}</span>&nbsp;${t('lobby.playing')}${g.vol ? `<span class="gvol v${g.vol}" title="${t('mx.vol')}: ${t('mx.vol.' + g.vol)}" aria-label="${t('mx.vol')}: ${t('mx.vol.' + g.vol)}">${[1, 2, 3, 4, 5].map(k => `<b class="${k <= g.vol ? 'on' : ''}"></b>`).join('')}</span>` : ''}</div><b>${t('g.' + id)}</b><span>${t('gd.' + id)}</span></div></div>`;
    };
    const rcards = MV.reelList().map(card).join(''), acards = MV.arcList().map(card).join(''), cards = MV.soloList().map(card).join(''), dcards = MV.mpList().map(card).join('');
    const tick = () => {
      const L = []; for (let i = 0; i < 24; i++) { const b = MV.botBet(); if (b.m < 3) b.m = 3 + MV.rnd() * 40; b.m = Math.round(b.m * 100) / 100; b.p = Math.round(b.a * b.m) - b.a; L.push(b); }
      const h = L.map(b => { const g = MV.games[b.g]; return `<div class="tk"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span><div><b>${UI.esc(b.bot)}</b><span class="num pos">${MV.fmtX(b.m)}</span> <span class="num">+${MV.fmtShort(b.p)}</span></div></div>`; }).join('');
      return h + h;
    };
    const din = R.dailyIn(), rb = R.rb();
    box.innerHTML = `
      <section class="hero">
        <div class="hero-t"><span class="hero-k">${MV.icon('moon')}${t('hero.k')}</span><h1>${t('hero.t1', { n: MV.soloList().length + MV.reelList().length + MV.arcList().length })} <span>${t('hero.t2')}</span></h1><p>${t('hero.p')}</p>
          <div class="hbtns"><button class="btn gold" data-go="g/${MV.pick(['crash', 'plinko', 'titan', 'candy'])}">${MV.icon('rocket')}${t('hero.play')}</button><button class="btn" data-open="rewards">${MV.icon('gift')}${t('hero.rewards')}</button></div></div>
        <div class="hero-art"><div class="moon"></div><div class="fc" style="width:64px;height:64px;left:150px;top:150px;animation-delay:-1s">${MV.coinSvg()}</div><div class="fc" style="width:44px;height:44px;right:10px;bottom:10px;animation-delay:-2s">${MV.coinSvg()}</div><div class="fc" style="width:36px;height:36px;left:110px;top:20px;animation-delay:-3s">${MV.coinSvg()}</div><div class="dice3d"><i></i><i class="x"></i><i></i><i class="x"></i><i></i><i class="x"></i><i></i><i class="x"></i><i></i></div></div>
      </section>
      <div class="quick">
        <div class="qcard" data-open="rewards"><div class="qi" style="background:rgba(255,203,82,.15)">${MV.coinSvg('')}</div><div style="min-width:0"><div class="ql">${t('q.bal')}</div><div class="qv num" id="qBal">${MV.fmt(MV.bal())}</div></div></div>
        <div class="qcard" data-go="points"><div class="qi" style="background:rgba(140,107,255,.18)">${MV.mpIcon()}</div><div style="min-width:0"><div class="ql">${t('nav.points')}</div><div class="qv num">${MV.fmtMp(s.mp)}</div></div></div>
        <div class="qcard" data-go="vip"><div class="qi">${UI.medal(v.i)}</div><div style="min-width:0;flex:1"><div class="ql">${t('q.vip')}</div><div class="qv">${t('tier.' + v.cur.id)}</div><div class="mini-bar"><i style="width:${v.pct * 100}%"></i></div></div></div>
        <div class="qcard ${rb >= 100 ? 'ready' : ''}" data-open="rewards"><div class="qi" style="background:rgba(140,107,255,.18);color:var(--violet2)">${MV.icon('refresh')}</div><div><div class="ql">${t('q.rb')}</div><div class="qv num">${MV.fmt(rb)}</div></div></div>
        <div class="qcard ${din ? '' : 'ready'}" data-open="rewards"><div class="qi" style="background:rgba(46,242,166,.15);color:var(--mint)">${MV.icon('gift')}</div><div><div class="ql">${t('q.daily')}</div><div class="qv num" id="qDaily">${din ? UI.dur(din) : t('q.ready')}</div></div></div>
      </div>
      <div class="card at-ban" data-go="atlas" tabindex="0"><div class="at-ban-a">${MV.Atlas.art(MVAtlas.BY.saturn)}${MV.Atlas.art(MVAtlas.BY.sgra)}${MV.Atlas.art(MVAtlas.BY.moon)}</div><div class="at-ban-t"><b>${t('at.ban')}</b><span class="mut">${t('at.banD')}</span></div><span class="num at-ban-n">${MV.Atlas.count()} / ${MVAtlas.ITEMS.length}</span><button class="btn gold">${MV.icon('capsule')}${t('at.banB')}</button></div>
      <div id="wr"></div>
      <div class="sec-h"><h2>${MV.icon('slots')}${t('nav.reels')}</h2><span class="more">${t('mx.lobby')}</span></div>
      <div class="ggrid">${rcards}</div>
      <div class="sec-h"><h2>${MV.icon('spark')}${t('nav.arcade')}</h2><span class="more">${t('lob.arcadeD')}</span></div>
      <div class="ggrid">${acards}</div>
      <div class="sec-h"><h2>${MV.icon('swords')}${t('lob.duels')}</h2><span class="more">${t('lob.duelsD')}</span></div>
      <div class="ggrid">${dcards}</div>
      <div class="sec-h"><h2>${MV.icon('spark')}${t('lobby.originals')}</h2><span class="more">${t('lobby.count', { n: MV.soloList().length })}</span></div>
      <div class="ggrid">${cards}</div>
      <div class="ticker"><div class="ticker-in">${tick()}</div></div>
      <div id="lb"></div>`;
    const off = UI.liveBets($('#lb', box)), offW = MV.Waiting.mount($('#wr', box));
    const offB = MV.on('bal', () => { const q = $('#qBal', box); if (q) q.textContent = MV.fmt(MV.bal()); });
    const iv = setInterval(() => { const q = $('#qDaily', box), d = MV.rewards.dailyIn(); if (q) q.textContent = d ? UI.dur(d) : t('q.ready'); }, 1000);
    return { destroy() { off(); offW(); offB(); clearInterval(iv); } };
  };

  P.game = (box, id) => {
    const g = MV.games[id];
    if (MV.isNew(id)) { MV.markSeen(id); UI.renderSide(); }
    box.innerHTML = `
      <div class="gpage g-${id}">
        <div class="gwrap"><div class="gpanel"></div><div class="gstage" style="--ga:${g.col[0]};--gb:${g.col[1]}"></div></div>
        <div class="gbar"><span class="gb-n"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>${t('g.' + id)}</span><span class="chip">${t('gb.edge')} <b>${g.edge}</b></span><span class="chip">${t('gb.max')} <b>${g.max}</b></span>${g.vol ? `<span class="chip">${t('mx.vol')} <b class="mx-v${g.vol}">${t('mx.vol.' + g.vol)}</b></span>` : ''}<span class="sp"></span><button class="chip btn-chip ${MV.save.opt.fast ? 'on' : ''}" data-fast>${MV.icon('bolt')}${t('gb.fast')}</button><button class="chip btn-chip" data-rules>${MV.icon('book')}${t('gb.rules')}</button></div>
        <div id="lb"></div>
      </div>`;
    const inst = g.mount({ panel: $('.gpanel', box), stage: $('.gstage', box), box }) || {};
    const off = UI.liveBets($('#lb', box), id);
    box.addEventListener('click', e => {
      const f = e.target.closest('[data-fast]'); if (f) { MV.save.opt.fast = !MV.save.opt.fast; f.classList.toggle('on', MV.save.opt.fast); MV.persist(); MV.audio.play('click'); }
      if (e.target.closest('[data-rules]')) { MV.audio.play('click'); UI.guide(id); }
    });
    return { destroy() { off(); inst.destroy && inst.destroy(); } };
  };

  P.vip = box => {
    const s = MV.save, v = UI.vipProg(), R = MV.rewards;
    const tiers = MV.TIERS.map((T, i) => `<div class="tier ${i === s.vip ? 'cur' : i < s.vip ? 'past' : 'lock'}" style="--tc:${T.col}">${UI.medal(i)}<b>${t('tier.' + T.id)}</b><span class="num">${MV.fmtShort(T.need)}</span><ul><li>${t('vip.rbRate')} <b>${+(T.rb * 100).toFixed(1)}%</b></li><li>${t('vip.lvlBonus')} <b class="num">${T.bonus ? MV.fmtShort(T.bonus) : '-'}</b></li><li>${t('vip.dailyBase')} <b class="num">${MV.fmtShort(T.daily)}</b></li></ul>${i === s.vip ? `<em>${t('vip.you')}</em>` : ''}</div>`).join('');
    box.innerHTML = `
      <h1 class="h1">${t('vip.title')}</h1><p class="sub">${t('vip.sub')}</p>
      <div class="vip-top card" style="--tc:${v.cur.col}">
        <div class="vt-medal">${UI.medal(v.i)}</div>
        <div class="vt-info"><span class="mut">${t('vip.level')}</span><h2>${t('tier.' + v.cur.id)}</h2>
          <div class="vt-bar"><i style="width:${v.pct * 100}%"></i></div>
          <div class="vt-row"><span>${t('vip.wagered')} <b class="num">${MV.fmt(s.st.wager)}</b></span><span>${v.nx ? t('vip.left', { v: MV.fmt(v.left), n: t('tier.' + v.nx.id) }) : t('vip.max')}</span></div>
        </div>
      </div>
      <div class="rw-grid">
        <div class="card rwc"><div class="rwc-i" style="background:linear-gradient(135deg,#8c6bff,#3ad8ff)">${MV.icon('refresh')}</div><b>${t('rw.rb')}</b><span class="mut">${t('rw.rbD', { p: +(R.rate() * 100).toFixed(1) })}</span><div class="rwc-v num" id="vRb">${MV.fmt(R.rb())}</div><button class="btn pri" data-c="rb">${t('rw.claim')}</button></div>
        <div class="card rwc"><div class="rwc-i" style="background:linear-gradient(135deg,#ffe08a,#f5b02e);color:#3a2300">${MV.icon('gift')}</div><b>${t('rw.daily')}</b><span class="mut">${t('vip.dailyD')}</span><div class="streak">${Array.from({ length: 7 }, (_, k) => `<i class="${k < Math.min(7, s.gift.streak) ? 'on' : ''}">${k + 1}</i>`).join('')}</div><div class="rwc-v num" id="vDa">${MV.fmt(R.dailyAmt())}</div><button class="btn gold" data-c="daily"></button></div>
        <div class="card rwc"><div class="rwc-i" style="background:linear-gradient(135deg,#ff6fcf,#8c6bff)">${MV.icon('medal')}</div><b>${t('vip.lvlBonus')}</b><span class="mut">${t('vip.lvlD')}</span><div class="rwc-v num">${v.nx ? MV.fmt(v.nx.bonus) : '-'}</div><div class="mini-bar" style="margin-top:auto"><i style="width:${v.pct * 100}%"></i></div></div>
      </div>
      <div class="card mp-promo" data-go="free"><div class="mp-orb">${MV.icon('slots')}</div><div><b>${t('fm.promo')}</b><span class="mut">${t('fm.promoD')}</span></div><button class="btn vio">${t('fm.open')}</button></div>
      <div class="sec-h"><h2>${MV.icon('stack')}${t('vip.ladder')}</h2></div>
      <div class="tiers">${tiers}</div>`;
    const draw = () => {
      $('#vRb', box).textContent = MV.fmt(R.rb());
      const rbB = $('[data-c=rb]', box); rbB.disabled = R.rb() < 1;
      const d = R.dailyIn(), dB = $('[data-c=daily]', box); dB.disabled = d > 0; dB.textContent = d ? UI.dur(d) : t('rw.claim');
      $('#vDa', box).textContent = MV.fmt(R.dailyAmt());
    };
    draw();
    const iv = setInterval(draw, 1000);
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-c]'); if (!b || b.disabled) return;
      b.disabled = true;
      const val = await MV.B.claim(b.dataset.c);
      if (!box.isConnected) return;
      if (val) { MV.audio.play('coin'); UI.fx.at(b, 60, 9); UI.fly('+' + MV.fmt(val), 'pos'); UI.render(); } else draw();
    });
    return { destroy() { clearInterval(iv); } };
  };

  P.ach = box => {
    const s = MV.save; let filt = 'all';
    const got = MV.ACH.filter(a => s.ach[a.id]), earned = got.reduce((x, a) => x + a.r, 0), pct = got.length / MV.ACH.length;
    box.innerHTML = `
      <h1 class="h1">${t('ach.title')}</h1><p class="sub">${t('ach.sub')}</p>
      <div class="ach-top card"><div class="big-ring">${UI.ring(pct, `<div class="br-in num">${Math.round(pct * 100)}%</div>`)}</div><div><b class="num" style="font-size:28px">${got.length} / ${MV.ACH.length}</b><div class="mut">${t('ach.unlocked')}</div></div><div class="ach-earn"><span class="mut">${t('ach.earned')}</span><b class="num">${UI.money(earned)}</b></div></div>
      <div class="tabs-line" style="margin-top:20px">${['all', 'open', 'done'].map(k => `<button data-f="${k}" class="${k === filt ? 'on' : ''}">${t('ach.f.' + k)}</button>`).join('')}</div>
      <div class="ach-grid"></div>`;
    const draw = () => {
      $('.ach-grid', box).innerHTML = MV.ACH.filter(a => filt === 'all' || (filt === 'done') === !!s.ach[a.id]).map(a => {
        const p = MV.achProg(a), done = !!s.ach[a.id], big = p.m > 1;
        const fmtv = v => /wager|rich/.test(a.id) ? MV.fmtShort(v) : v.toLocaleString();
        return `<div class="ach ${done ? 'done' : ''}"><div class="ach-i">${MV.icon(a.ic)}</div><div class="ach-t"><b>${t('ach.' + a.id)}</b><span>${t('achd.' + a.id)}</span>${big && !done ? `<div class="mini-bar"><i style="width:${p.c / p.m * 100}%"></i></div><small class="mut num">${fmtv(p.c)} / ${fmtv(p.m)}</small>` : ''}</div><div class="ach-r">${done ? `<span class="ach-ok">${MV.icon('check')}</span>` : ''}<span class="num">${MV.coinSvg()}${MV.fmtShort(a.r)}</span></div></div>`;
      }).join('') || `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('ach.none')}</div>`;
    };
    draw();
    box.addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filt = b.dataset.f; $$('[data-f]', box).forEach(x => x.classList.toggle('on', x === b)); draw(); });
  };

  P.stats = box => {
    const s = MV.save, st = s.st;
    const tile = (l, v, cls = '') => `<div class="stile"><span>${l}</span><b class="num ${cls}">${v}</b></div>`;
    const rows = MV.gameOrder.map(id => { const g = MV.games[id], x = s.g[id]; return `<tr><td><div class="gcell"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>${t('g.' + id)}</div></td><td class="r num">${x ? x.bets.toLocaleString() : 0}</td><td class="r num">${x ? MV.fmt(x.wager) : '-'}</td><td class="r num ${x && x.profit > 0 ? 'pos' : x && x.profit < 0 ? 'neg' : ''}">${x ? (x.profit > 0 ? '+' : '') + MV.fmt(x.profit) : '-'}</td><td class="r num">${x && x.best ? MV.fmtX(x.best) : '-'}</td></tr>`; }).join('');
    const hist = s.hist.slice(0, 25).map(r => { const g = MV.games[r.g]; return g ? `<tr><td><div class="gcell"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>${t('g.' + r.g)}</div></td><td class="mut">${new Date(r.t).toLocaleTimeString(s.opt.lang === 'fr' ? 'fr-FR' : 'en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</td><td class="r num">${MV.fmt(r.a)}</td><td class="r num ${r.p > 0 ? 'pos' : 'mut'}">${MV.fmtX(r.m)}</td><td class="r num ${r.p > 0 ? 'pos' : r.p < 0 ? 'neg' : ''}">${r.p > 0 ? '+' : ''}${MV.fmt(r.p)}</td></tr>` : ''; }).join('');
    box.innerHTML = `
      <h1 class="h1">${t('st.title')}</h1><p class="sub">${t('st.sub')}</p>
      <div class="stiles">
        ${tile(t('st.bets'), st.bets.toLocaleString())}${tile(t('st.wager'), MV.fmtShort(st.wager))}${tile(t('st.profit'), (st.profit > 0 ? '+' : '') + MV.fmtShort(st.profit), st.profit >= 0 ? 'pos' : 'neg')}
        ${tile(t('st.winrate'), st.bets ? (st.wins / st.bets * 100).toFixed(1) + '%' : '-')}${tile(t('st.bigwin'), MV.fmtShort(st.bigWin))}${tile(t('st.bestx'), st.bestMult ? MV.fmtX(st.bestMult) : '-')}
        ${tile(t('st.streak'), st.bestStreak)}${tile(t('st.claimed'), MV.fmtShort(st.claimed))}
      </div>
      <div class="card chart-card"><div class="sec-h" style="margin:0 0 10px"><h2>${MV.icon('chart')}${t('st.curve')}</h2></div><canvas id="curve"></canvas></div>
      <div class="sec-h"><h2>${MV.icon('stack')}${t('st.games')}</h2></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('lb.game')}</th><th class="r">${t('st.bets')}</th><th class="r">${t('st.wager')}</th><th class="r">${t('st.profit')}</th><th class="r">${t('st.bestx')}</th></tr></thead><tbody>${rows}</tbody></table></div>
      <div class="sec-h"><h2>${MV.icon('clock')}${t('st.hist')}</h2></div>
      <div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('lb.game')}</th><th>${t('st.time')}</th><th class="r">${t('lb.bet')}</th><th class="r">${t('lb.mult')}</th><th class="r">${t('lb.payout')}</th></tr></thead><tbody>${hist || `<tr><td colspan="5" style="border-radius:12px"><div class="empty"><img src="assets/nova-icon.svg" alt="">${t('lb.empty')}</div></td></tr>`}</tbody></table></div>`;
    const cv = $('#curve', box);
    const draw = () => {
      const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = 220; cv.width = w * dpr; cv.height = h * dpr; cv.style.height = h + 'px';
      const x = cv.getContext('2d'); x.scale(dpr, dpr);
      const d = s.curve.length > 1 ? s.curve : [s.bal, s.bal];
      const mn = Math.min(...d), mx = Math.max(...d), rg = mx - mn || 1, px = i => 10 + i / (d.length - 1) * (w - 20), py = v => h - 14 - (v - mn) / rg * (h - 34);
      const up = d[d.length - 1] >= d[0], col = up ? getComputedStyle(document.body).getPropertyValue('--mint') : getComputedStyle(document.body).getPropertyValue('--red');
      const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, col.trim() + '55'); gr.addColorStop(1, col.trim() + '00');
      x.beginPath(); d.forEach((v, i) => i ? x.lineTo(px(i), py(v)) : x.moveTo(px(i), py(v)));
      x.strokeStyle = col; x.lineWidth = 2.5; x.lineJoin = 'round'; x.stroke();
      x.lineTo(px(d.length - 1), h); x.lineTo(px(0), h); x.fillStyle = gr; x.fill();
      x.fillStyle = getComputedStyle(document.body).getPropertyValue('--muted'); x.font = '12px Bahnschrift, sans-serif';
      x.fillText(MV.fmtShort(mx), 12, 14); x.fillText(MV.fmtShort(mn), 12, h - 2);
    };
    draw(); addEventListener('resize', draw);
    return { destroy() { removeEventListener('resize', draw); } };
  };

  P.settings = box => {
    const o = MV.save.opt;
    const seg = (k, vals) => `<div class="seg">${vals.map(v => `<button data-s="${k}" data-v="${v}" class="${o[k] === v ? 'on' : ''}">${t('set.' + k + '.' + v)}</button>`).join('')}</div>`;
    box.innerHTML = `
      <h1 class="h1">${t('nav.settings')}</h1><p class="sub">${t('set.sub')}</p>
      <div class="card" style="max-width:820px">
        <div class="setrow"><div class="sl"><b>${t('set.lang')}</b><span>${t('set.langD')}</span></div>${seg('lang', ['en', 'fr'])}</div>
        <div class="setrow"><div class="sl"><b>${t('set.theme')}</b><span>${t('set.themeD')}</span></div>${seg('theme', ['light', 'system', 'dark'])}</div>
        <div class="setrow"><div class="sl"><b>${t('set.sound')}</b><span>${t('set.soundD')}</span></div><input type="range" class="vol" min="0" max="1" step="0.05" value="${o.vol}" aria-label="${t('set.vol')}"><button class="tog ${o.sound ? 'on' : ''}" data-tg="sound" aria-label="${t('set.sound')}"></button></div>
        <div class="setrow"><div class="sl"><b>${t('set.fast')}</b><span>${t('set.fastD')}</span></div><button class="tog ${o.fast ? 'on' : ''}" data-tg="fast" aria-label="${t('set.fast')}"></button></div>
        <div class="setrow"><div class="sl"><b>${t('set.mode')}</b><span>${t(MV.mode === 'multi' ? 'set.modeOn' : 'set.modeSolo')}</span></div>${MV.mode === 'multi' ? `<button class="btn" data-ga="solo">${MV.icon('device')}${t('gate.toSolo')}</button>` : `<button class="gbtn sm" data-act="gsign">${MV.Gate.glogo}<span>${t('gate.onS')}</span></button>`}</div>
        ${MV.mode === 'multi' ? `<div class="setrow"><div class="sl"><b>${t('set.name')}</b><span>${t('set.nameD')}</span></div><button class="btn" data-ga="name">${MV.icon('edit')}${MV.Net.name ? UI.esc(MV.Net.name) : t('lb2.joinB')}</button></div>
        <div class="setrow"><div class="sl"><b>${t('acc.title')}</b><span>${UI.esc((MV.Net.user() || {}).name || '')}</span></div><button class="btn red" data-ga="out">${MV.icon('logout')}${t('acc.out')}</button></div>` : `<div class="setrow"><div class="sl"><b>${t('set.reset')}</b><span>${t('set.resetD')}</span></div><button class="btn red" data-reset>${MV.icon('refresh')}${t('set.resetB')}</button></div>`}
      </div>
      <div class="set-nova">${UI.novafox()}</div>`;
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-s]');
      if (b) { o[b.dataset.s] = b.dataset.v; MV.persist(); MV.applyTheme(); MV.audio.play('click'); UI.renderTop(); UI.renderFoot(); UI.render(); return; }
      const g = e.target.closest('[data-tg]');
      if (g) { o[g.dataset.tg] = !o[g.dataset.tg]; g.classList.toggle('on', o[g.dataset.tg]); MV.persist(); MV.audio.play('click'); UI.renderTop(); return; }
      if (e.target.closest('[data-reset]')) {
        const m = UI.modal(`<div class="mhead">${MV.icon('refresh')}<h3>${t('set.reset')}</h3><button class="ibtn" data-close>${MV.icon('close')}</button></div><div class="mbody"><div class="empty" style="padding:10px 0 20px"><img src="assets/nova-icon.svg" alt="">${t('set.resetQ')}</div><div style="display:flex;gap:10px"><button class="btn" data-close style="flex:1">${t('cancel')}</button><button class="btn red" id="doReset" style="flex:1">${t('set.resetB')}</button></div></div>`);
        $('#doReset', m).onclick = () => { MV.Store.wipe(); UI.closeModal(); MV.applyTheme(); UI.renderTop(); UI.renderFoot(); UI.go(''); UI.toast(t('set.resetDone'), '', 'info', 'refresh'); };
      }
    });
    $('.vol', box).addEventListener('input', e => { o.vol = +e.target.value; MV.persist(); });
    $('.vol', box).addEventListener('change', () => MV.audio.play('coin'));
  };

  P.about = box => {
    box.innerHTML = `<div class="about card">
      <img class="ai" src="assets/icon.svg" alt=""><h1>Moon<b>Vault</b></h1><span class="ver">${t('about.ver')} ${MV.VERSION}</span>
      <p>${t('about.p1')}</p><p>${t('about.p2')}</p>
      <div class="by">${UI.novafox()}</div>
    </div>`;
  };
})();
