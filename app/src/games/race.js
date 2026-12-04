(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, RM = MV.Rooms;
  const NAMES = ['Vega', 'Sirius', 'Rigel', 'Altair', 'Lyra', 'Orion'];
  const COLS = ['#ff4d6d', '#ffcb52', '#2ef2a6', '#3ad8ff', '#8c6bff', '#ff6fcf'];
  const RUN = 8000, FIN = 0.86;
  const shipG = c => `<path class="rc-fl" d="M14 16c-6-5-12-6-14-4 3 1 5 3 5 4s-2 3-5 4c2 2 8 1 14-4z" fill="#ffb648"/><path d="M14 8h26c10 0 18 4 22 8-4 4-12 8-22 8H14l-4-8z" fill="${c}"/><path d="M40 8c10 0 18 4 22 8H40z" fill="#fff" opacity=".35"/><circle cx="40" cy="16" r="4.5" fill="#0a0c1a"/><circle cx="40" cy="16" r="2.6" fill="#bfefff"/><path d="M18 8l-6-7h10l6 7zM18 24l-6 7h10l6-7z" fill="${c}" opacity=".8"/>`;
  const ship = (c, cls = '') => `<svg class="rc-ship ${cls}" viewBox="0 0 64 32" aria-hidden="true">${shipG(c)}</svg>`;

  const curves = (seed, win) => {
    const r = MM.prng(seed), L = [];
    for (let i = 0; i < 6; i++) {
      const w1 = 1 + r() * 2, w2 = 1 + r() * 2, a1 = (r() - 0.5) * 0.07, a2 = (r() - 0.5) * 0.07;
      const g = x => x + a1 * Math.sin(Math.PI * w1 * x) + a2 * Math.sin(Math.PI * w2 * x);
      const tgt = i === win ? 1 : 0.8 + r() * 0.17;
      L.push(k => { const e = k < 0.12 ? k * k / 0.24 : k - 0.06; const T = FIN - 0.06; if (k <= FIN) return Math.max(0, g(e) / g(T) * tgt); return Math.min(1, tgt + (k - FIN) / (1 - FIN) * (1 - tgt) * (i === win ? 0 : 0.45)); });
    }
    return L;
  };

  MV.register({
    id: 'race', cat: 'room', icon: 'flag', col: ['#3ad8ff', '#ff4d6d'], edge: '4%', max: '38×',
    bg: 'radial-gradient(circle at 80% 20%, #9be9ff, transparent 50%), linear-gradient(160deg, #1f6fe0, #c2185b)',
    art: () => `<svg viewBox="0 0 120 120"><path d="M100 14v92" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/><rect x="100" y="14" width="12" height="10" fill="#fff"/><rect x="100" y="24" width="12" height="10" fill="#0a0c1a" opacity=".5"/><g transform="translate(30 22) scale(1.05)">${shipG('#ffcb52')}</g><g transform="translate(8 52) scale(1.05)">${shipG('#2ef2a6')}</g><g transform="translate(20 82) scale(1.05)">${shipG('#ff4d6d')}</g></svg>`,
    mount({ panel, stage }) {
      const api = RM.api('race'), multi = MV.mode === 'multi', s = MV.save, st = s.race = Object.assign({ k: 0 }, s.race || {});
      let S = null, alive = true, busy = false, raf = 0, cv = null, shown = 0, beep = -1;
      stage.innerHTML = `<div class="hist-row rc-hist"></div>
        <div class="rc-top"><b class="rc-say"></b><span class="num rc-t"></span></div><div class="rc-bar"><i></i></div>
        <div class="rc-track">${NAMES.map((n, i) => `<div class="rc-lane" data-k="${i}" style="--rc:${COLS[i]}"><div class="rc-lab"><i></i><b>${n}</b><span class="num rc-o"></span></div><div class="rc-road"><span class="rc-pool num"></span><div class="rc-pos">${ship(COLS[i])}</div></div></div>`).join('')}<i class="rc-fin"></i></div>
        <div class="rc-res"></div>`;
      const bp = UI.betPanel(panel, { game: 'race', auto: false, label: t('rc.bet'), custom: () => bet() });
      bp.extra.innerHTML = UI.field(t('rc.pick'), `<div class="rc-pick">${NAMES.map((n, i) => `<button data-k="${i}" class="${st.k === i ? 'on' : ''}" style="--rc:${COLS[i]}">${ship(COLS[i], 'sm')}<b>${n}</b><span class="num rc-po"></span></button>`).join('')}</div>`) + UI.field(t('bp.profit'), `<div class="amt ro rcWin"></div>`) + `<div class="rc-mine"></div><div class="dl-fee mut">${MV.icon('info')}<span>${t('rc.note')}</span></div>`;
      const say = $('.rc-say', stage), tEl = $('.rc-t', stage), bar = $('.rc-bar i', stage), res = $('.rc-res', stage), hist = $('.rc-hist', stage);
      const lanes = $$('.rc-lane', stage), pos = $$('.rc-pos', stage);

      const mineB = () => S ? S.bets.filter(b => RM.isMe(b)) : [];
      const odds = k => S && S.round ? +S.round.odds[k] : 0;
      const upd = () => { const o = odds(st.k); $('.rcWin', panel).innerHTML = UI.money(Math.floor(bp.amt() * o) - bp.amt(), 'pos'); };
      bp.extra.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b || b.disabled) return; st.k = +b.dataset.k; $$('.rc-pick [data-k]', panel).forEach(x => x.classList.toggle('on', x === b)); MV.persist(); MV.audio.play('click'); upd(); label(); });
      panel.addEventListener('input', upd);
      const label = () => { if (!S || !S.round) return; bp.btn.innerHTML = S.round.st === 'bet' ? `${MV.icon('flag')}${t('rc.betOn', { n: NAMES[st.k] })}` : t('rc.next'); };

      const render = () => {
        if (!S || !S.round) return;
        const r = S.round, pools = [0, 0, 0, 0, 0, 0];
        S.bets.forEach(b => pools[b.k] += +b.amt);
        lanes.forEach((el, i) => {
          $('.rc-o', el).textContent = MV.fmtX(+r.odds[i]);
          $('.rc-pool', el).innerHTML = pools[i] ? `${MV.coinSvg()}${MV.fmtShort(pools[i])}` : '';
          el.classList.toggle('my', mineB().some(b => b.k === i));
        });
        $$('.rc-pick [data-k]', panel).forEach((b, i) => { $('.rc-po', b).textContent = MV.fmtX(+r.odds[i]); });
        const M = mineB();
        $('.rc-mine', panel).innerHTML = M.length ? `<div class="rc-mh mut">${t('rc.yours')}</div>${M.map(b => `<div class="rc-mr" style="--rc:${COLS[b.k]}"><i></i><b>${NAMES[b.k]}</b><span class="num mut">${MV.fmtX(+r.odds[b.k])}</span>${UI.money(b.amt)}</div>`).join('')}` : '';
        hist.innerHTML = (S.hist || []).map(h => `<span class="pill rc-hp" style="--rc:${COLS[h.k]}"><i></i>${NAMES[h.k]}<span class="num">${MV.fmtX(+h.o)}</span></span>`).join('');
        upd(); label();
        if (r.st === 'bet') { cv = null; res.className = 'rc-res'; res.innerHTML = ''; lanes.forEach(el => el.classList.remove('win', 'lose')); }
        else if (r.seed != null && (!cv || cv.id !== r.id)) cv = { id: r.id, f: curves(+r.seed, +r.win) };
      };
      const result = () => {
        const r = S.round; shown = r.id;
        lanes.forEach((el, i) => { el.classList.toggle('win', i === +r.win); el.classList.toggle('lose', i !== +r.win); });
        const M = mineB(), wk = +r.win;
        MV.audio.play(M.length ? (M.some(b => b.k === wk) ? 'win' : 'lose') : 'coin');
        if (!M.length) { res.className = 'rc-res on'; res.innerHTML = `<span style="--rc:${COLS[wk]}" class="rc-wn"><i></i>${t('rc.wins', { n: NAMES[wk] })}</span><span class="num">${MV.fmtX(+r.odds[wk])}</span>`; return; }
        const stake = M.reduce((a, b) => a + +b.amt, 0), pay = M.filter(b => b.k === wk).reduce((a, b) => a + Math.floor(b.amt * +r.odds[wk]), 0), prof = pay - stake;
        res.className = 'rc-res on ' + (prof > 0 ? 'win' : 'lose');
        res.innerHTML = `<span style="--rc:${COLS[wk]}" class="rc-wn"><i></i>${t('rc.wins', { n: NAMES[wk] })}</span><span class="num ${prof > 0 ? 'pos' : 'neg'}">${prof >= 0 ? '+' : '-'}${MV.fmt(Math.abs(prof))}</span>`;
        if (pay > 0) UI.celebrate({ g: 'race', a: stake, m: Math.round(pay / stake * 100) / 100, p: prof }, res);
        if (multi) MV.B.syncSoon(900);
      };
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!S || !S.round) return;
        const r = S.round, n = RM.now();
        if (r.st === 'bet') {
          const left = Math.max(0, r.betEnd - n);
          say.textContent = t('rc.open'); tEl.textContent = (left / 1000).toFixed(1) + 's';
          bar.style.width = Math.min(100, left / 15000 * 100) + '%'; bar.parentElement.className = 'rc-bar' + (left < 4000 ? ' hot' : '');
          pos.forEach(p => p.style.left = '0%');
          const sec = Math.ceil(left / 1000); if (sec <= 3 && sec !== beep) { beep = sec; if (sec > 0) MV.audio.play('tick'); }
          bp.btn.disabled = busy || left < 400;
          return;
        }
        bp.btn.disabled = true;
        const k = Math.min(1, Math.max(0, (n - (r.runEnd - RUN)) / RUN));
        const sw = pos[0].offsetWidth;
        if (cv) pos.forEach((p, i) => { const v = cv.f[i](k); p.style.left = `calc(${v * 100}% - ${v * sw}px)`; p.classList.toggle('boost', k > 0 && k < FIN); });
        if (k < FIN) { say.textContent = t('rc.run'); tEl.textContent = ''; bar.style.width = (1 - k / FIN) * 100 + '%'; bar.parentElement.className = 'rc-bar run'; if (beep !== 'go') { beep = 'go'; MV.audio.play('rise'); } }
        else { say.textContent = t('rc.wins', { n: NAMES[+r.win] }); tEl.textContent = MV.fmtX(+r.odds[+r.win]); bar.style.width = '0%'; if (shown !== r.id) result(); }
      };
      const set = j => { if (!alive || !j || j.error || !j.round) return; if (S && S.round && S.round.id !== j.round.id) beep = -1; S = j; render(); };
      const bet = async () => {
        if (busy || !S) return;
        if (multi && !MV.Net.name) return MV.Gate.name();
        const amt = Math.round(bp.amt());
        if (!(amt >= 1) || amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        busy = true; bp.btn.disabled = true;
        const j = await api.bet(st.k, amt);
        busy = false;
        if (!alive) return;
        if (j && j.ok) { MV.audio.play('bet'); set(j.st); }
        else if (j && j.error === 'name') MV.Gate.name();
        else if (j && j.error === 'closed') { MV.audio.play('err'); UI.toast(t('rc.closed'), '', 'bad', 'flag', 2500); }
        else if (j && j.error !== 'quiet') MV.B.fail(j.error);
      };
      const off = api.on(set);
      const stopPoll = MV.MP.poll(async () => set(await api.get()), () => multi ? (MV.Net.live() ? 8000 : 2000) : 1000);
      raf = requestAnimationFrame(frame);
      return { destroy() { alive = false; off(); stopPoll(); cancelAnimationFrame(raf); bp.destroy(); if (multi) MV.B.syncSoon(1500); } };
    }
  });
  MV.games.race.payouts = () => `<div class="rc-pay">${NAMES.map((n, i) => `<div style="--rc:${COLS[i]}"><i></i><b>${n}</b></div>`).join('')}</div><p class="mut s-note">${t('rc.payD')}</p>`;
})();
