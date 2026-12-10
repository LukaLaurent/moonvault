MV.register({
  id: 'plinko', icon: 'plinko', col: ['#ff6fcf', '#8c6bff'], edge: '1%', max: '100,000×',
  bg: 'radial-gradient(circle at 50% 15%, #ffb3ec, transparent 55%), linear-gradient(160deg, #e04bb8, #5b3fe0)',
  art: () => { let p = ''; for (let r = 0; r < 6; r++) for (let k = 0; k <= r + 2; k++) p += `<circle cx="${60 + (k - (r + 2) / 2) * 14}" cy="${18 + r * 14}" r="2.8" fill="#fff" fill-opacity=".85"/>`; const cols = ['#ff4d6d', '#ff8a3d', '#ffcb52', '#2ef2a6', '#ffcb52', '#ff8a3d', '#ff4d6d']; return `<svg viewBox="0 0 120 120">${p}${cols.map((c, i) => `<rect x="${12 + i * 14}" y="100" width="12" height="10" rx="3" fill="${c}"/>`).join('')}<circle cx="67" cy="46" r="5.5" fill="#ffcb52" stroke="#fff" stroke-width="2"/></svg>`; },
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
    const ROWS = [8, 10, 12, 14, 16, 20, 24, 28, 32], st = s.plinko = s.plinko || { rows: 16, risk: 1 };
    if (!ROWS.includes(st.rows)) st.rows = 16;
    stage.innerHTML = `<div class="p-wrap"><canvas></canvas><div class="p-last"></div></div>`;
    const cv = $('canvas', stage), last = $('.p-last', stage);
    let balls = [], flash = {}, bucketHit = {}, raf, geo;
    const bp = UI.betPanel(panel, { game: 'plinko', auto: true, multi: true, onBet: amt => drop(amt) });
    bp.extra.innerHTML = UI.field(t('plinko.risk'), `<div class="seg pRisk">${[0, 1, 2].map(r => `<button data-r="${r}" class="${st.risk === r ? 'on' : ''}">${t('plinko.r' + r)}</button>`).join('')}</div>`) + UI.field(t('plinko.rows'), `<select class="sel pRows">${ROWS.map(n => `<option ${n === st.rows ? 'selected' : ''}>${n}</option>`).join('')}</select>`);
    const table = () => MM.PLINKO[st.rows][st.risk];
    const bucketCol = (i, n) => { const d = Math.abs(i - n / 2) / (n / 2); const h = 50 - d * 52, l = 55 - d * 4; return `hsl(${h} 95% ${l}%)`; };
    const layout = () => {
      const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      const rows = st.rows, top = 30, bh = 34, avail = h - top - bh - 24;
      const gap = Math.min((w - 40) / (rows + 2), avail / rows), gx = Math.min((w - 40) / (rows + 2), gap * 1.7);
      geo = { pc: document.documentElement.dataset.theme === 'light' ? 'rgba(60,66,120,.55)' : 'rgba(225,228,255,.85)', w, h, dpr, rows, gap, gx, top, cx: w / 2, peg: Math.max(2.4, gap * 0.13), ball: Math.max(5, gap * 0.28), by: top + rows * gap + 6, bh };
    };
    const pegPos = (r, k) => ({ x: geo.cx + (k - (r + 2) / 2) * geo.gx, y: geo.top + r * geo.gap });
    const bucketX = i => geo.cx + (i - st.rows / 2) * geo.gx;
    const syncLocks = () => { const busy = balls.length > 0; UI.$$('.pRisk button', panel).forEach(b => b.disabled = busy || bp.auto()); $('.pRows', panel).disabled = busy || bp.auto(); };
    async function drop(amt) {
      const R = await MV.B.play('plinko', amt, { rows: st.rows, risk: st.risk }); if (!R) return null;
      MV.audio.play('bet');
      return new Promise(res => { balls.push({ R, path: R.out.path, rows: R.out.rows, risk: R.out.risk, t: 0, res, k: 0, jit: (MV.rnd() - .5) * 0.3 }); syncLocks(); });
    }
    const pos = b => {
      const seg = Math.floor(b.t), f = b.t - seg;
      let k = 0; for (let i = 0; i < Math.min(seg, b.rows); i++) k += b.path[i];
      const kp = seg >= 1 ? k - b.path[Math.min(seg, b.rows) - 1] : 0;
      const from = seg === 0 ? { x: geo.cx, y: geo.top - geo.gap * 0.9 } : pegPos(seg - 1, kp + 1);
      const to = seg >= b.rows ? { x: bucketX(k), y: geo.by + 4 } : seg === 0 ? pegPos(0, 1) : pegPos(seg, k + 1);
      const x = from.x + (to.x - from.x) * f;
      const y = from.y + (to.y - from.y) * f - (seg === 0 ? 0 : Math.sin(f * Math.PI) * geo.gap * 0.55);
      return { x, y: y - geo.ball * 0.6 };
    };
    const land = b => {
      const idx = b.path.reduce((a, c) => a + c, 0), tb = MM.PLINKO[b.rows][b.risk], m = tb[idx];
      const row = b.R.row; b.R.done();
      bucketHit[idx] = performance.now();
      MV.audio.play(m >= 1 ? (m >= 5 ? 'win' : 'coin') : 'tick');
      if (m >= 20) UI.celebrate(row, cv); else if (row.p > 0) UI.fly('+' + MV.fmt(row.p), 'pos');
      const el = UI.h(`<span class="num" style="background:${bucketCol(idx, b.rows)}">${m}×</span>`);
      last.prepend(el); while (last.children.length > 6) last.lastElementChild.remove();
      b.res({ win: m >= 1, profit: row.p });
    };
    let prev = performance.now();
    const draw = now => {
      const dt = Math.min(50, now - prev); prev = now;
      if (!geo || geo.w !== cv.clientWidth || geo.h !== cv.clientHeight || geo.rows !== st.rows) layout();
      const x = cv.getContext('2d'); x.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0); x.clearRect(0, 0, geo.w, geo.h);
      for (let r = 0; r < st.rows; r++) for (let k = 0; k < r + 3; k++) {
        const p = pegPos(r, k), fl = flash[r + ':' + k], a = fl ? Math.max(0, 1 - (now - fl) / 300) : 0;
        if (a > 0) { x.fillStyle = `rgba(255,255,255,${a * 0.35})`; x.beginPath(); x.arc(p.x, p.y, geo.peg * 3, 0, 7); x.fill(); }
        x.fillStyle = a > 0 ? '#ffcb52' : geo.pc; x.beginPath(); x.arc(p.x, p.y, geo.peg, 0, 7); x.fill();
      }
      const tb = table();
      x.font = `800 ${Math.max(9, Math.min(13, geo.gap * 0.33))}px Bahnschrift, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
      tb.forEach((m, i) => {
        const bx = bucketX(i), hit = bucketHit[i], k = hit ? Math.max(0, 1 - (now - hit) / 350) : 0, bw = geo.gx - (geo.gx > 20 ? 4 : 2), by = geo.by + Math.sin(k * Math.PI) * 8;
        x.fillStyle = bucketCol(i, st.rows); x.shadowColor = x.fillStyle; x.shadowBlur = k * 20;
        x.beginPath(); x.roundRect(bx - bw / 2, by, bw, geo.bh - 6, 6); x.fill(); x.shadowBlur = 0;
        x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(bx - bw / 2 + 2, by + geo.bh - 10, bw - 4, 3);
        const lb = m >= 1000 ? Math.round(m / 100) / 10 + 'K' : m >= 100 ? Math.round(m) : String(m), cy = by + (geo.bh - 6) / 2 + 1, base = Math.max(9, Math.min(13, geo.gx * 0.33));
        x.font = `800 ${base}px Bahnschrift, sans-serif`; x.fillStyle = '#1a1030';
        const tw = x.measureText(lb).width;
        if (tw <= bw - 3) x.fillText(lb, bx, cy);
        else if (bw - 3 >= base * 0.75) { x.font = `800 ${Math.max(7, Math.min(base, (bw - 3) * base / tw))}px Bahnschrift, sans-serif`; if (x.measureText(lb).width <= bw - 2) x.fillText(lb, bx, cy); else { const f = Math.min(base, (geo.bh - 12) * base / tw, bw - 2); x.font = `800 ${f}px Bahnschrift, sans-serif`; x.save(); x.translate(bx, cy); x.rotate(-Math.PI / 2); x.fillText(lb, 0, 0); x.restore(); } }
        else { const f = Math.min(base, (geo.bh - 12) * base / tw, bw - 1); x.font = `800 ${f}px Bahnschrift, sans-serif`; x.save(); x.translate(bx, cy); x.rotate(-Math.PI / 2); x.fillText(lb, 0, 0); x.restore(); }
      });
      const spd = (s.opt.fast ? 0.0125 : 0.0068) * dt;
      balls.forEach(b => {
        const before = Math.floor(b.t); b.t += spd * (1 + b.t * 0.03);
        const after = Math.floor(b.t);
        if (after > before && after <= b.rows && after >= 1) { let k = 0; for (let i = 0; i < after - 1; i++) k += b.path[i]; flash[(after - 1) + ':' + (k + 1)] = now; if (MV.rnd() < 0.5) MV.audio.play('peg'); }
        if (b.t >= b.rows + 1 && !b.done) { b.done = true; land(b); }
        if (b.rows !== st.rows) return;
        const p = pos(b);
        const g = x.createRadialGradient(p.x - geo.ball * .3, p.y - geo.ball * .3, 1, p.x, p.y, geo.ball);
        g.addColorStop(0, '#fff6d6'); g.addColorStop(1, '#ffb648');
        x.fillStyle = g; x.shadowColor = '#ffcb52'; x.shadowBlur = 12; x.beginPath(); x.arc(p.x, p.y, geo.ball, 0, 7); x.fill(); x.shadowBlur = 0;
      });
      const had = balls.length; balls = balls.filter(b => !b.done); if (had && !balls.length) syncLocks();
      raf = requestAnimationFrame(draw);
    };
    panel.addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (!r || r.disabled) return; st.risk = +r.dataset.r; UI.$$('.pRisk button', panel).forEach(x => x.classList.toggle('on', x === r)); MV.persist(); MV.audio.play('click'); });
    $('.pRows', panel).addEventListener('change', e => { st.rows = +e.target.value; MV.persist(); layout(); });
    bp.btn.addEventListener('click', () => setTimeout(syncLocks, 0));
    raf = requestAnimationFrame(draw);
    return { destroy() { cancelAnimationFrame(raf); balls.forEach(b => { if (!b.done) { b.done = true; land(b); } }); bp.destroy(); } };
  }
});
