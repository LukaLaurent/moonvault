(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, M = MM, A = M.AR;
  const SC = [['#2ef2a6', '#0fa36f'], ['#ff6fcf', '#b23d93']];
  const KEY = { ArrowUp: 0, KeyW: 0, KeyZ: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3, KeyQ: 3 };
  const store = id => 'moonvault.ar.' + id;
  const ssGet = k => { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } };
  const ssPut = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const lenOf = (d, i) => +(i ? d.pub.bs : d.pub.as) || 0;
  const whyKey = (w, who, me) => w === 'time' ? 'ar.w.time' : w === 'head' ? 'ar.w.head' : w === 'ring' ? 'ar.w.ring' : w === 'left' ? 'ar.w.left' : w === 'void' ? 'ar.w.void' : w === 'both' ? 'ar.w.both' : who === me ? 'ar.w.youCrash' : 'ar.w.crash';

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1, P = d.pub || {};
    const seed = +P.seed || 1, t0 = +P.t0 || 0, bot = P.bot == null ? -1 : +P.bot, human = bot < 0, DL = P.d != null ? +P.d : human ? 2 : 0;
    const touch = matchMedia('(pointer: coarse)').matches;
    sh.innerHTML = `<div class="ar">
      <div class="ar-top"><div class="ar-p a"><i></i><span class="ar-n"></span><b class="num ar-l">${A.len0}</b></div><div class="ar-time num">1:00</div><div class="ar-p b"><b class="num ar-l">${A.len0}</b><span class="ar-n"></span><i></i></div></div>
      <div class="ar-box"><canvas></canvas><div class="ar-over"><b></b><span></span><small></small></div></div>
      <div class="ar-ctl"><span class="mut ar-hint">${t(touch ? 'ar.hintT' : 'ar.hintK')}</span><button class="btn ar-boost" aria-label="${t('ar.boost')}">${MV.icon('bolt')}<span>${t('ar.boost')}</span></button></div>
    </div>`;
    const box = $('.ar', sh), cv = $('canvas', sh), cx = cv.getContext('2d'), over = $('.ar-over', sh), oB = $('b', over), oS = $('span', over), oM = $('small', over);
    const tm = $('.ar-time', sh), ls = $$('.ar-l', sh), bb = $('.ar-boost', sh);
    $$('.ar-n', sh).forEach((el, i) => { el.textContent = i === me ? t('you') : D.nm(i ? d.b : d.a); });
    $$('.ar-p', sh).forEach((el, i) => el.classList.toggle('me', i === me));
    box.style.setProperty('--ca', SC[0][0]); box.style.setProperty('--cb', SC[1][0]);

    const s = M.arNew(seed);
    let prev = s.sn.map(p => p.b.map(c => c.slice())), codes = [[], []], myNext = 0, queue = [], boost = 0, oppAck = 0, sentAt = 0;
    let ended = false, submitted = false, stall0 = 0, lost = false, alive = true, result = null, raf = 0, shake = 0, cw = 0, ch = 0, cell = 0, dpr = 1, lastCd = null;
    const parts = [];
    const saved = me >= 0 && t0 ? ssGet(store(d.id)) : null;
    if (saved && saved.s === seed) { codes = saved.c; myNext = saved.n; }
    const save = () => { if (me >= 0) ssPut(store(d.id), { s: seed, c: codes, n: myNext }); };
    const now = () => ctx.now();
    const due = () => Math.floor((now() - t0) / A.ms);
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

    const planned = () => { let dir = s.sn[me].dir; for (let f = s.f; f < myNext; f++) { const c = codes[me][f] & 7; if (c >= 1 && c <= 4 && c - 1 !== (dir + 2) % 4) dir = c - 1; } return dir; };
    const turn = dir => {
      if (me < 0 || ended || s.sn[me].dead) return;
      const last = queue.length ? queue[queue.length - 1] : planned();
      if (dir === last || dir === (last + 2) % 4 || queue.length >= 3) return;
      queue.push(dir);
    };
    const commit = () => {
      if (me < 0 || ended || !t0) return;
      const dn = due(), upto = Math.min(A.n, dn + DL);
      let added = false;
      while (myNext <= upto) { let c = 0; if (dn >= 0) { const q = queue.shift(); if (q != null) c = q + 1; } if (boost) c |= 8; codes[me][myNext] = c; myNext++; added = true; }
      if (added) save();
      push(added);
    };
    const pop = (x, y, col, n, sp) => { for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = (0.5 + Math.random()) * sp; parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1, col }); } };
    const fx = ev => ev.forEach(e => {
      if (e.t === 'eat') { MV.audio.play(e.k === 3 ? 'rise' : e.k === 2 ? 'coin' : 'tick'); pop(e.x + 0.5, e.y + 0.5, e.k === 3 ? '#3ad8ff' : e.k === 2 ? '#ffcb52' : '#fff4c9', e.k === 1 ? 6 : 14, 0.08); }
      else if (e.t === 'die') { const h = s.sn[e.i].b[0]; MV.audio.play('boom'); pop(h[0] + 0.5, h[1] + 0.5, SC[e.i][0], 34, 0.18); shake = 1; }
      else if (e.t === 'ring') { MV.audio.play('err'); shake = 0.6; }
    });
    const sim = () => {
      let n = 0;
      while (!s.end && s.f <= due() && s.f <= A.n && n < 12) {
        const f = s.f, c = [codes[0][f], codes[1][f]];
        if (bot >= 0) c[bot] = M.arBot(s, bot);
        if (c[0] === undefined || c[1] === undefined) break;
        prev = s.sn.map(p => p.b.map(q => q.slice()));
        M.arStep(s, c); n++;
        if (n < 4) fx(s.ev);
      }
      if (s.end && !ended) { ended = true; end(); }
    };
    const end = () => {
      queue = []; boost = 0; bb.classList.remove('on');
      const e = s.end; result = e;
      showOver(e.win === me ? t('ar.youWin') : e.win === -1 ? t('ar.draw') : me < 0 ? t('ar.wins', { n: D.nm(e.win ? d.b : d.a) }) : t('ar.youLose'), t(whyKey(e.why, e.who, me)), me >= 0 ? t('ar.confirm') : '', e.win === me ? 'win' : e.win === -1 ? 'tie' : 'lose');
      if (me >= 0) send();
    };
    const send = async () => {
      if (submitted || me < 0 || !ctx.score) return;
      submitted = true;
      const j = await ctx.score(M.arEnc(codes[me], Math.min(myNext, A.n + 1)));
      if (!alive) return;
      if (j && j.wait) oM.textContent = t('ar.waitRes');
      if (j && j.error && j.error !== 'gone') oM.textContent = t('ar.failRes');
    };
    const showOver = (b, sp, sm, cls) => { over.className = 'ar-over on ' + (cls || ''); oB.textContent = b; oS.textContent = sp || ''; oM.textContent = sm || ''; };
    const hideOver = () => { over.className = 'ar-over'; };

    const fit = () => {
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      dpr = Math.min(2, devicePixelRatio || 1); cw = r.width; ch = r.width * A.h / A.w; cell = cw / A.w;
      cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); cv.style.height = ch + 'px';
    };
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const star = (x, y, r, rot) => { cx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; cx.lineTo(x + Math.cos(a - Math.PI / 2) * rr, y + Math.sin(a - Math.PI / 2) * rr); } cx.closePath(); };
    const draw = () => {
      if (!cw) fit(); if (!cw) return;
      const T = performance.now() / 1000, c = cell;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx.save();
      if (shake > 0) { cx.translate((Math.random() - 0.5) * 8 * shake, (Math.random() - 0.5) * 8 * shake); shake = Math.max(0, shake - 0.05); }
      cx.fillStyle = '#0a0b22'; cx.fillRect(-10, -10, cw + 20, ch + 20);
      cx.fillStyle = 'rgba(140,150,255,.09)';
      for (let y = 0; y < A.h; y++) for (let x = 0; x < A.w; x++) if ((x + y) % 2 === 0) cx.fillRect(x * c, y * c, c, c);
      const k = s.ring, nxt = A.rings.find(f => f > s.f), warn = nxt && nxt - s.f <= 30 && !s.end;
      if (k) { cx.fillStyle = 'rgba(255,77,109,.22)'; cx.fillRect(0, 0, cw, k * c); cx.fillRect(0, ch - k * c, cw, k * c); cx.fillRect(0, k * c, k * c, ch - 2 * k * c); cx.fillRect(cw - k * c, k * c, k * c, ch - 2 * k * c); }
      if (warn) { const kk = k + 1; cx.strokeStyle = `rgba(255,77,109,${0.35 + 0.35 * Math.sin(T * 12)})`; cx.lineWidth = 2; cx.setLineDash([6, 6]); cx.strokeRect(kk * c, kk * c, cw - 2 * kk * c, ch - 2 * kk * c); cx.setLineDash([]); }
      s.food.forEach(f => {
        const x = (f.x + 0.5) * c, y = (f.y + 0.5) * c;
        if (f.k === 1) { cx.fillStyle = '#fff4c9'; cx.shadowColor = '#ffe9a8'; cx.shadowBlur = 8; cx.beginPath(); cx.arc(x, y, c * 0.2, 0, 7); cx.fill(); }
        else if (f.k === 2) { cx.fillStyle = '#ffcb52'; cx.shadowColor = '#ffcb52'; cx.shadowBlur = 14; star(x, y, c * (0.42 + 0.05 * Math.sin(T * 6)), T); cx.fill(); }
        else { cx.fillStyle = '#3ad8ff'; cx.shadowColor = '#3ad8ff'; cx.shadowBlur = 14; cx.beginPath(); const u = c * 0.42; cx.moveTo(x + u * 0.15, y - u); cx.lineTo(x - u * 0.55, y + u * 0.12); cx.lineTo(x - u * 0.02, y + u * 0.12); cx.lineTo(x - u * 0.2, y + u); cx.lineTo(x + u * 0.55, y - u * 0.15); cx.lineTo(x + u * 0.05, y - u * 0.15); cx.closePath(); cx.fill(); }
        cx.shadowBlur = 0;
      });
      const a = s.end || !t0 ? 1 : MV.clamp((now() - t0) / A.ms - (s.f - 1), 0, 1);
      s.sn.forEach((p, i) => {
        const b = p.b, pb = prev[i] || b, L = b.length; if (!L) return;
        const lp = (u, v) => [u[0] + (v[0] - u[0]) * a, u[1] + (v[1] - u[1]) * a];
        const pts = [lp(pb[0], b[0]), ...b.slice(1, L), lp(pb[pb.length - 1], b[L - 1])].map(q => [(q[0] + 0.5) * c, (q[1] + 0.5) * c]);
        const col = p.dead ? ['#9aa0c4', '#5d6386'] : SC[i], fast = !p.dead && (p.bolt > 0 || (p.boost && M.arLen(p) > A.len0));
        cx.lineCap = 'round'; cx.lineJoin = 'round';
        if (fast) { cx.shadowColor = p.bolt > 0 ? '#3ad8ff' : col[0]; cx.shadowBlur = 16; }
        cx.strokeStyle = col[1]; cx.lineWidth = c * 0.82; cx.beginPath(); pts.forEach((q, j) => j ? cx.lineTo(q[0], q[1]) : cx.moveTo(q[0], q[1])); cx.stroke();
        cx.shadowBlur = 0;
        cx.strokeStyle = col[0]; cx.lineWidth = c * 0.5; cx.stroke();
        const h = pts[0], dv = A.D[p.dir], px = -dv[1], py = dv[0];
        cx.fillStyle = col[0]; cx.beginPath(); cx.arc(h[0], h[1], c * 0.46, 0, 7); cx.fill();
        [-1, 1].forEach(sg => { const ex = h[0] + dv[0] * c * 0.14 + px * sg * c * 0.2, ey = h[1] + dv[1] * c * 0.14 + py * sg * c * 0.2; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ex, ey, c * 0.13, 0, 7); cx.fill(); cx.fillStyle = '#0a0b22'; cx.beginPath(); cx.arc(ex + dv[0] * c * 0.05, ey + dv[1] * c * 0.05, c * 0.065, 0, 7); cx.fill(); });
        if (i === me && !p.dead && !s.end) { cx.strokeStyle = 'rgba(255,255,255,.55)'; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(h[0], h[1], c * (0.7 + 0.1 * Math.sin(T * 5)), 0, 7); cx.stroke(); }
      });
      for (let i = parts.length - 1; i >= 0; i--) { const q = parts[i]; q.x += q.vx; q.y += q.vy; q.vx *= 0.92; q.vy *= 0.92; q.l -= 0.03; if (q.l <= 0) { parts.splice(i, 1); continue; } cx.globalAlpha = q.l; cx.fillStyle = q.col; cx.beginPath(); cx.arc(q.x * c, q.y * c, c * 0.12 * (0.5 + q.l), 0, 7); cx.fill(); }
      cx.globalAlpha = 1;
      cx.restore();
    };
    const hud = () => {
      const left = Math.max(0, A.n - s.f) * A.ms / 1000;
      tm.textContent = `${Math.floor(left / 60)}:${String(Math.ceil(left % 60) === 60 ? 0 : Math.ceil(left % 60)).padStart(2, '0')}`;
      tm.classList.toggle('hot', left <= 10 && !s.end);
      s.sn.forEach((p, i) => { const v = M.arLen(p); if (ls[i].textContent !== String(v)) { ls[i].textContent = v; ls[i].classList.remove('pop'); void ls[i].offsetWidth; ls[i].classList.add('pop'); } });
      $$('.ar-p', sh).forEach((el, i) => el.classList.toggle('dead', s.sn[i].dead));
      bb.disabled = me < 0 || ended || !s.sn[me] || s.sn[me].dead;
    };
    const loop = () => {
      if (!alive) return;
      raf = requestAnimationFrame(loop);
      if (!sh.isConnected) return;
      if (me >= 0 && t0 && !ended && !lost) {
        commit(); sim();
        const dn = due();
        if (!ended && dn < 0) { const k = Math.ceil(-dn * A.ms / 1000); if (k !== lastCd) { lastCd = k; MV.audio.play('tick'); } showOver(String(Math.min(3, k)), t('ar.get'), '', 'cd'); }
        else if (!ended && dn - s.f > 2) {
          if (!stall0) stall0 = performance.now();
          const w = performance.now() - stall0;
          if (w > 700) showOver('', t('ar.lag', { n: D.nm(me ? d.a : d.b) }), '', 'lag');
          if (w > 12000) { lost = true; showOver(t('ar.lost'), t('ar.lostD'), t('ar.confirm'), 'lose'); send(); }
        } else if (!ended) { if (stall0 || over.classList.contains('cd')) { if (lastCd !== 'go' && over.classList.contains('cd')) { lastCd = 'go'; MV.audio.play('bet'); } hideOver(); } stall0 = 0; }
      }
      draw(); hud();
    };

    box.classList.toggle('live', d.st === 'live'); if (d.st === 'done') box.classList.add('end');
    if (me >= 0 && t0 && d.st === 'live') {
      const skip = saved && saved.s === seed;
      if (skip) sim();
      raf = requestAnimationFrame(loop);
    } else if (d.st === 'live') {
      showOver('', t('ar.spec'), t('ar.specD'), 'lag');
      raf = requestAnimationFrame(loop);
    }

    const onKey = e => {
      if (me < 0 || ended || /input|textarea|select/i.test((e.target && e.target.tagName) || '') || !sh.isConnected) return;
      if (KEY[e.code] != null) { e.preventDefault(); if (!e.repeat) turn(KEY[e.code]); }
      else if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); boost = 1; bb.classList.add('on'); }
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

    const finalize = d2 => {
      const E = d2.pub || {}, b0 = E.bot != null ? +E.bot : bot;
      if (E.bb) { cardOnly(d2); return; }
      if (!result) {
        const okA = E.ia || b0 === 0, okB = E.ib || b0 === 1;
        if (!okA || !okB || E.why === 'left' || E.why === 'void') { cardOnly(d2); return; }
        const ca = E.ia ? M.arDec(E.ia, A.n + 1) : null, cb = E.ib ? M.arDec(E.ib, A.n + 1) : null;
        let guard = 0;
        while (!s.end && guard++ < A.n + 5) { const f = s.f; prev = s.sn.map(p => p.b.map(q => q.slice())); M.arStep(s, [ca ? ca[f] : M.arBot(s, 0), cb ? cb[f] : M.arBot(s, 1)]); }
        result = s.end;
      }
      ended = true; lost = false; box.classList.remove("live"); box.classList.add("end");
      const w = d2.win, why = E.why || (result && result.why), who = result ? result.who : -1;
      showOver(w === me ? t('ar.youWin') : w === -1 ? t('ar.draw') : me < 0 ? t('ar.wins', { n: D.nm(w ? d2.b : d2.a) }) : t('ar.youLose'), t(whyKey(why, who, me)), t('ar.final', { a: lenOf(d2, 0), b: lenOf(d2, 1) }), w === me ? 'win' : w === -1 ? 'tie' : me < 0 ? 'spec' : 'lose');
      draw(); hud();
      ssPut(store(d2.id), null);
    };
    const cardOnly = d2 => {
      cancelAnimationFrame(raf); alive = false;
      sh.innerHTML = `<div class="ar-card">${[0, 1].map(i => `<div class="ar-cr ${d2.win === i ? 'w' : ''}" style="--c:${SC[i][0]}"><span>${UI.esc(D.nm(i ? d2.b : d2.a))}</span><b class="num">${lenOf(d2, i)}</b><small class="mut">${t('ar.lenL')}</small></div>`).join('')}</div>`;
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
    id: 'snake', cat: 'duel', icon: 'snake', col: ['#2ef2a6', '#ff6fcf'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 75% 20%, #ffd0f0, transparent 45%), linear-gradient(160deg, #0f9e6b, #6b2fbf)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="12" y="12" width="96" height="96" rx="16" fill="#0a0b22" opacity=".55"/><path d="M24 84h26c8 0 12-5 12-12V52c0-7 4-12 12-12h18" fill="none" stroke="#0fa36f" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 84h26c8 0 12-5 12-12V52c0-7 4-12 12-12h18" fill="none" stroke="#2ef2a6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="92" cy="40" r="8" fill="#2ef2a6"/><path d="M96 98H74c-6 0-10-4-10-10v-2" fill="none" stroke="#b23d93" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M96 98H74c-6 0-10-4-10-10v-2" fill="none" stroke="#ff6fcf" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="84" r="8" fill="#ff6fcf"/><path d="M38 30l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffcb52"/><circle cx="84" cy="66" r="3.5" fill="#fff4c9"/><circle cx="34" cy="62" r="3.5" fill="#fff4c9"/></svg>`,
    tag: () => `<span>${t('ar.tag')}</span>`,
    sideTag: (d, k) => d.st === 'done' && d.pub && d.pub.as != null ? `<span class="num">${t('ar.len', { n: lenOf(d, k === 'a' ? 0 : 1) })}</span>` : '',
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
  const G = MV.games.snake; G.mount = o => D.mount(o, G);
})();
