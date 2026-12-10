(() => {
  const UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$, E = window.MVE;
  const lang = () => MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US';
  const coins = v => (v / 100).toLocaleString(lang(), { maximumFractionDigits: 0 });
  const KEYS = ['H', 'L', 'G', 'B', 'D', '7', 'W'];
  const sym = k => `<div class="fm-sym">${MV.games.slots.sym[KEYS[k]]}</div>`;
  const rnd = () => Math.floor(Math.random() * KEYS.length);
  const ROWS = 24;

  MV.Pages.free = box => {
    const T = E.FS, tot = T.pays.reduce((a, p) => a + p[1], 0);
    const prizes = T.pays.slice(1).map((p, i) => [i, p]).reverse().map(([i, [v, w]]) => `<li><span class="fm-tri">${sym(i)}${sym(i)}${sym(i)}</span><span class="fm-pv num">${MV.coinSvg()}${coins(v)}</span><span class="mut num">${t('fm.chance', { n: Math.round(tot / w).toLocaleString(lang()) })}</span></li>`).join('');
    box.innerHTML = `<div class="fm-page">
      <h1 class="h1">${t('nav.free')}</h1><p class="sub">${t('fm.sub')}</p>
      <div class="fm-wrap">
        <div class="fm-main">
          <div class="fm-box">
            <div class="fm-head"><span class="fm-logo">Moon<b>Free</b></span><span class="fm-rule">${t('fm.rule')}</span></div>
            <div class="fm-reels">${[0, 1, 2].map(() => '<div class="fm-reel"><div class="fm-strip"></div></div>').join('')}<div class="fm-line"></div></div>
            <div class="fm-res" role="status" aria-live="polite"></div>
          </div>
          <button class="btn gold fm-go">${MV.icon('slots')}${t('fm.spin')}</button>
          <small class="mut fm-key">${t('fm.key')}</small>
        </div>
        <div class="card fm-side">
          <h3>${MV.icon('coin')}${t('fm.prizes')}</h3>
          <ul class="fm-prizes">${prizes}</ul>
          <small class="mut fm-stats"></small>
        </div>
      </div></div>`;
    const reels = $$('.fm-reel', box), strips = $$('.fm-strip', box), go = $('.fm-go', box), out = $('.fm-res', box);
    let busy = false, dead = false, next = 0, cur = [rnd(), rnd(), rnd()];
    const h = () => reels[0].getBoundingClientRect().height / 3;
    const place = (i, k) => { strips[i].style.transition = 'none'; strips[i].style.transform = 'translateY(0)'; strips[i].innerHTML = sym(rnd()) + sym(k) + sym(rnd()); };
    cur.forEach((k, i) => place(i, k));
    const side = () => {
      $('.fm-stats', box).textContent = t('fm.stats', { n: (MV.save.fsN || 0).toLocaleString(lang()), v: coins(MV.save.fsWon || 0) });
      go.disabled = busy;
    };
    const spin = async () => {
      if (busy || dead) return;
      if (Date.now() < next) { UI.toast(t('fm.slow'), '', 'info', 'clock', 1200); return; }
      busy = true; next = Date.now() + T.gap + 150; side();
      MV.audio.play('click'); out.className = 'fm-res'; out.textContent = '';
      $$('.fm-sym.hit', box).forEach(e => e.classList.remove('hit'));
      const r = await MV.B.free();
      if (dead) { if (r && r.done) r.done(); return; }
      if (!r || r.error) { busy = false; side(); if (r && r.error === 'slow') UI.toast(t('fm.slow'), '', 'info', 'clock', 1200); return; }
      const step = h();
      await Promise.all(strips.map((s, i) => new Promise(ok => {
        const html = [sym(rnd()), sym(r.g[i])];
        for (let k = 0; k < ROWS; k++) html.push(sym(rnd()));
        html.push(sym(cur[i]), sym(rnd()));
        s.style.transition = 'none'; s.innerHTML = html.join('');
        s.style.transform = `translateY(${-(ROWS + 1) * step}px)`;
        reels[i].classList.add('blur');
        void s.offsetHeight;
        const ms = 800 + i * 260;
        s.style.transition = `transform ${ms}ms cubic-bezier(.2,.75,.25,1.04)`;
        s.style.transform = 'translateY(0)';
        setTimeout(() => { reels[i].classList.remove('blur'); MV.audio.play('tick'); ok(); }, ms);
      })));
      if (dead) { if (r.done) r.done(); return; }
      cur = r.g.slice(); cur.forEach((k, i) => place(i, k));
      if (r.v) {
        strips.forEach(s => s.children[1].classList.add('hit'));
        out.className = 'fm-res win'; out.innerHTML = `${t('fm.win')} <b class="num">${MV.coinSvg()}${coins(r.v)}</b>`;
        MV.audio.play(r.v >= 10000 ? 'big' : 'coin'); UI.fx.at(out, r.v >= 10000 ? 70 : 24, r.v >= 10000 ? 10 : 5);
        if (r.v >= 25000) UI.fx.rain(60);
      } else { out.className = 'fm-res lose'; out.textContent = t('fm.lose'); }
      if (r.done) r.done();
      UI.renderSide();
      const wait = next - Date.now();
      if (wait > 0) await MV.sleep(wait);
      busy = false; side();
    };
    go.onclick = spin;
    const key = e => { if (e.code === 'Space' && !e.repeat && !/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)) { e.preventDefault(); spin(); } };
    document.addEventListener('keydown', key);
    side();
    const offBal = MV.on('bal', side);
    return { destroy() { dead = true; document.removeEventListener('keydown', key); offBal(); } };
  };

  const rf = () => {
    const s = MV.save, k = 'moonvault.rf.' + MV.mode;
    if (!s || !s.rfAmt || localStorage.getItem(k) || !$('#toasts')) return;
    localStorage.setItem(k, '1');
    UI.toast(t('fm.refund', { v: coins(s.rfAmt) }), '', 'good', 'coin', 9000);
  };
  MV.on('bal', rf);
  setTimeout(rf, 2500);
})();
