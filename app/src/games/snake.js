(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, S = MM.SNK;
  const KEYS = { ArrowUp: 0, KeyW: 0, ArrowRight: 1, KeyD: 1, ArrowDown: 2, KeyS: 2, ArrowLeft: 3, KeyA: 3 };

  const play = (sh, d, ctx) => {
    const goal = ctx.side === 'b' && d.pub.as != null ? +d.pub.as : null;
    sh.innerHTML = `<div class="sn">
      <div class="sn-top"><span class="sn-k">${t('sn.score')} <b class="num sc">0</b></span>${goal != null ? `<span class="sn-goal">${MV.icon('flag')}${t('sn.goal', { n: goal })}</span>` : `<span class="sn-goal mut">${t('sn.first')}</span>`}<span class="num sn-time">60.0</span></div>
      <div class="sn-box"><canvas></canvas><div class="sn-over on"><b class="num">3</b><span>${t('sn.how')}</span></div></div>
      <div class="sn-pad"><button data-sd="0" aria-label="${t('sn.up')}">${MV.icon('chev')}</button><button data-sd="3" aria-label="${t('sn.left')}">${MV.icon('chev')}</button><button data-sd="2" aria-label="${t('sn.down')}">${MV.icon('chev')}</button><button data-sd="1" aria-label="${t('sn.right')}">${MV.icon('chev')}</button></div>
    </div>`;
    const cv = $('canvas', sh), box = $('.sn-box', sh), over = $('.sn-over', sh), scEl = $('.sc', sh), tmEl = $('.sn-time', sh);
    const st = MM.snakeNew(ctx.seed), inputs = [], q = [];
    let prev = st.body.map(b => b.slice()), phase = 'count', tLast = 0, acc = 0, raf = 0, parts = [], ended = false, flash = 0;
    const push = dir => {
      if (phase === 'over') return;
      const last = q.length ? q[q.length - 1] : st.dir;
      if (dir === last || dir === (last + 2) % 4 || q.length >= 2) return;
      q.push(dir);
    };
    const onKey = e => { const k = KEYS[e.code]; if (k == null || !sh.isConnected) return; e.preventDefault(); push(k); };
    document.addEventListener('keydown', onKey);
    let tx = 0, ty = 0;
    box.addEventListener('touchstart', e => { const p = e.touches[0]; tx = p.clientX; ty = p.clientY; }, { passive: true });
    box.addEventListener('touchmove', e => {
      const p = e.touches[0], dx = p.clientX - tx, dy = p.clientY - ty;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      e.preventDefault(); push(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0)); tx = p.clientX; ty = p.clientY;
    }, { passive: false });
    sh.addEventListener('click', e => { const b = e.target.closest('[data-sd]'); if (b) push(+b.dataset.sd); });

    const finish = () => {
      if (ended) return; ended = true; phase = 'over';
      over.className = 'sn-over on end'; over.innerHTML = `<b class="num">${st.score}</b><span>${st.dead ? t('sn.crash') : t('sn.time')}</span><small class="mut">${t('sn.saving')}</small>`;
      MV.audio.play(st.dead ? 'boom' : 'coin');
      setTimeout(() => ctx.done(inputs.slice()), 700);
    };
    const step = () => {
      const dir = q.length ? q.shift() : null;
      if (dir != null) inputs.push([st.tick, dir]);
      prev = st.body.map(b => b.slice());
      const r = MM.snakeStep(st, dir);
      if (r === 'eat') {
        MV.audio.play('gem'); flash = performance.now();
        const h = st.body[0]; for (let i = 0; i < 16; i++) { const a = Math.random() * 7, v = 0.04 + Math.random() * 0.12; parts.push({ x: h[0] + 0.5, y: h[1] + 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 30 + Math.random() * 20 }); }
        scEl.textContent = st.score; scEl.parentElement.classList.remove('pop'); void scEl.offsetWidth; scEl.parentElement.classList.add('pop');
        if (goal != null && st.score === goal + 1) { MV.audio.play('lvl'); $('.sn-goal', sh).classList.add('beat'); }
      }
      if (r === 'dead' || r === 'end' || st.tick >= S.ticks) finish();
    };
    const draw = now => {
      raf = requestAnimationFrame(draw);
      if (phase === 'run') { acc += Math.min(250, now - tLast); while (acc >= S.ms && phase === 'run') { acc -= S.ms; step(); } }
      tLast = now;
      const left = Math.max(0, (S.ticks - st.tick) * S.ms - (phase === 'run' ? acc : 0));
      tmEl.textContent = (left / 1000).toFixed(1);
      tmEl.classList.toggle('hot', left < 10000 && phase === 'run');
      const dpr = devicePixelRatio || 1, w = box.clientWidth, cs = w / S.w, h = cs * S.h;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.height = h + 'px'; }
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      for (let i = 0; i < S.w; i++) for (let j = 0; j < S.h; j++) { x.fillStyle = (i + j) % 2 ? 'rgba(140,150,220,.06)' : 'rgba(140,150,220,.11)'; x.fillRect(i * cs, j * cs, cs, cs); }
      const k = phase === 'run' ? Math.min(1, acc / S.ms) : 1;
      if (st.food) {
        const fx = (st.food[0] + 0.5) * cs, fy = (st.food[1] + 0.5) * cs, pul = 1 + Math.sin(now / 160) * 0.08, r1 = cs * 0.42 * pul, r2 = r1 * 0.45;
        x.save(); x.translate(fx, fy); x.rotate(now / 900); x.shadowColor = '#ffcb52'; x.shadowBlur = 16; x.fillStyle = '#ffcb52'; x.beginPath();
        for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        x.closePath(); x.fill(); x.restore();
      }
      const body = st.body.map((b, i) => { const p = prev[i] || prev[prev.length - 1] || b; const jump = Math.abs(p[0] - b[0]) + Math.abs(p[1] - b[1]) > 1; return jump ? b : [p[0] + (b[0] - p[0]) * k, p[1] + (b[1] - p[1]) * k]; });
      const n = body.length;
      for (let i = n - 1; i >= 0; i--) {
        const b = body[i], c = i / Math.max(1, n - 1), rr = cs * (0.42 - c * 0.12);
        x.fillStyle = st.dead ? `hsl(350 80% ${60 - c * 15}%)` : `hsl(${158 + c * 40} 85% ${58 - c * 12}%)`;
        x.beginPath(); x.arc((b[0] + 0.5) * cs, (b[1] + 0.5) * cs, rr, 0, 7); x.fill();
        if (i > 0) { const a = body[i - 1]; x.strokeStyle = x.fillStyle; x.lineWidth = rr * 2; x.lineCap = 'round'; x.beginPath(); x.moveTo((a[0] + 0.5) * cs, (a[1] + 0.5) * cs); x.lineTo((b[0] + 0.5) * cs, (b[1] + 0.5) * cs); x.stroke(); }
      }
      const hd = body[0], dv = MM.SNK_D[st.dir], hx = (hd[0] + 0.5) * cs, hy = (hd[1] + 0.5) * cs;
      [-1, 1].forEach(sgn => { const ex = hx + dv[0] * cs * 0.15 + -dv[1] * sgn * cs * 0.18, ey = hy + dv[1] * cs * 0.15 + dv[0] * sgn * cs * 0.18; x.fillStyle = '#fff'; x.beginPath(); x.arc(ex, ey, cs * 0.11, 0, 7); x.fill(); x.fillStyle = '#0a0c1a'; x.beginPath(); x.arc(ex + dv[0] * cs * 0.04, ey + dv[1] * cs * 0.04, cs * 0.055, 0, 7); x.fill(); });
      parts = parts.filter(p => p.l > 0); parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.l--; x.globalAlpha = Math.min(1, p.l / 20); x.fillStyle = '#ffcb52'; x.beginPath(); x.arc(p.x * cs, p.y * cs, cs * 0.08, 0, 7); x.fill(); }); x.globalAlpha = 1;
      if (flash && now - flash < 250) { x.fillStyle = `rgba(255,203,82,${0.12 * (1 - (now - flash) / 250)})`; x.fillRect(0, 0, w, h); }
    };
    raf = requestAnimationFrame(draw);
    let cnt = 3;
    MV.audio.play('tick');
    const ci = setInterval(() => {
      cnt--;
      if (cnt > 0) { $('b', over).textContent = cnt; MV.audio.play('tick'); }
      else { clearInterval(ci); over.className = 'sn-over'; phase = 'run'; tLast = performance.now(); acc = 0; MV.audio.play('bet'); }
    }, 750);
    return {
      destroy() {
        clearInterval(ci); cancelAnimationFrame(raf); document.removeEventListener('keydown', onKey);
        if (!ended) { ended = true; ctx.done(inputs.slice()); }
      }
    };
  };

  const scores = (sh, d) => {
    const a = +d.pub.as || 0, b = +d.pub.bs || 0, mx = Math.max(a, b, 1);
    sh.innerHTML = `<div class="sn-res"><div class="sn-r a"><b class="num">0</b><div class="sn-bar"><i></i></div></div><div class="sn-r b"><b class="num">0</b><div class="sn-bar"><i></i></div></div></div>`;
    return { a, b, mx, els: $$('.sn-r', sh) };
  };

  MV.register({
    id: 'snake', cat: 'duel', icon: 'snake', col: ['#2ef2a6', '#ffcb52'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 70% 25%, #fff0a8, transparent 50%), linear-gradient(160deg, #0f9e6b, #1a7ad6)',
    art: () => `<svg viewBox="0 0 120 120"><path d="M18 92c0-14 10-22 24-22h30c9 0 14-6 14-13s-5-13-14-13H50c-9 0-14-6-14-13s5-13 14-13h24" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="18" r="10" fill="#fff"/><circle cx="83" cy="15" r="2.8" fill="#0f6b4a"/><path d="M96 84l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ffcb52"/></svg>`,
    tag: d => d.pub && d.pub.as != null ? `<span class="sn-tag">${MV.icon('flag')}${t('sn.goal', { n: d.pub.as })}</span>` : `<span>${t('sn.tag')}</span>`,
    sideTag: (d, k) => { const v = k === 'a' ? (d.st !== 'play_a' ? d.pub.as : null) : d.st === 'done' ? d.pub.bs : null; return v != null ? `<span class="num">${t('sn.pts', { n: v })}</span>` : ''; },
    waitInfo: d => d.pub.as != null ? `<span>${t('sn.yours', { n: d.pub.as })}</span>` : '',
    recTag: d => d.pub ? `${d.pub.as || 0} : ${d.pub.bs || 0}` : '',
    play,
    final: (sh, d) => { const o = scores(sh, d); o.els[0].querySelector('b').textContent = o.a; o.els[1].querySelector('b').textContent = o.b; o.els[0].querySelector('i').style.width = o.a / o.mx * 100 + '%'; o.els[1].querySelector('i').style.width = o.b / o.mx * 100 + '%'; o.els.forEach((el, i) => el.classList.toggle('w', d.win === i)); },
    async reveal(sh, d, o) {
      const s = scores(sh, d), dur = o.fast ? 700 : 1800, t0 = performance.now();
      await new Promise(res => {
        let last = -1;
        const f = () => {
          if (!sh.isConnected) return res();
          const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3), va = Math.round(s.a * e), vb = Math.round(s.b * e);
          s.els[0].querySelector('b').textContent = va; s.els[1].querySelector('b').textContent = vb;
          s.els[0].querySelector('i').style.width = va / s.mx * 100 + '%'; s.els[1].querySelector('i').style.width = vb / s.mx * 100 + '%';
          if (va + vb !== last) { last = va + vb; MV.audio.play('tick'); }
          k < 1 ? requestAnimationFrame(f) : res();
        };
        f();
      });
      s.els.forEach((el, i) => el.classList.toggle('w', d.win === i));
      await D.sleep(400);
    }
  });
  const G = MV.games.snake; G.mount = o => D.mount(o, G);
})();
