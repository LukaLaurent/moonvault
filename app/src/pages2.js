(() => {
  const P = MV.Pages, UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$;
  const mpIcon = (cls = '') => `<svg class="mpi ${cls}" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="mpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6dcff"/><stop offset="1" stop-color="#8c6bff"/></linearGradient></defs><circle cx="12" cy="12" r="10.5" fill="url(#mpg)"/><path d="M12 5.5l1.9 4 4.4.5-3.3 3 .9 4.3L12 15.1l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" fill="#fff"/></svg>`;
  MV.mpIcon = mpIcon;
  const fmtMp = n => Math.floor(n).toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US');
  MV.fmtMp = fmtMp;

  UI.novafox = () => `<a class="nfx" href="https://novafox.fr" target="_blank" rel="noopener"><span class="nfxorb"><svg class="nfxfox" viewBox="20 14 160 168"><defs><clipPath id="nfxHead"><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z"/></clipPath></defs><path d="M52 92C44 60 46 34 58 22C72 30 88 50 96 70Z" fill="#F28C28"/><path d="M148 92C156 60 154 34 142 22C128 30 112 50 104 70Z" fill="#F28C28"/><path d="M60 80C56 60 58 44 63 36C72 44 80 56 86 68Z" fill="#20252B"/><path d="M140 80C144 60 142 44 137 36C128 44 120 56 114 68Z" fill="#20252B"/><path d="M100 58C140 58 172 80 170 112C168 136 130 160 100 174C70 160 32 136 30 112C28 80 60 58 100 58Z" fill="#F28C28"/><path clip-path="url(#nfxHead)" d="M100 180C82 168 50 150 36 124C58 128 80 122 100 136C120 122 142 128 164 124C150 150 118 168 100 180Z" fill="#F5F3EF"/><path d="M100 74C101 81 103 83 110 84C103 85 101 87 100 94C99 87 97 85 90 84C97 83 99 81 100 74Z" fill="#F5F3EF"/><ellipse cx="76" cy="110" rx="7" ry="9" fill="#20252B"/><ellipse cx="124" cy="110" rx="7" ry="9" fill="#20252B"/><circle cx="78.5" cy="106" r="2.4" fill="#FFFFFF"/><circle cx="126.5" cy="106" r="2.4" fill="#FFFFFF"/><ellipse cx="100" cy="163" rx="9" ry="6.5" fill="#20252B"/></svg></span><span class="nfxtx"><small>${t('bynova')}</small><b>NOVAFOX</b><em>novafox.fr</em></span></a>`;

  P.points = box => {
    const s = MV.save, Pt = MV.points;
    let n = 1, busy = false;
    const upCard = u => {
      const l = s.up[u.id], max = l >= u.max, c = Pt.cost(u);
      return `<div class="upc ${max ? 'max' : ''}"><div class="upc-i" style="background:linear-gradient(135deg,${u.col[0]},${u.col[1]})">${MV.icon(u.ic)}</div><div class="upc-t"><b>${t('up.' + u.id)}</b><span>${t('upd.' + u.id)}</span><div class="upc-fx"><span class="num">${t('upv.' + u.id, { v: upVal(u.id, l) })}</span>${max ? '' : `<i>${MV.icon('chev')}</i><span class="num pos">${t('upv.' + u.id, { v: upVal(u.id, l + 1) })}</span>`}</div><div class="upc-lv"><div class="mini-bar"><i style="width:${l / u.max * 100}%"></i></div><small class="num mut">${l} / ${u.max}</small></div></div><button class="btn ${max ? '' : 'vio'}" data-up="${u.id}" ${max || s.mp < c ? 'disabled' : ''}>${max ? t('up.max') : `${mpIcon()}<span class="num">${fmtMp(c)}</span>`}</button></div>`;
    };
    const upVal = (id, l) => id === 'gift' ? '×' + (1 + 0.25 * l).toFixed(2) : id === 'rb' ? (l ? '+' : '') + (l * 10) + '%' : id === 'refill' ? MV.fmtShort(MV.rewards.refillAmt(l)) : l ? '-' + (l * 4) + '%' : '0%';
    const draw = () => {
      const R = MV.rewards, T = MV.TIERS[s.vip], k = Math.min(R.dailyStreakNext(), 8);
      box.innerHTML = `
        <h1 class="h1">${t('mp.title')}</h1><p class="sub">${t('mp.sub')}</p>
        <div class="mp-top">
          <div class="card mp-bal"><div class="mp-orb">${mpIcon()}</div><div><span class="mut">${t('mp.yours')}</span><b class="num">${fmtMp(s.mp)}</b><small class="mut">${t('mp.total', { n: fmtMp(s.mpTot) })}</small></div><button class="btn" data-go="board">${MV.icon('podium')}${t('nav.board')}</button></div>
          <div class="card mp-ex">
            <div class="mp-ex-h"><b>${t('mp.ex')}</b><span class="mut num">${t('mp.rate', { c: MV.fmt(Pt.rate()) })}</span></div>
            <div class="mp-ex-row"><div class="amt"><button data-n="-1">-</button><input class="num mpN" inputmode="numeric" value="${n}"><button data-n="1">+</button></div><div class="mp-q"><button class="chip btn-chip" data-q="10">10</button><button class="chip btn-chip" data-q="100">100</button><button class="chip btn-chip" data-q="max">${t('bp.max')}</button></div></div>
            <div class="mp-cost"><span class="mut">${t('mp.cost')}</span><span class="num mpC"></span></div>
            <button class="btn pri big mpBuy">${MV.icon('swap')}${t('mp.exB')}</button>
          </div>
        </div>
        <div class="card gift-break">
          <div class="gb-i">${MV.icon('gift')}</div>
          <div class="gb-t"><b>${t('mp.gift')}</b><span class="mut">${t('mp.giftD')}</span></div>
          <div class="gb-f num"><span>${MV.fmt(T.daily)}<small>${t('tier.' + T.id)}</small></span><i>×</i><span>${R.giftMult().toFixed(2)}<small>${t('up.gift')}</small></span><i>×</i><span>${(1 + (k - 1) * 0.1).toFixed(1)}<small>${t('mp.streak', { n: k })}</small></span><i>=</i><span class="gb-tot">${MV.fmt(R.dailyAmt())}<small>${t('mp.perDay')}</small></span></div>
        </div>
        <div class="sec-h"><h2>${MV.icon('spark')}${t('mp.ups')}</h2></div>
        <div class="up-grid">${MV.UPG.map(upCard).join('')}</div>`;
      cost();
    };
    const cost = () => {
      const inp = $('.mpN', box); if (!inp) return;
      n = Math.max(1, Math.floor(+inp.value || 1)); const c = n * Pt.rate();
      $('.mpC', box).innerHTML = UI.money(c, c > MV.bal() ? 'neg' : '');
      $('.mpBuy', box).disabled = c > MV.bal() || busy;
    };
    box.addEventListener('input', e => { if (e.target.classList.contains('mpN')) cost(); });
    box.addEventListener('click', async e => {
      const d = e.target.closest('[data-n]'); if (d) { $('.mpN', box).value = Math.max(1, n + +d.dataset.n); cost(); MV.audio.play('click'); }
      const q = e.target.closest('[data-q]'); if (q) { $('.mpN', box).value = q.dataset.q === 'max' ? Math.max(1, Pt.maxBuy()) : q.dataset.q; cost(); MV.audio.play('click'); }
      const bb = e.target.closest('.mpBuy');
      if (bb && !busy) {
        if (n > Pt.maxBuy()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        busy = true; cost();
        const got = await MV.B.buy(n);
        busy = false; if (!box.isConnected) return;
        if (got) { MV.audio.play('coin'); UI.fx.at(bb, 50, 8); UI.toast(t('mp.got', { n: fmtMp(got) }), '', 'info', 'star', 2500); draw(); UI.renderSide(); } else cost();
      }
      const u = e.target.closest('[data-up]'); if (u && !u.disabled && !busy) {
        busy = true; u.disabled = true;
        const ok = await MV.B.up(u.dataset.up);
        busy = false; if (!box.isConnected) return;
        if (ok) { MV.audio.play('lvl'); UI.fx.at(u, 60, 9); } draw();
      }
    });
    draw();
    const off = MV.on('bal', cost), off2 = MV.on('mp', () => { if (!busy) draw(); });
    return { destroy() { off(); off2(); } };
  };

  P.board = box => {
    const multi = MV.mode === 'multi', N = MV.Net;
    let data = null, err = false, by = ['bal', 'atlas'].includes(MV.ls.get('moonvault.lbBy')) ? MV.ls.get('moonvault.lbBy') : 'mp';
    const val = v => by === 'bal' ? `${MV.coinSvg()}${MV.fmtShort(v)}` : by === 'atlas' ? `${MV.icon('atlas')}${fmtMp(v)}` : `${mpIcon()}${fmtMp(v)}`;
    const head = () => {
      if (!multi) return `<div class="card lb-join"><div class="lb-j-i">${MV.icon('globe')}</div><div class="lb-j-t"><b>${t('lb3.solo')}</b><span class="mut">${t('lb3.soloD')}</span></div><button class="gbtn sm" data-act="gsign">${MV.Gate.glogo}<span>${t('gate.onS')}</span></button></div>`;
      if (!N.name) return `<div class="card lb-join"><div class="lb-j-i">${MV.icon('podium')}</div><div class="lb-j-t"><b>${t('lb2.join')}</b><span class="mut">${t('lb2.joinD')}</span></div><button class="btn pri" data-ga="name">${t('lb2.joinB')}</button></div>`;
      const m = data && data.me;
      return `<div class="card lb-me">${MV.Gate.avatar('big')}<div class="lb-me-t"><b>${UI.esc(N.name)}</b><span class="mut">${t('lb2.yourRank')}</span></div><div class="lb-me-r num">#${m && m.rank ? m.rank : '-'}</div><div class="lb-me-p num">${val(m ? m.points : by === 'bal' ? MV.save.bal : by === 'atlas' ? MV.Atlas.count() : MV.save.mpTot)}</div><button class="ibtn" data-ga="name" aria-label="${t('lb2.rename')}">${MV.icon('edit')}</button></div>`;
    };
    const podium = L => { const o = [L[1], L[0], L[2]]; return `<div class="podium">${o.map((r, i) => r ? `<div class="pd pd${[2, 1, 3][i]}"><span class="av" style="background:${UI.avCol(r.name)}">${UI.esc(r.name[0].toUpperCase())}</span><b>${UI.esc(r.name)}</b><span class="num">${val(r.points)}</span><div class="pd-b">${[2, 1, 3][i]}</div></div>` : '<div class="pd vac"></div>').join('')}</div>`; };
    const draw = () => {
      const L = data && data.rows || [];
      box.innerHTML = `
        <div class="lb-head"><div><h1 class="h1">${t('lb2.title')}</h1><p class="sub">${t(by === 'bal' ? 'lb4.subBal' : by === 'atlas' ? 'lb5.subAt' : 'lb3.sub')}</p></div><button class="btn lbRef">${MV.icon('refresh')}${t('lb2.refresh')}</button></div>
        <div class="seg lb-by">${['mp', 'bal', 'atlas'].map(k => `<button data-by="${k}" class="${k === by ? 'on' : ''}">${k === 'bal' ? MV.coinSvg() : k === 'atlas' ? MV.icon('atlas') : mpIcon()}${t('lb4.' + k)}</button>`).join('')}</div>
        ${head()}
        ${data === null && !err ? `<div class="empty"><div class="spin"></div>${t('lb2.loading')}</div>` : err && !L.length ? `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('lb2.offline')}</div>` : !L.length ? `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('lb2.none')}</div>` : podium(L) + `<div class="lb-list">${L.slice(3).map(r => `<div class="lb-row ${multi && r.name === N.name ? 'me' : ''}"><span class="lb-r num">#${r.rank}</span><span class="av" style="background:${UI.avCol(r.name)}">${UI.esc(r.name[0].toUpperCase())}</span><b>${UI.esc(r.name)}</b><span class="lb-v">${UI.medal(r.vip)}</span><span class="num lb-p">${val(r.points)}</span></div>`).join('')}</div>`}`;
    };
    let seq = 0;
    const load = async () => {
      const my = ++seq;
      const j = await (multi ? N.rpc : N.pub)('mv_top', { p_limit: 50, p_by: by });
      if (!box.isConnected || my !== seq) return;
      err = !j || !!j.error; if (!err) data = j; draw();
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-by]');
      if (b && b.dataset.by !== by) { MV.audio.play('click'); by = b.dataset.by; MV.ls.put('moonvault.lbBy', by); data = null; err = false; draw(); load(); return; }
      if (e.target.closest('.lbRef')) { data = null; err = false; draw(); load(); }
    });
    draw(); load();
  };

  const tbl = (head, rows) => `<div class="gd-tbl"><div class="gd-th">${head.map(h => `<span>${h}</span>`).join('')}</div>${rows.map(r => `<div class="gd-tr">${r.map((c, i) => i ? `<span class="num">${c}</span>` : `<b>${c}</b>`).join('')}</div>`).join('')}</div>`;
  const PAY = {
    dice: () => tbl([t('dice.chance'), t('dice.mult')], [90, 75, 50, 25, 10, 2].map(c => [c + '%', MV.fmtX(MM.diceMult(c))])),
    limbo: () => tbl([t('limbo.target'), t('dice.chance')], [1.5, 2, 10, 100, 1000].map(x => [MV.fmtX(x), (99 / x).toFixed(x >= 100 ? 3 : 1) + '%'])),
    crash: () => tbl([t('gd.reach'), t('dice.chance')], [1.5, 2, 5, 10, 100].map(x => [MV.fmtX(x), (99 / x).toFixed(1) + '%'])),
    mines: () => tbl([t('mines.mines'), '1', '3', '5', '10'], [1, 3, 5, 10, 24].map(m => [m, ...[1, 3, 5, 10].map(g => g <= 25 - m ? MV.fmtX(MM.minesMult(m, g)) : '-')])),
    plinko: () => tbl([t('plinko.risk'), t('gd.center'), t('gd.edge')], [0, 1, 2].map(r => { const T = MM.PLINKO[16][r]; return [t('plinko.r' + r), MV.fmtX(T[8]), MV.fmtX(T[0])]; })),
    slots: () => tbl([t('gd.sym'), '3', '4', '5'], ['W', '7', 'D', 'B', 'C', 'H'].map(k => [`<span class="gd-sym">${MV.games.slots.sym[k]}</span>`, ...MM.SLOT.pay[k].map(v => MV.fmtX(v / 10))])),
    blackjack: () => tbl([t('gd.result'), t('lb.payout')], [[t('bj.bj'), '2.50×'], [t('bj.win'), '2.00×'], [t('bj.push'), '1.00×']]),
    roulette: () => tbl([t('gd.bet'), t('lb.payout')], [[t('gd.straight'), '36×'], [t('gd.dozen'), '3×'], [t('gd.even'), '2×']]),
    upgrader: () => tbl([t('dice.mult'), t('dice.chance')], [1.5, 2, 5, 10, 100].map(x => [MV.fmtX(x), (99 / x).toFixed(x >= 100 ? 2 : 1) + '%']))
  };
  const NOTIE = ['coinflip', 'minesduel', 'comet'];
  const duelPay = id => tbl([t('gd.result'), t('lb.payout')], [[t('gd.dWin'), '1.96×'], ...(NOTIE.includes(id) ? [] : [[t('gd.dTie'), '1.00×']]), [t('gd.dLose'), '0×']]);

  UI.guideHtml = id => {
    const g = MV.games[id], steps = [1, 2, 3].map(i => t(`gs.${id}.${i}`).split('|')), tips = [1, 2].map(i => t(`gt.${id}.${i}`));
    const pay = g.payouts ? g.payouts() : PAY[id] ? PAY[id]() : g.cat === 'duel' ? duelPay(id) : '';
    return `<div class="gd" style="--ga:${g.col[0]};--gb:${g.col[1]}">
      <div class="gd-hero" style="background:${g.bg || UI.grad(g)}"><div class="gd-art">${g.art()}</div><div class="gd-ht"><span class="gd-k">${MV.icon('book')}${t('gd.k')}</span><h2>${t('g.' + id)}</h2><p>${t('gi.' + id)}</p><div class="gd-chips"><span>${t('gb.edge')} <b>${g.edge}</b></span><span>${t('gb.max')} <b>${g.max}</b></span>${g.vol ? `<span>${t('mx.vol')} <b>${t('mx.vol.' + g.vol)}</b></span>` : ''}</div></div></div>
      <div class="gd-steps">${steps.map((s2, i) => `<div class="gd-step"><i class="num">${i + 1}</i><b>${s2[0]}</b><span>${s2[1] || ''}</span></div>`).join('')}</div>
      <div class="gd-cols"><div class="gd-card"><h4>${MV.icon('stack')}${t('gd.pay')}</h4>${pay}</div><div class="gd-card tips"><h4>${MV.icon('bulb')}${t('gd.tips')}</h4><ul>${tips.map(x => `<li>${x}</li>`).join('')}</ul></div></div>
    </div>`;
  };
  UI.guide = id => {
    const m = UI.modal(`<div class="mhead">${MV.icon('book')}<h3>${t('gd.title', { n: t('g.' + id) })}</h3><button class="ibtn" data-close>${MV.icon('close')}</button></div><div class="mbody">${UI.guideHtml(id)}</div>`, 'guide');
    return m;
  };

  P.guide = (box, arg) => {
    let cur = MV.games[arg] ? arg : MV.gameOrder[0];
    const draw = () => {
      box.innerHTML = `<h1 class="h1">${t('nav.guide')}</h1><p class="sub">${t('gd.sub')}</p>
        <div class="gd-tabs">${[...MV.soloList(), ...MV.reelList(), ...MV.mpList()].map(id => { const g = MV.games[id]; return `<button class="gd-tab ${id === cur ? 'on' : ''}" data-gid="${id}"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>${t('g.' + id)}</button>`; }).join('')}</div>
        ${UI.guideHtml(cur)}
        <button class="btn pri big gd-play" data-go="g/${cur}">${MV.icon('rocket')}${t('gd.play', { n: t('g.' + cur) })}</button>`;
    };
    box.addEventListener('click', e => { const b = e.target.closest('[data-gid]'); if (!b) return; cur = b.dataset.gid; history.replaceState(null, '', '#/guide/' + cur); MV.audio.play('click'); draw(); });
    draw();
  };

  UI.giftPopup = () => {
    const R = MV.rewards; if (!MV.mode || R.dailyIn() > 0 || $('#modal.on') || $('.gate')) return;
    const k = R.dailyStreakNext(), amt = R.dailyAmt();
    const m = UI.modal(`<div class="gift-pop"><button class="ibtn gp-x" data-close aria-label="${t('close')}">${MV.icon('close')}</button>
      <div class="gp-box"><svg viewBox="0 0 120 120"><defs><linearGradient id="gpb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9d7bff"/><stop offset="1" stop-color="#5b3fe0"/></linearGradient></defs><g class="gp-body"><rect x="22" y="56" width="76" height="52" rx="8" fill="url(#gpb)"/><rect x="54" y="56" width="12" height="52" fill="#ffcb52"/></g><g class="gp-lid"><rect x="16" y="40" width="88" height="20" rx="6" fill="#b39cff"/><rect x="54" y="40" width="12" height="20" fill="#ffe08a"/><path d="M60 40c-8-14-26-16-24-4 2 8 16 6 24 4zM60 40c8-14 26-16 24-4-2 8-16 6-24 4z" fill="#ffcb52"/></g></svg><div class="gp-rays"></div></div>
      <span class="gd-k">${MV.icon('gift')}${t('gp.k')}</span><h2>${t('gp.t')}</h2><p class="mut">${t('gp.d')}</p>
      <div class="gp-amt num">${MV.coinSvg()}${MV.fmt(amt)}</div>
      <div class="streak gp-st">${Array.from({ length: 7 }, (_, i) => `<i class="${i < Math.min(7, k) ? 'on' : ''}">${i + 1}</i>`).join('')}</div>
      <small class="mut">${t('gp.streak', { n: k })}</small>
      <button class="btn gold big gpClaim">${t('gp.claim')}</button></div>`, 'gift');
    $('.gpClaim', m).onclick = async e => {
      e.currentTarget.disabled = true;
      const v = await MV.B.claim('daily'); if (!v) return UI.closeModal();
      m.querySelector('.gift-pop').classList.add('open'); MV.audio.play('lvl'); UI.fx.rain(120);
      UI.fly('+' + MV.fmt(v), 'pos'); UI.renderSide();
      await MV.sleep(1300); UI.closeModal();
    };
  };
})();
