(() => {
  const UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$, E = window.MVE;
  const lang = () => MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US';
  const coins = v => (v / 100).toLocaleString(lang(), { maximumFractionDigits: 0 });
  const left = () => E.tkNow(MV.x());
  MV.scratchLeft = () => left();
  MV.scratchFull = () => left() >= E.TK.max;
  const clock = ms => { const s = Math.ceil(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  MV.Pages.scratch = box => {
    const T = E.TK, tot = T.pays.reduce((a, p) => a + p[1], 0);
    const prizes = T.pays.filter(p => p[0] > 0).slice().reverse().map(([v, w]) => `<li><span class="sc-pv num">${MV.coinSvg()}${coins(v)}</span><span class="mut num">${t('sc.chance', { n: Math.round(tot / w).toLocaleString(lang()) })}</span></li>`).join('');
    box.innerHTML = `<div class="sc-page">
      <h1 class="h1">${t('nav.scratch')}</h1><p class="sub">${t('sc.sub', { m: T.max })}</p>
      <div class="sc-wrap">
        <div class="sc-main">
          <div class="sc-bar card"><div class="sc-stack">${MV.icon('ticket')}<b class="num sc-n"></b></div><span class="mut sc-next"></span></div>
          <div class="sc-ticket">
            <div class="sc-head"><span class="sc-logo">Moon<b>Scratch</b></span><span class="sc-rule">${t('sc.rule')}</span></div>
            <div class="sc-zone"><div class="sc-grid">${Array.from({ length: 9 }, () => '<div class="sc-cell"><span></span></div>').join('')}</div><canvas class="sc-foil" aria-label="${t('sc.hint')}"></canvas></div>
            <div class="sc-res" role="status" aria-live="polite"></div>
          </div>
          <div class="sc-btns"><button class="btn sc-all">${MV.icon('spark')}${t('sc.all')}</button><button class="btn gold sc-new">${MV.icon('ticket')}${t('sc.new')}</button></div>
        </div>
        <div class="card sc-side">
          <h3>${MV.icon('coin')}${t('sc.prizes')}</h3>
          <ul class="sc-prizes">${prizes}</ul>
          <small class="mut sc-stats"></small>
        </div>
      </div></div>`;
    const cv = $('.sc-foil', box), cx = cv.getContext('2d'), zone = $('.sc-zone', box);
    let st = 'fresh', res = null, wait = null, down = false, last = null, moves = 0, dead = false;
    const side = () => {
      const n = left(), nx = E.tkIn(MV.x());
      $('.sc-n', box).textContent = `${n} / ${T.max}`;
      $('.sc-next', box).textContent = n >= T.max ? t('sc.full') : t('sc.next', { t: clock(nx) });
      $('.sc-stats', box).textContent = t('sc.stats', { n: (MV.save.tkN || 0).toLocaleString(lang()), v: coins(MV.save.tkWon || 0) });
      $('.sc-new', box).disabled = st !== 'done' || n < 1;
      $('.sc-all', box).disabled = st === 'done' || (st === 'fresh' && n < 1);
    };
    const foil = () => {
      const r = zone.getBoundingClientRect(), d = devicePixelRatio || 1;
      cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
      cx.setTransform(d, 0, 0, d, 0, 0); cx.globalCompositeOperation = 'source-over';
      const w = r.width, h = r.height, g = cx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#c9cfdc'); g.addColorStop(.45, '#f2f4f8'); g.addColorStop(.55, '#aab2c4'); g.addColorStop(1, '#dfe3ec');
      cx.fillStyle = g; cx.fillRect(0, 0, w, h);
      cx.fillStyle = 'rgba(90,100,130,.18)';
      for (let y = 18; y < h; y += 34) for (let x = (y / 34 % 2) * 22 + 14; x < w; x += 44) { cx.beginPath(); cx.arc(x, y, 7, 0, Math.PI * 2); cx.fill(); cx.fillStyle = 'rgba(201,207,220,1)'; cx.beginPath(); cx.arc(x + 3, y - 2, 6, 0, Math.PI * 2); cx.fill(); cx.fillStyle = 'rgba(90,100,130,.18)'; }
      cx.fillStyle = 'rgba(40,46,70,.55)'; cx.font = `800 ${Math.max(16, Math.min(28, w / 14))}px Poppins, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle';
      cx.fillText(left() < 1 && st === 'fresh' ? t('sc.empty') : t('sc.hint'), w / 2, h / 2);
      cx.globalCompositeOperation = 'destination-out';
      cv.style.opacity = 1; cv.style.pointerEvents = '';
    };
    const fill = () => {
      const cells = $$('.sc-cell', box), win = res.v;
      cells.forEach((c, i) => { const v = res.g[i]; c.classList.remove('hit'); c.dataset.v = v; $('span', c).innerHTML = `${MV.coinSvg()}<b class="num">${coins(v)}</b>`; });
      if (win) cells.filter(c => +c.dataset.v === win).forEach(c => c.classList.add('hit'));
    };
    const clear = () => {
      $$('.sc-cell', box).forEach(c => { c.classList.remove('hit', 'on'); $('span', c).innerHTML = ''; });
      $('.sc-res', box).className = 'sc-res'; $('.sc-res', box).textContent = '';
    };
    const get = () => {
      if (wait) return wait;
      if (left() < 1) { MV.audio.play('err'); return null; }
      st = 'busy'; side();
      wait = MV.B.scratch().then(r => {
        wait = null; if (dead) { if (r && r.done) r.done(); return null; }
        if (!r || r.error) { st = 'fresh'; foil(); side(); if (r && r.error === 'slow') UI.toast(t('sc.slow'), '', 'info', 'clock', 1800); return null; }
        res = r; fill(); st = 'live'; side(); UI.renderSide(); return r;
      });
      return wait;
    };
    const done = () => {
      if (st !== 'live') return;
      st = 'done'; cv.style.opacity = 0; cv.style.pointerEvents = 'none';
      $$('.sc-cell', box).forEach(c => c.classList.add('on'));
      const el = $('.sc-res', box);
      if (res.v) {
        el.className = 'sc-res win'; el.innerHTML = `${t('sc.win')} <b class="num">${MV.coinSvg()}${coins(res.v)}</b>`;
        MV.audio.play(res.v >= 10000 ? 'big' : 'coin'); UI.fx.at(el, res.v >= 10000 ? 70 : 30, res.v >= 10000 ? 10 : 6);
        if (res.v >= 25000) UI.fx.rain(60);
      } else { el.className = 'sc-res lose'; el.textContent = t('sc.lose'); MV.audio.play('tick'); }
      if (res.done) res.done();
      side();
    };
    const ratio = () => {
      const d = cx.getImageData(0, 0, cv.width, cv.height).data; let n = 0, k = 0;
      for (let i = 3; i < d.length; i += 4 * 37) { k++; if (d[i] < 40) n++; }
      return k ? n / k : 0;
    };
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const rub = (a, b) => {
      const w = cv.getBoundingClientRect().width, rad = Math.max(16, w / 16);
      cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.lineWidth = rad * 2;
      cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke();
      cx.beginPath(); cx.arc(b[0], b[1], rad, 0, Math.PI * 2); cx.fill();
      if (++moves % 6 === 0) { MV.audio.play('tick'); if (st === 'live' && ratio() > .55) done(); }
    };
    cv.addEventListener('pointerdown', e => {
      if (st === 'done' || st === 'busy') return;
      if (st === 'fresh' && !get()) return;
      down = true; cv.setPointerCapture(e.pointerId); last = pos(e); rub(last, last);
    });
    cv.addEventListener('pointermove', e => { if (!down) return; const p = pos(e); rub(last, p); last = p; });
    const up = () => { if (!down) return; down = false; if (st === 'live' && ratio() > .55) done(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    $('.sc-all', box).onclick = async () => {
      MV.audio.play('click');
      if (st === 'fresh') { const r = await get(); if (!r) return; }
      else if (st === 'busy') { await wait; }
      done();
    };
    $('.sc-new', box).onclick = () => { if (st !== 'done' || left() < 1) return; MV.audio.play('click'); res = null; st = 'fresh'; clear(); foil(); side(); };
    const ro = new ResizeObserver(() => { if (st === 'fresh') foil(); else if (st === 'live') { foil(); } });
    ro.observe(zone);
    foil(); side();
    const tm = setInterval(() => { side(); if (st === 'fresh' && left() >= 1 && cv.dataset.e === '1') { cv.dataset.e = ''; foil(); } if (left() < 1) cv.dataset.e = '1'; }, 1000);
    const offBal = MV.on('bal', side);
    return { destroy() { dead = true; clearInterval(tm); ro.disconnect(); offBal(); if (res && res.done) res.done(); } };
  };
})();
