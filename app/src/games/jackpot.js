(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, RM = MV.Rooms;
  const COLS = ['#8c6bff', '#ffcb52', '#2ef2a6', '#ff6fcf', '#3ad8ff', '#ff8a3d', '#b6ff5c', '#ff4d6d', '#6fa8ff', '#f5e663', '#c48cff', '#4dffd2'];
  const sd = b => ({ n: b.n, bot: b.bot, u: b.u, me: b.u === 'me' });
  const SPIN = 5600;

  MV.register({
    id: 'jackpot', cat: 'room', icon: 'pot', col: ['#ffcb52', '#8c6bff'], edge: '3%', max: '∞',
    bg: 'radial-gradient(circle at 50% 20%, #ffe9a8, transparent 55%), linear-gradient(160deg, #e0901a, #5b2fd6)',
    art: () => `<svg viewBox="0 0 120 120"><circle cx="60" cy="62" r="44" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="16"/><path d="M60 18a44 44 0 0 1 41 28" fill="none" stroke="#ffcb52" stroke-width="16"/><path d="M101 46a44 44 0 0 1-22 56" fill="none" stroke="#2ef2a6" stroke-width="16"/><path d="M79 102a44 44 0 0 1-55-14" fill="none" stroke="#ff6fcf" stroke-width="16"/><path d="M24 88a44 44 0 0 1 36-70" fill="none" stroke="#fff" stroke-width="16"/><path d="M60 4l9 14H51z" fill="#fff"/><circle cx="60" cy="62" r="22" fill="#fff"/><path d="M52 58h16l-2 14H54z" fill="#e0901a"/><ellipse cx="60" cy="58" rx="9" ry="3" fill="#ffcb52"/></svg>`,
    mount({ panel, stage }) {
      const api = RM.api('jackpot'), multi = MV.mode === 'multi';
      let S = null, alive = true, busy = false, shownEnd = 0, raf = 0, lastTick = -1;
      stage.innerHTML = `<div class="hist-row jp-hist"></div>
        <div class="jp">
          <div class="jp-wheel"><canvas></canvas><i class="jp-ptr"></i><div class="jp-c"><small class="mut jp-k"></small><b class="num jp-pot"></b><span class="jp-sub num"></span></div></div>
          <div class="jp-side"><div class="jp-h"><b>${t('jp.players')}</b><span class="mut num jp-cnt"></span></div><div class="jp-list"></div></div>
        </div>
        <div class="jp-res"></div>`;
      const cv = $('canvas', stage), pot = $('.jp-pot', stage), sub = $('.jp-sub', stage), kEl = $('.jp-k', stage), list = $('.jp-list', stage), res = $('.jp-res', stage), hist = $('.jp-hist', stage);
      const bp = UI.betPanel(panel, { game: 'jackpot', auto: false, label: t('jp.join'), custom: () => bet() });
      bp.extra.innerHTML = UI.field(t('jp.stake'), `<div class="amt ro jpStake"></div>`) + UI.field(t('jp.chance'), `<div class="amt ro jpChance"></div>`) + `<div class="dl-fee mut">${MV.icon('info')}<span>${t('jp.fee')}</span></div>`;

      const mine = () => S && S.bets.find(b => RM.isMe(b));
      const phase = () => { if (!S || !S.round) return 'idle'; return S.round.st; };
      const segs = () => { const tot = S.bets.reduce((a, b) => a + b.amt, 0) || 1; let c = 0; return S.bets.map((b, i) => { const s = { b, a: c / tot, z: (c + b.amt) / tot, col: COLS[i % COLS.length] }; c += b.amt; return s; }); };
      const rotAt = n => {
        const r = S.round; if (!r || r.st === 'open' || r.ticket == null) return 0;
        const sg = segs().find(x => x.b.id === r.win), tk = sg ? Math.min(sg.z - 0.0005, Math.max(sg.a + 0.0005, +r.ticket)) : +r.ticket;
        const k = Math.min(1, Math.max(0, (n - r.close) / SPIN)), e = 1 - Math.pow(1 - k, 4);
        return -(6 * Math.PI * 2 + tk * Math.PI * 2) * e;
      };
      const draw = () => {
        raf = requestAnimationFrame(draw);
        if (!S) return;
        const n = RM.now(), box = cv.parentElement, w = box.clientWidth, dpr = devicePixelRatio || 1;
        if (cv.width !== Math.round(w * dpr)) { cv.width = cv.height = Math.round(w * dpr); cv.style.width = cv.style.height = w + 'px'; }
        const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, w);
        const cx = w / 2, R1 = w / 2 - 6, R0 = R1 * 0.7, rot = rotAt(n), r = S.round;
        x.beginPath(); x.arc(cx, cx, (R1 + R0) / 2, 0, 7); x.lineWidth = R1 - R0; x.strokeStyle = 'rgba(140,150,220,.12)'; x.stroke();
        const G = segs(), win = r && r.st !== 'open' && n >= r.close + SPIN ? r.win : null;
        G.forEach(s => {
          const a0 = -Math.PI / 2 + rot + s.a * Math.PI * 2, a1 = -Math.PI / 2 + rot + s.z * Math.PI * 2;
          x.beginPath(); x.arc(cx, cx, (R1 + R0) / 2, a0, a1); x.lineWidth = R1 - R0; x.strokeStyle = s.col;
          x.globalAlpha = win == null || win === s.b.id ? 1 : 0.25; x.stroke(); x.globalAlpha = 1;
          if (G.length > 1) { x.beginPath(); x.moveTo(cx + Math.cos(a0) * R0, cx + Math.sin(a0) * R0); x.lineTo(cx + Math.cos(a0) * R1, cx + Math.sin(a0) * R1); x.lineWidth = 2; x.strokeStyle = 'rgba(10,12,26,.9)'; x.stroke(); }
        });
        if (r && r.st !== 'open' && n < r.close + SPIN) {
          const cell = Math.floor(-rot / (Math.PI / 12));
          if (cell !== lastTick) { lastTick = cell; MV.audio.play('tick'); }
        }
        hud(n);
      };
      const hud = n => {
        const r = S.round; if (!r) return;
        const tot = S.bets.reduce((a, b) => a + b.amt, 0);
        pot.textContent = MV.fmt(tot);
        if (r.st === 'open') { kEl.textContent = t('jp.pot'); sub.textContent = t('jp.in', { s: Math.max(0, Math.ceil((r.close - n) / 1000)) }); sub.className = 'jp-sub num' + (r.close - n < 5000 ? ' hot' : ''); }
        else if (n < r.close + SPIN) { kEl.textContent = t('jp.pot'); sub.textContent = t('jp.spin'); sub.className = 'jp-sub'; }
        else { const w = S.bets.find(b => b.id === r.win); kEl.textContent = t('jp.winner'); sub.innerHTML = w ? D.who(sd(w)) : ''; sub.className = 'jp-sub win'; if (shownEnd !== r.id) result(); }
        const left = r.st === 'open' ? Math.max(0, r.close - n) : 0;
        bp.btn.disabled = busy || r.st !== 'open' || left < 400;
      };
      const result = () => {
        const r = S.round; shownEnd = r.id;
        const m = mine(), w = S.bets.find(b => b.id === r.win);
        $$('.jp-row', list).forEach(el => el.classList.toggle('w', +el.dataset.id === r.win));
        if (!w) return;
        MV.audio.play(m ? (m.id === r.win ? 'win' : 'lose') : 'coin');
        if (!m) { res.className = 'jp-res on'; res.innerHTML = `<span>${t('jp.took', { n: D.who(sd(w)), v: MV.fmt(Math.floor(r.total * 0.97)) })}</span>`; return; }
        const won = m.id === r.win, pay = won ? Math.floor(r.total * 0.97) : 0;
        res.className = 'jp-res on ' + (won ? 'win' : 'lose');
        res.innerHTML = won ? `<b>${t('jp.youWon')}</b><span class="num pos">+${MV.fmt(pay - m.amt)}</span>` : `<span>${t('jp.took', { n: D.who(sd(w)), v: MV.fmt(Math.floor(r.total * 0.97)) })}</span><span class="num neg">-${MV.fmt(m.amt)}</span>`;
        if (won) { UI.celebrate({ g: 'jackpot', a: m.amt, m: Math.round(pay / m.amt * 100) / 100, p: pay - m.amt }, res); }
        if (multi) MV.B.syncSoon(900);
      };
      const render = () => {
        if (!S || !S.round) return;
        const r = S.round, tot = S.bets.reduce((a, b) => a + b.amt, 0) || 1, G = segs();
        $('.jp-cnt', stage).textContent = S.bets.length;
        const rows = G.slice().sort((p, q) => q.b.amt - p.b.amt).map(s => `<div class="jp-row ${RM.isMe(s.b) ? 'me' : ''} ${r.st !== 'open' && RM.now() >= r.close + SPIN && s.b.id === r.win ? 'w' : ''}" data-id="${s.b.id}" style="--jc:${s.col}"><i class="jp-dot"></i>${D.av(sd(s.b))}<div class="jp-n">${D.who(sd(s.b))}<small class="mut num">${(s.b.amt / tot * 100).toFixed(s.b.amt / tot < 0.1 ? 2 : 1)}%</small></div><span class="num jp-a">${MV.fmtShort(s.b.amt)}</span></div>`).join('');
        list.innerHTML = rows || `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('jp.empty')}</div>`;
        const m = mine();
        $('.jpStake', panel).innerHTML = UI.money(m ? m.amt : 0);
        $('.jpChance', panel).innerHTML = `<span class="num">${m ? (m.amt / tot * 100).toFixed(2) : '0.00'}%</span>`;
        bp.btn.innerHTML = r.st === 'open' ? (m ? `${MV.icon('plus')}${t('jp.add')}` : `${MV.icon('pot')}${t('jp.join')}`) : t('jp.next');
        if (r.st === 'open' && shownEnd && shownEnd !== r.id) { res.className = 'jp-res'; res.innerHTML = ''; }
        hist.innerHTML = (S.hist || []).map(h => `<span class="pill jp-hp ${RM.isMe(h) ? 'w' : ''}">${h.bot ? MV.icon('bot') : ''}<b>${UI.esc(h.bot ? MV.botName(h.n) : RM.isMe(h) ? t('you') : h.n)}</b><span class="num">${MV.fmtShort(h.total)}</span></span>`).join('');
      };
      const set = j => { if (!alive || !j || j.error || !j.round) return; const prev = S && S.round && S.round.id; S = j; if (prev && prev !== j.round.id) { res.className = 'jp-res'; res.innerHTML = ''; } render(); };
      const bet = async () => {
        if (busy || !S) return;
        if (multi && !MV.Net.name) return MV.Gate.name();
        const amt = Math.round(bp.amt());
        if (!(amt >= 1) || amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        busy = true; bp.btn.disabled = true;
        const j = await api.bet(amt);
        busy = false;
        if (!alive) return;
        if (j && j.ok) { MV.audio.play('bet'); set(j.st); }
        else if (j && j.error === 'name') MV.Gate.name();
        else if (j && j.error === 'closed') { MV.audio.play('err'); UI.toast(t('jp.closed'), '', 'bad', 'pot', 2500); }
        else if (j && j.error !== 'quiet') MV.B.fail(j.error);
      };
      const off = api.on(set);
      const stopPoll = MV.MP.poll(async () => set(await api.get()), () => multi ? (MV.Net.live() ? 8000 : 2000) : 1000);
      raf = requestAnimationFrame(draw);
      return { destroy() { alive = false; off(); stopPoll(); cancelAnimationFrame(raf); bp.destroy(); if (multi) MV.B.syncSoon(1500); } };
    }
  });
  MV.games.jackpot.payouts = () => `<div class="jp-pay"><div><b class="num">${t('jp.payA')}</b><span class="mut">${t('jp.payAD')}</span></div><div><b class="num">97%</b><span class="mut">${t('jp.payBD')}</span></div></div>`;
})();
