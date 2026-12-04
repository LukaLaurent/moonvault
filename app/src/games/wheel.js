(() => {
  const col = m => m === 0 ? '#2a2f5c' : m < 1.3 ? '#9aa3d6' : m < 1.6 ? '#2ef2a6' : m < 1.95 ? '#3ad8ff' : m < 2.5 ? '#ffcb52' : m < 3.5 ? '#ff8a3d' : m < 10 ? '#ff6fcf' : '#ff4d6d';
  MV.register({
    id: 'wheel', icon: 'wheel', col: ['#ffcb52', '#e0562b'], edge: '1%', max: '49.5×',
    bg: 'radial-gradient(circle at 50% 30%, #ffe9a8, transparent 55%), linear-gradient(160deg, #f5b02e, #b8325a)',
    art: () => { const cs = ['#2a2f5c', '#2ef2a6', '#2a2f5c', '#3ad8ff', '#2a2f5c', '#ffcb52', '#2a2f5c', '#ff6fcf']; let p = ''; cs.forEach((c, i) => { const a0 = (i * 45 - 90) * Math.PI / 180, a1 = ((i + 1) * 45 - 90) * Math.PI / 180; p += `<path d="M60 64L${60 + 44 * Math.cos(a0)} ${64 + 44 * Math.sin(a0)}A44 44 0 0 1 ${60 + 44 * Math.cos(a1)} ${64 + 44 * Math.sin(a1)}z" fill="${c}" stroke="#fff" stroke-width="2"/>`; }); return `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="50" fill="#fff"/>${p}<circle cx="60" cy="64" r="12" fill="#1a1540" stroke="#ffcb52" stroke-width="4"/><path d="M50 6h20L60 22z" fill="#fff" stroke="#1a1540" stroke-width="3" stroke-linejoin="round"/></svg>`; },
    payouts: () => { const T = MM.WHEEL[30]; return [0, 1, 2].map(r => { const c = {}; T[r].forEach(m => c[m] = (c[m] || 0) + 1); return `<div class="gd-row"><b>${MV.t('plinko.r' + r)}</b>${Object.keys(c).sort((a, b) => b - a).map(m => `<span class="gd-pill" style="--pc:${col(+m)}">${(+m).toFixed(2)}× <i>${c[m]}/30</i></span>`).join('')}</div>`; }).join(''); },
    mount({ panel, stage }) {
      const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save;
      const st = s.wheel = s.wheel || { risk: 1, segs: 30 };
      stage.innerHTML = `<div class="hist-row"></div><div class="w-wrap"><div class="w-box"><canvas></canvas><div class="w-ptr"></div><div class="w-res num"></div></div></div><div class="w-legend"></div>`;
      const cv = $('canvas', stage), res = $('.w-res', stage), leg = $('.w-legend', stage), hist = $('.hist-row', stage);
      let ang = 0, raf, spinning = false, hitIdx = -1, glowT = 0;
      const table = () => MM.WHEEL[st.segs][st.risk];
      const legend = (hit) => {
        const c = {}; table().forEach(m => c[m] = (c[m] || 0) + 1);
        leg.innerHTML = Object.keys(c).map(Number).sort((a, b) => a - b).map(m => `<div class="w-chip ${hit === m ? 'on' : ''}" style="--pc:${col(m)}"><b class="num">${m.toFixed(2)}×</b><span class="num">${(c[m] / st.segs * 100).toFixed(1)}%</span></div>`).join('');
      };
      const draw = () => {
        const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
        if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
        const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 8, T = table(), n = T.length, sa = Math.PI * 2 / n;
        x.beginPath(); x.arc(cx, cy, R + 6, 0, 7); x.fillStyle = '#ffcb52'; x.shadowColor = 'rgba(255,203,82,.5)'; x.shadowBlur = 24; x.fill(); x.shadowBlur = 0;
        x.save(); x.translate(cx, cy); x.rotate(ang);
        T.forEach((m, i) => {
          const a0 = -Math.PI / 2 + i * sa;
          x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R, a0, a0 + sa); x.closePath();
          x.fillStyle = col(m); x.fill(); x.strokeStyle = '#141838'; x.lineWidth = 2; x.stroke();
          if (i === hitIdx && !spinning) { const k = 0.5 + 0.5 * Math.sin((performance.now() - glowT) / 120); x.fillStyle = `rgba(255,255,255,${0.15 + 0.25 * k})`; x.fill(); }
        });
        x.beginPath(); x.arc(0, 0, R * .62, 0, 7); const g = x.createRadialGradient(0, 0, 0, 0, 0, R * .62); g.addColorStop(0, '#2e2470'); g.addColorStop(1, '#141838'); x.fillStyle = g; x.fill();
        x.restore();
        raf = requestAnimationFrame(draw);
      };
      const bp = UI.betPanel(panel, {
        game: 'wheel', auto: true, label: t('wheel.spin'),
        onBet: async amt => {
          const tok = MV.place('wheel', amt); if (!tok) return null;
          spinning = true; syncLock(); MV.audio.play('bet'); res.className = 'w-res num'; legend();
          const T = table(), n = T.length, sa = Math.PI * 2 / n, idx = Math.floor(MV.rnd() * n), m = T[idx];
          const turns = s.opt.fast ? 2 : 5, target = -(idx + 0.15 + MV.rnd() * 0.7) * sa;
          let end = target - Math.PI * 2 * turns; while (end > ang - Math.PI * 2 * turns) end -= Math.PI * 2;
          const a0 = ang, dur = s.opt.fast ? 900 : 3200, t0 = performance.now(); let lastSeg = -1;
          await new Promise(done => { const step = now => { const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 4); ang = a0 + (end - a0) * e; const sg = Math.floor((-ang) / sa); if (sg !== lastSeg) { lastSeg = sg; MV.audio.play('tick'); } k < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); });
          spinning = false; hitIdx = idx; glowT = performance.now();
          const ex = st.risk === 2 && m > 0 ? { wheelTop: 1 } : null;
          const row = MV.settle(tok, Math.floor(amt * m), m, ex);
          res.innerHTML = MV.fmtX(m); res.style.setProperty('--pc', col(m)); res.className = 'w-res num on';
          legend(m); MV.audio.play(m > 1 ? 'win' : m === 1 ? 'click' : 'lose');
          if (m > 1) UI.celebrate(row, res);
          hist.prepend(UI.h(`<span class="pill num" style="background:${col(m)};color:${m ? '#1a1030' : '#fff'}">${m.toFixed(2)}×</span>`)); while (hist.children.length > 12) hist.lastElementChild.remove();
          syncLock();
          return { win: m > 1, profit: row.p };
        }
      });
      bp.extra.innerHTML = UI.field(t('plinko.risk'), `<div class="seg wRisk">${[0, 1, 2].map(r => `<button data-r="${r}" class="${st.risk === r ? 'on' : ''}">${t('plinko.r' + r)}</button>`).join('')}</div>`) + UI.field(t('wheel.segs'), `<select class="sel wSegs">${[10, 20, 30, 40, 50].map(n => `<option ${n === st.segs ? 'selected' : ''}>${n}</option>`).join('')}</select>`);
      const syncLock = () => { $$('.wRisk button', panel).forEach(b => b.disabled = spinning || bp.auto()); $('.wSegs', panel).disabled = spinning || bp.auto(); };
      panel.addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (!r || r.disabled) return; st.risk = +r.dataset.r; $$('.wRisk button', panel).forEach(x => x.classList.toggle('on', x === r)); hitIdx = -1; legend(); MV.persist(); MV.audio.play('click'); });
      $('.wSegs', panel).addEventListener('change', e => { st.segs = +e.target.value; hitIdx = -1; legend(); MV.persist(); });
      legend(); raf = requestAnimationFrame(draw);
      return { destroy() { cancelAnimationFrame(raf); bp.destroy(); } };
    }
  });
})();
