(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, M = MM, T = M.TR, DIR = M.AR.D;
  const SC = ['#3ad8ff', '#ff8a3d'];
  const KEY = { ArrowUp: 0, KeyW: 0, KeyZ: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3, KeyQ: 3 };
  const store = id => 'moonvault.tr.' + id;
  const ssGet = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } };
  const ssPut = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const sc = (d, i) => +(i ? d.pub.bs : d.pub.as) || 0;

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1, P = d.pub || {};
    const seed = +P.seed || 1, t0 = +P.t0 || 0, bot = P.bot == null ? -1 : +P.bot, human = bot < 0, DL = P.d != null ? +P.d : human ? 2 : 0;
    const touch = matchMedia('(pointer: coarse)').matches;
    sh.innerHTML = `<div class="ar tr">
      <div class="ar-top"><div class="ar-p a"><i></i><span class="ar-n"></span><span class="tr-pips"></span></div><div class="ar-time num">1:30</div><div class="ar-p b"><span class="tr-pips"></span><span class="ar-n"></span><i></i></div></div>
      <div class="ar-box tr-box"><canvas></canvas><div class="ar-over"><b></b><span></span><small></small></div></div>
      <div class="ar-ctl"><span class="mut ar-hint">${t(touch ? 'tr.hintT' : 'tr.hintK')}</span><div class="tr-fuel"><i></i></div><button class="btn ar-boost" aria-label="${t('ar.boost')}">${MV.icon('bolt')}<span>${t('ar.boost')}</span></button></div>
    </div>`;
    const box = $('.ar', sh), cv = $('canvas', sh), cx = cv.getContext('2d'), over = $('.ar-over', sh), oB = $('b', over), oS = $('span', over), oM = $('small', over);
    const tm = $('.ar-time', sh), pips = $$('.tr-pips', sh), bb = $('.ar-boost', sh), fuel = $('.tr-fuel i', sh);
    $$('.ar-n', sh).forEach((el, i) => { el.textContent = i === me ? t('you') : D.nm(i ? d.b : d.a); });
    $$('.ar-p', sh).forEach((el, i) => el.classList.toggle('me', i === me));
    box.style.setProperty('--ca', SC[0]); box.style.setProperty('--cb', SC[1]);
    if (me < 0) $('.tr-fuel', sh).style.display = 'none';

    const s = M.trNew(seed);
    let prev = s.p.map(q => [q.x, q.y]), codes = [[], []], myNext = 0, queue = [], boost = 0, oppAck = 0, sentAt = 0;
    let ended = false, submitted = false, stall0 = 0, lost = false, alive = true, result = null, raf = 0, shake = 0, cw = 0, ch = 0, cell = 0, dpr = 1, lastCd = null, lastRd = 1;
    const parts = [];
    const saved = me >= 0 && t0 ? ssGet(store(d.id)) : null;
    if (saved && saved.s === seed) { codes = saved.c; myNext = saved.n; }
    const save = () => { if (me >= 0) ssPut(store(d.id), { s: seed, c: codes, n: myNext }); };
    const now = () => ctx.now();
    const due = () => Math.floor((now() - t0) / T.ms);
    const cnt = i => { let k = 0; while (codes[i][k] !== undefined) k++; return k; };
    const net = MV.mode === 'multi' && human && me >= 0 && d.st === 'live';
    const tp = 'ar:' + d.id;
    const push = force => {
      if (!net || ended && submitted && !force) return;
      const n = myNext, from = Math.min(oppAck, n);
      if (!force && from >= n && performance.now() - sentAt < 250) return;
      MV.Net.cast(tp, 'i', { s: me, a: cnt(1 - me), f: from, c: codes[me].slice(from, from + 80) });
      sentAt = performance.now();
    };
    const off = net ? MV.Net.sub(tp, (ev, p) => {
      if (ev === 'i' && p && p.s === 1 - me && Array.isArray(p.c)) {
        const f = p.f | 0; for (let k = 0; k < p.c.length; k++) if (codes[1 - me][f + k] === undefined) codes[1 - me][f + k] = p.c[k] | 0;
        oppAck = Math.max(oppAck, p.a | 0);
      }
      if (ev === 'joined') push(true);
    }) : null;

    const planned = () => { let dir = s.p[me].dir; for (let f = s.f; f < myNext; f++) { const c = codes[me][f] & 7; if (c >= 1 && c <= 4 && c - 1 !== (dir + 2) % 4) dir = c - 1; } return dir; };
    const turn = dir => {
      if (me < 0 || ended || s.pause > 0) return;
      const last = queue.length ? queue[queue.length - 1] : planned();
      if (dir === last || dir === (last + 2) % 4 || queue.length >= 3) return;
      queue.push(dir);
    };
    const commit = () => {
      if (me < 0 || ended || !t0) return;
      const dn = due(), upto = Math.min(T.n, dn + DL);
      let added = false;
      while (myNext <= upto) { let c = 0; if (dn >= 0) { const q = queue.shift(); if (q != null) c = q + 1; } if (boost) c |= 8; codes[me][myNext] = c; myNext++; added = true; }
      if (added) save();
      push(added);
    };
    const pop = (x, y, col, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (0.5 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, col }); } };
    const fx = ev => ev.forEach(e => {
      if (e.t === 'die') { MV.audio.play('boom'); pop(e.x + 0.5, e.y + 0.5, SC[e.i], 36, 0.2); shake = 1; }
      else if (e.t === 'point') { queue = []; if (e.w === me) MV.audio.play('coin'); else if (e.w >= 0 && me >= 0) MV.audio.play('err'); }
      else if (e.t === 'round') { queue = []; MV.audio.play('bet'); }
    });
    const sim = () => {
      let n = 0;
      while (!s.end && s.f <= due() && s.f <= T.n && n < 12) {
        const f = s.f, c = [codes[0][f], codes[1][f]];
        if (bot >= 0) c[bot] = M.trBot(s, bot);
        if (c[0] === undefined || c[1] === undefined) break;
        prev = s.p.map(q => [q.x, q.y]);
        M.trStep(s, c); n++;
        if (n < 4) fx(s.ev);
      }
      if (s.end && !ended) { ended = true; end(); }
    };
    const showOver = (b, sp, sm, cls) => { over.className = 'ar-over on ' + (cls || ''); oB.textContent = b; oS.textContent = sp || ''; oM.textContent = sm || ''; };
    const hideOver = () => { over.className = 'ar-over'; };
    const end = () => {
      queue = []; boost = 0; bb.classList.remove('on');
      const e = s.end; result = e;
      showOver(e.win === me ? t('ar.youWin') : e.win === -1 ? t('ar.draw') : me < 0 ? t('ar.wins', { n: D.nm(e.win ? d.b : d.a) }) : t('ar.youLose'), t('tr.score', { a: s.sc[0], b: s.sc[1] }), me >= 0 ? t('ar.confirm') : '', e.win === me ? 'win' : e.win === -1 ? 'tie' : 'lose');
      if (me >= 0) send();
    };
    const send = async () => {
      if (submitted || me < 0 || !ctx.score) return;
      submitted = true;
      const j = await ctx.score(M.arEnc(codes[me], Math.min(myNext, T.n + 1)));
      if (!alive) return;
      if (j && j.wait) oM.textContent = t('ar.waitRes');
      if (j && j.error && j.error !== 'gone') oM.textContent = t('ar.failRes');
    };

    const fit = () => {
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, devicePixelRatio || 1); cw = r.width; ch = r.width * T.h / T.w; cell = cw / T.w;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.height = ch + 'px';
    };
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const draw = () => {
      if (!cw) fit(); if (!cw) return;
      const c = cell, Tm = performance.now() / 1000;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.save();
      if (shake > 0) { cx.translate((Math.random() - 0.5) * 8 * shake, (Math.random() - 0.5) * 8 * shake); shake = Math.max(0, shake - 0.05); }
      cx.fillStyle = '#070818'; cx.fillRect(-10, -10, cw + 20, ch + 20);
      cx.strokeStyle = 'rgba(120,140,255,.08)'; cx.lineWidth = 1; cx.beginPath();
      for (let x = 0; x <= T.w; x++) { cx.moveTo(x * c, 0); cx.lineTo(x * c, ch); }
      for (let y = 0; y <= T.h; y++) { cx.moveTo(0, y * c); cx.lineTo(cw, y * c); }
      cx.stroke();
      const a = s.end || !t0 || s.pause > 0 ? 1 : MV.clamp((now() - t0) / T.ms - (s.f - 1), 0, 1);
      s.p.forEach((q, i) => {
        const tr = q.tr; if (!tr || !tr.length) return;
        const pts = tr.map(p => [(p[0] + 0.5) * c, (p[1] + 0.5) * c]);
        if (pts.length > 1 && !q.dead && s.pause === 0) { const l = pts.length - 1, pp = pts[l - 1]; pts[l] = [pp[0] + (pts[l][0] - pp[0]) * a, pp[1] + (pts[l][1] - pp[1]) * a]; }
        cx.lineCap = 'round'; cx.lineJoin = 'round';
        cx.shadowColor = SC[i]; cx.shadowBlur = 14;
        cx.strokeStyle = q.dead ? 'rgba(160,165,200,.55)' : SC[i]; cx.lineWidth = c * 0.42;
        cx.beginPath(); pts.forEach((p, j) => j ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke();
        cx.shadowBlur = 0;
        cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = c * 0.12; cx.stroke();
        const h = pts[pts.length - 1];
        if (!q.dead) {
          cx.fillStyle = '#fff'; cx.shadowColor = SC[i]; cx.shadowBlur = q.boost ? 26 : 16;
          cx.beginPath(); cx.arc(h[0], h[1], c * (q.boost ? 0.5 : 0.4), 0, 7); cx.fill(); cx.shadowBlur = 0;
          if (i === me && !s.end) { cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(h[0], h[1], c * (0.85 + 0.12 * Math.sin(Tm * 5)), 0, 7); cx.stroke(); }
        }
      });
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.x += q.vx; q.y += q.vy; q.vx *= 0.92; q.vy *= 0.92; q.l -= 0.03; if (q.l <= 0) { parts.splice(i, 1); continue; } cx.globalAlpha = q.l; cx.fillStyle = q.col; cx.beginPath(); cx.arc(q.x * c, q.y * c, c * 0.14 * (0.5 + q.l), 0, 7); cx.fill(); }
      cx.globalAlpha = 1;
      cx.restore();
    };
    const hud = () => {
      const left = Math.max(0, T.n - s.f) * T.ms / 1000, m = Math.floor(left / 60), sx = Math.floor(left % 60);
      tm.textContent = `${m}:${String(sx).padStart(2, '0')}`;
      tm.classList.toggle('hot', left <= 10 && !s.end);
      pips.forEach((el, i) => { const h = [0, 1].map(k => `<i class="${k < s.sc[i] ? 'on' : ''}"></i>`).join(''); if (el.innerHTML !== h) el.innerHTML = h; });
      if (me >= 0) fuel.style.width = (s.p[me].fuel / T.fuel * 100) + '%';
      bb.disabled = me < 0 || ended || (me >= 0 && s.p[me].fuel <= 0);
      if (bb.disabled && boost) { boost = 0; bb.classList.remove('on'); }
    };
    const loop = () => {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      if (!sh.isConnected) return;
      if (me >= 0 && t0 && !ended && !lost) {
        commit(); sim();
        const dn = due();
        if (!ended && dn < 0) { const k = Math.ceil(-dn * T.ms / 1000); if (k !== lastCd) { lastCd = k; MV.audio.play('tick'); } showOver(String(Math.min(3, k)), t('tr.round', { n: 1 }), '', 'cd'); }
        else if (!ended && dn - s.f > 2) {
          if (!stall0) stall0 = performance.now();
          const w = performance.now() - stall0;
          if (w > 700) showOver('', t('ar.lag', { n: D.nm(me ? d.a : d.b) }), '', 'lag');
          if (w > 12000) { lost = true; showOver(t('ar.lost'), t('ar.lostD'), t('ar.confirm'), 'lose'); send(); }
        } else if (!ended && s.pause > 0) {
          stall0 = 0;
          const w = s.hist[s.hist.length - 1];
          showOver(w === -1 ? t('tr.both') : w === me ? t('tr.youPt') : t('tr.pt', { n: D.nm(w ? d.b : d.a) }), t('tr.score', { a: s.sc[0], b: s.sc[1] }), t('tr.next', { n: s.rd + 1 }), w === me ? 'win' : w === -1 ? 'tie' : 'lose');
        } else if (!ended) { if (stall0 || over.classList.contains('on')) { if (over.classList.contains('cd') && lastCd !== 'go') { lastCd = 'go'; MV.audio.play('bet'); } hideOver(); } stall0 = 0; }
      }
      draw(); hud();
    };

    box.classList.toggle('live', d.st === 'live'); if (d.st === 'done') box.classList.add('end');
    if (me >= 0 && t0 && d.st === 'live') { if (saved && saved.s === seed) sim(); raf = requestAnimationFrame(loop); }
    else if (d.st === 'live') { showOver('', t('ar.spec'), t('ar.specD'), 'lag'); raf = requestAnimationFrame(loop); }

    const onKey = e => {
      if (me < 0 || ended || /input|textarea|select/i.test((e.target && e.target.tagName) || '') || !sh.isConnected) return;
      if (KEY[e.code] != null) { e.preventDefault(); if (!e.repeat) turn(KEY[e.code]); }
      else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); if (!bb.disabled) { boost = 1; bb.classList.add('on'); } }
    };
    const onUp = e => { if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { boost = 0; bb.classList.remove('on'); } };
    document.addEventListener('keydown', onKey); document.addEventListener('keyup', onUp);
    let sw = null;
    const boxEl = $('.ar-box', sh);
    boxEl.addEventListener('pointerdown', e => { sw = [e.clientX, e.clientY]; boxEl.setPointerCapture && boxEl.setPointerCapture(e.pointerId); });
    boxEl.addEventListener('pointermove', e => {
      if (!sw) return; const dx = e.clientX - sw[0], dy = e.clientY - sw[1];
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); sw = [e.clientX, e.clientY];
    });
    const swEnd = () => { sw = null; };
    boxEl.addEventListener('pointerup', swEnd); boxEl.addEventListener('pointercancel', swEnd);
    const bOn = e => { e.preventDefault(); if (bb.disabled) return; boost = 1; bb.classList.add('on'); }, bOff = () => { boost = 0; bb.classList.remove('on'); };
    bb.addEventListener('pointerdown', bOn); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => bb.addEventListener(n, bOff));
    bb.addEventListener('contextmenu', e => e.preventDefault());

    const cardOnly = d2 => {
      cancelAnimationFrame(raf); alive = false;
      sh.innerHTML = `<div class="ar-card">${[0, 1].map(i => `<div class="ar-cr ${d2.win === i ? 'w' : ''}" style="--c:${SC[i]}"><span>${UI.esc(D.nm(i ? d2.b : d2.a))}</span><b class="num">${sc(d2, i)}</b><small class="mut">${t('tr.rounds')}</small></div>`).join('')}</div>`;
    };
    const finalize = d2 => {
      const E = d2.pub || {}, b0 = E.bot != null ? +E.bot : bot;
      if (E.bb) { cardOnly(d2); return; }
      if (!result) {
        const okA = E.ia || b0 === 0, okB = E.ib || b0 === 1;
        if (!okA || !okB || E.why === 'left' || E.why === 'void') { cardOnly(d2); return; }
        const ca = E.ia ? M.arDec(E.ia, T.n + 1) : null, cb = E.ib ? M.arDec(E.ib, T.n + 1) : null;
        let guard = 0;
        while (!s.end && guard++ < T.n + 5) { const f = s.f; M.trStep(s, [ca ? ca[f] : M.trBot(s, 0), cb ? cb[f] : M.trBot(s, 1)]); }
        prev = s.p.map(q => [q.x, q.y]); result = s.end;
      }
      ended = true; lost = false; box.classList.remove("live"); box.classList.add("end");
      const w = d2.win;
      showOver(w === me ? t('ar.youWin') : w === -1 ? t('ar.draw') : me < 0 ? t('ar.wins', { n: D.nm(w ? d2.b : d2.a) }) : t('ar.youLose'), E.why === 'left' ? t('ar.w.left') : E.why === 'void' ? t('ar.w.void') : E.why === 'time' ? t('tr.time') : '', t('tr.score', { a: sc(d2, 0), b: sc(d2, 1) }), w === me ? 'win' : w === -1 ? 'tie' : me < 0 ? 'spec' : 'lose');
      draw(); hud();
      ssPut(store(d2.id), null);
    };
    return {
      keep: true,
      update: d2 => { if (d2.st === 'done') finalize(d2); },
      final: d2 => finalize(d2),
      destroy() {
        alive = false; cancelAnimationFrame(raf); ro.disconnect();
        document.removeEventListener('keydown', onKey); document.removeEventListener('keyup', onUp);
        if (off) off();
      }
    };
  };

  MV.register({
    id: 'trails', cat: 'duel', icon: 'trails', col: ['#3ad8ff', '#ff8a3d'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 25% 75%, #9ff0ff, transparent 45%), linear-gradient(160deg, #0b1d5c, #8f2f6b)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="12" y="12" width="96" height="96" rx="16" fill="#070818" opacity=".7"/><path d="M22 86h30V46h26v22" fill="none" stroke="#3ad8ff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 86h30V46h26v22" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><circle cx="78" cy="68" r="6" fill="#fff"/><path d="M98 30H70v-6" fill="none" stroke="#ff8a3d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M98 30H70v-6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="70" cy="24" r="6" fill="#fff"/></svg>`,
    tag: () => `<span>${t('tr.tag')}</span>`,
    sideTag: (d, k) => d.st === 'done' && d.pub && d.pub.as != null ? `<span class="num">${t('tr.pts', { n: sc(d, k === 'a' ? 0 : 1) })}</span>` : '',
    recTag: d => d.pub && d.pub.as != null ? `${d.pub.as} : ${d.pub.bs}` : '',
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, now: () => Date.now() });
      v.final(d);
      await D.sleep(1800);
      v.destroy();
    }
  });
  const G = MV.games.trails; G.mount = o => D.mount(o, G);
})();
