(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, RM = MV.Rooms;
  const COLS = ['#3ad8ff', '#ffcb52', '#ff6fcf', '#2ef2a6'];
  const ROLL = 2600;
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const glyph = k => [
    `<rect x="4" y="6" width="6" height="18" rx="2"/><rect x="12" y="12" width="6" height="12" rx="2"/><rect x="20" y="18" width="6" height="6" rx="2"/>`,
    `<path d="M7 6h16l-9 19" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
    `<rect x="4" y="18" width="6" height="6" rx="2"/><rect x="12" y="12" width="6" height="12" rx="2"/><rect x="20" y="6" width="6" height="18" rx="2"/>`,
    `<rect x="2" y="8" width="13" height="13" rx="3"/><rect x="15" y="9" width="13" height="13" rx="3" opacity=".6"/>`
  ][k];
  const ico = (k, cls = '') => `<svg class="ob-g ${cls}" viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">${glyph(k)}</svg>`;
  const face = n => Array.from({ length: 9 }, (_, i) => `<i class="${PIPS[n].includes(i) ? 'on' : ''}"></i>`).join('');
  const nm = k => t('sv.k' + k);
  const outK = (a, b) => a + b < 7 ? 0 : a + b === 7 ? 1 : 2;

  MV.register({
    id: 'seven', cat: 'room', icon: 'dice', col: ['#ffcb52', '#ff6fcf'], edge: '3%', max: '5.8×',
    bg: 'radial-gradient(circle at 70% 25%, #ffe08a, transparent 50%), linear-gradient(160deg, #e0398a, #3a1d8c)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-14 40 66)"><rect x="14" y="40" width="50" height="50" rx="11" fill="#fff"/>${[[27, 53], [51, 77], [39, 65]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#e0398a"/>`).join('')}</g><g transform="rotate(12 82 56)"><rect x="57" y="30" width="50" height="50" rx="11" fill="#ffcb52"/>${[[70, 43], [94, 43], [70, 67], [94, 67]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#3a1d8c"/>`).join('')}</g><circle cx="94" cy="96" r="15" fill="#3a1d8c" stroke="#fff" stroke-width="3"/><path d="M88 89h12l-7 15" stroke="#ffcb52" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    mount({ panel, stage }) {
      const api = RM.api('seven'), multi = MV.mode === 'multi', s = MV.save, st = s.seven = Object.assign({ k: 1 }, s.seven || {});
      let S = null, alive = true, busy = false, raf = 0, shown = 0, beep = -1, lastFace = 0, rolling = false;
      stage.innerHTML = `<div class="ob-hist sv-hist"></div>
        <div class="rc-top"><b class="rc-say sv-say"></b><span class="num rc-t sv-tt"></span></div><div class="rc-bar sv-bar"><i></i></div>
        <div class="sv-table"><div class="sv-die a">${face(3)}</div><div class="sv-sum num">7</div><div class="sv-die b">${face(4)}</div></div>
        <div class="rc-res sv-res"></div>
        <div class="ob-cols">${[0, 1, 2, 3].map(k => `<div class="ob-col" data-k="${k}" style="--oc:${COLS[k]}"><button class="ob-ch" data-k="${k}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.SEV_MULT[k]}×</span></button><div class="ob-sum"><span class="mut ob-n"></span><span class="num ob-p"></span></div><div class="ob-list"></div></div>`).join('')}</div>`;
      const bp = UI.betPanel(panel, { game: 'seven', auto: false, label: t('ob.bet'), custom: () => bet() });
      bp.extra.innerHTML = UI.field(t('sv.pick'), `<div class="ob-pick">${[0, 1, 2, 3].map(k => `<button data-k="${k}" class="${st.k === k ? 'on' : ''}" style="--oc:${COLS[k]}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.SEV_MULT[k]}×</span></button>`).join('')}</div>`) + UI.field(t('bp.profit'), `<div class="amt ro svWin"></div>`) + `<div class="rc-mine sv-mine"></div><div class="dl-fee mut">${MV.icon('info')}<span>${t('sv.note')}</span></div>`;
      const say = $('.sv-say', stage), tEl = $('.sv-tt', stage), bar = $('.sv-bar i', stage), res = $('.sv-res', stage), hist = $('.sv-hist', stage);
      const table = $('.sv-table', stage), dA = $('.sv-die.a', stage), dB = $('.sv-die.b', stage), sum = $('.sv-sum', stage);
      const mineB = () => S ? S.bets.filter(b => RM.isMe(b)) : [];
      const upd = () => { $('.svWin', panel).innerHTML = UI.money(Math.floor(bp.amt() * MM.SEV_MULT[st.k]) - bp.amt(), 'pos'); };
      const label = () => { if (!S || !S.round) return; bp.btn.innerHTML = S.round.st === 'bet' ? `${MV.icon('dice')}${t('ob.betOn', { n: nm(st.k) })}` : t('sv.next'); };
      const pick = k => { st.k = k; $$('.ob-pick [data-k]', panel).forEach(x => x.classList.toggle('on', +x.dataset.k === k)); MV.persist(); MV.audio.play('click'); upd(); label(); };
      bp.extra.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) pick(+b.dataset.k); });
      stage.addEventListener('click', e => { const b = e.target.closest('.ob-ch'); if (b) pick(+b.dataset.k); });
      panel.addEventListener('input', upd);
      const show = (a, b) => { dA.innerHTML = face(a); dB.innerHTML = face(b); };

      const render = () => {
        if (!S || !S.round) return;
        const r = S.round, M = mineB();
        [0, 1, 2, 3].forEach(k => {
          const col = $(`.ob-col[data-k="${k}"]`, stage), B = S.bets.filter(b => b.k === k).sort((a, b) => b.amt - a.amt), tot = B.reduce((a, b) => a + +b.amt, 0);
          $('.ob-n', col).textContent = B.length ? t('ob.players', { n: B.length }) : t('ob.empty');
          $('.ob-p', col).innerHTML = tot ? `${MV.coinSvg()}${MV.fmtShort(tot)}` : '';
          $('.ob-list', col).innerHTML = B.slice(0, 8).map(b => `<div class="ob-b ${RM.isMe(b) ? 'me' : ''}"><span>${b.bot ? MV.icon('bot') : ''}${UI.esc(b.bot ? MV.botName(b.n) : RM.isMe(b) ? t('you') : b.n)}</span>${UI.money(b.amt)}</div>`).join('') + (B.length > 8 ? `<div class="ob-more mut">${t('ob.more', { n: B.length - 8 })}</div>` : '');
          col.classList.toggle('my', M.some(b => b.k === k));
        });
        $('.sv-mine', panel).innerHTML = M.length ? `<div class="rc-mh mut">${t('ob.yours')}</div>${M.map(b => `<div class="rc-mr" style="--rc:${COLS[b.k]}"><i></i><b>${nm(b.k)}</b><span class="num mut">${MM.SEV_MULT[b.k]}×</span>${UI.money(b.amt)}</div>`).join('')}` : '';
        hist.innerHTML = (S.hist || []).map(([a, b]) => { const k = outK(a, b); return `<span class="sv-hd ${a === b ? 'dbl' : ''}" style="--oc:${COLS[k]}" title="${a} + ${b}">${a + b}</span>`; }).join('');
        upd(); label();
        if (r.st === 'bet') {
          res.className = 'rc-res sv-res'; res.innerHTML = '';
          table.classList.remove('done', 'roll'); table.style.removeProperty('--oc');
          stage.querySelectorAll('.ob-col').forEach(c => c.classList.remove('win', 'lose'));
          const h = (S.hist || [])[0]; if (h && shown !== r.id) { show(h[0], h[1]); sum.textContent = h[0] + h[1]; }
        }
      };
      const result = () => {
        const r = S.round, [a, b] = r.d; shown = r.id;
        rolling = false; show(a, b); sum.textContent = a + b;
        table.classList.remove('roll'); void table.offsetWidth; table.classList.add('done'); table.style.setProperty('--oc', COLS[outK(a, b)]);
        stage.querySelectorAll('.ob-col').forEach(c => { const w = MM.sevWin(+c.dataset.k, a, b); c.classList.toggle('win', w); c.classList.toggle('lose', !w); });
        const M = mineB(), wins = [0, 1, 2, 3].filter(k => MM.sevWin(k, a, b));
        MV.audio.play(M.length ? (M.some(x => MM.sevWin(x.k, a, b)) ? 'win' : 'lose') : 'coin');
        const head = `<span style="--rc:${COLS[outK(a, b)]}" class="rc-wn"><i></i>${t('sv.lands', { a, b, n: a + b })}</span><span class="mut sv-ws">${wins.map(nm).join(', ')}</span>`;
        if (!M.length) { res.className = 'rc-res sv-res on'; res.innerHTML = head; return; }
        const stake = M.reduce((x, y) => x + +y.amt, 0), pay = M.filter(x => MM.sevWin(x.k, a, b)).reduce((x, y) => x + Math.floor(y.amt * MM.SEV_MULT[y.k]), 0), prof = pay - stake;
        res.className = 'rc-res sv-res on ' + (prof > 0 ? 'win' : 'lose');
        res.innerHTML = `${head}<span class="num ${prof > 0 ? 'pos' : 'neg'}">${prof >= 0 ? '+' : '-'}${MV.fmt(Math.abs(prof))}</span>`;
        if (pay > 0) UI.celebrate({ g: 'seven', a: stake, m: Math.round(pay / stake * 100) / 100, p: prof }, res);
        if (multi) MV.B.syncSoon(900);
      };
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!S || !S.round) return;
        const r = S.round, n = RM.now();
        if (r.st === 'bet') {
          const left = Math.max(0, r.betEnd - n);
          say.textContent = t('ob.open'); tEl.textContent = (left / 1000).toFixed(1) + 's';
          bar.style.width = Math.min(100, left / 15000 * 100) + '%'; bar.parentElement.className = 'rc-bar sv-bar' + (left < 4000 ? ' hot' : '');
          const sec = Math.ceil(left / 1000); if (sec <= 3 && sec !== beep) { beep = sec; if (sec > 0) MV.audio.play('tick'); }
          bp.btn.disabled = busy || left < 400;
          return;
        }
        bp.btn.disabled = true;
        if (!r.d) return;
        const k = (n - r.betEnd) / ROLL;
        if (k < 1 && shown !== r.id) {
          if (!rolling) { rolling = true; table.classList.remove('done'); table.classList.add('roll'); sum.textContent = '?'; }
          say.textContent = t('sv.roll'); tEl.textContent = ''; bar.style.width = (1 - k) * 100 + '%'; bar.parentElement.className = 'rc-bar sv-bar run';
          const gap = 60 + k * k * 220;
          if (performance.now() - lastFace > gap) { lastFace = performance.now(); show(1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)); MV.audio.play('tick'); }
        } else {
          const [a, b] = r.d;
          say.textContent = t('sv.total', { n: a + b }); tEl.textContent = ''; bar.style.width = '0%';
          if (shown !== r.id) result();
        }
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
        else if (j && j.error === 'closed') { MV.audio.play('err'); UI.toast(t('sv.closed'), '', 'bad', 'dice', 2500); }
        else if (j && j.error !== 'quiet') MV.B.fail(j.error);
      };
      const off = api.on(set);
      const stopPoll = MV.MP.poll(async () => set(await api.get()), () => multi ? (MV.Net.live() ? 8000 : 2000) : 1000);
      raf = requestAnimationFrame(frame);
      return { destroy() { alive = false; off(); stopPoll(); cancelAnimationFrame(raf); bp.destroy(); if (multi) MV.B.syncSoon(1500); } };
    }
  });
  MV.games.seven.payouts = () => `<div class="ob-pay">${[0, 1, 2, 3].map(k => `<div style="--oc:${COLS[k]}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.SEV_MULT[k]}×</span><span class="mut">${t('sv.odds' + k)}</span></div>`).join('')}</div><p class="mut s-note">${t('sv.payD')}</p>`;
})();
