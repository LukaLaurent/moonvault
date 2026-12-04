(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, RM = MV.Rooms;
  const COLS = ['#9aa3d6', '#3ad8ff', '#ffcb52', '#ff6fcf'];
  const N = 37, REP = 7, SPIN = 5000;
  const SEQ = Array.from({ length: N }, (_, i) => MM.ORB_COL(i));
  const glyph = k => [
    `<circle cx="11" cy="13" r="3"/><circle cx="19" cy="10" r="2.2"/><circle cx="17" cy="19" r="3.4"/><circle cx="9" cy="21" r="1.8"/>`,
    `<circle cx="19" cy="11" r="5"/><path d="M15 15L5 25M17 17l-7 9M13 13l-9 7" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" fill="none" opacity=".7"/>`,
    `<circle cx="15" cy="15" r="6"/><path d="M15 2v4M15 24v4M2 15h4M24 15h4M6 6l3 3M21 21l3 3M24 6l-3 3M9 21l-3 3" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>`,
    `<path d="M20 4a11 11 0 1 0 6 18A9 9 0 0 1 20 4z"/><path d="M23 6l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z"/>`
  ][k];
  const ico = (k, cls = '') => `<svg class="ob-g ${cls}" viewBox="0 0 30 30" fill="currentColor" aria-hidden="true">${glyph(k)}</svg>`;
  const tile = k => `<div class="ob-t k${k}" style="--oc:${COLS[k]}">${ico(k)}<span class="num">${MM.ORB_MULT[k]}×</span></div>`;
  const nm = k => t('ob.c' + k);
  const frac = id => { let h = (+id * 2654435761) >>> 0; h ^= h >>> 13; return 0.18 + (h % 1000) / 1000 * 0.64; };

  MV.register({
    id: 'orbit', cat: 'room', icon: 'orbit', col: ['#ffcb52', '#8c6bff'], edge: '2.7%', max: '36×',
    bg: 'radial-gradient(circle at 30% 25%, #ffe08a, transparent 50%), linear-gradient(160deg, #6a3df0, #1f1a5c)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="6" y="40" width="108" height="40" rx="10" fill="#0a0c1a" opacity=".35"/>${[0, 1, 2, 3, 0].map((k, i) => `<rect x="${10 + i * 21}" y="45" width="18" height="30" rx="5" fill="${COLS[k]}"/>`).join('')}<path d="M60 30l-6-8h12zM60 90l-6 8h12z" fill="#fff"/><path d="M60 34v52" stroke="#fff" stroke-width="2.5"/></svg>`,
    mount({ panel, stage }) {
      const api = RM.api('orbit'), multi = MV.mode === 'multi', s = MV.save, st = s.orbit = Object.assign({ k: 0 }, s.orbit || {});
      let S = null, alive = true, busy = false, raf = 0, shown = 0, beep = -1, W = 0, lastTile = -1, lastTick = 0, p0 = null;
      stage.innerHTML = `<div class="ob-hist"></div>
        <div class="rc-top"><b class="rc-say ob-say"></b><span class="num rc-t ob-tt"></span></div><div class="rc-bar ob-bar"><i></i></div>
        <div class="ob-reel"><div class="ob-strip">${Array.from({ length: N * REP }, (_, i) => tile(SEQ[i % N])).join('')}</div><i class="ob-mk"></i></div>
        <div class="rc-res ob-res"></div>
        <div class="ob-cols">${[0, 1, 2, 3].map(k => `<div class="ob-col" data-k="${k}" style="--oc:${COLS[k]}"><button class="ob-ch" data-k="${k}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.ORB_MULT[k]}×</span></button><div class="ob-sum"><span class="mut ob-n"></span><span class="num ob-p"></span></div><div class="ob-list"></div></div>`).join('')}</div>`;
      const bp = UI.betPanel(panel, { game: 'orbit', auto: false, label: t('ob.bet'), custom: () => bet() });
      bp.extra.innerHTML = UI.field(t('ob.pick'), `<div class="ob-pick">${[0, 1, 2, 3].map(k => `<button data-k="${k}" class="${st.k === k ? 'on' : ''}" style="--oc:${COLS[k]}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.ORB_MULT[k]}×</span></button>`).join('')}</div>`) + UI.field(t('bp.profit'), `<div class="amt ro obWin"></div>`) + `<div class="rc-mine ob-mine"></div><div class="dl-fee mut">${MV.icon('info')}<span>${t('ob.note')}</span></div>`;
      const say = $('.ob-say', stage), tEl = $('.ob-tt', stage), bar = $('.ob-bar i', stage), res = $('.ob-res', stage), hist = $('.ob-hist', stage);
      const reel = $('.ob-reel', stage), strip = $('.ob-strip', stage), tiles = strip.children;
      const mineB = () => S ? S.bets.filter(b => RM.isMe(b)) : [];
      const measure = () => { if (tiles.length > 1) W = tiles[1].offsetLeft - tiles[0].offsetLeft; };
      const place = p => { if (!W) measure(); strip.style.transform = `translateX(${reel.clientWidth / 2 - p * W}px)`; };
      const upd = () => { $('.obWin', panel).innerHTML = UI.money(Math.floor(bp.amt() * MM.ORB_MULT[st.k]) - bp.amt(), 'pos'); };
      const pick = k => { st.k = k; $$('.ob-pick [data-k]', panel).forEach(x => x.classList.toggle('on', +x.dataset.k === k)); MV.persist(); MV.audio.play('click'); upd(); label(); };
      bp.extra.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) pick(+b.dataset.k); });
      stage.addEventListener('click', e => { const b = e.target.closest('.ob-ch'); if (b) pick(+b.dataset.k); });
      panel.addEventListener('input', upd);
      const label = () => { if (!S || !S.round) return; bp.btn.innerHTML = S.round.st === 'bet' ? `${MV.icon('orbit')}${t('ob.betOn', { n: nm(st.k) })}` : t('ob.next'); };
      const rest = () => N + (S && S.hist && S.hist.length ? +S.hist[0] + frac(S.round.id - 1) : 0.5);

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
        $('.ob-mine', panel).innerHTML = M.length ? `<div class="rc-mh mut">${t('ob.yours')}</div>${M.map(b => `<div class="rc-mr" style="--rc:${COLS[b.k]}"><i></i><b>${nm(b.k)}</b><span class="num mut">${MM.ORB_MULT[b.k]}×</span>${UI.money(b.amt)}</div>`).join('')}` : '';
        hist.innerHTML = (S.hist || []).map(i => { const k = MM.ORB_COL(+i); return `<span class="ob-hd k${k}" style="--oc:${COLS[k]}" title="${nm(k)}">${ico(k)}</span>`; }).join('');
        upd(); label();
        if (r.st === 'bet') { res.className = 'rc-res ob-res'; res.innerHTML = ''; reel.classList.remove('done'); $$('.ob-t.hit', strip).forEach(x => x.classList.remove('hit')); stage.querySelectorAll('.ob-col').forEach(c => c.classList.remove('win', 'lose')); p0 = null; }
      };
      const result = () => {
        const r = S.round, kk = MM.ORB_COL(+r.idx), m = MM.ORB_MULT[kk]; shown = r.id;
        reel.classList.add('done');
        const at = Math.floor(p0Target(r));
        if (tiles[at]) tiles[at].classList.add('hit');
        stage.querySelectorAll('.ob-col').forEach(c => { c.classList.toggle('win', +c.dataset.k === kk); c.classList.toggle('lose', +c.dataset.k !== kk); });
        const M = mineB();
        MV.audio.play(M.length ? (M.some(b => b.k === kk) ? 'win' : 'lose') : 'coin');
        const head = `<span style="--rc:${COLS[kk]}" class="rc-wn"><i></i>${t('ob.lands', { n: nm(kk) })}</span>`;
        if (!M.length) { res.className = 'rc-res ob-res on'; res.innerHTML = `${head}<span class="num">${m}×</span>`; return; }
        const stake = M.reduce((a, b) => a + +b.amt, 0), pay = M.filter(b => b.k === kk).reduce((a, b) => a + Math.floor(b.amt * m), 0), prof = pay - stake;
        res.className = 'rc-res ob-res on ' + (prof > 0 ? 'win' : 'lose');
        res.innerHTML = `${head}<span class="num ${prof > 0 ? 'pos' : 'neg'}">${prof >= 0 ? '+' : '-'}${MV.fmt(Math.abs(prof))}</span>`;
        if (pay > 0) UI.celebrate({ g: 'orbit', a: stake, m: Math.round(pay / stake * 100) / 100, p: prof }, res);
        if (multi) MV.B.syncSoon(900);
      };
      const p0Target = r => N * 4 + +r.idx + frac(r.id);
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!S || !S.round) return;
        const r = S.round, n = RM.now();
        if (r.st === 'bet') {
          const left = Math.max(0, r.betEnd - n);
          say.textContent = t('ob.open'); tEl.textContent = (left / 1000).toFixed(1) + 's';
          bar.style.width = Math.min(100, left / 15000 * 100) + '%'; bar.parentElement.className = 'rc-bar ob-bar' + (left < 4000 ? ' hot' : '');
          place(rest());
          const sec = Math.ceil(left / 1000); if (sec <= 3 && sec !== beep) { beep = sec; if (sec > 0) MV.audio.play('tick'); }
          bp.btn.disabled = busy || left < 400;
          return;
        }
        bp.btn.disabled = true;
        if (r.idx == null) return;
        if (p0 == null) p0 = rest();
        const k = Math.min(1, Math.max(0, (n - r.betEnd) / SPIN)), e = 1 - Math.pow(1 - k, 4), tgt = p0Target(r), p = p0 + (tgt - p0) * e;
        place(p);
        const ti = Math.floor(p);
        if (k < 1) {
          say.textContent = t('ob.spin'); tEl.textContent = ''; bar.style.width = (1 - k) * 100 + '%'; bar.parentElement.className = 'rc-bar ob-bar run';
          if (ti !== lastTile && performance.now() - lastTick > 55) { lastTick = performance.now(); MV.audio.play('tick'); }
          lastTile = ti;
        } else {
          const kk = MM.ORB_COL(+r.idx);
          say.textContent = t('ob.lands', { n: nm(kk) }); tEl.textContent = MM.ORB_MULT[kk] + '×'; bar.style.width = '0%';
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
        else if (j && j.error === 'closed') { MV.audio.play('err'); UI.toast(t('ob.closed'), '', 'bad', 'orbit', 2500); }
        else if (j && j.error !== 'quiet') MV.B.fail(j.error);
      };
      const ro = new ResizeObserver(() => measure()); ro.observe(reel);
      const off = api.on(set);
      const stopPoll = MV.MP.poll(async () => set(await api.get()), () => multi ? (MV.Net.live() ? 8000 : 2000) : 1000);
      raf = requestAnimationFrame(frame);
      return { destroy() { alive = false; ro.disconnect(); off(); stopPoll(); cancelAnimationFrame(raf); bp.destroy(); if (multi) MV.B.syncSoon(1500); } };
    }
  });
  MV.games.orbit.payouts = () => `<div class="ob-pay">${[0, 1, 2, 3].map(k => `<div style="--oc:${COLS[k]}">${ico(k)}<b>${nm(k)}</b><span class="num">${MM.ORB_MULT[k]}×</span><span class="mut">${t('ob.tiles', { n: SEQ.filter(x => x === k).length })}</span></div>`).join('')}</div><p class="mut s-note">${t('ob.payD')}</p>`;
})();
