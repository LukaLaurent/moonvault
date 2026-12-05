(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel, M = MM;
  const SC = ['#3ad8ff', '#ff8a3d'];
  const P0 = 12, ST = 19;
  const geo = l => { if (l < 20) { const r = Math.floor(l / 4), c = l % 4; return [P0 + c * ST, P0 + r * ST, P0 + (c + 1) * ST, P0 + r * ST]; } const k = l - 20, r = Math.floor(k / 5), c = k % 5; return [P0 + c * ST, P0 + r * ST, P0 + c * ST, P0 + (r + 1) * ST]; };
  const svg = () => {
    let h = '<svg class="bx-svg" viewBox="0 0 100 100">';
    for (let b = 0; b < 16; b++) { const r = Math.floor(b / 4), c = b % 4; h += `<g class="bx-b" data-b="${b}"><rect x="${P0 + c * ST + 1.6}" y="${P0 + r * ST + 1.6}" width="${ST - 3.2}" height="${ST - 3.2}" rx="2.5"/><path d="M${P0 + c * ST + ST / 2} ${P0 + r * ST + 5.2}l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"/></g>`; }
    for (let l = 0; l < 40; l++) { const g = geo(l); h += `<g class="bx-l" data-l="${l}" role="button" tabindex="0" aria-label="${t('bx.line', { n: l + 1 })}"><line class="h" x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}"/><line class="v" x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}"/></g>`; }
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) h += `<circle class="bx-d" cx="${P0 + c * ST}" cy="${P0 + r * ST}" r="1.9"/>`;
    return h + '</svg>';
  };
  const cnt = (P, i) => (P.b || []).filter(v => v === i).length;

  const mk = (sh, d, ctx) => {
    const me = ctx.side === 'a' ? 0 : ctx.side === 'b' ? 1 : -1;
    sh.innerHTML = `<div class="bx" style="--c0:${SC[0]};--c1:${SC[1]}">
      <div class="md-turn"><b class="md-say"></b><small class="mut md-sub"></small></div>
      <div class="bx-score"><span class="bx-s s0"><i></i><span class="bx-n"></span><b class="num">0</b></span><span class="bx-s s1"><b class="num">0</b><span class="bx-n"></span><i></i></span></div>
      <div class="bx-board">${svg()}</div>
      <div class="rps-timer md-timer"><div class="c-bar"><i></i></div></div>
    </div>`;
    const box = $('.bx', sh), say = $('.md-say', sh), sub = $('.md-sub', sh), bar = $('.md-timer i', sh), board = $('.bx-svg', sh);
    const ls = $$('.bx-l', sh), bs = $$('.bx-b', sh), sc = $$('.bx-s b', sh);
    let cur = d, pending = false, done = false, prev = null;
    const nm = k => k === me ? t('you') : D.nm(k ? cur.b : cur.a);
    $$('.bx-n', sh).forEach((el, i) => { el.textContent = nm(i); });
    $$('.bx-s', sh).forEach((el, i) => el.classList.toggle('me', i === me));
    const paint = (d2, final) => {
      cur = d2; const P = d2.pub || {}, L = P.l || [], B = P.b || [];
      let drew = false, got = false;
      ls.forEach((el, i) => {
        const v = L[i] == null ? -1 : L[i];
        el.setAttribute('class', 'bx-l' + (v >= 0 ? ' on s' + v : '') + (i === P.last && d2.st === 'live' ? ' last' : ''));
        if (prev && v >= 0 && prev.l[i] < 0 && !final) drew = true;
      });
      bs.forEach((el, i) => {
        const v = B[i] == null ? -1 : B[i];
        el.setAttribute('class', 'bx-b' + (v >= 0 ? ' on s' + v : '') + (prev && v >= 0 && prev.b[i] < 0 && !final ? ' fresh' : ''));
        if (prev && v >= 0 && prev.b[i] < 0 && !final) got = true;
      });
      if (got) MV.audio.play('coin'); else if (drew) MV.audio.play('tick');
      prev = { l: L.slice(), b: B.slice() };
      sc[0].textContent = cnt(P, 0); sc[1].textContent = cnt(P, 1);
      box.classList.toggle('over', d2.st === 'done');
      if (d2.st === 'done') {
        if (!done && !final) MV.audio.play(d2.win === me ? 'win' : me >= 0 && d2.win !== -1 ? 'lose' : 'coin');
        done = true;
        say.textContent = d2.win === -1 ? t('bx.draw') : d2.win === me ? t('bx.youWin') : t('bx.wins', { n: nm(d2.win) });
        sub.textContent = t('bx.final', { a: cnt(P, 0), b: cnt(P, 1) });
        box.style.setProperty('--sc', d2.win === -1 ? '#c99a3b' : SC[d2.win]);
      } else if (d2.st === 'live') {
        const again = got && P.tn != null && B[0] != null;
        say.textContent = P.tn === me ? (again ? t('bx.again') : t('bx.yourTurn')) : t('bx.turn', { n: nm(P.tn) });
        sub.textContent = t('bx.sub');
        box.style.setProperty('--sc', SC[P.tn]);
      }
      const live = d2.st === 'live' && P.tn === me && !pending && !done;
      board.classList.toggle('live', live);
      box.style.setProperty('--hc', SC[Math.max(0, me)]);
    };
    const act = async el => {
      const l = +el.dataset.l, P = cur.pub || {};
      if (pending || done || cur.st !== 'live' || P.tn !== me || (P.l || [])[l] >= 0) return;
      pending = true; board.classList.remove('live'); el.classList.add('aimed');
      const ok = await ctx.pick(l);
      pending = false; el.classList.remove('aimed');
      if (sh.isConnected) paint(cur);
      if (!ok) MV.audio.play('err');
    };
    board.addEventListener('click', e => { const el = e.target.closest('[data-l]'); if (el) act(el); });
    board.addEventListener('keydown', e => { if (e.key !== 'Enter' && e.key !== ' ') return; const el = e.target.closest('[data-l]'); if (el) { e.preventDefault(); act(el); } });
    const iv = setInterval(() => {
      if (!sh.isConnected) return;
      const P = cur.pub || {}, left = cur.until ? Math.max(0, cur.until - ctx.now()) : 0, bot = P.tn === 1 ? cur.b && cur.b.bot : cur.a && cur.a.bot;
      bar.style.width = (cur.st === 'live' && !bot ? Math.min(100, left / 10000 * 100) : 0) + '%';
      bar.parentElement.parentElement.classList.toggle('hot', cur.st === 'live' && P.tn === me && left < 3500);
    }, 100);
    paint(d, d.st === 'done');
    return { keep: true, update: d2 => paint(d2), final: d2 => paint(d2, true), destroy() { clearInterval(iv); } };
  };

  MV.register({
    id: 'boxes', cat: 'duel', icon: 'boxes', col: ['#3ad8ff', '#ff8a3d'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 30% 20%, #9ff0ff, transparent 45%), linear-gradient(160deg, #1666c9, #c2541f)',
    art: () => { let h = '<svg viewBox="0 0 120 120"><rect x="14" y="14" width="92" height="92" rx="16" fill="#0a0b22" opacity=".5"/>'; const f = { 0: '#3ad8ff', 4: '#ff8a3d', 5: '#3ad8ff', 8: '#ff8a3d' }; for (let b = 0; b < 9; b++) { const r = Math.floor(b / 3), c = b % 3; if (f[b]) h += `<rect x="${30 + c * 22}" y="${30 + r * 22}" width="16" height="16" rx="4" fill="${f[b]}"/>`; } h += '<path d="M27 27h66M27 49h22M27 27v44M49 27v22M71 49h22v22M71 71v22M27 93h44" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".9" fill="none"/>'; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) h += `<circle cx="${27 + c * 22}" cy="${27 + r * 22}" r="3.6" fill="#fff"/>`; return h + '</svg>'; },
    tag: () => `<span>${t('bx.tag')}</span>`,
    recTag: d => d.pub && d.pub.b ? `${cnt(d.pub, 0)} : ${cnt(d.pub, 1)}` : '',
    sideTag: (d, k) => d.pub && d.pub.b && (d.st === 'live' || d.st === 'done') ? t('bx.boxes', { n: cnt(d.pub, k === 'a' ? 0 : 1) }) : '',
    live: (sh, d, ctx) => mk(sh, d, ctx),
    final: (sh, d) => { const v = mk(sh, d, { side: D.side(d), pick: async () => false, now: () => Date.now() }); v.final(d); v.destroy(); },
    async reveal(sh, d, o) {
      let v = o.view && o.view.keep ? o.view : null;
      if (!v) v = mk(sh, d, { side: o.side, pick: async () => false, now: () => Date.now() });
      v.final(d);
      await D.sleep(1600);
      v.destroy();
    }
  });
  const G = MV.games.boxes; G.mount = o => D.mount(o, G);
})();
