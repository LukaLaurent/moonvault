(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, N = MV.Net, B = MV.B;
  const EMO = ['👍', '🔥', '😂', '😮', '😭', '🚀', '🍀', '👏'];
  const who = (name, bot) => bot ? `<span class="botn">${MV.icon('bot')}${UI.esc(MV.botName(name))}</span>` : `<span class="pn ${name === N.name ? 'me' : ''}">${UI.esc(name === N.name ? t('you') : name)}</span>`;
  const MP = MV.MP = { who, EMO };

  MP.chrome = (stage, room) => {
    const bar = UI.h(`<div class="mp-bar"><span class="mp-live"><i></i>${t('mp2.live')}</span><span class="mp-cnt mut"></span><div class="mp-emo">${EMO.map((e, i) => `<button data-e="${i}" aria-label="${t('mp2.emote')}">${e}</button>`).join('')}</div></div>`);
    const fly = UI.h('<div class="mp-fly"></div>');
    stage.prepend(bar); stage.appendChild(fly);
    let last = 0;
    bar.addEventListener('click', async e => {
      const b = e.target.closest('[data-e]'); if (!b) return;
      if (!N.name) return MV.Gate.name();
      if (Date.now() - last < 1600) { MV.audio.play('err'); return; }
      last = Date.now(); MV.audio.play('click');
      show({ name: N.name, e: +b.dataset.e });
      b.classList.add('sent'); setTimeout(() => b.classList.remove('sent'), 1600);
      const r = await N.rpc('mv_emote', { p_room: room, p_e: +b.dataset.e });
      if (r && r.error === 'auth') MV.Gate.name();
    });
    const show = m => {
      if (!fly.isConnected || fly.children.length > 14) return;
      const el = UI.h(`<div class="mp-em" style="left:${8 + Math.random() * 74}%"><b>${EMO[m.e] || ''}</b><span>${UI.esc(m.name === N.name ? t('you') : m.name)}</span></div>`);
      fly.appendChild(el); setTimeout(() => el.remove(), 3200);
    };
    return {
      emotes: L => (L || []).forEach((m, i) => { if (m.name !== N.name) setTimeout(() => show(m), i * 180); }),
      count: n => { $('.mp-cnt', bar).textContent = t('mp2.here', { n }); },
      live: on => bar.classList.toggle('off', !on)
    };
  };

  MP.poll = (fn, ms) => { let on = true, tm = 0; const go = async () => { if (!on) return; try { await fn(); } catch (e) { } if (on) tm = setTimeout(go, typeof ms === 'function' ? ms() : ms); }; go(); return () => { on = false; clearTimeout(tm); }; };

  const K = 0.00009;
  const crash = MV.games.crash;
  crash.multi = function ({ panel, stage }) {
    const s = MV.save, st = s.crash = s.crash || { auto: 2 };
    stage.innerHTML = `<div class="hist-row"></div><div class="c-body"><div class="c-canvas"><canvas></canvas><div class="c-big num"></div><div class="c-wait"><span></span><div class="c-bar"><i></i></div></div></div><div class="c-players"><div class="cp-h"><span>${t('crash.players')}</span><span class="num cp-n"></span></div><div class="cp-list"></div></div></div>`;
    const ch = MP.chrome(stage, 'crash');
    const cv = $('canvas', stage), big = $('.c-big', stage), wait = $('.c-wait', stage), hist = $('.hist-row', stage), plist = $('.cp-list', stage);
    const bp = UI.betPanel(panel, { game: 'crash', auto: false, custom: () => click() });
    bp.extra.innerHTML = UI.field(t('crash.auto'), `<div class="amt keep"><input class="num cAuto" inputmode="decimal" value="${st.auto ? st.auto.toFixed(2) : ''}" placeholder="${t('crash.off')}"><span class="suf">×</span></div>`, t('crash.autoH')) + UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`) + `<div class="mut s-note">${t('mp2.crashN')}</div>`;
    const autoIn = $('.cAuto', panel);
    autoIn.addEventListener('change', () => { const v = parseFloat(autoIn.value); st.auto = v >= 1.01 ? Math.round(v * 100) / 100 : 0; autoIn.value = st.auto ? st.auto.toFixed(2) : ''; MV.persist(); });
    const R = { round: null, next: null, bets: [], mine: null, hist: [], queued: false, busy: false, cashing: false, crashed: null, endAt: 0, quiet: 0 };
    const my = () => R.mine && R.round && R.mine.r === R.round.id ? R.mine : null;
    const refresh = () => N.room('crash').then(j => { setRoom(j); ui(); });
    const begin = r => {
      R.round = r; R.next = null; R.bets = []; R.crashed = null;
      if (!my()) R.mine = null;
      if (R.queued) { R.queued = false; if (!R.mine) bet(); }
    };
    const setRoom = j => {
      if (!j || j.error) return;
      const r = j.round;
      if (!r || (R.round && r.id < R.round.id)) return;
      R.hist = j.hist || [];
      if (R.round && r.id !== R.round.id) {
        if (N.now() < r.start) { if (R.crashed == null && R.hist.length) { R.crashed = +R.hist[0]; R.endAt = N.now(); } R.next = r; return; }
        begin(r);
      }
      R.round = r; R.bets = j.bets || [];
      if (j.mine) {
        const m = my() || { out: null, r: r.id };
        m.amt = +j.mine.amt; m.auto = j.mine.auto;
        if (!m.out && !R.cashing && j.mine.out != null) { m.out = +j.mine.out; B.syncSoon(500); }
        R.mine = m;
      }
      if (r.done && R.crashed == null) { R.crashed = +r.point; R.endAt = N.now(); }
    };
    const phase = () => {
      const r = R.round, now = N.now(); if (!r) return 'idle';
      if (R.crashed != null) return 'end';
      if (now < r.launch) return 'wait';
      return 'run';
    };
    const mNow = () => { const r = R.round; if (!r) return 1; if (R.crashed != null) return R.crashed; return Math.max(1, Math.floor(Math.exp(K * Math.max(0, N.now() - r.launch)) * 100) / 100); };
    const bet = async () => {
      if (!N.name) return MV.Gate.name();
      const amt = Math.round(bp.amt()); if (!(amt >= 1) || amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      R.busy = true; ui();
      const j = await B.rpc('mv_crash_bet', { p_amt: amt, p_auto: st.auto || null });
      R.busy = false;
      if (j.ok) { R.mine = { amt, out: null, auto: st.auto || null, r: j.round }; MV.audio.play('bet'); }
      else if (j.error === 'name') MV.Gate.name();
      else if (j.error === 'twice') refresh();
      else if (j.error === 'closed') R.queued = true;
      else B.fail(j.error);
      ui();
    };
    const won = (mine, m, pay) => {
      const row = { g: 'crash', a: mine.amt, m, p: pay - mine.amt };
      MV.audio.play('win'); UI.celebrate(row, cv); flashT = performance.now();
      UI.fly(`${MV.fmtX(m)} +${MV.fmt(row.p)}`, 'pos', cv);
      B.syncSoon(500);
    };
    const cash = async () => {
      const mine = my();
      if (!mine || mine.out || R.cashing) return;
      R.cashing = true; R.quiet = Date.now() + 1000; ui();
      let j;
      for (let i = 0; i < 3; i++) {
        j = await N.rpc('mv_crash_cash') || { error: 'offline' };
        if (j.error !== 'wait' && j.error !== 'offline') break;
        await MV.sleep(150);
      }
      R.cashing = false; R.quiet = Date.now() + 1000;
      if (j.ok) { if (!mine.out) { mine.out = +j.m; won(mine, +j.m, +j.pay); } }
      else if (j.error === 'late') UI.toast(t('crash.late'), '', 'bad', 'clock', 2500);
      else if (j.error === 'none') { refresh(); B.syncSoon(300); }
      else if (j.error !== 'wait') B.fail(j.error);
      ui();
    };
    const click = () => {
      const p = phase(), mine = my();
      if (p === 'run' && mine && !mine.out) return cash();
      if (Date.now() < R.quiet) return;
      if (p === 'wait') { if (!mine && !R.busy) bet(); return; }
      R.queued = !R.queued; MV.audio.play('click'); ui();
    };
    bp.btn.addEventListener('pointerdown', e => { const mine = my(); if (e.button === 0 && phase() === 'run' && mine && !mine.out) cash(); });
    const onRound = r => {
      if (R.round && r.id <= R.round.id) return;
      if (R.round && R.crashed != null && N.now() < r.start) R.next = r; else begin(r);
      ui();
    };
    const onCrash = c => {
      if (!R.round || c.id !== R.round.id) return;
      const mine = my();
      if (mine && !mine.out) R.quiet = Date.now() + 1000;
      R.crashed = +c.point; R.endAt = N.now();
      R.hist.unshift(+c.point); if (R.hist.length > 14) R.hist.length = 14;
      MV.audio.play('boom'); stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
      if (R.mine) B.syncSoon(700);
      ui();
    };
    const onUpd = L => {
      (L || []).forEach(b => {
        if (!R.round || b.r !== R.round.id) return;
        const i = R.bets.findIndex(x => x.name === b.name);
        if (i >= 0) R.bets[i] = b; else R.bets.push(b);
        const mine = my();
        if (b.name === N.name && mine && b.out != null && !mine.out) { mine.out = +b.out; won(mine, +b.out, Math.floor(mine.amt * b.out)); }
      });
      ui();
    };
    const off = N.sub('crash', (ev, p) => {
      if (ev === 'round') onRound(p);
      else if (ev === 'crash') onCrash(p);
      else if (ev === 'upd') onUpd(p.bets);
      else if (ev === 'emote') ch.emotes(p.emotes);
      else if (ev === 'joined') refresh();
      ch.live(N.live());
    });
    const stopPoll = MP.poll(async () => {
      await refresh();
      ch.live(N.live());
    }, () => N.live() ? 15000 : 1500);
    let lastHist = '', lastP = '', flashT = 0;
    const ui = () => {
      if (R.next && N.now() >= R.next.start) begin(R.next);
      const p = phase(), now = N.now(), me = my(), m = mNow(), r = R.round;
      if (p === 'wait') {
        if (me) { bp.setLabel(t('crash.joined'), 'vio'); bp.btn.disabled = true; }
        else { bp.setLabel(t('bp.bet')); bp.btn.disabled = R.busy; }
      } else if (p === 'run' && me && !me.out) {
        bp.setLabel(`${t('crash.cash')} <span class="num">${MV.fmt(Math.floor(me.amt * m))}</span>`, 'gold'); bp.btn.disabled = R.cashing;
      } else { bp.setLabel(R.queued ? t('crash.cancelNext') : t('crash.betNext'), R.queued ? 'red' : 'pri'); bp.btn.disabled = false; }
      bp.lock(!!(me && !me.out) || R.queued);
      const pw = bp.extra.querySelector('.pw'); if (pw) pw.innerHTML = UI.money(st.auto ? Math.floor(bp.amt() * st.auto) - bp.amt() : 0);
      const hs = R.hist.join(',');
      if (hs !== lastHist) { lastHist = hs; hist.innerHTML = R.hist.map(h => `<span class="pill ${h >= 2 ? 'w' : 'l'} num">${MV.fmtX(+h)}</span>`).join(''); }
      wait.style.display = p === 'wait' ? '' : 'none';
      if (p === 'wait' && r) { const left = Math.max(0, r.launch - now), tot = r.launch - r.start; wait.firstElementChild.textContent = t('crash.next', { s: (left / 1000).toFixed(1) }); wait.querySelector('i').style.width = (left / tot * 100) + '%'; }
      big.className = 'c-big num ' + (p === 'end' ? 'end' : p === 'run' ? 'run' : 'hide');
      big.innerHTML = p === 'end' ? `<small>${t('crash.crashed')}</small>${MV.fmtX(R.crashed)}` : MV.fmtX(m);
      const bots = r ? (r.bots || []).filter(b => p !== 'wait' || now - r.start >= b.j).map(b => ({ name: b.n, bot: 1, a: +b.a, out: (p === 'run' && m >= b.t) || (p === 'end' && b.t <= R.crashed) ? +b.t : 0 })) : [];
      const real = R.bets.map(b => ({ name: b.name, a: +b.amt, out: b.out != null ? +b.out : 0, me: b.name === N.name }));
      if (me && !real.some(x => x.me)) real.unshift({ name: N.name, a: me.amt, out: me.out || 0, me: 1 });
      const list = [...real.sort((a, b) => b.me - a.me || b.a - a.a), ...bots];
      $('.cp-n', stage).textContent = list.length;
      ch.count(real.length);
      const ph = list.map(b => `<div class="cp ${b.out ? 'out' : p === 'end' ? 'bust' : ''} ${b.me ? 'me' : ''}">${who(b.name, b.bot)}<span class="num">${b.out ? MV.fmtX(b.out) : '-'}</span><span class="num">${b.out ? '+' + MV.fmtShort(Math.floor(b.a * b.out) - b.a) : MV.fmtShort(b.a)}</span></div>`).join('');
      if (ph !== lastP) { lastP = ph; plist.innerHTML = ph; }
    };
    let stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 })), parts = [], raf, lastTick = 1;
    const draw = () => {
      const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      const p = phase(), r = R.round, now = performance.now(), m = mNow();
      const el = p === 'run' ? Math.max(0, N.now() - r.launch) : p === 'end' ? Math.log(R.crashed) / K : 0;
      if (p === 'run' && Math.floor(m * 10) !== Math.floor(lastTick * 10) && m < 3) MV.audio.play('tick');
      lastTick = m;
      const speed = p === 'run' ? Math.min(6, 0.6 + m * 0.4) : 0.2;
      stars.forEach(q => { q.x -= 0.0006 * speed * q.z; q.y += 0.0004 * speed * q.z; if (q.x < 0) q.x += 1; if (q.y > 1) q.y -= 1; x.fillStyle = `rgba(255,255,255,${0.25 + q.z * 0.5})`; x.fillRect(q.x * w, q.y * h, q.z * 2, q.z * 2); });
      const L = 52, Bt = h - 34, W = w - L - 24, H = Bt - 24;
      const tMax = Math.max(8000, el * 1.15), mMax = Math.max(2, m * 1.25);
      const px = ms => L + ms / tMax * W, py = v => Bt - (v - 1) / (mMax - 1) * H;
      x.strokeStyle = 'rgba(140,150,220,.15)'; x.fillStyle = 'rgba(160,170,230,.7)'; x.font = '12px Bahnschrift, sans-serif'; x.lineWidth = 1;
      const step = mMax > 20 ? Math.pow(10, Math.floor(Math.log10(mMax - 1))) : mMax > 5 ? 2 : mMax > 3 ? 0.5 : 0.25;
      for (let v = 1; v <= mMax; v += step) { const y = py(v); x.beginPath(); x.moveTo(L, y); x.lineTo(L + W, y); x.stroke(); x.fillText(v.toFixed(v < 10 ? 2 : 0) + '×', 6, y + 4); }
      const ts = tMax > 40000 ? 10000 : tMax > 16000 ? 4000 : 2000;
      for (let s2 = 0; s2 <= tMax; s2 += ts) x.fillText(Math.round(s2 / 1000) + 's', px(s2) - 6, Bt + 20);
      if (p === 'run' || p === 'end') {
        const end = p === 'end';
        const c1 = end ? '#ff4d6d' : '#2ef2a6', c2 = end ? '#ff8a3d' : '#3ad8ff';
        const g = x.createLinearGradient(L, 0, L + W, 0); g.addColorStop(0, c2); g.addColorStop(1, c1);
        x.beginPath(); x.moveTo(px(0), py(1));
        for (let i = 1; i <= 80; i++) { const ms = el * i / 80; x.lineTo(px(ms), py(Math.min(Math.exp(K * ms), mMax))); }
        x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = g; x.shadowColor = c1; x.shadowBlur = 18; x.stroke(); x.shadowBlur = 0;
        x.lineTo(px(el), Bt); x.lineTo(px(0), Bt); x.closePath();
        const fg = x.createLinearGradient(0, py(mMax), 0, Bt); fg.addColorStop(0, c1 + '55'); fg.addColorStop(1, c1 + '00'); x.fillStyle = fg; x.fill();
        const tx = px(el), ty = py(Math.min(Math.exp(K * el), mMax));
        if (!end) {
          const d = 120, ang = Math.atan2(py(Math.exp(K * el)) - py(Math.exp(K * Math.max(0, el - d))), px(el) - px(el - d));
          x.save(); x.translate(tx, ty); x.rotate(ang + Math.PI / 2);
          const fl = 8 + Math.random() * 8; x.fillStyle = '#ffcb52'; x.beginPath(); x.moveTo(-6, 12); x.lineTo(0, 12 + fl * 1.6); x.lineTo(6, 12); x.fill(); x.fillStyle = '#ff6d3a'; x.beginPath(); x.moveTo(-3, 12); x.lineTo(0, 12 + fl); x.lineTo(3, 12); x.fill();
          x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -18); x.bezierCurveTo(9, -10, 10, 2, 8, 12); x.lineTo(-8, 12); x.bezierCurveTo(-10, 2, -9, -10, 0, -18); x.fill();
          x.fillStyle = '#1f5bd6'; x.beginPath(); x.arc(0, -3, 3.6, 0, 7); x.fill();
          x.fillStyle = '#8c6bff'; x.beginPath(); x.moveTo(-8, 4); x.lineTo(-13, 14); x.lineTo(-8, 12); x.fill(); x.beginPath(); x.moveTo(8, 4); x.lineTo(13, 14); x.lineTo(8, 12); x.fill();
          x.restore();
        } else if (!parts.length && N.now() - R.endAt < 120) {
          for (let i = 0; i < 60; i++) { const a = Math.random() * 7, v = 1 + Math.random() * 6; parts.push({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 40 + Math.random() * 30, c: MV.pick(['#ff4d6d', '#ffcb52', '#ff8a3d', '#fff']) }); }
        }
      }
      parts = parts.filter(q => q.l > 0); parts.forEach(q => { q.x += q.vx; q.y += q.vy; q.vy += 0.08; q.l--; x.globalAlpha = Math.min(1, q.l / 25); x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, 2.5, 0, 7); x.fill(); }); x.globalAlpha = 1;
      if (flashT && now - flashT < 900) { x.fillStyle = `rgba(46,242,166,${0.18 * (1 - (now - flashT) / 900)})`; x.fillRect(0, 0, w, h); }
      raf = requestAnimationFrame(draw);
    };
    const iv = setInterval(ui, 100);
    ui(); raf = requestAnimationFrame(draw);
    return { destroy() { off(); stopPoll(); clearInterval(iv); cancelAnimationFrame(raf); bp.destroy(); if (R.mine) B.syncSoon(4000); } };
  };

  const roul = MV.games.roulette;
  roul.multi = function ({ panel, stage }) {
    const s = MV.save, st = s.roulette = s.roulette || { chip: 100 };
    const CHIPS = [10, 100, 1000, 10000, 100000, 1000000];
    const chipLbl = c => c >= 100000 ? (c / 100000) + 'K' : c >= 100 ? String(c / 100) : (c / 100).toFixed(1);
    const chipCol = c => ({ 10: '#9aa3d6', 100: '#3ad8ff', 1000: '#2ef2a6', 10000: '#ffcb52', 100000: '#ff6fcf', 1000000: '#8c6bff' }[c]);
    const cellN = n => `<button class="rc n ${MM.roulColor(n)}" data-b="n${n}"><span>${n}</span></button>`;
    let nums = ''; for (let c = 1; c <= 12; c++) for (let r = 3; r >= 1; r--) { const n = (c - 1) * 3 + r; nums += cellN(n).replace('class="rc', `style="grid-column:${c + 1};grid-row:${4 - r}" class="rc`); }
    stage.innerHTML = `
      <div class="hist-row"></div>
      <div class="r-top mp"><div class="r-wheel"><canvas></canvas><div class="r-res num"></div></div><div class="r-side"><div class="r-timer"><span class="num"></span><div class="c-bar"><i></i></div></div><div class="cp-h"><span>${t('crash.players')}</span><span class="num rp-n"></span></div><div class="cp-list rp-list"></div></div></div>
      <div class="r-board-wrap"><div class="r-board">
        <button class="rc n green zero" data-b="n0" style="grid-column:1;grid-row:1/4"><span>0</span></button>
        ${nums}
        ${[1, 2, 3].map(r => `<button class="rc o" data-b="c${r}" style="grid-column:14;grid-row:${4 - r}">2:1</button>`).join('')}
        ${[1, 2, 3].map(d => `<button class="rc o" data-b="d${d}" style="grid-column:${2 + (d - 1) * 4}/span 4;grid-row:4">${t('rou.d' + d)}</button>`).join('')}
        <button class="rc o" data-b="low" style="grid-column:2/span 2;grid-row:5">1-18</button>
        <button class="rc o" data-b="even" style="grid-column:4/span 2;grid-row:5">${t('rou.even')}</button>
        <button class="rc o" data-b="red" style="grid-column:6/span 2;grid-row:5"><i class="dia red"></i></button>
        <button class="rc o" data-b="black" style="grid-column:8/span 2;grid-row:5"><i class="dia black"></i></button>
        <button class="rc o" data-b="odd" style="grid-column:10/span 2;grid-row:5">${t('rou.odd')}</button>
        <button class="rc o" data-b="high" style="grid-column:12/span 2;grid-row:5">19-36</button>
        ${MV.roulInside()}
      </div></div><div class="mut s-note r-hint">${t('rou.inside')}</div>`;
    const ch = MP.chrome(stage, 'roulette');
    panel.innerHTML = `
      ${UI.field(t('rou.chip'), `<div class="chips">${CHIPS.map(c => `<button class="chip-b ${c === st.chip ? 'on' : ''}" data-c="${c}" style="--cc:${chipCol(c)}"><span class="num">${chipLbl(c)}</span></button>`).join('')}</div>`)}
      ${UI.field(t('mp2.placed'), `<div class="amt ro rPl"></div>`)}
      ${UI.field(t('rou.total'), `<div class="amt ro rTot"></div>`)}
      <div class="row2"><button class="btn rUndo">${MV.icon('refresh')}${t('rou.undo')}</button><button class="btn rClear">${MV.icon('close')}${t('rou.clear')}</button></div>
      <button class="btn big rDbl">${t('rou.double')}</button>
      <button class="btn pri big play">${t('mp2.place')}</button>
      <div class="mut s-note">${t('mp2.roulN')}</div>`;
    const board = $('.r-board', stage), btn = $('.play', panel), res = $('.r-res', stage), histEl = $('.hist-row', stage), cv = $('canvas', stage), timer = $('.r-timer', stage), plist = $('.rp-list', stage);
    const R = { round: null, bets: [], mine: [], hist: [], busy: false, spinning: false, shownId: 0 };
    let bets = {}, order = [];
    const total = () => Object.values(bets).reduce((a, b) => a + b, 0);
    const placed = () => { const o = {}; R.mine.forEach(b => { for (const k in b) o[k] = (o[k] || 0) + +b[k]; }); return o; };
    const open = () => R.round && !R.round.done && !R.spinning && N.now() < R.round.spin - 300 && N.now() >= R.round.start;
    const paint = () => {
      const pl = placed();
      $$('[data-b]', board).forEach(c => {
        const k = c.dataset.b, v = (bets[k] || 0) + (pl[k] || 0); let chp = c.querySelector('.stk');
        if (v) { if (!chp) { chp = UI.h('<span class="stk num"></span>'); c.appendChild(chp); } chp.textContent = MV.fmtShort(v); chp.classList.toggle('pend', !!bets[k]); chp.style.setProperty('--cc', chipCol(CHIPS.slice().reverse().find(x => x <= v) || 10)); }
        else if (chp) chp.remove();
      });
      $('.rTot', panel).innerHTML = UI.money(total());
      $('.rPl', panel).innerHTML = UI.money(Object.values(pl).reduce((a, b) => a + b, 0));
      const o = open();
      btn.disabled = !o || R.busy || !total(); $('.rDbl', panel).disabled = !total();
      $('.rUndo', panel).disabled = !order.length; $('.rClear', panel).disabled = !total();
    };
    const cover = key => { const L = []; for (let n = 0; n <= 36; n++) if (MM.roulWin(key, n)) L.push(n); return L; };
    board.addEventListener('mouseover', e => { const c = e.target.closest('.rc.o, .ri'); $$('.rc.hl', board).forEach(x => x.classList.remove('hl')); if (c) cover(c.dataset.b).forEach(n => board.querySelector(`[data-b=n${n}]`).classList.add('hl')); });
    board.addEventListener('mouseleave', () => $$('.rc.hl', board).forEach(x => x.classList.remove('hl')));
    board.addEventListener('click', e => {
      const c = e.target.closest('[data-b]'); if (!c) return;
      if (total() + st.chip > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      bets[c.dataset.b] = (bets[c.dataset.b] || 0) + st.chip; order.push([c.dataset.b, st.chip]);
      MV.audio.play('chip'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); paint();
    });
    panel.addEventListener('click', e => {
      const chb = e.target.closest('[data-c]');
      if (chb) { st.chip = +chb.dataset.c; $$('[data-c]', panel).forEach(x => x.classList.toggle('on', x === chb)); MV.persist(); MV.audio.play('chip'); }
      if (e.target.closest('.rUndo') && order.length) { const [k, v] = order.pop(); bets[k] -= v; if (bets[k] <= 0) delete bets[k]; paint(); MV.audio.play('click'); }
      if (e.target.closest('.rClear')) { bets = {}; order = []; paint(); MV.audio.play('click'); }
      if (e.target.closest('.rDbl')) { if (total() * 2 > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; } for (const k in bets) { order.push([k, bets[k]]); bets[k] *= 2; } paint(); MV.audio.play('chip'); }
    });
    const place = async () => {
      if (!open() || R.busy || !total()) return;
      if (!N.name) return MV.Gate.name();
      R.busy = true; paint();
      const send = { ...bets };
      const j = await B.rpc('mv_roul_bet', { p_bets: send });
      R.busy = false;
      if (j.ok) { R.mine.push(send); bets = {}; order = []; MV.audio.play('bet'); }
      else if (j.error === 'name') MV.Gate.name();
      else if (j.error === 'closed') { MV.audio.play('err'); UI.toast(t('mp2.closed'), '', 'bad', 'clock', 2500); }
      else B.fail(j.error);
      paint(); ui();
    };
    btn.addEventListener('click', place);
    const key = e => { if (e.code === 'Space' && !/INPUT|SELECT/.test(document.activeElement.tagName) && !$('#modal.on')) { e.preventDefault(); place(); } };
    document.addEventListener('keydown', key);

    let ang = 0, ballA = 0, ballR = 1, raf, spunIdx = 0;
    const NN = MM.ROUL_ORDER.length, segA = Math.PI * 2 / NN;
    const drawWheel = () => {
      const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, Rr = Math.min(w, h) / 2 - 6;
      x.beginPath(); x.arc(cx, cy, Rr, 0, 7); const rim = x.createRadialGradient(cx, cy, Rr * .8, cx, cy, Rr); rim.addColorStop(0, '#5a2a10'); rim.addColorStop(1, '#ffcb52'); x.fillStyle = rim; x.fill();
      x.save(); x.translate(cx, cy); x.rotate(ang);
      MM.ROUL_ORDER.forEach((n, i) => {
        const a0 = -Math.PI / 2 + i * segA - segA / 2;
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, Rr * .9, a0, a0 + segA); x.closePath();
        x.fillStyle = n === 0 ? '#12a874' : MM.roulColor(n) === 'red' ? '#d9264a' : '#1a1630'; x.fill();
        x.strokeStyle = 'rgba(255,203,82,.5)'; x.lineWidth = 1; x.stroke();
        x.save(); x.rotate(a0 + segA / 2 + Math.PI / 2); x.fillStyle = '#fff'; x.font = `700 ${Math.max(8, Rr * .075)}px Bahnschrift, sans-serif`; x.textAlign = 'center'; x.fillText(n, 0, -Rr * .78); x.restore();
      });
      x.beginPath(); x.arc(0, 0, Rr * .62, 0, 7); const inner = x.createRadialGradient(0, 0, 0, 0, 0, Rr * .62); inner.addColorStop(0, '#5b3a8a'); inner.addColorStop(1, '#241238'); x.fillStyle = inner; x.fill();
      x.strokeStyle = '#ffcb52'; x.lineWidth = 3; x.stroke();
      for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.fillStyle = '#ffcb52'; x.fillRect(-2.5, -Rr * .58, 5, Rr * .5); x.restore(); }
      x.beginPath(); x.arc(0, 0, Rr * .1, 0, 7); x.fillStyle = '#ffe08a'; x.fill();
      x.restore();
      const br = Rr * (0.72 + 0.2 * ballR), bx = cx + Math.cos(ballA - Math.PI / 2) * br, by = cy + Math.sin(ballA - Math.PI / 2) * br;
      const g = x.createRadialGradient(bx - 2, by - 2, 1, bx, by, Rr * .05); g.addColorStop(0, '#fff'); g.addColorStop(1, '#c9cde6');
      x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 6; x.beginPath(); x.arc(bx, by, Math.max(4, Rr * .045), 0, 7); x.fill(); x.shadowBlur = 0;
      x.fillStyle = '#ffcb52'; x.beginPath(); x.moveTo(cx - 9, 2); x.lineTo(cx + 9, 2); x.lineTo(cx, 16); x.fill();
    };
    const idle = () => { if (!R.spinning) { ang += 0.002; ballA = ang + spunIdx * segA; } drawWheel(); raf = requestAnimationFrame(idle); };
    const showHist = () => { histEl.innerHTML = R.hist.map(h => `<span class="pill rp ${MM.roulColor(+h)} num">${h}</span>`).join(''); };
    const spin = async (id, n) => {
      if (R.shownId === id) return; R.shownId = id;
      const mine = placed(), staked = Object.values(mine).reduce((a, b) => a + b, 0);
      R.spinning = true; paint();
      res.className = 'r-res num'; $$('.win', board).forEach(c => c.classList.remove('win'));
      const idx = MM.ROUL_ORDER.indexOf(n), fast = s.opt.fast;
      const dur = fast ? 1300 : 4200, a0 = ang, b0 = ballA, turns = fast ? 2 : 4, endAng = a0 + Math.PI * 2 * turns + Math.random() * Math.PI * 2;
      const endBall = endAng + idx * segA - Math.PI * 2 * (turns + 2), t0 = performance.now(); let lastTick = 0;
      await new Promise(done => {
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          ang = a0 + (endAng - a0) * e; ballA = b0 + (endBall - b0) * (1 - Math.pow(1 - k, 2.4));
          ballR = k < .7 ? 1 : 1 - (k - .7) / .3 + Math.sin(k * 60) * (1 - k) * .3;
          if (now - lastTick > 60 + k * 180) { lastTick = now; MV.audio.play('tick'); }
          k < 1 && raf ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
      if (!raf) return;
      ballR = 0; spunIdx = idx;
      res.textContent = n; res.className = `r-res num on ${MM.roulColor(n)}`;
      board.querySelector(`[data-b=n${n}]`).classList.add('win');
      let pay = 0;
      for (const k in mine) { const m = MM.roulWin(k, n); if (m) { pay += mine[k] * m; board.querySelector(`[data-b=${k}]`).classList.add('win'); } }
      R.hist.unshift(n); if (R.hist.length > 14) R.hist.length = 14; showHist();
      if (staked) {
        MV.audio.play(pay > staked ? 'win' : 'lose');
        if (pay > staked) UI.celebrate({ g: 'roulette', a: staked, m: Math.round(pay / staked * 100) / 100, p: pay - staked }, res);
        B.syncSoon(300);
      }
      R.spinning = false; paint(); ui();
    };
    const setRoom = j => {
      if (!j || j.error) return;
      const prev = R.round && R.round.id;
      R.round = j.round; R.bets = j.bets || []; R.hist = (j.hist || []).map(Number); showHist();
      if (j.round && j.round.id !== prev) R.mine = (j.mine || []);
      else if (j.mine && j.mine.length >= R.mine.length) R.mine = j.mine;
      if (j.round && j.round.done && j.round.n != null && R.shownId !== j.round.id) { R.shownId = j.round.id; spunIdx = MM.ROUL_ORDER.indexOf(+j.round.n); res.textContent = j.round.n; res.className = `r-res num on ${MM.roulColor(+j.round.n)}`; }
    };
    const onRound = r => {
      R.round = r; R.bets = []; R.mine = [];
      $$('.win', board).forEach(c => c.classList.remove('win')); res.className = 'r-res num';
      paint(); ui();
    };
    const off = N.sub('roulette', (ev, p) => {
      if (ev === 'round') onRound(p);
      else if (ev === 'spin') { if (R.round && R.round.id === p.id) R.round.done = true; spin(p.id, +p.n); }
      else if (ev === 'upd') { (p.bets || []).forEach(b => { if (R.round && b.r === R.round.id) R.bets.push(b); }); ui(); }
      else if (ev === 'emote') ch.emotes(p.emotes);
      else if (ev === 'joined') N.room('roulette').then(j => { setRoom(j); paint(); ui(); });
      ch.live(N.live());
    });
    const stopPoll = MP.poll(async () => {
      if (R.spinning) return;
      const j = await N.room('roulette');
      if (j && j.round && R.round && j.round.id === R.round.id && j.round.done && !R.round.done) { R.round.done = true; spin(j.round.id, +j.round.n); return; }
      setRoom(j); ch.live(N.live()); paint(); ui();
    }, () => N.live() ? 15000 : 1500);
    let lastP = '';
    const ui = () => {
      const r = R.round, now = N.now();
      if (r && !r.done && !R.spinning) {
        const left = Math.max(0, r.spin - now), tot = r.spin - r.start;
        timer.querySelector('span').textContent = left > 0 ? t('mp2.spinIn', { s: (left / 1000).toFixed(1) }) : t('mp2.spinning');
        timer.querySelector('i').style.width = (left / tot * 100) + '%';
      } else timer.querySelector('span').textContent = R.spinning ? t('mp2.spinning') : t('mp2.nextR');
      btn.disabled = !open() || R.busy || !total();
      const sum = o => Object.values(o || {}).reduce((a, b) => a + +b, 0);
      const real = {}; R.bets.forEach(b => { real[b.name] = (real[b.name] || 0) + +b.amt; });
      const mineAmt = R.mine.reduce((a, b) => a + sum(b), 0);
      if (mineAmt && N.name) real[N.name] = Math.max(real[N.name] || 0, mineAmt);
      const bots = r ? (r.bots || []).filter(b => r.done || now - r.start >= b.j).map(b => ({ name: b.n, bot: 1, a: sum(b.b) })) : [];
      const list = [...Object.keys(real).map(n => ({ name: n, a: real[n], me: n === N.name })).sort((a, b) => b.me - a.me || b.a - a.a), ...bots];
      $('.rp-n', stage).textContent = list.length;
      ch.count(Object.keys(real).length);
      const ph = list.map(b => `<div class="cp ${b.me ? 'me' : ''}">${who(b.name, b.bot)}<span></span><span class="num">${MV.fmtShort(b.a)}</span></div>`).join('');
      if (ph !== lastP) { lastP = ph; plist.innerHTML = ph; }
    };
    const iv = setInterval(ui, 200);
    paint(); ui(); raf = requestAnimationFrame(idle);
    return { destroy() { off(); stopPoll(); clearInterval(iv); cancelAnimationFrame(raf); raf = 0; document.removeEventListener('keydown', key); if (R.mine.length) B.syncSoon(9000); } };
  };

  const bj = MV.games.blackjack;
  bj.multi = function ({ panel, stage, box }) {
    const s = MV.save;
    const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const card = c => ({ r: c % 13 + 1, s: Math.floor(c / 13) });
    const cardHtml = (c, cls = '') => { if (c < 0) return `<div class="pcard back ${cls}"><div class="in"><div class="face"></div><div class="bk"><svg viewBox="0 0 24 24"><path d="M17 15A7 7 0 0 1 9 7a7 7 0 1 0 8 8z" fill="#ffcb52"/></svg></div></div></div>`; const k = card(c); return `<div class="pcard ${cls} ${k.s === 1 || k.s === 2 ? 'red' : ''}"><div class="in"><div class="face"><span class="ck">${RK[k.r]}<i>${SU[k.s]}</i></span><span class="cs">${SU[k.s]}</span><span class="ck br">${RK[k.r]}<i>${SU[k.s]}</i></span></div><div class="bk"></div></div></div>`; };
    const tot = (cs, one) => { const v = cs.filter(c => c >= 0).map(card); if (!v.length) return ''; const h = MM.hand(v); return h.bj && one && cs.length === 2 ? 'BJ' : h.soft && h.total < 21 ? `${h.total - 10}/${h.total}` : `${h.total}`; };
    let tbl = null, S = null, offT = null, stopPoll = null, iv = 0, lastRound = -1, sat = false, myBet = 0, seen = '';
    const lobby = () => {
      leaveRoom();
      tbl = null; S = null;
      stage.innerHTML = `<div class="bj-lobby"><div class="bl-h"><h3>${MV.icon('cards')}${t('mp2.tables')}</h3><span class="mut">${t('mp2.tablesD')}</span></div><div class="bl-grid"></div></div>`;
      panel.innerHTML = `<div class="mp-side-n"><b>${t('mp2.bjT')}</b><span class="mut">${t('mp2.bjD')}</span></div>`;
      const grid = $('.bl-grid', stage);
      const load = async () => {
        const j = await N.room('bj'); if (!j || j.error || tbl) return;
        grid.innerHTML = (j.tables || []).map(x => `<div class="bl-card ${x.mine ? 'mine' : ''}"><div class="bl-t"><b>${t('mp2.tbl.' + x.id)}</b><span class="bl-ph ${x.phase}">${t('mp2.ph.' + x.phase)}</span></div><div class="bl-seats">${Array.from({ length: 5 }, (_, i) => `<i class="${i < x.real ? 'p' : i < x.real + x.bots ? 'b' : ''}"></i>`).join('')}</div><div class="bl-n mut">${x.names.length ? x.names.map(n => UI.esc(n)).join(', ') : t('mp2.empty')}</div><button class="btn ${x.mine ? 'gold' : 'pri'}" data-sit="${x.id}" ${!x.mine && x.real >= 5 ? 'disabled' : ''}>${x.mine ? t('mp2.back') : x.real >= 5 ? t('mp2.e.full') : x.real + x.bots >= 5 ? t('mp2.full') : t('mp2.sit')}</button></div>`).join('');
      };
      stopPoll = MP.poll(load, 4000);
    };
    const leaveRoom = () => { if (offT) offT(); offT = null; if (stopPoll) stopPoll(); stopPoll = null; clearInterval(iv); iv = 0; };
    stage.addEventListener('click', async e => {
      const b = e.target.closest('[data-sit]'); if (!b || b.disabled) return;
      if (!N.name) return MV.Gate.name();
      b.disabled = true;
      const j = await N.rpc('mv_bj_sit', { p_tbl: b.dataset.sit });
      b.disabled = false;
      if (j && j.ok) { MV.audio.play('chip'); table(b.dataset.sit); }
      else if (j && j.error === 'name') MV.Gate.name();
      else if (j && (j.error === 'wait' || j.error === 'full')) UI.toast(t('mp2.e.' + j.error), '', 'bad', 'cards', 3000);
      else B.fail(j && j.error);
    });
    const table = id => {
      leaveRoom();
      tbl = id; S = null; sat = true; lastRound = -1; myBet = 0; seen = '';
      stage.innerHTML = `<div class="bj-table mp"><div class="bj-shoe"></div><div class="bj-arc">${t('bj.arc')}</div><div class="bj-side dealer"><div class="bj-cards"></div><div class="bj-tot"></div></div><div class="bj-seats"></div><div class="bj-msg"></div><div class="bj-clock"><span></span><div class="c-bar"><i></i></div></div></div>`;
      const ch = MP.chrome(stage, 'bj:' + id);
      $('.mp-bar', stage).insertAdjacentHTML('afterbegin', `<button class="chip btn-chip bjLeave">${MV.icon('logout')}${t('mp2.leave')}</button><b class="bj-name">${t('mp2.tbl.' + id)}</b>`);
      const bp = UI.betPanel(panel, { game: 'blackjack', auto: false, label: t('mp2.bjBet'), custom: () => bet() });
      bp.extra.innerHTML = `<div class="bj-acts"><button class="btn" data-a="hit">${MV.icon('plus')}${t('bj.hit')}</button><button class="btn" data-a="stand">${MV.icon('lock')}${t('bj.stand')}</button><button class="btn" data-a="double">2× ${t('bj.double')}</button><button class="btn" data-a="split">${MV.icon('swap')}${t('bj.split')}</button></div><div class="mut s-note">${t('mp2.bjN')}</div>`;
      const dEl = $('.dealer .bj-cards', stage), dTot = $('.dealer .bj-tot', stage), seatsEl = $('.bj-seats', stage), msg = $('.bj-msg', stage), clock = $('.bj-clock', stage);
      let busy = false;
      const mySeat = () => S && S.seats.find(x => x.uid === (N.user() || {}).id);
      const bet = async () => {
        const me = mySeat(); if (!S || S.phase !== 'bet' || !me || me.bet > 0 || busy) return;
        const amt = Math.round(bp.amt()); if (!(amt >= 1) || amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        busy = true; draw();
        const j = await B.rpc('mv_bj_bet', { p_tbl: id, p_amt: amt });
        busy = false;
        if (j.ok) { MV.audio.play('bet'); myBet = amt; } else if (j.error !== 'closed' && j.error !== 'twice') B.fail(j.error);
        draw();
      };
      panel.addEventListener('click', async e => {
        const b = e.target.closest('[data-a]'); if (!b || b.disabled || busy || tbl !== id) return;
        busy = true; draw();
        const a = b.dataset.a;
        const j = await (a === 'double' || a === 'split' ? B.rpc('mv_bj_act', { p_tbl: id, p_a: a }) : N.rpc('mv_bj_act', { p_tbl: id, p_a: a }));
        busy = false;
        if (j && j.ok) { MV.audio.play(a === 'hit' ? 'card' : 'chip'); if (a === 'double' || a === 'split') B.sync(); }
        else if (j && j.error !== 'turn') B.fail(j.error);
        draw();
      });
      stage.addEventListener('click', async e => {
        if (!e.target.closest('.bjLeave') || tbl !== id) return;
        sat = false; await N.rpc('mv_bj_leave', { p_tbl: id }); B.syncSoon(300); bp.destroy(); lobby();
      });
      const draw = () => {
        if (!S || tbl !== id) return;
        const me = mySeat(), now = N.now();
        if (!me && sat && S.phase !== 'idle') { sat = false; UI.toast(t('mp2.kicked'), t('mp2.kickedD'), 'info', 'cards', 4000); bp.destroy(); lobby(); return; }
        const key = JSON.stringify([S.phase, S.turn, S.hand, S.dealer, S.seats]);
        if (key !== seen) {
          const fresh = !seen; seen = key;
          dEl.innerHTML = (S.dealer || []).map(c => cardHtml(c, 'dealt')).join('');
          dTot.textContent = tot(S.dealer || [], true);
          seatsEl.innerHTML = S.seats.map(x => {
            const mine = me && x.seat === me.seat, turn = S.phase === 'play' && S.turn === x.seat;
            const hands = (x.hands || []).map((h, i) => `<div class="bs-hand ${turn && S.hand === i && x.hands.length > 1 ? 'act' : ''} ${h.res || ''}"><div class="bj-cards">${h.c.map(c => cardHtml(c, 'dealt')).join('')}</div><div class="bs-tot num">${tot(h.c, x.hands.length === 1)}</div>${h.res ? `<div class="bs-res">${t('mp2.res.' + h.res)}</div>` : ''}</div>`).join('');
            return `<div class="bs ${x.name ? '' : 'free'} ${mine ? 'me' : ''} ${turn ? 'turn' : ''} ${x.bot ? 'bot' : ''}">${hands || '<div class="bs-hand"></div>'}<div class="bs-n">${x.name ? who(x.name, x.bot) : `<span class="mut">${t('mp2.free')}</span>`}</div>${x.bet > 0 ? `<div class="bs-bet num">${MV.coinSvg()}${MV.fmtShort(x.hands && x.hands.length ? x.hands.reduce((a, h) => a + +h.bet, 0) : +x.bet)}</div>` : ''}</div>`;
          }).join('');
          if (!fresh) MV.audio.play('card');
          if (S.phase === 'done' && S.round !== lastRound) {
            lastRound = S.round;
            const hs = me && me.hands || [];
            if (hs.length) {
              const bt = hs.reduce((a, h) => a + +h.bet, 0);
              let pay = 0; hs.forEach(h => { pay += h.res === 'bj' ? Math.floor(h.bet * 2.5) : h.res === 'win' ? h.bet * 2 : h.res === 'push' ? +h.bet : 0; });
              const k = pay > bt ? 'win' : pay === bt ? 'push' : 'lose';
              msg.innerHTML = `<b>${t('bj.' + (hs[0].res === 'bj' ? 'bj' : k))}</b>${k === 'win' ? `<span class="num">+${MV.fmt(pay - bt)}</span>` : ''}`;
              msg.className = 'bj-msg on ' + k;
              MV.audio.play(k === 'win' ? 'win' : k === 'push' ? 'click' : 'lose');
              if (k === 'win') UI.celebrate({ g: 'blackjack', a: bt, m: Math.round(pay / bt * 100) / 100, p: pay - bt }, msg);
              B.syncSoon(600);
            }
          }
          if (S.phase !== 'done') msg.className = 'bj-msg';
        }
        const myTurn = S.phase === 'play' && me && S.turn === me.seat;
        const h = myTurn && me.hands[S.hand];
        const canBet = S.phase === 'bet' && me && !(me.bet > 0);
        bp.lock(!canBet);
        const set = (a, v) => { const b = panel.querySelector(`[data-a=${a}]`); if (b) { b.disabled = !v || busy; b.classList.toggle('ready', !!v && !busy); } };
        set('hit', myTurn && h && h.st === 'play'); set('stand', myTurn && h && h.st === 'play');
        set('double', myTurn && h && h.c.length === 2 && MV.bal() >= h.bet);
        set('split', myTurn && h && me.hands.length === 1 && h.c.length === 2 && MM.cardVal(card(h.c[0])) === MM.cardVal(card(h.c[1])) && MV.bal() >= h.bet);
        bp.btn.disabled = !canBet || busy;
        bp.setLabel(S.phase === 'bet' ? (me && me.bet > 0 ? t('mp2.bjIn') : t('mp2.bjBet')) : S.phase === 'play' ? (myTurn ? t('mp2.yourTurn') : t('mp2.waitTurn')) : t('mp2.nextHand'), canBet ? 'pri' : myTurn ? 'gold' : 'vio');
        const left = S.until ? Math.max(0, S.until - now) : 0, total = S.phase === 'bet' ? 12000 : S.phase === 'play' ? 15000 : 5000;
        clock.style.visibility = S.until && S.phase !== 'idle' ? '' : 'hidden';
        clock.querySelector('span').textContent = S.phase === 'bet' ? t('mp2.betIn', { s: Math.ceil(left / 1000) }) : S.phase === 'play' ? (myTurn ? t('mp2.yourTurnS', { s: Math.ceil(left / 1000) }) : t('mp2.playing')) : t('mp2.nextHand');
        clock.querySelector('i').style.width = Math.min(100, left / total * 100) + '%';
        clock.classList.toggle('hot', !!myTurn);
        ch.count(S.seats.filter(x => x.uid).length);
      };
      const setS = j => { if (j && !j.error && j.seats) { S = j; draw(); } };
      offT = N.sub('bj:' + id, (ev, p) => {
        if (ev === 'state') setS(p);
        else if (ev === 'emote') ch.emotes(p.emotes);
        else if (ev === 'joined') N.room('bj:' + id).then(setS);
        ch.live(N.live());
      });
      stopPoll = MP.poll(async () => { setS(await N.room('bj:' + id)); ch.live(N.live()); }, () => N.live() ? 10000 : 1500);
      iv = setInterval(draw, 250);
      table.bp = bp;
    };
    lobby();
    N.room('bj').then(j => { const m = j && j.tables && j.tables.find(x => x.mine); if (m && !tbl) table(m.id); });
    return { destroy() { leaveRoom(); if (table.bp) table.bp.destroy(); if (tbl && sat) { N.rpc('mv_bj_leave', { p_tbl: tbl }); B.syncSoon(1500); } } };
  };
})();
