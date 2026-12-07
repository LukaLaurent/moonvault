(() => {
  const K = 0.00009, WAIT = 6000, END = 3200;
  const E = { phase: 'idle', t0: 0, point: 1, m: 1, hist: [], me: null, queued: false, bots: [], timer: 0, view: null };
  const mAt = ms => Math.floor(Math.exp(K * ms) * 100) / 100;
  const newRound = () => {
    E.phase = 'wait'; E.t0 = performance.now(); E.point = MM.crashPoint(MV.rnd()); E.m = 1; E.bots = [];
    const n = 7 + Math.floor(MV.rnd() * 8), used = new Set();
    for (let i = 0; i < n; i++) {
      let b = MV.pick(MV.BOTS); if (used.has(b)) continue; used.add(b);
      E.bots.push({ name: b, a: Math.round(Math.pow(10, 1 + MV.rnd() * 3.5)) * 10, tgt: Math.max(1.05, Math.min(60, MM.crashPoint(MV.rnd() * 0.97))), out: 0, join: MV.rnd() * WAIT * 0.8 });
    }
    if (E.queued && E.view) { E.queued = false; E.view.joinNow(); }
  };
  const cashOut = (at) => {
    const me = E.me; if (!me || me.out) return;
    me.out = at; E.quiet = performance.now() + 900; const row = MV.settle(me.tok, Math.floor(me.tok.amt * at), at, at >= 10 ? { crash10: 1 } : null);
    MV.audio.play('win'); MV.UI.celebrate(row, E.view && E.view.canvas);
    E.view && E.view.flash(row);
  };
  const tick = () => {
    const now = performance.now();
    if (E.phase === 'wait' && now - E.t0 >= WAIT) { E.phase = 'run'; E.t0 = now; MV.audio.play('rise'); }
    if (E.phase === 'run') {
      const el = now - E.t0, m = mAt(el);
      if (m >= E.point) {
        E.m = E.point; E.phase = 'end'; E.t0 = now;
        E.hist.unshift(E.point); if (E.hist.length > 14) E.hist.length = 14;
        if (E.me && !E.me.out && E.me.auto && E.me.auto <= E.point) cashOut(E.me.auto);
        else if (E.me && !E.me.out) { E.quiet = now + 900; MV.settle(E.me.tok, 0, 0); MV.audio.play('boom'); }
        else MV.audio.play('boom');
        E.view && E.view.crashed();
      } else {
        if (Math.floor(m * 10) !== Math.floor(E.m * 10) && E.view && m < 3) MV.audio.play('tick');
        E.m = m;
        if (E.me && !E.me.out && E.me.auto && m >= E.me.auto) cashOut(E.me.auto);
        E.bots.forEach(b => { if (!b.out && m >= b.tgt) b.out = b.tgt; });
      }
    }
    if (E.phase === 'end' && now - E.t0 >= END) { E.me = null; if (E.view || E.queued) newRound(); else E.phase = 'idle'; }
    if (E.phase === 'idle' && E.view) newRound();
    E.view && E.view.ui();
  };

  MV.register({
    id: 'crash', icon: 'crash', col: ['#2ef2a6', '#1f8bff'], edge: '1%', max: '1,000,000×',
    bg: 'radial-gradient(circle at 70% 20%, #7af7cf, transparent 55%), linear-gradient(160deg, #12c987, #1f5bd6)',
    art: () => `<svg viewBox="0 0 120 120"><path d="M10 104 C 50 100, 80 80, 100 22" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-opacity=".9"/><path d="M10 104 C 50 100, 80 80, 100 22 L100 104 Z" fill="#fff" fill-opacity=".18"/><g transform="translate(100 22) rotate(30)"><path d="M0 -16c6 4 9 11 9 19l-4 8h-10l-4-8c0-8 3-15 9-19z" fill="#fff"/><circle cy="-2" r="3.4" fill="#1f5bd6"/><path d="M-5 11l5 10 5-10z" fill="#ffcb52"/></g><text x="16" y="34" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="22" fill="#fff">12.4×</text></svg>`,
    mount(o) { return MV.mode === 'multi' && this.multi ? this.multi(o) : this.solo(o); },
    solo({ panel, stage }) {
      const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
      const st = s.crash = s.crash || { auto: 2 };
      stage.innerHTML = `<div class="hist-row"></div><div class="c-body"><div class="c-canvas"><canvas></canvas><div class="c-big num"></div><div class="c-wait"><span></span><div class="c-bar"><i></i></div></div></div><div class="c-players"><div class="cp-h"><span>${t('crash.players')}</span><span class="num cp-n"></span></div><div class="cp-list"></div></div></div>`;
      const cv = $('canvas', stage), big = $('.c-big', stage), wait = $('.c-wait', stage), hist = $('.hist-row', stage), plist = $('.cp-list', stage);
      const bp = UI.betPanel(panel, { game: 'crash', auto: false, custom: () => click() });
      bp.extra.innerHTML = UI.field(t('crash.auto'), `<div class="amt keep"><input class="num cAuto" inputmode="decimal" value="${st.auto ? st.auto.toFixed(2) : ''}" placeholder="${t('crash.off')}"><span class="suf">×</span></div>`, t('crash.autoH')) + UI.field(t('bp.profit'), `<div class="amt ro pw"></div>`);
      const autoIn = $('.cAuto', panel);
      autoIn.addEventListener('change', () => { const v = parseFloat(autoIn.value); st.auto = v >= 1.01 ? Math.round(v * 100) / 100 : 0; autoIn.value = st.auto ? st.auto.toFixed(2) : ''; if (E.me && !E.me.out) E.me.auto = st.auto; MV.persist(); });
      const joinNow = () => {
        const tok = MV.place('crash', bp.amt()); if (!tok) return;
        E.me = { tok, auto: st.auto, out: 0 }; MV.audio.play('bet');
      };
      const click = () => {
        if (E.phase === 'wait' && !E.me) joinNow();
        else if (E.phase === 'run' && E.me && !E.me.out) cashOut(E.m);
        else if ((E.phase !== 'wait' || E.me) && !(performance.now() < E.quiet)) { E.queued = !E.queued; MV.audio.play('click'); }
        ui();
      };
      bp.btn.addEventListener('pointerdown', e => { if (e.button === 0 && E.phase === 'run' && E.me && !E.me.out) click(); });
      let lastHist = '', lastP = '', stars = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), z: .3 + Math.random() * .7 })), parts = [], flashT = 0;
      const ui = () => {
        const me = E.me, now = performance.now();
        if (E.phase === 'wait') {
          if (me) { bp.setLabel(t('crash.joined'), 'vio'); bp.btn.disabled = true; }
          else { bp.setLabel(t('bp.bet')); bp.btn.disabled = false; }
        } else if (E.phase === 'run' && me && !me.out) {
          bp.setLabel(`${t('crash.cash')} <span class="num">${MV.fmt(Math.floor(me.tok.amt * E.m))}</span>`, 'gold'); bp.btn.disabled = false;
        } else { bp.setLabel(E.queued ? t('crash.cancelNext') : t('crash.betNext'), E.queued ? 'red' : 'pri'); bp.btn.disabled = false; }
        bp.lock(!!(me && !me.out) || E.queued);
        const pw = bp.extra.querySelector('.pw'); if (pw) pw.innerHTML = UI.money(st.auto ? Math.floor(bp.amt() * st.auto) - bp.amt() : 0);
        const hs = E.hist.join(',');
        if (hs !== lastHist) { lastHist = hs; hist.innerHTML = E.hist.map(h => `<span class="pill ${h >= 2 ? 'w' : 'l'} num">${MV.fmtX(h)}</span>`).join(''); }
        wait.style.display = E.phase === 'wait' ? '' : 'none';
        if (E.phase === 'wait') { const left = Math.max(0, WAIT - (now - E.t0)); wait.firstElementChild.textContent = t('crash.next', { s: (left / 1000).toFixed(1) }); wait.querySelector('i').style.width = (left / WAIT * 100) + '%'; }
        big.className = 'c-big num ' + (E.phase === 'end' ? 'end' : E.phase === 'run' ? 'run' : 'hide');
        big.innerHTML = E.phase === 'end' ? `<small>${t('crash.crashed')}</small>${MV.fmtX(E.point)}` : MV.fmtX(E.m);
        const joined = E.bots.filter(b => E.phase !== 'wait' || now - E.t0 >= b.join);
        const list = [...(me ? [{ name: t('you'), a: me.tok.amt, out: me.out, me: 1 }] : []), ...joined];
        $('.cp-n', stage).textContent = list.length;
        const ph = list.map(b => `<div class="cp ${b.out ? 'out' : E.phase === 'end' ? 'bust' : ''} ${b.me ? 'me' : ''}"><span>${UI.esc(b.name)}</span><span class="num">${b.out ? MV.fmtX(b.out) : '-'}</span><span class="num">${b.out ? '+' + MV.fmtShort(Math.floor(b.a * b.out) - b.a) : MV.fmtShort(b.a)}</span></div>`).join('');
        if (ph !== lastP) { lastP = ph; plist.innerHTML = ph; }
      };
      const draw = () => {
        if (!E.view) return;
        const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
        const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
        const now = performance.now(), el = E.phase === 'run' ? now - E.t0 : E.phase === 'end' ? Math.log(E.point) / K : 0;
        const speed = E.phase === 'run' ? Math.min(6, 0.6 + E.m * 0.4) : 0.2;
        stars.forEach(p => { p.x -= 0.0006 * speed * p.z; p.y += 0.0004 * speed * p.z; if (p.x < 0) p.x += 1; if (p.y > 1) p.y -= 1; x.fillStyle = `rgba(255,255,255,${0.25 + p.z * 0.5})`; x.fillRect(p.x * w, p.y * h, p.z * 2, p.z * 2); });
        const L = 52, B = h - 34, W = w - L - 24, H = B - 24;
        const tMax = Math.max(8000, el * 1.15), mMax = Math.max(2, (E.phase === 'end' ? E.point : E.m) * 1.25);
        const px = ms => L + ms / tMax * W, py = m => B - (m - 1) / (mMax - 1) * H;
        x.strokeStyle = 'rgba(140,150,220,.15)'; x.fillStyle = 'rgba(160,170,230,.7)'; x.font = '12px Bahnschrift, sans-serif'; x.lineWidth = 1;
        const step = mMax > 20 ? Math.pow(10, Math.floor(Math.log10(mMax - 1))) : mMax > 5 ? 2 : mMax > 3 ? 0.5 : 0.25;
        for (let m = 1; m <= mMax; m += step) { const y = py(m); x.beginPath(); x.moveTo(L, y); x.lineTo(L + W, y); x.stroke(); x.fillText(m.toFixed(m < 10 ? 2 : 0) + '×', 6, y + 4); }
        const ts = tMax > 40000 ? 10000 : tMax > 16000 ? 4000 : 2000;
        for (let s2 = 0; s2 <= tMax; s2 += ts) x.fillText(Math.round(s2 / 1000) + 's', px(s2) - 6, B + 20);
        if (E.phase === 'run' || E.phase === 'end') {
          const crashedC = E.phase === 'end';
          const col1 = crashedC ? '#ff4d6d' : '#2ef2a6', col2 = crashedC ? '#ff8a3d' : '#3ad8ff';
          const g = x.createLinearGradient(L, 0, L + W, 0); g.addColorStop(0, col2); g.addColorStop(1, col1);
          x.beginPath(); x.moveTo(px(0), py(1));
          const n = 80; for (let i = 1; i <= n; i++) { const ms = el * i / n; x.lineTo(px(ms), py(Math.min(Math.exp(K * ms), mMax))); }
          x.lineWidth = 5; x.lineCap = 'round'; x.strokeStyle = g; x.shadowColor = col1; x.shadowBlur = 18; x.stroke(); x.shadowBlur = 0;
          x.lineTo(px(el), B); x.lineTo(px(0), B); x.closePath();
          const fg = x.createLinearGradient(0, py(mMax), 0, B); fg.addColorStop(0, col1 + '55'); fg.addColorStop(1, col1 + '00'); x.fillStyle = fg; x.fill();
          const tx = px(el), ty = py(Math.min(Math.exp(K * el), mMax));
          if (!crashedC) {
            const d = 120, ang = Math.atan2(py(Math.exp(K * el)) - py(Math.exp(K * Math.max(0, el - d))), px(el) - px(el - d));
            x.save(); x.translate(tx, ty); x.rotate(ang + Math.PI / 2);
            const fl = 8 + Math.random() * 8; x.fillStyle = '#ffcb52'; x.beginPath(); x.moveTo(-6, 12); x.lineTo(0, 12 + fl * 1.6); x.lineTo(6, 12); x.fill(); x.fillStyle = '#ff6d3a'; x.beginPath(); x.moveTo(-3, 12); x.lineTo(0, 12 + fl); x.lineTo(3, 12); x.fill();
            x.fillStyle = '#fff'; x.beginPath(); x.moveTo(0, -18); x.bezierCurveTo(9, -10, 10, 2, 8, 12); x.lineTo(-8, 12); x.bezierCurveTo(-10, 2, -9, -10, 0, -18); x.fill();
            x.fillStyle = '#1f5bd6'; x.beginPath(); x.arc(0, -3, 3.6, 0, 7); x.fill();
            x.fillStyle = '#8c6bff'; x.beginPath(); x.moveTo(-8, 4); x.lineTo(-13, 14); x.lineTo(-8, 12); x.fill(); x.beginPath(); x.moveTo(8, 4); x.lineTo(13, 14); x.lineTo(8, 12); x.fill();
            x.restore();
          } else if (!parts.length && now - E.t0 < 100) {
            for (let i = 0; i < 60; i++) { const a = Math.random() * 7, v = 1 + Math.random() * 6; parts.push({ x: tx, y: ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 40 + Math.random() * 30, c: MV.pick(['#ff4d6d', '#ffcb52', '#ff8a3d', '#fff']) }); }
          }
        }
        parts = parts.filter(p => p.l > 0); parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.l--; x.globalAlpha = Math.min(1, p.l / 25); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, 2.5, 0, 7); x.fill(); }); x.globalAlpha = 1;
        if (flashT && now - flashT < 900) { x.fillStyle = `rgba(46,242,166,${0.18 * (1 - (now - flashT) / 900)})`; x.fillRect(0, 0, w, h); }
        raf = requestAnimationFrame(draw);
      };
      let raf;
      E.view = {
        canvas: cv, joinNow, ui,
        crashed: () => { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); },
        flash: row => { flashT = performance.now(); UI.fly(`${MV.fmtX(row.m)} +${MV.fmt(row.p)}`, 'pos', cv); }
      };
      if (!E.timer) E.timer = setInterval(tick, 40);
      tick(); raf = requestAnimationFrame(draw);
      return { destroy() { E.view = null; cancelAnimationFrame(raf); bp.destroy(); } };
    }
  });
})();
