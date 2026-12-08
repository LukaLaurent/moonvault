(() => {
  const UI = MV.UI, $ = UI.$, t = MV.t;
  Object.assign(MV.L.en, {
    'vb.k': 'Message from the vault', 'vb.t': 'The moon takes its coins back',
    'vb.d': 'You beat a Neon Trails bot that was far too easy and won {w} MoonCoins. Well played! The bot is fixed now, so the winnings return to the vault.',
    'vb.bal': 'Your balance', 'vb.back': 'Returned to the vault', 'vb.keep': 'You keep', 'vb.ok': 'Back to the casino'
  });
  Object.assign(MV.L.fr, {
    'vb.k': 'Message du coffre', 'vb.t': 'La lune reprend ses pièces',
    'vb.d': 'Vous avez battu un bot de Neon Trails beaucoup trop facile et gagné {w} MoonCoins. Bien joué ! Le bot est corrigé, les gains retournent donc au coffre.',
    'vb.bal': 'Votre solde', 'vb.back': 'Rendu au coffre', 'vb.keep': 'Vous gardez', 'vb.ok': 'Retour au casino'
  });
  const bolts = Array.from({ length: 12 }, (_, i) => `<circle cx="${(160 + Math.cos(i * Math.PI / 6) * 129).toFixed(1)}" cy="${(160 + Math.sin(i * Math.PI / 6) * 129).toFixed(1)}" r="5" fill="#6d5fc4" stroke="#1a1440" stroke-width="2"/>`).join('');
  const spokes = [0, 60, 120].map(a => `<rect x="152" y="98" width="16" height="124" rx="8" fill="url(#vbg)" transform="rotate(${a} 160 160)"/>`).join('');
  const art = `<svg class="vb-svg" viewBox="0 0 320 320" aria-hidden="true">
    <defs>
      <radialGradient id="vbm" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="#ffd76a"/><stop offset="1" stop-color="#e08510"/></radialGradient>
      <linearGradient id="vbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#ffcb52"/><stop offset="1" stop-color="#c9780f"/></linearGradient>
      <linearGradient id="vbs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a4cb0"/><stop offset="1" stop-color="#241b57"/></linearGradient>
      <radialGradient id="vbh"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffb52e"/><stop offset=".75" stop-color="#4a1f6e"/><stop offset="1" stop-color="#100a2c"/></radialGradient>
      <clipPath id="vbc"><circle cx="160" cy="160" r="112"/></clipPath>
    </defs>
    <circle cx="160" cy="160" r="146" fill="url(#vbs)" stroke="#8c6bff" stroke-width="3"/>${bolts}
    <circle cx="160" cy="160" r="114" fill="url(#vbh)"/>
    <g clip-path="url(#vbc)">
      <g class="vb-door l"><path d="M160 46a114 114 0 0 0 0 228z" fill="url(#vbm)"/><circle cx="112" cy="118" r="17" fill="#d9921f" opacity=".5"/><circle cx="84" cy="178" r="11" fill="#d9921f" opacity=".5"/><circle cx="128" cy="226" r="14" fill="#d9921f" opacity=".45"/></g>
      <g class="vb-door r"><path d="M160 46a114 114 0 0 1 0 228z" fill="url(#vbm)"/><circle cx="214" cy="104" r="12" fill="#d9921f" opacity=".45"/><circle cx="232" cy="182" r="18" fill="#c9780f" opacity=".45"/><circle cx="190" cy="238" r="9" fill="#c9780f" opacity=".5"/></g>
    </g>
    <circle cx="160" cy="160" r="114" fill="none" stroke="url(#vbg)" stroke-width="6"/>
    <g class="vb-wheel">${spokes}<circle cx="160" cy="160" r="46" fill="none" stroke="url(#vbg)" stroke-width="13"/><circle cx="160" cy="160" r="19" fill="#3a2168" stroke="url(#vbg)" stroke-width="6"/></g>
  </svg>`;
  let open = false;
  UI.vaultBack = n => {
    if (open || !n) return;
    open = true;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = UI.h(`<div class="vb" role="dialog" aria-modal="true" aria-label="${t('vb.t')}"><div class="vb-sky"></div><canvas></canvas><div class="vb-in">
      <div class="vb-art"><i class="vb-glow"></i>${art}</div>
      <div class="vb-cnt"><small>${t('vb.bal')}</small><div class="vb-num num">${MV.coinSvg()}<span>${MV.fmt(n.from)}</span></div></div>
      <div class="vb-card"><span class="vb-k"><img src="assets/nova-icon.svg" alt="">${t('vb.k')}</span><h2>${t('vb.t')}</h2><p>${t('vb.d', { w: `<b class="num">${MV.fmt(n.won)}</b>` })}</p>
        <div class="vb-rows"><div><small>${t('vb.back')}</small><b class="num vb-neg">-${MV.fmt(n.took)}</b></div><div><small>${t('vb.keep')}</small><b class="num vb-pos">${MV.fmt(n.to)}</b></div></div>
        <button class="btn gold big vb-ok">${t('vb.ok')}</button></div>
    </div></div>`);
    document.body.appendChild(el);
    const cv = $('canvas', el), cx = cv.getContext('2d'), num = $('.vb-num span', el), box = $('.vb-num', el), svg = $('.vb-svg', el), ok = $('.vb-ok', el);
    let W = 0, H = 0, raf = 0, last = 0, tick = 0, owed = 0;
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); };
    size(); addEventListener('resize', size);
    const P = [], OPEN = 1300, END = 6300, CLOSE = 7200;
    const coin = () => {
      const a = box.getBoundingClientRect(), b = svg.getBoundingClientRect(), x = a.left + a.width * (0.1 + Math.random() * 0.8), y = a.top + a.height / 2, tx = b.left + b.width / 2, ty = b.top + b.height / 2, sd = Math.random() < 0.5 ? -1 : 1;
      P.push({ x, y, tx, ty, c1x: x + sd * (60 + Math.random() * Math.min(340, W * 0.35)), c1y: y - 40 + Math.random() * 120, c2x: tx + sd * (120 + Math.random() * 120), c2y: ty - 130 + Math.random() * 200, k: 0, v: 0.62 + Math.random() * 0.4, s: 7 + Math.random() * 7, r: Math.random() * 6, w: 6 + Math.random() * 7 });
    };
    const draw = dt => {
      cx.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.k += dt * p.v; p.r += dt * p.w;
        if (p.k >= 1) { P.splice(i, 1); svg.classList.remove('hit'); continue; }
        const k = p.k * p.k * (3 - 2 * p.k), u = 1 - k, q = f => u * u * u * p[f] + 3 * u * u * k * p['c1' + f] + 3 * u * k * k * p['c2' + f] + k * k * k * p['t' + f];
        const x = q('x'), y = q('y'), s = p.s * (1 - 0.55 * k), fx = Math.max(0.15, Math.abs(Math.cos(p.r)));
        cx.globalAlpha = Math.min(1, p.k * 8);
        cx.shadowColor = '#ffb52e'; cx.shadowBlur = 8;
        cx.fillStyle = '#ffcb52'; cx.beginPath(); cx.ellipse(x, y, s * fx, s, 0, 0, 7); cx.fill();
        cx.shadowBlur = 0; cx.fillStyle = '#d98a14'; cx.beginPath(); cx.ellipse(x, y, s * 0.68 * fx, s * 0.68, 0, 0, 7); cx.fill();
        cx.fillStyle = '#ffe9a6'; cx.beginPath(); cx.ellipse(x - s * 0.12 * fx, y - s * 0.12, s * 0.5 * fx, s * 0.5, 0, 0, 7); cx.fill();
      }
      cx.globalAlpha = 1;
    };
    const finish = () => {
      el.classList.remove('open'); el.classList.add('shut', 'told'); num.textContent = MV.fmt(n.to); ok.focus({ preventScroll: true });
    };
    const t0 = performance.now(); let opened = false, shut = false, told = false;
    const step = now => {
      if (!el.isConnected) return;
      const T = now - t0, dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      if (!opened && T > OPEN - 700) { opened = true; el.classList.add('open'); MV.audio.play('rise'); }
      if (T > OPEN && T < END) {
        const k = (T - OPEN) / (END - OPEN), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        num.textContent = MV.fmt(Math.round(n.from + (n.to - n.from) * e));
        owed += dt * (T < END - 900 ? 70 : 0); while (owed >= 1) { owed--; coin(); }
        if (now - tick > 90) { tick = now; MV.audio.play('tick'); }
      }
      if (T >= END) num.textContent = MV.fmt(n.to);
      if (!shut && T > END + 250) { shut = true; el.classList.remove('open'); el.classList.add('shut'); setTimeout(() => { if (el.isConnected) MV.audio.play('boom'); }, 420); }
      draw(dt);
      if (!told && T > CLOSE) { told = true; finish(); }
      if (T < CLOSE + 800) raf = requestAnimationFrame(step); else cx.clearRect(0, 0, W, H);
    };
    if (calm) finish(); else raf = requestAnimationFrame(step);
    const hold = e => { if (e.key === 'Tab' || e.key === 'Escape') e.preventDefault(); };
    addEventListener('keydown', hold, true);
    ok.addEventListener('click', () => {
      MV.audio.play('click');
      if (!n.demo) { MV.Net.rpc('mv_seen'); MV.B.sync(); }
      removeEventListener('resize', size); removeEventListener('keydown', hold, true); cancelAnimationFrame(raf);
      el.classList.add('out'); setTimeout(() => { el.remove(); open = false; }, 450);
    });
    if (!n.demo) MV.B.sync();
  };
})();
