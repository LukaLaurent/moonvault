(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, E = window.MVE;
  const A = () => E.ARC;
  const tbl = (head, rows) => `<div class="gd-tbl"><div class="gd-th">${head.map(h => `<span>${h}</span>`).join('')}</div>${rows.map(r => `<div class="gd-tr">${r.map((c, i) => i ? `<span class="num">${c}</span>` : `<b>${c}</b>`).join('')}</div>`).join('')}</div>`;
  const pct = (w, tot) => (w / tot * 100).toFixed(w / tot < 0.01 ? 2 : 1) + '%';

  const buyBtn = (key, name, cost, col) => `<div class="fld"><label>${t('ar.buy')}</label><button class="mx-buy ar-buy" data-buy="${key}" style="--ba:${col[0]};--bb:${col[1]}"><span class="ar-bi">${MV.icon('spark')}</span><span><b>${name}</b><i class="num"></i></span></button></div>`;
  const buyFlow = (bp, panel, key, mult, name, desc, run) => {
    const state = () => { const b = $('.ar-buy', panel); if (!b) return; const c = bp.amt() * mult; $('i', b).innerHTML = MV.coinSvg() + MV.fmtShort(c); b.classList.toggle('poor', c > MV.bal()); };
    bp.extra.addEventListener('click', e => {
      const b = e.target.closest('.ar-buy'); if (!b || b.disabled) return;
      const bet = bp.amt(), c = bet * mult; MV.audio.play('click');
      if (bet < 1 || c > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      const m = UI.modal(`<div class="mhead">${MV.icon('spark')}<h3>${t('ar.buy')}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div><div class="mbody mx-conf"><h2>${name}</h2><p class="mut">${desc}</p><div class="mx-cost num">${MV.coinSvg()}${MV.fmt(c)}</div><button class="btn gold big ar-ok">${t('ar.buyGo')}</button></div>`);
      $('.ar-ok', m).onclick = async () => { UI.closeModal(); bp.lock(true); bp.btn.disabled = true; try { await run(c); } finally { bp.lock(false); bp.btn.disabled = false; state(); } };
    });
    const off = MV.on('bal', state); bp.onAmt = state; $('.amtIn', panel).addEventListener('input', state); panel.addEventListener('click', () => setTimeout(state, 0)); state();
    return off;
  };
  const banner = (stage, html, cls, ms) => {
    const el = UI.h(`<div class="ar-ban ${cls || ''}">${html}</div>`); stage.appendChild(el);
    requestAnimationFrame(() => el.classList.add('on'));
    if (ms) setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 400); }, ms);
    return el;
  };
  const finish = (R, stage) => {
    const row = R.row; R.done();
    if (R.out.x >= 20) UI.celebrate(row, stage); else if (row.p > 0) UI.fly('+' + MV.fmt(row.p), 'pos');
    return { win: row.p > 0, profit: row.p };
  };

  MV.register({
    id: 'pachinko', arc: true, icon: 'plinko', col: ['#ff8a3d', '#ff3d7f'], edge: '4%', max: '1,000×',
    bg: 'radial-gradient(circle at 50% 18%, #ffd08a, transparent 55%), linear-gradient(160deg, #ff7a3d, #a3125a)',
    art: () => { let p = ''; for (let r = 0; r < 5; r++) for (let k = 0; k < 6 - (r % 2); k++) p += `<circle cx="${22 + k * 15 + (r % 2) * 7.5}" cy="${30 + r * 12}" r="2.4" fill="#fff" fill-opacity=".9"/>`; return `<svg viewBox="0 0 120 120"><rect x="10" y="8" width="100" height="104" rx="50" fill="#3a0d2e" stroke="#ffcb52" stroke-width="4"/><rect x="38" y="14" width="44" height="14" rx="4" fill="#120818"/><text x="60" y="25" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="11" fill="#ffcb52">7 7 7</text>${p}<path d="M46 98h28l-4 10H50z" fill="#ffcb52"/><circle cx="72" cy="66" r="5" fill="#e8ecf8" stroke="#fff" stroke-width="1.5"/></svg>`; },
    payouts: () => { const P = A().pachinko, tot = P.w.reduce((a, b) => a + b, 0); return tbl([t('ar.pocket'), t('dice.chance'), t('lb.payout'), t('pa.fever')], [0, 1, 2, 3, 4].map(i => [i === 4 ? 'START' : '#' + (i + 1), pct(P.w[i] * (i === 4 ? 1 : 2), tot), i === 4 ? t('pa.digits') : MV.fmtX(P.v[i]), i === 4 ? t('pa.more', { n: P.add }) : MV.fmtX(P.fv[i])])); },
    mount({ panel, stage }) {
      const P = A().pachinko, s = MV.save;
      stage.innerHTML = `<div class="pa-wrap"><div class="pa-lcd"><span>7</span><span>7</span><span>7</span></div><canvas></canvas><div class="pa-info mut"></div></div>`;
      const cv = $('canvas', stage), lcd = $$('.pa-lcd span', stage), info = $('.pa-info', stage), wrap = $('.pa-wrap', stage);
      const bp = UI.betPanel(panel, { game: 'pachinko', auto: true, label: t('pa.launch'), onBet: a => go(a) });
      bp.extra.innerHTML = buyBtn('fever', t('pa.fever'), P.buy, ['#ff8a3d', '#ff3d7f']);
      let raf, geo, balls = [], hit = {}, fever = false, dead = false;
      const ROWS = 8, N = 9;
      const layout = () => {
        const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight;
        cv.width = w * dpr; cv.height = h * dpr;
        const top = 24, bh = 44, gap = Math.min((w - 30) / (ROWS + 2), (h - top - bh - 20) / ROWS);
        geo = { w, h, dpr, top, gap, cx: w / 2, by: top + ROWS * gap + 8, bh, peg: Math.max(2.4, gap * .1), ball: Math.max(6, gap * .22) };
      };
      const pegPos = (r, k) => ({ x: geo.cx + (k - (r + 2) / 2) * geo.gap, y: geo.top + r * geo.gap });
      const pocketX = i => geo.cx + (i - (N - 1) / 2) * geo.gap;
      const pos = b => {
        const seg = Math.floor(b.t), f = b.t - seg;
        let k = 0; for (let i = 0; i < Math.min(seg, ROWS); i++) k += b.path[i];
        const kp = seg >= 1 ? k - b.path[Math.min(seg, ROWS) - 1] : 0;
        const from = seg === 0 ? { x: geo.cx, y: geo.top - geo.gap * .9 } : pegPos(seg - 1, kp + 1);
        const to = seg >= ROWS ? { x: pocketX(k), y: geo.by + 6 } : seg === 0 ? pegPos(0, 1) : pegPos(seg, k + 1);
        return { x: from.x + (to.x - from.x) * f, y: from.y + (to.y - from.y) * f - (seg === 0 ? 0 : Math.sin(f * Math.PI) * geo.gap * .45) - geo.ball * .7 };
      };
      const vals = () => fever ? P.fv : P.v;
      const drop = b => new Promise(res => balls.push({ path: b.path, k: b.k, t: 0, res }));
      const draw = now => {
        if (!geo || geo.w !== cv.clientWidth || geo.h !== cv.clientHeight) layout();
        const x = cv.getContext('2d'); x.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0); x.clearRect(0, 0, geo.w, geo.h);
        x.fillStyle = fever ? 'rgba(255,203,82,.95)' : 'rgba(235,238,255,.85)';
        for (let r = 0; r < ROWS; r++) for (let k = 0; k < r + 3; k++) { const p = pegPos(r, k); x.beginPath(); x.arc(p.x, p.y, geo.peg, 0, 7); x.fill(); }
        const V = vals();
        x.font = `800 ${Math.max(10, Math.min(14, geo.gap * .3))}px Bahnschrift, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
        for (let i = 0; i < N; i++) {
          const px = pocketX(i), bw = geo.gap - 5, hk = hit[i] ? Math.max(0, 1 - (now - hit[i]) / 400) : 0, by = geo.by + Math.sin(hk * Math.PI) * 6;
          const st = i === 4, col = st ? (fever ? '#ff3d7f' : '#ffcb52') : fever ? '#ffcb52' : V[i] >= 3 ? '#ff8a3d' : V[i] >= .3 ? '#b38cff' : '#5b4fa0';
          x.fillStyle = col; x.shadowColor = col; x.shadowBlur = hk * 22 + (st ? 10 : 0);
          x.beginPath(); x.roundRect(px - bw / 2, by, bw, geo.bh - 8, [4, 4, 12, 12]); x.fill(); x.shadowBlur = 0;
          x.fillStyle = '#1a1030'; x.fillText(st ? (fever ? '+' + P.add : 'START') : V[i] + '×', px, by + (geo.bh - 8) / 2, bw - 4);
        }
        const spd = (s.opt.fast ? .016 : .009) * 16 * (fever ? 1.4 : 1);
        balls.forEach(b => {
          b.t += spd * (1 + b.t * .04);
          if (b.t >= ROWS + 1 && !b.done) { b.done = true; hit[b.k] = now; MV.audio.play(vals()[b.k] >= 3 || b.k === 4 ? 'coin' : 'tick'); b.res(); }
          if (b.done) return;
          const p = pos(b), g = x.createRadialGradient(p.x - geo.ball * .3, p.y - geo.ball * .3, 1, p.x, p.y, geo.ball);
          g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#9aa4c8');
          x.fillStyle = g; x.beginPath(); x.arc(p.x, p.y, geo.ball, 0, 7); x.fill();
        });
        balls = balls.filter(b => !b.done);
        raf = requestAnimationFrame(draw);
      };
      const spinLcd = async dg => {
        lcd.forEach(e => e.classList.add('spin'));
        for (let i = 0; i < 3; i++) {
          const n = i === 2 && dg[0] === dg[1] ? 18 : 8;
          if (i === 2 && dg[0] === dg[1]) { wrap.classList.add('reach'); banner(stage, t('pa.reach'), 'pink', 1400); MV.audio.play('gem'); }
          for (let k = 0; k < n; k++) { lcd[i].textContent = 1 + Math.floor(Math.random() * 7); MV.audio.play('tick'); await MV.sleep(s.opt.fast ? 40 : 75); if (dead) return; }
          lcd[i].textContent = dg[i]; lcd[i].classList.remove('spin');
        }
        wrap.classList.remove('reach');
      };
      const runFever = async F => {
        fever = true; wrap.classList.add('fever'); MV.audio.play('big'); UI.fx.rain(40);
        banner(stage, `<b>${t(F.big ? 'pa.big' : 'pa.fever')}</b><span>${t('pa.feverD')}</span>`, 'gold', 2200); await MV.sleep(2000);
        let tot = 0, left = F.balls.length;
        for (const b of F.balls) {
          if (dead) return;
          info.textContent = t('pa.left', { n: left - 1 }) + ' · ' + MV.fmtX(tot);
          await drop(b); left--; tot = Math.round((tot + b.v) * 100) / 100;
          info.textContent = t('pa.left', { n: left }) + ' · ' + MV.fmtX(tot);
          if (b.k === 4) { banner(stage, t('pa.more', { n: P.add }), 'pink', 900); }
        }
        await MV.sleep(600); fever = false; wrap.classList.remove('fever');
        banner(stage, `<b>${MV.fmtX(F.tot)}</b><span>${t(F.big ? 'pa.big' : 'pa.fever')}</span>`, 'gold', 2200);
      };
      const go = async (amt, buy) => {
        const R = await MV.B.play('pachinko', amt, buy ? { buy: 'fever' } : {}, 600000); if (!R) return null;
        MV.audio.play('bet'); const o = R.out;
        if (dead) return finish(R, stage);
        if (o.ball) { await drop(o.ball); if (o.ball.v > 0) UI.fly(MV.fmtX(o.ball.v), 'pos'); }
        if (o.dg) await spinLcd(o.dg);
        if (o.fev) await runFever(o.fev);
        info.textContent = '';
        return finish(R, stage);
      };
      const offBuy = buyFlow(bp, panel, 'fever', P.buy, t('pa.fever'), t('pa.buyD'), c => go(c, true));
      raf = requestAnimationFrame(draw);
      return { destroy() { dead = true; cancelAnimationFrame(raf); balls.forEach(b => b.res()); offBuy(); bp.destroy(); } };
    }
  });

  const CAP = { blue: ['#3ad8ff', '#1f6fd6'], pink: ['#ff9be0', '#e0359f'], green: ['#6dffc4', '#0aa86f'], gold: ['#ffe08a', '#e0952a'], star: ['#c9a8ff', '#6a3be0'], b1: ['#3ad8ff', '#1f6fd6'], b2: ['#ff9be0', '#e0359f'], b3: ['#6dffc4', '#0aa86f'], b5: ['#ffe08a', '#e0952a'], b10: ['#ff8a5a', '#d6331f'], x2: ['#ffffff', '#b38cff'] };
  const capSvg = (c, label) => `<svg viewBox="0 0 40 40"><defs><linearGradient id="cp-${c}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${CAP[c][0]}"/><stop offset="1" stop-color="${CAP[c][1]}"/></linearGradient></defs><circle cx="20" cy="20" r="18" fill="#f4f6ff"/><path d="M2 20a18 18 0 0 1 36 0z" fill="url(#cp-${c})"/><path d="M2 20h36" stroke="rgba(0,0,0,.25)" stroke-width="2"/><ellipse cx="13" cy="11" rx="5" ry="3" fill="#fff" opacity=".55"/>${c === 'star' ? '<path d="M20 22l2.4 5 5.4.6-4 3.7 1.1 5.4-4.9-2.8-4.9 2.8 1.1-5.4-4-3.7 5.4-.6z" fill="#ffcb52"/>' : label ? `<text x="20" y="32" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="9" fill="#3a2a60">${label}</text>` : ''}</svg>`;
  const clawSvg = `<svg viewBox="0 0 60 70" class="cl-svg"><rect x="27" y="0" width="6" height="16" fill="#c9cfdc"/><rect x="16" y="14" width="28" height="12" rx="5" fill="#ffcb52" stroke="#a5661a" stroke-width="2"/><g class="cl-l"><path d="M20 24 L10 46 L18 62" fill="none" stroke="#dfe3ec" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g><g class="cl-r"><path d="M40 24 L50 46 L42 62" fill="none" stroke="#dfe3ec" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;

  MV.register({
    id: 'claw', arc: true, icon: 'hand', col: ['#3ad8ff', '#8c6bff'], edge: '4%', max: '320×',
    bg: 'radial-gradient(circle at 50% 20%, #a8f0ff, transparent 55%), linear-gradient(160deg, #2bb0e0, #4b2fb0)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="14" y="8" width="92" height="104" rx="12" fill="#1a1245" stroke="#3ad8ff" stroke-width="4"/><rect x="20" y="14" width="80" height="6" rx="3" fill="#3ad8ff"/><rect x="58" y="20" width="4" height="26" fill="#c9cfdc"/><path d="M52 48h16l6 14M52 48l-6 14" stroke="#ffcb52" stroke-width="4" fill="none" stroke-linecap="round"/>${[['#3ad8ff', 30, 92], ['#ff6fcf', 48, 96], ['#ffcb52', 66, 90], ['#2ef2a6', 84, 95], ['#b38cff', 40, 80], ['#ff6fcf', 74, 78]].map(([c, x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#f4f6ff"/><path d="M${x - 9} ${y}a9 9 0 0 1 18 0z" fill="${c}"/>`).join('')}</svg>`,
    payouts: () => { const C = A().claw, tot = C.L.reduce((a, p) => a + p[1], 0); return tbl([t('cl.prize'), t('dice.chance'), t('lb.payout')], C.L.map(([k, w]) => [t('cl.' + k), pct(w, tot), k === 'star' ? t('cl.bonus') : MV.fmtX(C.m[k])])); },
    mount({ panel, stage }) {
      const C = A().claw, s = MV.save;
      stage.innerHTML = `<div class="cl-box"><div class="cl-top"><span class="cl-logo">Star<b>Claw</b></span><span class="cl-info mut"></span></div><div class="cl-glass"><div class="cl-rail"></div><div class="cl-claw"><div class="cl-wire"></div>${clawSvg}<div class="cl-held"></div></div><div class="cl-pile"></div><div class="cl-chute"><span>${MV.icon('coin')}</span></div></div></div>`;
      const glass = $('.cl-glass', stage), pile = $('.cl-pile', stage), claw = $('.cl-claw', stage), held = $('.cl-held', stage), wire = $('.cl-wire', stage), info = $('.cl-info', stage), box = $('.cl-box', stage);
      const bp = UI.betPanel(panel, { game: 'claw', auto: true, label: t('cl.grab'), onBet: a => go(a) });
      bp.extra.innerHTML = buyBtn('gold', t('cl.bonus'), C.buy, ['#ffcb52', '#e0952a']);
      let dead = false;
      const sp = ms => MV.sleep(s.opt.fast ? ms / 2 : ms);
      const fill = (list, gold) => {
        pile.innerHTML = list.map((c, i) => { const col = i % 13, row = Math.floor(i / 13); return `<span class="cl-cap" style="left:${3 + col * 7.4 + (row % 2) * 3.4}%;bottom:${4 + row * 15 + (col % 3) * 2}%">${capSvg(c)}</span>`; }).join('');
        box.classList.toggle('gold', !!gold);
      };
      fill(E.clawPile({ rnd: Math.random }, 26));
      const move = async (xp, yp, ms) => { claw.style.transitionDuration = (s.opt.fast ? ms / 2 : ms) + 'ms'; claw.style.left = xp + '%'; wire.style.height = yp + '%'; claw.style.top = yp + '%'; await sp(ms + 30); };
      const grab = async (at, c, label) => {
        if (dead) return;
        const xp = 8 + at * 76;
        await move(xp, 0, 650);
        await move(xp, 62, 700);
        claw.classList.add('shut'); MV.audio.play('click'); await sp(250);
        if (c !== 'miss') { held.innerHTML = capSvg(c, label); held.classList.add('on'); const near = $$('.cl-cap', pile).sort((a, b) => Math.abs(parseFloat(a.style.left) - xp) - Math.abs(parseFloat(b.style.left) - xp))[0]; if (near) near.style.visibility = 'hidden'; }
        await move(xp, 0, 700);
        if (c === 'miss' || c === 'slip') { held.innerHTML = ''; return; }
        await move(0, 0, 700);
        claw.classList.remove('shut'); held.classList.add('drop'); MV.audio.play('coin'); await sp(420);
        held.classList.remove('on', 'drop'); held.innerHTML = '';
      };
      const miss = async at => {
        const xp = 8 + at * 76;
        await move(xp, 0, 650); await move(xp, 62, 700);
        claw.classList.add('shut'); MV.audio.play('click'); await sp(250);
        const c = ['blue', 'pink', 'green'][Math.floor(Math.random() * 3)]; held.innerHTML = capSvg(c); held.classList.add('on');
        await move(xp, 30, 420); held.classList.add('fall'); MV.audio.play('tick'); banner(stage, t('cl.slip'), '', 900);
        await move(xp, 0, 300); claw.classList.remove('shut'); held.classList.remove('on', 'fall'); held.innerHTML = '';
      };
      const go = async (amt, buy) => {
        const R = await MV.B.play('claw', amt, buy ? { buy: 'gold' } : {}, 600000); if (!R) return null;
        MV.audio.play('bet'); const o = R.out;
        if (dead) return finish(R, stage);
        fill(o.pile);
        if (!buy) {
          if (o.c === 'miss') await miss(o.at);
          else { await grab(o.at, o.c); claw.classList.remove('shut'); if (o.c !== 'star') banner(stage, `<b>${MV.fmtX(C.m[o.c])}</b><span>${t('cl.' + o.c)}</span>`, '', 1100); }
        }
        if (o.bonus) {
          MV.audio.play('big'); UI.fx.rain(40);
          banner(stage, `<b>${t('cl.bonus')}</b><span>${t('cl.bonusD', { n: C.grabs })}</span>`, 'gold', 2000); await sp(1900);
          fill(o.bonus.grabs.map(() => 'gold').concat(E.clawPile({ rnd: Math.random }, 20)), true);
          let tot = 0, mult = 1;
          for (let i = 0; i < o.bonus.grabs.length; i++) {
            if (dead) break;
            const g = o.bonus.grabs[i], lab = g === 'x2' ? '×2' : C.bm[g] + '×';
            info.textContent = t('cl.left', { n: o.bonus.grabs.length - i }) + ' · ' + MV.fmtX(tot * mult);
            await grab(.1 + Math.random() * .8, g, lab); claw.classList.remove('shut');
            if (g === 'x2') mult *= 2; else tot += C.bm[g];
            banner(stage, `<b>${lab}</b>`, g === 'x2' ? 'pink' : '', 800);
            info.textContent = t('cl.left', { n: o.bonus.grabs.length - i - 1 }) + ' · ' + MV.fmtX(tot * mult);
          }
          await sp(500); box.classList.remove('gold');
          banner(stage, `<b>${MV.fmtX(o.bonus.tot)}</b><span>${t('cl.bonus')}</span>`, 'gold', 2000);
          info.textContent = '';
        }
        return finish(R, stage);
      };
      const offBuy = buyFlow(bp, panel, 'gold', C.buy, t('cl.bonus'), t('cl.buyD', { n: C.grabs }), c => go(c, true));
      return { destroy() { dead = true; offBuy(); bp.destroy(); } };
    }
  });

  const ALIEN = {
    drone: ['#2ef2a6', (x, r) => { x.beginPath(); x.moveTo(-r, r * .3); x.lineTo(0, -r * .8); x.lineTo(r, r * .3); x.lineTo(r * .4, r * .1); x.lineTo(0, r * .7); x.lineTo(-r * .4, r * .1); x.closePath(); x.fill(); }],
    saucer: ['#3ad8ff', (x, r) => { x.beginPath(); x.ellipse(0, r * .15, r, r * .38, 0, 0, 7); x.fill(); x.fillStyle = '#d8f6ff'; x.beginPath(); x.ellipse(0, -r * .1, r * .45, r * .42, 0, Math.PI, 0); x.fill(); }],
    squid: ['#ff6fcf', (x, r) => { x.beginPath(); x.arc(0, -r * .15, r * .7, Math.PI, 0); x.lineTo(r * .7, r * .5); for (let i = 3; i >= 0; i--) x.lineTo(-r * .7 + i * r * .47, i % 2 ? r * .85 : r * .45); x.closePath(); x.fill(); x.fillStyle = '#1a1030'; x.beginPath(); x.arc(-r * .25, -r * .2, r * .13, 0, 7); x.arc(r * .25, -r * .2, r * .13, 0, 7); x.fill(); }],
    titan: ['#ffcb52', (x, r) => { x.beginPath(); x.moveTo(-r, -r * .2); x.lineTo(-r * .55, -r * .8); x.lineTo(r * .55, -r * .8); x.lineTo(r, -r * .2); x.lineTo(r * .7, r * .8); x.lineTo(-r * .7, r * .8); x.closePath(); x.fill(); x.fillStyle = '#ff3d5a'; x.beginPath(); x.arc(0, 0, r * .3, 0, 7); x.fill(); }],
    mother: ['#b38cff', (x, r) => { x.beginPath(); x.ellipse(0, r * .1, r * 1.6, r * .45, 0, 0, 7); x.fill(); x.fillStyle = '#ffe08a'; x.beginPath(); x.ellipse(0, -r * .2, r * .7, r * .5, 0, Math.PI, 0); x.fill(); x.fillStyle = '#fff'; for (let i = -2; i <= 2; i++) { x.beginPath(); x.arc(i * r * .55, r * .2, r * .1, 0, 7); x.fill(); } }]
  };
  const ROWS = [['titan', 3], ['squid', 5], ['saucer', 6], ['drone', 7]];

  MV.register({
    id: 'blaster', arc: true, icon: 'rocket', col: ['#2ef2a6', '#3a2fb0'], edge: '4%', max: '300×',
    bg: 'radial-gradient(circle at 50% 20%, #7dffd0, transparent 50%), linear-gradient(160deg, #13a37a, #23186e)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="8" y="8" width="104" height="104" rx="14" fill="#0d0a2a"/>${[[20, 22], [95, 30], [60, 15], [35, 70], [100, 80]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff"/>`).join('')}<ellipse cx="60" cy="30" rx="26" ry="8" fill="#b38cff"/><path d="M48 28a12 10 0 0 1 24 0z" fill="#ffe08a"/><path d="M30 58l8-10 8 10-4 0-4 6-4-6z" fill="#2ef2a6"/><path d="M76 52a8 8 0 0 1 16 0v8l-4-3-4 3-4-3-4 3z" fill="#ff6fcf"/><path d="M58 104l2-24 2 24" stroke="#ff3d5a" stroke-width="3"/><path d="M50 108l10-12 10 12z" fill="#3ad8ff"/></svg>`,
    payouts: () => { const B = A().blaster, ev = E.blastEV(); return tbl([t('bl.target'), t('lb.payout'), t('bl.hit')], Object.keys(B.t).map(k => [t('bl.' + k), MV.fmtX(B.t[k]), (B.rtp / B.t[k] * 100).toFixed(1) + '%']).concat([[t('bl.mother'), t('bl.storm'), (B.rtp / ev * 100).toFixed(2) + '%']])); },
    mount({ panel, stage }) {
      const B = A().blaster, s = MV.save, st = s.blaster = s.blaster || { t: 'saucer' };
      stage.innerHTML = `<div class="bl-wrap"><canvas></canvas><div class="bl-info mut"></div></div>`;
      const cv = $('canvas', stage), info = $('.bl-info', stage);
      const bp = UI.betPanel(panel, { game: 'blaster', auto: true, label: t('bl.fire'), onBet: a => fire(a) });
      const types = Object.keys(B.t).concat('mother');
      bp.extra.innerHTML = UI.field(t('bl.target'), `<div class="bl-tg">${types.map(k => `<button data-t="${k}" class="${st.t === k ? 'on' : ''}"><b>${t('bl.' + k)}</b><i class="num">${k === 'mother' ? t('bl.storm') : MV.fmtX(B.t[k])}</i></button>`).join('')}</div>`);
      let raf, geo, dead = false, shots = [], booms = [], pops = [], stars = [];
      const al = [];
      ROWS.forEach(([k, n], r) => { for (let i = 0; i < n; i++) al.push({ k, r, i, n, a: 1, hit: 0, dodge: 0 }); });
      const mother = { k: 'mother', a: 1, hit: 0, dodge: 0 };
      for (let i = 0; i < 70; i++) stars.push([Math.random(), Math.random(), Math.random() * 1.3 + .3]);
      const layout = () => { const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; geo = { w, h, dpr, r: Math.max(10, Math.min(22, w / 30)) }; };
      const where = (a, now) => {
        if (a.k === 'mother') return { x: geo.w / 2 + Math.sin(now / 1800) * geo.w * .32, y: geo.h * .1 };
        const span = geo.w * .8, gx = geo.w * .1 + (a.i + .5) * span / a.n;
        return { x: gx + Math.sin(now / 900 + a.r) * geo.w * .03, y: geo.h * (.24 + a.r * .14) + Math.sin(now / 600 + a.i) * 3 };
      };
      const ship = () => ({ x: geo.w / 2, y: geo.h - 34 });
      const pick = (k, alive) => { const L = (k === 'mother' ? [mother] : al.filter(a => a.k === k)).filter(a => !alive || a.a >= 1); return L.length ? L[Math.floor(Math.random() * L.length)] : (k === 'mother' ? mother : al.find(a => a.k === k)); };
      const kill = (a, now, v) => { a.a = 0; a.hit = now; const p = where(a, now); booms.push({ x: p.x, y: p.y, t: now, c: ALIEN[a.k][0] }); if (v) pops.push({ x: p.x, y: p.y, t: now, s: v }); setTimeout(() => { a.a = .01; }, 1400); };
      const shoot = (a, hit, v) => new Promise(res => { const now = performance.now(); shots.push({ a, t: now, hit, v, res, dur: s.opt.fast ? 160 : 280 }); MV.audio.play('click'); });
      const draw = now => {
        if (!geo || geo.w !== cv.clientWidth || geo.h !== cv.clientHeight) layout();
        const x = cv.getContext('2d'); x.setTransform(geo.dpr, 0, 0, geo.dpr, 0, 0); x.clearRect(0, 0, geo.w, geo.h);
        x.fillStyle = '#fff'; stars.forEach(([sx, sy, z]) => { const y = (sy * geo.h + now * .01 * z) % geo.h; x.globalAlpha = .3 + z * .4; x.fillRect(sx * geo.w, y, z, z); }); x.globalAlpha = 1;
        const all = al.concat(mother);
        all.forEach(a => {
          if (a.a < 1 && a.a > 0) a.a = Math.min(1, a.a + .03);
          if (a.a <= 0) return;
          const p = where(a, now), r = geo.r * (a.k === 'titan' ? 1.25 : a.k === 'mother' ? 1.1 : 1), sel = st.t === a.k;
          x.save(); x.translate(p.x + (a.dodge && now - a.dodge < 300 ? Math.sin((now - a.dodge) / 30) * 6 : 0), p.y); x.globalAlpha = a.a;
          x.fillStyle = ALIEN[a.k][0]; x.shadowColor = ALIEN[a.k][0]; x.shadowBlur = sel ? 16 : 6; ALIEN[a.k][1](x, r);
          x.restore();
          if (a.dodge && now - a.dodge < 350) { x.strokeStyle = 'rgba(160,220,255,.8)'; x.lineWidth = 2; x.beginPath(); x.arc(p.x, p.y, r * (a.k === 'mother' ? 1.9 : 1.3), 0, 7); x.stroke(); }
        });
        const sh = ship(); x.fillStyle = '#3ad8ff'; x.shadowColor = '#3ad8ff'; x.shadowBlur = 12; x.beginPath(); x.moveTo(sh.x, sh.y - 18); x.lineTo(sh.x + 16, sh.y + 12); x.lineTo(sh.x, sh.y + 5); x.lineTo(sh.x - 16, sh.y + 12); x.closePath(); x.fill(); x.shadowBlur = 0;
        shots = shots.filter(q => {
          const k = Math.min(1, (now - q.t) / q.dur), p = where(q.a, now), tx = q.hit ? p.x : p.x + (q.a.k === 'mother' ? 60 : 30), ty = q.hit ? p.y : -20;
          const lx = sh.x + (tx - sh.x) * k, ly = sh.y - 18 + (ty - sh.y + 18) * k;
          x.strokeStyle = q.a.k === 'mother' ? '#ffcb52' : '#ff3d5a'; x.lineWidth = 3; x.shadowColor = x.strokeStyle; x.shadowBlur = 10;
          x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx - (tx - sh.x) * .08, ly - (ty - sh.y) * .08); x.stroke(); x.shadowBlur = 0;
          if (k >= 1) { if (q.hit) { kill(q.a, now, q.v); MV.audio.play(q.a.k === 'mother' ? 'big' : 'coin'); } else { q.a.dodge = now; MV.audio.play('tick'); } q.res(); return false; }
          return true;
        });
        booms = booms.filter(b => { const k = (now - b.t) / 500; if (k >= 1) return false; x.strokeStyle = b.c; x.globalAlpha = 1 - k; x.lineWidth = 3; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4, r1 = 6 + k * 26, r2 = 12 + k * 34; x.beginPath(); x.moveTo(b.x + Math.cos(an) * r1, b.y + Math.sin(an) * r1); x.lineTo(b.x + Math.cos(an) * r2, b.y + Math.sin(an) * r2); x.stroke(); } x.globalAlpha = 1; return true; });
        x.font = '800 16px Bahnschrift, sans-serif'; x.textAlign = 'center';
        pops = pops.filter(p => { const k = (now - p.t) / 900; if (k >= 1) return false; x.globalAlpha = 1 - k; x.fillStyle = '#ffcb52'; x.fillText(p.s, p.x, p.y - 14 - k * 26); x.globalAlpha = 1; return true; });
        raf = requestAnimationFrame(draw);
      };
      const fire = async amt => {
        const tg = st.t, a0 = pick(tg, true);
        const R = await MV.B.play('blaster', amt, { t: tg }, 600000); if (!R) return null;
        const o = R.out;
        if (dead) return finish(R, stage);
        await shoot(a0, o.hit, o.hit && !o.storm ? MV.fmtX(o.x) : '');
        if (o.storm) {
          UI.fx.rain(40); banner(stage, `<b>${t('bl.storm')}</b><span>${t('bl.stormD')}</span>`, 'gold', 1800); await MV.sleep(s.opt.fast ? 900 : 1700);
          let tot = 0;
          for (const k of o.storm.hits) { if (dead) break; tot += B.t[k]; info.textContent = t('bl.storm') + ' · ' + MV.fmtX(tot); await shoot(pick(k, true), true, MV.fmtX(B.t[k])); await MV.sleep(s.opt.fast ? 60 : 140); }
          banner(stage, `<b>${MV.fmtX(o.storm.tot)}</b><span>${t('bl.storm')}</span>`, 'gold', 2000); info.textContent = '';
        }
        return finish(R, stage);
      };
      const setT = k => { st.t = k; MV.persist(); $$('.bl-tg button', panel).forEach(b => b.classList.toggle('on', b.dataset.t === k)); };
      panel.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b || b.disabled) return; MV.audio.play('click'); setT(b.dataset.t); });
      cv.addEventListener('click', e => {
        if (bp.btn.disabled || bp.auto()) return;
        const r = cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, now = performance.now();
        let best = null, bd = 1e9; al.concat(mother).forEach(a => { if (a.a <= 0) return; const p = where(a, now), d = Math.hypot(p.x - px, p.y - py); if (d < bd) { bd = d; best = a; } });
        if (best && bd < geo.r * 2.2) { setT(best.k); bp.btn.click(); }
      });
      raf = requestAnimationFrame(draw);
      return { destroy() { dead = true; cancelAnimationFrame(raf); shots.forEach(q => q.res()); bp.destroy(); } };
    }
  });
})();
