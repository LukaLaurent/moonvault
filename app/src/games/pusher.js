(() => {
  const PU = MM.PU, A = MV.PuArt, W = 640, H = 740, t = MV.t, UI = MV.UI, $ = UI.$, IDS = Object.keys(PU.M);
  const sc = y => 0.86 + 0.14 * y / PU.L, X = (x, y) => 320 + (x - 280) * sc(y), Y = y => 300 + y * 0.66, LIFT = 24;
  const whole = c => MV.fmtShort(c).replace(/[.,]00$/, '').replace(/\.0K$/, 'K');
  const FEAT = { pier: ['g', 'd', 'h'], mill: ['x', 'g', 'x'], office: ['t', 'g', 't'], storm: ['k', 'c', 'k'], falls: ['d', 'm', 'g'], royal: ['t', 'm', 'x'] };
  const FV = { pier: [1, 1, 1], mill: [2, 1, 5], office: [8, 1, 50], storm: [1, 1, 1], falls: [1, 1, 1], royal: [20, 1, 3] };
  const now = () => performance.now();
  const cardArt = id => `<div class="pu-art" style="background:repeating-conic-gradient(from 0deg at 50% 120%, ${A.TH[id].b} 0 9deg, ${A.TH[id].c} 9deg 18deg)">${FEAT[id].map((k, i) => A.img(k, id, FV[id][i])).join('')}</div>`;
  const pile = [[60, 60, 9], [38, 80, 10], [60, 80, 10], [82, 80, 10], [27, 93, 11], [50, 93, 11], [72, 93, 11], [95, 93, 11], [60, 106, 12], [34, 108, 12], [87, 112, 12]];

  MV.register({
    id: 'pusher', icon: 'pusher', col: ['#ffcb52', '#e8542f'], edge: '5%', max: 'Jackpot',
    bg: 'radial-gradient(circle at 50% 10%, #ffe08a, transparent 55%), linear-gradient(160deg, #f08a2c, #a5224a)',
    art: () => `<svg viewBox="0 0 120 120"><path d="M20 16h80v34H20z" fill="#5c1030"/><path d="M20 16h80v8H20z" fill="#ffcb52"/><path d="M24 50h72l6 16H18z" fill="#ffe9b0"/><path d="M18 66h84v6H18z" fill="#c98a24"/><path d="M18 72h84l8 30H10z" fill="#7a1a4a"/>${pile.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y + 3}" rx="${r}" ry="${r * .68}" fill="#a0640a"/><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * .68}" fill="#ffcf4a"/><ellipse cx="${x}" cy="${y}" rx="${r * .65}" ry="${r * .42}" fill="none" stroke="#b5740f" stroke-width="1.6"/>`).join('')}<circle cx="60" cy="37" r="8" fill="#ffcf4a" stroke="#fff" stroke-width="2"/></svg>`,
    mount({ panel, stage }) {
      let stop = null;
      stage.classList.add('pu-stage');
      const lobby = () => {
        if (stop) stop();
        stop = null;
        stage.classList.remove('pu-on');
        stage.innerHTML = `<div class="pu-lobby"><div class="pu-h"><h3>${MV.icon('pusher')}${t('pu.title')}</h3><span class="mut">${t('pu.sub')}</span></div><div class="pu-grid">${IDS.map(id => `<div class="pu-card" style="--pa:${A.TH[id].a};--pc:${A.TH[id].c}">${cardArt(id)}<div class="pu-ct"><b>${t('pu.m.' + id)}</b><span>${t('pu.d.' + id)}</span><div class="pu-coins">${PU.M[id].coins.map((c, i) => `<button data-m="${id}" data-i="${i}" aria-label="${t('pu.m.' + id)}, ${t('pu.coin')} ${whole(c)}">${MV.coinSvg()}<span class="num">${whole(c)}</span></button>`).join('')}</div></div></div>`).join('')}</div></div>`;
        panel.innerHTML = `<div class="pu-side"><b class="pu-big">${t('g.pusher')}</b><span class="mut">${t('gi.pusher')}</span><ol class="pu-ol">${[1, 2, 3].map(i => { const [a, b] = t('gs.pusher.' + i).split('|'); return `<li><b>${a}</b><span class="mut">${b}</span></li>`; }).join('')}</ol><div class="pu-tip mut">${MV.icon('info')}<span>${t('gt.pusher.1')}</span></div></div>`;
        $('.pu-lobby', stage).onclick = e => { const b = e.target.closest('[data-m]'); if (b) { MV.audio.play('chip'); open(b.dataset.m, +b.dataset.i); } };
      };
      const open = (id, i) => {
        if (stop) stop();
        stop = machine({ id, i, panel, stage, back: () => { MV.audio.play('click'); lobby(); }, open });
        if (innerWidth <= 900) $('#main').scrollTop = 0;
      };
      lobby();
      return { destroy() { if (stop) stop(); } };
    }
  });

  const machine = ({ id, i, panel, stage, back, open }) => {
    const D = PU.M[id], th = A.TH[id], coin = D.coins[i];
    let Z = null, live = true, acc = 0, prev = now(), raf = 0, aim = 280, aimShown = 280, queue = [], owed = 0, lastWin = 0, lastAct = 0, dirty = false, snap = null, snapT = 0, auto = false, holdT = 0, net = 0, dpr = 1, k = 1, bg = null, fails = 0;
    let reel = null, gateHit = -999, potPulse = 0, shake = -999, combo = { v: 0, n: 0, t: 0, s: 0, big: 0 }, storm = -9999, tp = null;
    const fx = [];
    stage.classList.add('pu-on');
    stage.innerHTML = `<div class="pu-play"><canvas role="img" aria-label="${t('pu.m.' + id)}"></canvas><div class="pu-load"><span>${t('pu.load')}</span></div></div>`;
    const prizes = () => {
      const L = [], seen = {};
      for (const [q, v] of D.pr) { if (seen[q]) seen[q].push(v); else { seen[q] = [v]; L.push(q); } }
      if (D.jp) L.push('m');
      return L.map(q => {
        const vs = seen[q] || [1], lo = vs[0], hi = vs[vs.length - 1], one = v => `${MV.coinSvg()}<span class="num">${v}</span>`;
        const val = q === 'x' || q === 'k' || q === 'm' ? t('pu.v.' + q) : q === 't' ? one(lo === hi ? whole(lo * coin) : `${whole(lo * coin)} - ${whole(hi * coin)}`) : q === 'r' ? lo === hi ? t('pu.v.r1', { a: lo }) : t('pu.v.r', { a: lo, b: hi }) : one(whole(lo * coin));
        return `<div class="pu-pr">${A.img(q, id, hi)}<b>${t('pu.k.' + q)}</b><span class="mut">${val}</span></div>`;
      }).join('');
    };
    panel.innerHTML = `<div class="pu-top"><button class="chip btn-chip pu-back">${MV.icon('home')}${t('pu.all')}</button><b>${t('pu.m.' + id)}</b></div>
      <div class="fld"><label>${t('pu.coin')}</label><div class="seg pu-size">${D.coins.map((c, n) => `<button data-c="${n}" class="${n === i ? 'on' : ''}">${MV.coinSvg()}<span class="num">${whole(c)}</span></button>`).join('')}</div></div>
      <button class="btn gold big play pu-drop">${t('pu.drop')}<span class="pu-price">${MV.coinSvg()}<span class="num">${whole(coin)}</span></span></button>
      <button class="btn big pu-auto"></button>
      <div class="pu-net"><span class="mut">${t('pu.net')}</span><b class="num"></b></div>
      <button class="btn pu-cards" data-go="boosters" hidden></button>
      <p class="mut pu-hint">${t('pu.hint')}</p>
      <div class="pu-list"><b>${t('pu.prizes')}</b>${prizes()}</div>`;
    const cv = $('canvas', stage), cx = cv.getContext('2d'), bDrop = $('.pu-drop', panel), bAuto = $('.pu-auto', panel);
    const autoSync = () => { bAuto.innerHTML = auto ? t('pu.stop') : `${MV.icon('refresh')}${t('pu.auto')}`; bAuto.classList.toggle('red', auto); };
    const netSync = () => { const b = $('.pu-net b', panel); if (!b) return; b.textContent = (net > 0 ? '+' : '') + MV.fmt(net); b.className = 'num ' + (net > 0 ? 'pos' : net < 0 ? 'neg' : ''); };
    const cards = () => { const n = MV.Packs ? MV.Packs.count() : 0, b = $('.pu-cards', panel); if (!b) return; b.hidden = !n; b.innerHTML = `${MV.icon('packs')}${t('pu.cards', { n })}`; };
    autoSync(); netSync(); cards();
    const offCards = MV.on('cards', cards);

    const load = async () => {
      const j = await MV.B.push({ m: id, i, op: 'in' });
      if (j.done) j.done();
      if (!live) return;
      const l = $('.pu-load', stage);
      if (j.error) {
        if (l) { l.innerHTML = `<span>${t('pu.fail')}</span><button class="btn pri">${t('pu.retry')}</button>`; $('button', l).onclick = () => { l.innerHTML = `<span>${t('pu.load')}</span>`; load(); }; }
        return;
      }
      Z = PU.dec(j.s); queue = []; acc = 0; owed = 0; lastAct = Z.t; snap = null;
      dirty = Z.t > 0;
      if (l) l.remove();
    };
    const send = async (e, amt) => {
      const j = await MV.B.push({ m: id, i, op: 'go', d: e.D, aim: e.aim }, amt);
      if (!live) { if (j.done) j.done(); return; }
      if (j.error) { e.bad = true; setAuto(false); unhold(); if (j.error !== 'funds' && j.error !== 'slow' && ++fails < 5) load(); return; }
      fails = 0; e.j = j;
      if (e.show && j.out.o) { e.show.x0 = e.show.x; e.show.p0 = e.show.p; e.show.to = j.out.o.x; }
    };
    const drop = () => {
      if (!Z || !live || queue.filter(e => e.aim != null && !e.bad).length >= 6) return false;
      if (MV.bal() < coin) { MV.emit('nofunds'); MV.audio.play('err'); setAuto(false); unhold(); return false; }
      const last = queue.length ? queue[queue.length - 1].D : Z.ld, e = { D: Math.max(Z.t + PU.DELAY, last + PU.GAP + 1), aim: Math.round(aim) };
      e.show = { x: e.aim, p: 0, p0: 0 };
      queue.push(e); net -= coin; netSync();
      MV.audio.play('chip');
      snap = null; dirty = true;
      send(e, coin);
      return true;
    };
    const flush = () => { const e = { D: Z.t + 12, aim: null }; queue.push(e); send(e); };
    const tend = () => {
      if (queue.length) return;
      if (owed && Z.t - lastWin > 18) { owed = 0; flush(); }
      else if (dirty && !Z.q.length && Z.t - lastAct >= PU.QUIET) { dirty = false; flush(); }
      else if (!dirty && !owed && !snap) { snap = JSON.stringify(PU.enc(Z)); snapT = Z.t; }
      else if (snap && Z.t - snapT >= PU.C * 2) { const old = Z.b; Z = PU.dec(JSON.parse(snap)); look(old); }
    };
    const look = old => Z.b.forEach((b, n) => { const o = old[n]; if (o && o.k === b.k) { b.n = o.n; b.hh = o.hh; b.ox = o.ox == null ? b.x : o.ox; b.oy = o.oy == null ? b.y : o.oy; } });
    const apply = e => {
      const j = e.j, o = j.out, old = Z.b;
      Z = PU.dec(o.s); look(old); owed = 0;
      j.done();
      for (const q of o.tk || []) {
        const c = q.c;
        MV.audio.play('fanfare'); UI.fx.at(cv, 70, 9);
        UI.toast(t('pu.tk'), q.v ? t('pu.tkS', { v: MV.fmt(q.v) }) : t('pu.tkD', { b: t(`mx.${c.g}.${c.b}`), g: t('g.' + c.g) }), 'good', 'ticket', 5500);
      }
      if (e.aim == null) return;
      dirty = true; snap = null; lastAct = Z.t;
      const b = Z.b[Z.b.length - 1];
      if (b) b.hh = 8;
      MV.audio.play('pop');
      if (o.o.hit) { gateHit = now(); reel = { t: now(), win: o.o.win || null, seed: Math.floor(Math.random() * 9), done: false }; MV.audio.play('lock'); }
    };
    const endCombo = () => { if (combo.v >= coin * 20 && now() > combo.big) UI.bigWin({ m: combo.v / coin, p: combo.v }); combo = { v: 0, n: 0, t: 0, s: 0, big: combo.big }; };
    const onEv = e => {
      const b = e.b;
      if (e.e === 'land') { b.hh = LIFT; MV.audio.play('tick'); return; }
      if (e.e === 'in') { const nb = Z.b.find(q => q.n == null && q.k === e.k && !q.hh); if (nb) nb.hh = 230; lastAct = Z.t; return; }
      const f = { x: X(b.x, b.y), y: Y(b.y), k: b.k, v: b.v, n: b.n || 0, s: sc(b.y), t: now(), win: e.e === 'win' };
      dirty = true; snap = null;
      if (e.e === 'side') { f.dx = b.x < 0 ? -14 : 14; fx.push(f); potPulse = now() + 700; MV.audio.play('stop'); if (!queue.length) owed++, lastWin = Z.t; return; }
      owed++; lastWin = Z.t;
      f.dx = (Math.random() - .5) * 60; fx.push(f);
      const v = Math.round((e.v || 0) * coin);
      if (v) { net += v; netSync(); if (combo.n && now() - combo.s > 4000) endCombo(); if (!combo.n) combo.s = now(); combo.v += v; combo.n++; combo.t = now(); f.txt = '+' + whole(v); f.m = e.m; }
      if (b.k === 'c') MV.audio.play('coin');
      else if (b.k === 'm') { MV.audio.play('fanfare'); shake = now(); UI.bigWin({ m: e.v, p: v }); combo.big = now() + 6000; }
      else { MV.audio.play(b.k === 't' ? 'scatter' : 'gem'); shake = now(); UI.fx.at(cv, 36, 7); }
      if (e.rain) { storm = now(); lastAct = Z.t; MV.audio.play('gong'); }
    };

    const setAuto = on => { if (auto === on) return; auto = on; if (live) autoSync(); };
    const autoLoop = async () => { while (live && auto) { await MV.awake(); if (!live || !auto) break; drop(); await MV.sleep(MV.save.opt.fast ? 330 : 480); } };
    const unhold = () => { clearTimeout(holdT); holdT = 0; };
    const hold = () => { unhold(); const again = () => { if (!live) return; holdT = setTimeout(again, 320); drop(); }; holdT = setTimeout(again, 380); };
    const setAim = ev => { const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * W; aim = MV.clamp(280 + (px - 320) / sc(40), 27, PU.W - 27); };
    cv.onpointermove = ev => { if (ev.pointerType === 'mouse' || tp) setAim(ev); if (tp && Math.abs(ev.clientY - tp.y) > 14) { tp = null; unhold(); } };
    cv.onpointerdown = ev => {
      if (ev.button > 0) return;
      setAim(ev); hold();
      if (ev.pointerType === 'mouse') { cv.setPointerCapture(ev.pointerId); drop(); } else tp = { y: ev.clientY, at: Date.now() };
    };
    cv.onpointerup = () => { unhold(); if (tp && Date.now() - tp.at < 380) drop(); tp = null; };
    cv.onpointercancel = () => { tp = null; unhold(); };
    cv.oncontextmenu = ev => ev.preventDefault();
    bDrop.onpointerdown = ev => { if (ev.button > 0) return; hold(); };
    bDrop.onclick = () => drop();
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => bDrop.addEventListener(n, unhold));
    bAuto.onclick = () => { MV.audio.play('click'); if (!Z) return; setAuto(!auto); if (auto) autoLoop(); };
    $('.pu-back', panel).onclick = back;
    $('.pu-size', panel).onclick = ev => { const b = ev.target.closest('[data-c]'); if (b && +b.dataset.c !== i) { MV.audio.play('click'); open(id, +b.dataset.c); } };
    const key = ev => {
      if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || $('#modal.on')) return;
      if (ev.code === 'Space') { ev.preventDefault(); if (!ev.repeat) { drop(); hold(); } }
      else if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight') { ev.preventDefault(); aim = MV.clamp(aim + (ev.code === 'ArrowLeft' ? -18 : 18), 27, PU.W - 27); }
    };
    const keyUp = ev => { if (ev.code === 'Space') { if (ev.target.closest && ev.target.closest('button')) ev.preventDefault(); unhold(); } };
    document.addEventListener('keydown', key); document.addEventListener('keyup', keyUp); addEventListener('blur', unhold);

    const fit = (x, s, size, max) => { do { x.font = `900 ${size}px ${A.F}`; size -= 1; } while (size > 8 && x.measureText(s).width > max); };
    const rr = (x, a, b, w, h, r, f) => { x.beginPath(); x.roundRect(a, b, w, h, r); x.fillStyle = f; x.fill(); };
    const POD = [[16, 14, 168, 74], [456, 14, 168, 74]];
    const paint = () => {
      bg = document.createElement('canvas'); bg.width = cv.width; bg.height = cv.height;
      const x = bg.getContext('2d'), L = PU.L, O = PU.OPEN;
      x.scale(k * dpr, k * dpr);
      x.fillStyle = A.lg(x, 0, 0, 0, H, [th.c, th.d]); x.fillRect(0, 0, W, H);
      rr(x, 6, 6, W - 12, H - 12, 24, A.lg(x, 0, 0, W, 0, [th.b, th.c, th.b]));
      x.lineWidth = 3; x.strokeStyle = th.a; x.stroke();
      rr(x, 46, 104, 548, 210, [18, 18, 0, 0], A.lg(x, 0, 104, 0, 310, [th.d, th.c]));
      x.save(); x.clip(); x.globalAlpha = .16;
      for (let n = 0; n < 24; n += 2) { x.beginPath(); x.moveTo(320, 320); x.arc(320, 320, 420, Math.PI + n * Math.PI / 24, Math.PI + (n + 1) * Math.PI / 24); x.closePath(); x.fillStyle = th.a; x.fill(); }
      x.globalAlpha = 1;
      let h = 11; const r = () => (h = Math.imul(h, 1664525) + 1013904223 >>> 0) / 4294967296;
      for (let n = 0; n < 60; n++) { x.fillStyle = `rgba(255,255,255,${.1 + r() * .4})`; x.beginPath(); x.arc(50 + r() * 540, 108 + r() * 170, .6 + r() * 1.5, 0, 7); x.fill(); }
      x.restore();
      for (let row = 0; row < 5; row++) for (let n = 0; n < 11 + row % 2; n++) {
        const px = 320 + (n - (10 + row % 2) / 2) * 46, py = 144 + row * 24;
        x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.arc(px + 1.5, py + 3, 5, 0, 7); x.fill();
        x.fillStyle = A.lg(x, px - 4, py - 4, px + 4, py + 4, ['#fff', th.a, th.b]); x.beginPath(); x.arc(px, py, 4.6, 0, 7); x.fill();
      }
      rr(x, 22, Y(O) - 4, 596, Y(L) - Y(O) + 34, 10, '#05030a');
      x.strokeStyle = 'rgba(255,77,109,.6)'; x.lineWidth = 2; x.stroke();
      x.beginPath(); x.moveTo(X(0, 0), Y(0)); x.lineTo(X(PU.W, 0), Y(0)); x.lineTo(X(PU.W, L), Y(L)); x.lineTo(X(0, L), Y(L)); x.closePath();
      x.fillStyle = A.lg(x, 0, Y(0), 0, Y(L), [th.deck[1], th.deck[0], th.deck[1]]); x.fill();
      x.save(); x.globalAlpha = .12; x.strokeStyle = '#fff';
      for (let n = 1; n < 8; n++) { x.beginPath(); x.moveTo(X(n * 70, 0), Y(0)); x.lineTo(X(n * 70, L), Y(L)); x.stroke(); }
      x.restore();
      for (const s of [0, PU.W]) {
        const g = s ? 1 : -1;
        x.beginPath(); x.moveTo(X(s, 0), Y(0) - 40); x.lineTo(X(s, O), Y(O) - 20); x.lineTo(X(s, O), Y(O)); x.lineTo(X(s, 0), Y(0)); x.closePath(); x.fillStyle = th.c; x.fill();
        x.beginPath(); x.moveTo(X(s, 0), Y(0) - 40); x.lineTo(X(s, O), Y(O) - 20); x.lineTo(X(s, O) + g * 16, Y(O) - 18); x.lineTo(X(s, 0) + g * 16, Y(0) - 40); x.closePath(); x.fillStyle = th.a; x.fill();
      }
      x.strokeStyle = th.a; x.lineWidth = 2; x.beginPath();
      for (const s of [0, PU.W]) { x.moveTo(X(s, O), Y(O)); x.lineTo(X(s, L), Y(L)); }
      x.stroke();
      rr(x, 22, Y(L) + 30, 596, 92, [0, 0, 16, 16], A.lg(x, 0, Y(L) + 30, 0, 732, ['#05030a', th.c]));
      for (const [a, b, w, hh] of POD) { rr(x, a, b, w, hh, 14, '#08050f'); x.strokeStyle = th.a; x.lineWidth = 2; x.stroke(); }
      rr(x, 200, 12, 240, 80, 16, A.lg(x, 0, 12, 0, 92, [th.a, th.b]));
      for (let n = 0; n < 3; n++) rr(x, 208 + n * 76, 20, 72, 64, 10, '#fffaf0');
    };
    const spr = (q, px, py, s, v, n) => { const w = 110 * s; cx.drawImage(A.sprite(q, id, v, n), px - 55 * s, py - 62 * s, w, w); };
    const body = (b, al) => {
      if (b.n == null) b.n = Math.floor(Math.random() * 4);
      const bx = b.ox == null ? b.x : b.ox + (b.x - b.ox) * al, by = b.oy == null ? b.y : b.oy + (b.y - b.oy) * al;
      spr(b.k, X(bx, by), Y(by) - (b.l ? LIFT : 0) - (b.hh || 0), sc(by), b.v, b.n);
    };
    const pod = (p, label, val, hot, icon) => {
      const [a, b, w] = p;
      if (hot > 0) { cx.save(); cx.globalAlpha = Math.min(.8, hot); rr(cx, a, b, w, 74, 14, th.a); cx.restore(); }
      cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = th.a; fit(cx, label, 15, w - 20); cx.fillText(label, a + w / 2, b + 19);
      if (icon) return icon(a + w / 2, b + 47);
      cx.fillStyle = '#fff'; fit(cx, val, 30, w - 24); cx.fillText(val, a + w / 2, b + 48);
    };
    const size = () => {
      const w = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1);
      if (!w || (cv.width === Math.round(w * d) && bg)) return;
      dpr = d; k = w / W; cv.width = Math.round(w * d); cv.height = Math.round(w * H / W * d); paint();
    };
    const frame = ts => {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(1500, ts - prev); prev = ts;
      if (Z) {
        acc += Math.max(0, dt) * PU.TPS / 1000;
        let guard = 0;
        while (acc >= 1 && guard++ < 80) {
          while (queue.length && queue[0].bad) { const e = queue.shift(); if (e.aim != null) { net += coin; netSync(); } }
          const hd = queue[0];
          if (hd && Z.t >= hd.D) { if (!hd.j) { acc = 1; break; } queue.shift(); apply(hd); continue; }
          Z.b.forEach(b => { b.ox = b.x; b.oy = b.y; if (b.hh) b.hh = b.hh > 40 ? b.hh - 22 : Math.max(0, b.hh - 6); });
          const ev = []; PU.step(Z, ev); ev.forEach(onEv);
          acc--; tend();
        }
        if (guard >= 80) acc = 0;
      }
      size();
      if (bg) draw(Math.min(1, acc));
    };
    const shelfDraw = (x, S) => {
      const xl = y => X(0, y), xr = y => X(PU.W, y), yS = Y(S);
      x.fillStyle = A.lg(x, 0, Y(0) - LIFT, 0, yS - LIFT, [th.shelf[1], th.shelf[0]]);
      x.beginPath(); x.moveTo(xl(0), Y(0) - LIFT); x.lineTo(xr(0), Y(0) - LIFT); x.lineTo(xr(S), yS - LIFT); x.lineTo(xl(S), yS - LIFT); x.closePath(); x.fill();
      x.fillStyle = A.lg(x, 0, yS - LIFT, 0, yS + 2, [th.shelf[0], th.shelf[1]]); x.fillRect(xl(S), yS - LIFT, xr(S) - xl(S), LIFT + 2);
      x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(xl(S), yS - LIFT, xr(S) - xl(S), 2.5);
      x.fillStyle = 'rgba(0,0,0,.18)';
      for (let q = 0; q < 14; q++) { const px = xl(S) + (q + .25) * (xr(S) - xl(S)) / 14; x.beginPath(); x.moveTo(px, yS - 4); x.lineTo(px + 9, yS - 18); x.lineTo(px + 18, yS - 4); x.closePath(); x.fill(); }
    };
    const reels = (x, n) => {
      const syms = [...new Set(D.pr.map(p => p[0]))].concat(D.jp ? ['m'] : []), one = s => { const p = D.pr.find(q => q[0] === s); return p && s !== 'r' ? p[1] : 1; };
      for (let q = 0; q < 3; q++) {
        let s = syms[q % syms.length], v = one(s), off = 0;
        if (reel) {
          const age = n - reel.t, stopAt = 800 + q * 340;
          if (age < stopAt) { const f = age / 70 + q; s = syms[Math.floor(f) % syms.length]; v = one(s); off = (f % 1 - .5) * 46; if (!q && Math.floor(age / 120) !== reel.tk) { reel.tk = Math.floor(age / 120); MV.audio.play('tick'); } }
          else if (reel.win) { s = reel.win[0]; v = s === 'r' || s === 'm' ? 1 : reel.win[1]; }
          else { s = syms[(reel.seed + (q === 2 ? 1 : 0)) % syms.length]; v = one(s); }
          if (q === 2 && age >= stopAt && !reel.done) { reel.done = true; MV.audio.play(reel.win ? 'win' : 'stop'); if (reel.win && /[mht]/.test(reel.win[0])) UI.fx.at(cv, 40, 7); }
          if (reel.done && reel.win && Math.floor(n / 160) % 2 && n - reel.t < 3600) rr(x, 208 + q * 76, 20, 72, 64, 10, th.a);
        }
        x.save(); x.beginPath(); x.roundRect(208 + q * 76, 20, 72, 64, 10); x.clip(); spr(s, 244 + q * 76, 56 + off, s === 'm' || s === 'h' ? .68 : .82, v, 0); x.restore();
      }
    };
    const draw = al => {
      const n = now(), x = cx;
      x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(bg, 0, 0);
      x.setTransform(k * dpr, 0, 0, k * dpr, 0, 0);
      if (!Z) return;
      const since = n - shake;
      if (since < 350) x.translate(Math.sin(n / 18) * 4 * (1 - since / 350), 0);
      const tt = Math.max(0, Z.t - 1 + al), S = PU.shelf(tt);
      for (const f of fx) if (!f.win) { const p = (n - f.t) / 700; if (p < 1) { x.save(); x.globalAlpha = 1 - p; spr(f.k, f.x + f.dx * p * 2, f.y + p * p * 70, f.s * (1 - p * .5), f.v, f.n); x.restore(); } }
      const low = Z.b.filter(b => !b.l).sort((a, b) => a.y - b.y), top = Z.b.filter(b => b.l).sort((a, b) => a.y - b.y);
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X(0, S), Y(S), X(PU.W, S) - X(0, S), 14);
      low.forEach(b => body(b, al));
      shelfDraw(x, S);
      top.forEach(b => body(b, al));
      low.forEach(b => { if (b.hh > 40) body(b, al); });
      const gx = X(PU.gate(tt), 30), gh = n - gateHit < 500 ? 1 - (n - gateHit) / 500 : 0, gw = PU.GATE * sc(30), gy = 262;
      x.save(); x.shadowColor = th.a; x.shadowBlur = 14 + gh * 26; x.lineWidth = 5; x.strokeStyle = gh ? '#fff' : th.a;
      x.beginPath(); x.moveTo(gx - gw, gy - 16); x.lineTo(gx - gw + 8, gy + 18); x.lineTo(gx + gw - 8, gy + 18); x.lineTo(gx + gw, gy - 16); x.stroke();
      x.fillStyle = `rgba(255,255,255,${.1 + gh * .5})`; x.fill(); x.restore();
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, t('pu.gate'), 18, gw * 1.6); x.fillText(t('pu.gate'), gx, gy + 3);
      aimShown += (aim - aimShown) * .35;
      const ax = X(aimShown, 40);
      x.save(); x.setLineDash([4, 9]); x.strokeStyle = 'rgba(255,255,255,.28)'; x.lineWidth = 2; x.beginPath(); x.moveTo(ax, 130); x.lineTo(ax, 272); x.stroke(); x.restore();
      rr(x, ax - 30, 102, 60, 16, [0, 0, 10, 10], A.lg(x, 0, 102, 0, 118, ['#fff', th.a])); x.fillStyle = th.a; x.beginPath(); x.moveTo(ax - 11, 118); x.lineTo(ax + 11, 118); x.lineTo(ax, 130); x.fill();
      for (const e of queue) if (e.show && !e.bad) {
        const s = e.show, p = Math.min(e.j ? 1 : .88, 1 - Math.max(0, e.D - Z.t - al + 1) / PU.DELAY);
        if (p < 0) continue;
        s.p = p;
        if (s.to != null) { const u = MV.clamp((p - s.p0) / Math.max(.05, 1 - s.p0), 0, 1); s.x = s.x0 + (s.to - s.x0) * u * u * (3 - 2 * u); }
        x.save(); x.translate(X(s.x, 40) + Math.sin(p * 17) * 11 * (1 - p), 122 + 168 * p - Math.abs(Math.sin(p * 17)) * 9 * (1 - p * .6)); x.rotate(Math.sin(p * 9) * 1.5); x.drawImage(A.face(id), -22, -22, 44, 44); x.restore();
      }
      const yL = Y(PU.L);
      x.fillStyle = A.lg(x, 0, yL, 0, yL + 26, [th.a, th.b]); x.fillRect(X(0, PU.L), yL, PU.W, 24);
      for (let q = 0; q < 18; q++) { x.fillStyle = (Math.floor(n / 260) + q) % 3 === 0 ? '#fff8d0' : 'rgba(255,255,255,.3)'; x.beginPath(); x.arc(56 + q * 31, yL + 13, 3.6, 0, 7); x.fill(); }
      for (const f of fx) if (f.win) {
        const p = (n - f.t) / 1000; if (p >= 1.1) continue;
        const fall = Math.min(1, p / .35), by = f.y + fall * fall * 70 - (p > .35 ? Math.abs(Math.sin((p - .35) * 9)) * 18 * Math.max(0, 1 - p) : 0);
        x.save(); x.globalAlpha = p > .75 ? Math.max(0, 1 - (p - .75) / .35) : 1;
        spr(f.k, f.x + f.dx * p, by, f.s * .95, f.v, f.n);
        if (f.txt) { const s = f.txt + (f.m ? ' ×' + f.m : ''), px = MV.clamp(f.x, 70, 570), py = 600 - p * 70; x.font = `900 ${f.m ? 30 : 23}px ${A.F}`; x.textAlign = 'center'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeStyle = '#1a0a00'; x.strokeText(s, px, py); x.fillStyle = f.m ? '#ff9df0' : '#ffe27a'; x.fillText(s, px, py); }
        x.restore();
      }
      while (fx.length && n - fx[0].t > 1200) fx.shift();
      pod(POD[0], t('pu.pot'), whole(Math.floor(Z.p * coin)), potPulse > n ? (potPulse - n) / 1100 : 0);
      if (Z.m.length) pod(POD[1], t('pu.mult'), `×${Z.m[0][0]} · ${Z.m.reduce((a, q) => a + (q[0] === Z.m[0][0] ? q[1] : 0), 0)}`, .25 + Math.sin(n / 200) * .1);
      else if (id === 'storm' || (id === 'royal' && Z.n)) pod(POD[1], t('pu.comets'), '', 0, (a, b) => { for (let q = 0; q < 3; q++) { x.save(); x.globalAlpha = q < Z.n ? 1 : .22; spr('k', a + (q - 1) * 44, b + 8, .62, 1); x.restore(); } });
      else if (D.jp) pod(POD[1], t('pu.jack'), whole(Math.floor(Z.j) * coin), Z.j >= PU.JMIN ? .2 + Math.sin(n / 250) * .12 : 0);
      else if (id === 'office') pod(POD[1], t('pu.tks'), String(MV.Packs ? MV.Packs.count() : 0), 0);
      else pod(POD[1], t('pu.net').toUpperCase(), (net > 0 ? '+' : '') + whole(net), 0);
      reels(x, n);
      if (combo.n && n - combo.t < 2300) {
        const s = '+' + MV.fmt(combo.v), p = Math.min(1, (n - combo.t) / 160);
        x.save(); x.globalAlpha = Math.min(1, (2300 - (n - combo.t)) / 400); x.textAlign = 'center'; x.textBaseline = 'middle'; fit(x, s, Math.round(44 + (1 - p) * 10), 380); x.fillStyle = '#ffe27a'; x.shadowColor = '#000'; x.shadowBlur = 10; x.fillText(s, 320, 690); x.restore();
      } else if (combo.n) endCombo();
      if (n - storm < 2200) { const p = (n - storm) / 2200, s = t('pu.storm'); x.save(); x.globalAlpha = p < .8 ? 1 : (1 - p) / .2; x.textAlign = 'center'; fit(x, s, 60, 520); x.lineWidth = 10; x.lineJoin = 'round'; x.strokeStyle = '#04102c'; x.strokeText(s, 320, 400); x.fillStyle = th.a; x.fillText(s, 320, 400); x.restore(); }
    };
    load();
    raf = requestAnimationFrame(frame);
    return () => {
      const tail = Z && owed > 0 && !queue.length, d = Z && Z.t;
      live = false; auto = false; unhold(); cancelAnimationFrame(raf); offCards();
      queue.forEach(e => { if (e.j && e.j.done) e.j.done(); });
      queue = [];
      document.removeEventListener('keydown', key); document.removeEventListener('keyup', keyUp); removeEventListener('blur', unhold);
      if (tail) MV.B.push({ m: id, i, op: 'go', d }).then(j => { if (j.done) j.done(); });
    };
  };
})();
