MV.Wheel = (() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, E = window.MVE, P = {};
  const COL = ['#8c6bff', '#3ad8ff', '#ff6fcf', '#2ef2a6', '#ffcb52', '#ff8a5a'];
  const SEG = 360 / E.WH.bets.length, CARD = 132;
  let want = false;
  const W = () => MV.save.wh || null;
  const icon = w => MV.Machines.DEF[w.g].icon[w.b];
  const worth = w => w.a * MM.REELS[w.g].buys[w.b];
  const clock = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s % 60).padStart(2, '0'); };
  P.ready = () => !W() && E.whIn(MV.x()) === 0;
  P.badge = () => !!W() || P.ready();
  setInterval(() => MV.UI.syncWh && MV.UI.syncWh(), 5000);
  MV.on('wheel', () => MV.UI.syncWh && MV.UI.syncWh());
  P.take = g => { const w = W(); if (!want || !w || w.g !== g) return 0; want = false; return 'wheel'; };
  P.strip = g => { const w = W(); return w && w.g === g ? `<button class="bn-play wh-play" data-bonus="wheel">${MV.ReelArt.img(g, icon(w))}<span><small>${t('wh.nav')}</small><b>${t(`mx.${g}.${w.b}`)}</b><i>${t('bn.playFree')} · ${t('bn.at')} ${MV.fmtShort(w.a)}</i></span></button>` : ''; };
  const play = () => {
    const w = W(); if (!w) return;
    want = true;
    if (UI.route === 'g/' + w.g) { const b = $('[data-bonus="wheel"]'); want = false; if (b && !b.disabled) b.click(); } else UI.go('g/' + w.g);
  };
  const card = (g, b) => `<div class="wh-card" style="background:${MV.games[g].bg}">${MV.ReelArt.img(g, MV.Machines.DEF[g].icon[b])}<b>${t(`mx.${g}.${b}`)}</b><small>${t('g.' + g)}</small></div>`;
  const wheelSvg = () => {
    const B = E.WH.bets, r = 150, c = 160;
    const pt = (a, rr) => [c + rr * Math.sin(a * Math.PI / 180), c - rr * Math.cos(a * Math.PI / 180)];
    const segs = B.map((v, i) => {
      const a0 = i * SEG - SEG / 2, a1 = a0 + SEG, [x0, y0] = pt(a0, r), [x1, y1] = pt(a1, r), [tx, ty] = pt(i * SEG, r - 30);
      const col = v >= 11 ? '#ffcb52' : COL[i % 4];
      return `<path d="M${c} ${c}L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}z" fill="${col}" fill-opacity="${v >= 11 ? 1 : .85}" stroke="#14103a" stroke-width="2"/><text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" transform="rotate(${i * SEG} ${tx.toFixed(1)} ${ty.toFixed(1)})" text-anchor="middle" dominant-baseline="middle" font-family="Poppins,sans-serif" font-weight="800" font-size="${v >= 10 ? 17 : 19}" fill="#14103a">${v}</text>`;
    }).join('');
    return `<svg viewBox="0 0 320 320" class="wh-svg"><circle cx="${c}" cy="${c}" r="${r + 6}" fill="#14103a" stroke="#ffcb52" stroke-width="5"/><g class="wh-rot">${segs}</g><circle cx="${c}" cy="${c}" r="34" fill="#14103a" stroke="#ffcb52" stroke-width="4"/></svg>`;
  };

  MV.Pages.wheel = box => {
    const L = E.whList();
    box.innerHTML = `<div class="wh-page">
      <h1 class="h1">${t('wh.nav')}</h1><p class="sub">${t('wh.sub')}</p>
      <div class="wh-wrap">
        <div class="card wh-step"><h3><span class="wh-n">1</span>${t('wh.s1')}</h3>
          <div class="wh-wheel"><div class="wh-pin"></div>${wheelSvg()}<div class="wh-hub">${MV.coinSvg()}<b class="num wh-bet"></b></div></div>
        </div>
        <div class="card wh-step"><h3><span class="wh-n">2</span>${t('wh.s2', { n: L.length })}</h3>
          <div class="wh-roll"><div class="wh-track"></div><div class="wh-mark"></div></div>
          <div class="wh-out" role="status" aria-live="polite"></div>
          <button class="btn gold big wh-go"></button>
          <small class="mut wh-odds">${t('wh.odds', { n: L.length })}</small>
        </div>
      </div></div>`;
    const rot = $('.wh-rot', box), track = $('.wh-track', box), go = $('.wh-go', box), out = $('.wh-out', box), bet = $('.wh-bet', box);
    let busy = false, dead = false, turn = 0, pos = 4;
    const fill = (list, k) => { track.style.transition = 'none'; track.innerHTML = list.map(([g, b]) => card(g, b)).join(''); place(k, false); };
    const place = (k, anim, ms) => {
      pos = k; const w = $(".wh-roll", box).clientWidth, x = w / 2 - (k * CARD + CARD / 2) + (anim ? (Math.random() - .5) * (CARD - 30) : 0);
      track.style.transition = anim ? `transform ${ms}ms cubic-bezier(.12,.7,.18,1)` : 'none';
      track.style.transform = `translateX(${x}px)`;
    };
    const pick = () => L[Math.floor(Math.random() * L.length)];
    const idle = () => { const w = W(); const list = Array.from({ length: 9 }, pick); if (w) list[4] = [w.g, w.b]; fill(list, 4); };
    const side = () => {
      const w = W(), wait = E.whIn(MV.x());
      if (busy) { go.disabled = true; return; }
      if (w) {
        go.disabled = false; go.innerHTML = `${MV.icon('slots')}${t('wh.play')}`;
        bet.textContent = w.a / 100;
        out.innerHTML = `<b>${t(`mx.${w.g}.${w.b}`)}</b><span class="mut">${t('g.' + w.g)} · ${t('bn.at')} ${MV.fmtShort(w.a)} · ${t('wh.worth')} ${MV.coinSvg()}${MV.fmtShort(worth(w))}</span>`;
      } else if (wait > 0) {
        go.disabled = true; go.innerHTML = `${MV.icon('clock')}${t('wh.next', { t: clock(wait) })}`; bet.textContent = '?'; out.innerHTML = `<span class="mut">${t('wh.done')}</span>`;
      } else { go.disabled = false; go.innerHTML = `${MV.icon('wheel')}${t('wh.spin')}`; bet.textContent = '?'; out.innerHTML = `<span class="mut">${t('wh.ready')}</span>`; }
    };
    const spin = async () => {
      busy = true; side(); MV.audio.play('click'); out.innerHTML = '';
      const r = await MV.B.wheel();
      if (dead) return;
      if (!r) { busy = false; side(); return; }
      UI.renderSide();
      const cur = ((turn % 360) + 360) % 360, to = (360 - r.i * SEG) % 360;
      turn += 360 * 5 + ((to - cur + 360) % 360);
      rot.style.transition = 'transform 4.2s cubic-bezier(.15,.75,.2,1)'; rot.style.transform = `rotate(${turn}deg)`;
      const tk = setInterval(() => MV.audio.play('tick'), 160);
      await MV.sleep(4300); clearInterval(tk);
      if (dead) return;
      bet.textContent = r.wh.a / 100; MV.audio.play('coin'); UI.fx.at(bet, 24, 5);
      await MV.sleep(500);
      const list = Array.from({ length: 44 }, pick); list[40] = [r.wh.g, r.wh.b];
      fill(list, 2); void track.offsetWidth;
      place(40, true, 5200);
      const tk2 = setInterval(() => MV.audio.play('tick'), 130);
      await MV.sleep(5300); clearInterval(tk2);
      if (dead) return;
      place(40, false);
      MV.audio.play('big'); UI.fx.rain(50);
      busy = false; side();
    };
    go.onclick = () => { if (busy) return; if (W()) { MV.audio.play('click'); play(); } else if (P.ready()) spin(); };
    rot.style.transform = 'rotate(0deg)';
    idle(); side();
    const w0 = W(); if (w0) { const i = E.WH.bets.indexOf(w0.a / 100); if (i >= 0) { turn = (360 - i * SEG) % 360; rot.style.transform = `rotate(${turn}deg)`; } }
    const tm = setInterval(() => { if (!busy) side(); }, 1000);
    const ro = new ResizeObserver(() => { if (!busy) place(pos, false); });
    ro.observe($('.wh-roll', box));
    const off = MV.on('wheel', () => { if (!busy) { idle(); side(); } });
    return { destroy() { dead = true; clearInterval(tm); ro.disconnect(); off(); } };
  };
  let was = null;
  setInterval(() => { if (!MV.save || !UI.renderSide) return; const b = P.badge(); if (was !== null && b !== was) UI.renderSide(); was = b; }, 15000);
  return P;
})();
