MV.CaseUI = (() => {
  const C = {}, t = MV.t;
  C.COL = ['#8e95c7', '#a9b4d0', '#3ad8ff', '#2ef2a6', '#4f8dff', '#8c6bff', '#ff6fcf', '#ffcb52', '#ff8a3d'];
  C.TIER = i => i >= 7 ? 'leg' : i >= 5 ? 'epic' : i >= 3 ? 'rare' : 'com';
  C.CASECOL = { stardust: ['#3ad8ff', '#2a5bd6'], nebula: ['#ff6fcf', '#6a3df0'], nova: ['#ffcb52', '#ff4d6d'] };
  C.name = i => t('it.' + i);
  C.art = (i, k = '') => {
    const c = C.COL[i], id = 'ci' + i + k + Math.floor(Math.random() * 1e6);
    const g = `<defs><radialGradient id="${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></radialGradient></defs>`;
    const f = `url(#${id})`;
    const shapes = [
      `<circle cx="22" cy="30" r="5" fill="${f}"/><circle cx="36" cy="22" r="7" fill="${f}"/><circle cx="40" cy="38" r="4.5" fill="${f}"/><circle cx="27" cy="42" r="3.5" fill="${f}"/>`,
      `<path d="M14 34c0-9 7-16 17-16 9 0 18 5 18 14 0 8-8 14-18 14-10 0-17-4-17-12z" fill="${f}"/><path d="M22 28c3-3 7-4 11-3" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
      `<path d="M32 8l14 30-14 18-14-18z" fill="${f}"/><path d="M32 8v48M18 38h28" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`,
      `<path d="M32 6l16 10v22L32 58 16 38V16z" fill="${f}"/><path d="M32 6v52M16 16l16 10 16-10M32 26v32" stroke="#fff" stroke-opacity=".4" stroke-width="1.5" fill="none"/>`,
      `<circle cx="32" cy="32" r="20" fill="${f}"/><ellipse cx="32" cy="34" rx="27" ry="7" fill="none" stroke="${c}" stroke-width="3" transform="rotate(-18 32 32)"/><circle cx="25" cy="25" r="5" fill="#fff" opacity=".7"/>`,
      `<path d="M32 6l22 18-22 34L10 24z" fill="${f}"/><path d="M10 24h44M22 24l10-18 10 18-10 34z" stroke="#fff" stroke-opacity=".45" stroke-width="1.5" fill="none"/>`,
      `<path d="M8 50L36 24" stroke="${c}" stroke-width="10" stroke-linecap="round" opacity=".35"/><path d="M14 46L36 26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/><circle cx="40" cy="22" r="13" fill="${f}"/>`,
      `<path d="M32 6l7.6 16 17.4 2.2-12.8 12 3.3 17.3L32 45l-15.5 8.5 3.3-17.3L7 24.2 24.4 22z" fill="${f}" stroke="#fff" stroke-opacity=".5" stroke-width="1.5"/>`,
      `<circle cx="32" cy="32" r="26" fill="none" stroke="${c}" stroke-width="2" stroke-dasharray="3 5" opacity=".8"/><circle cx="32" cy="32" r="19" fill="${f}"/><circle cx="40" cy="26" r="16" fill="#120d2e" opacity=".85"/><path d="M50 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff"/>`
    ];
    return `<svg class="it-art" viewBox="0 0 64 64" aria-hidden="true">${g}${shapes[i]}</svg>`;
  };
  C.caseArt = (c, cls = '') => {
    const [a, b] = C.CASECOL[c], id = 'cs' + c + Math.floor(Math.random() * 1e6);
    return `<svg class="case-art ${cls}" viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><path d="M60 14l42 20v50L60 106 18 84V34z" fill="url(#${id})"/><path d="M18 34l42 20 42-20M60 54v52" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/><path d="M39 24l42 20" stroke="#fff" stroke-opacity=".35" stroke-width="6"/><path d="M60 64c6 0 10 4 10 10s-4 10-10 10-10-4-10-10 4-10 10-10z" fill="#fff" opacity=".9"/><path d="M64 70a6 6 0 1 1-7 7 5 5 0 0 0 7-7z" fill="${b}"/></svg>`;
  };
  C.tile = (c, i, cls = '') => `<div class="it ${C.TIER(i)} ${cls}" style="--ic:${C.COL[i]}">${C.art(i)}<b>${C.name(i)}</b><span class="num">${MV.fmtX(MM.CASES[c].m[i])}</span></div>`;
  C.filler = c => MM.caseRoll(c, Math.random);
  C.reel = (host, c, idx, o = {}) => {
    const vert = !!o.vert, n = vert ? 30 : 46, at = n - 6, fast = MV.save.opt.fast, dur = o.dur || (fast ? 1300 : 4200);
    const items = Array.from({ length: n }, (_, k) => k === at ? idx : C.filler(c));
    host.innerHTML = `<div class="creel ${vert ? 'v' : 'h'}"><div class="reel-s">${items.map((k, j) => C.tile(c, k, j === at ? 'win' : '')).join('')}</div><i class="reel-m"></i></div>`;
    const strip = host.querySelector('.reel-s'), win = strip.children[at];
    return new Promise(res => {
      requestAnimationFrame(() => {
        const box = host.querySelector(".creel"), size = vert ? win.offsetHeight : win.offsetWidth, gap = vert ? win.offsetTop - strip.children[at - 1].offsetTop - size : win.offsetLeft - strip.children[at - 1].offsetLeft - size;
        const step = size + gap, center = (vert ? box.clientHeight : box.clientWidth) / 2;
        const jitter = (Math.random() - 0.5) * size * 0.6, target = at * step + size / 2 - center + jitter;
        let last = -1, t0 = performance.now();
        const ease = k => 1 - Math.pow(1 - k, 4);
        const tickS = () => {
          if (!host.isConnected) return res();
          const k = Math.min(1, (performance.now() - t0) / dur), x = target * ease(k);
          strip.style.transform = vert ? `translateY(${-x}px)` : `translateX(${-x}px)`;
          const cell = Math.floor((x + center) / step);
          if (cell !== last) { last = cell; if (k < 0.97) MV.audio.play('tick'); }
          if (k < 1) requestAnimationFrame(tickS);
          else {
            const back = at * step + size / 2 - center;
            strip.style.transition = 'transform .35s cubic-bezier(.3,1.4,.5,1)';
            strip.style.transform = vert ? `translateY(${-back}px)` : `translateX(${-back}px)`;
            win.classList.add('hit'); box.classList.add('done', C.TIER(idx));
            MV.audio.play(idx >= 7 ? 'big' : idx >= 5 ? 'gem' : idx >= 3 ? 'coin' : 'click');
            setTimeout(res, 380);
          }
        };
        requestAnimationFrame(tickS);
      });
    });
  };
  C.picker = (st, multi) => `<div class="case-pick">${MM.CASE_IDS.map(c => `<button class="cp-c ${st.c === c ? 'on' : ''}" data-case="${c}" style="--ca:${C.CASECOL[c][0]};--cb:${C.CASECOL[c][1]}">${C.caseArt(c)}<b>${t('case.' + c)}</b><span class="num">${t('case.top', { x: MV.fmtX(MM.CASES[c].m[8]) })}</span></button>`).join('')}</div>`;
  C.odds = c => `<div class="case-odds">${MM.CASES[c].m.map((m, i) => `<div class="co ${C.TIER(i)}" style="--ic:${C.COL[i]}">${C.art(i)}<span class="num">${MV.fmtX(m)}</span><small class="num">${MM.caseOdds(c, i).toFixed(2)}%</small></div>`).join('')}</div>`;
  return C;
})();

MV.register({
  id: 'cases', icon: 'box', col: ['#8c6bff', '#ff6fcf'], edge: '5%', max: '1,000×',
  bg: 'radial-gradient(circle at 70% 25%, #ff9be0, transparent 55%), linear-gradient(160deg, #6a3df0, #d43aa0)',
  art: () => `<svg viewBox="0 0 120 120"><defs><linearGradient id="caA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e3d6ff"/></linearGradient><linearGradient id="caB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff9e3d"/></linearGradient></defs><path d="M60 40l38 18v40L60 116 22 98V58z" fill="url(#caA)"/><path d="M22 58l38 18 38-18M60 76v40" stroke="#8c6bff" stroke-width="3" fill="none" opacity=".6"/><path d="M60 6l6 13 14 2-10 10 2.5 14L60 38l-12.5 7L50 31 40 21l14-2z" fill="url(#caB)"/><circle cx="96" cy="26" r="5" fill="#fff" opacity=".8"/><circle cx="24" cy="34" r="3.5" fill="#fff" opacity=".7"/></svg>`,
  payouts() { const c = (MV.save.cases && MV.save.cases.c) || 'nebula'; return MV.CaseUI.odds(c); },
  mount({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save, C = MV.CaseUI;
    const st = s.cases = Object.assign({ c: 'nebula', n: 1 }, s.cases || {});
    stage.innerHTML = `<div class="hist-row"></div><div class="cs-wrap"><div class="cs-head"><div class="cs-case"></div><div class="cs-ht"><b class="cs-name"></b><span class="mut cs-sub"></span></div></div><div class="cs-reels"></div><div class="cs-total"></div><div class="cs-odds"></div></div>`;
    const reels = $('.cs-reels', stage), total = $('.cs-total', stage), hist = $('.hist-row', stage);
    const bp = UI.betPanel(panel, { game: 'cases', auto: true, label: t('case.open'), onAmt: () => cost(), onBet: amt => openCases(amt) });
    bp.extra.innerHTML = UI.field(t('case.pick'), C.picker(st)) + UI.field(t('case.count'), `<div class="seg cN">${[1, 2, 3, 4].map(n => `<button data-n="${n}" class="${st.n === n ? 'on' : ''}">${n}</button>`).join('')}</div>`) + UI.field(t('dl.cost'), `<div class="amt ro csCost"></div>`) + `<div class="mut s-note">${t('case.note')}</div>`;
    const head = () => {
      $('.cs-case', stage).innerHTML = C.caseArt(st.c, 'big');
      $('.cs-name', stage).textContent = t('case.' + st.c);
      $('.cs-sub', stage).textContent = t('case.d.' + st.c);
      $('.cs-odds', stage).innerHTML = C.odds(st.c);
      if (!reels.children.length || reels.dataset.c !== st.c || +reels.dataset.n !== st.n) {
        reels.dataset.c = st.c; reels.dataset.n = st.n;
        reels.innerHTML = Array.from({ length: st.n }, () => `<div class="cs-reel"></div>`).join('');
        $$('.cs-reel', reels).forEach(el => { el.innerHTML = `<div class="creel h idle"><div class="reel-s">${Array.from({ length: 9 }, (_, k) => C.tile(st.c, (k * 4 + 3) % 9)).join('')}</div><i class="reel-m"></i></div>`; });
        total.className = 'cs-total'; total.innerHTML = '';
      }
    };
    const cost = () => { const c = bp.amt() * st.n; $('.csCost', panel).innerHTML = UI.money(c, c > MV.bal() ? 'neg' : ''); };
    bp.extra.addEventListener('click', e => {
      const c = e.target.closest('[data-case]'); if (c && !c.disabled) { st.c = c.dataset.case; $$('[data-case]', panel).forEach(x => x.classList.toggle('on', x === c)); MV.persist(); MV.audio.play('click'); head(); }
      const n = e.target.closest('[data-n]'); if (n && !n.disabled) { st.n = +n.dataset.n; $$('.cN [data-n]', panel).forEach(x => x.classList.toggle('on', x === n)); MV.persist(); MV.audio.play('click'); head(); cost(); }
    });
    const openCases = async price => {
      const n = st.n, c = st.c;
      MV.audio.play('bet');
      const R = await MV.B.play('cases', price * n, { c, n }); if (!R) return null;
      head();
      total.className = 'cs-total'; total.innerHTML = '';
      const els = $$('.cs-reel', reels);
      await Promise.all(R.out.items.map((k, i) => MV.sleep(i * 180).then(() => C.reel(els[i], c, k))));
      const row = R.row; R.done();
      const win = row.p > 0;
      total.className = 'cs-total on ' + (win ? 'win' : 'lose');
      total.innerHTML = `<span>${t('case.got')}</span><b class="num">${MV.coinSvg()}${MV.fmt(row.a + row.p)}</b><span class="num ${win ? 'pos' : 'mut'}">${MV.fmtX(row.m)}</span>`;
      MV.audio.play(win ? 'win' : 'lose');
      if (win) UI.celebrate(row, total);
      const best = Math.max(...R.out.items);
      const pill = UI.h(`<span class="pill ${win ? 'w' : 'l'} num" style="${best >= 5 ? `color:${C.COL[best]}` : ''}">${MV.fmtX(row.m)}</span>`);
      hist.prepend(pill); while (hist.children.length > 12) hist.lastElementChild.remove();
      return { win, profit: row.p };
    };
    head(); cost();
    return { destroy() { bp.destroy(); } };
  }
});
