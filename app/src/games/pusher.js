(() => {
  const PU = MM.PU, A = MV.PuArt, t = MV.t, UI = MV.UI, $ = UI.$, IDS = Object.keys(PU.M);
  const whole = c => MV.fmtShort(c).replace(/[.,]00$/, '').replace(/\.0K$/, 'K');
  const FEAT = { pier: ['g', 'g', 'h'], mill: ['x', 'w', 'x'], office: ['t', 'w', 't'], storm: ['k', 'w', 'k'], falls: ['d', 'm', 'w'], royal: ['t', 'm', 'x'] };
  const FV = { pier: [5, 10, 1], mill: [2, 1, 5], office: [8, 1, 50], storm: [1, 1, 1], falls: [1, 1, 1], royal: [20, 1, 3] };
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
    let Z = null, G = null, live = true, acc = 0, prev = now(), raf = 0, aim = PU.W / 2, aimShown = aim, queue = [], owed = 0, lastWin = 0, lastAct = 0, dirty = false, snap = null, snapT = 0, auto = false, holdT = 0, net = 0, fails = 0, tp = null, hud = {}, winAt = -9999;
    let combo = { v: 0, n: 0, t: 0, s: 0, big: 0 }, burst = [], lastAva = 0, fx = [], floats = 0;
    stage.classList.add('pu-on');
    stage.innerHTML = `<div class="pu-play" style="--pa:${th.a};--pb:${th.b};--pd:${th.d}"><canvas role="img" aria-label="${t('pu.m.' + id)}"></canvas><div class="pu-hud"><div class="pu-pod pu-next"><small>${t('pu.next')}</small><span class="pu-nx"></span><i><b></b></i></div><div class="pu-pod pu-extra"><small></small><span></span></div></div><div class="pu-call" aria-live="polite"></div><div class="pu-won num" aria-live="polite"></div><div class="pu-float"></div><div class="pu-load"><span>${t('pu.load')}</span></div></div>`;
    const prizes = () => {
      const L = [], seen = {};
      for (const [q, v] of D.pr) { if (seen[q]) seen[q].push(v); else { seen[q] = [v]; L.push(q); } }
      if (D.jp) L.push('m');
      L.push('s');
      return L.map(q => {
        const vs = seen[q] || [1], lo = vs[0], hi = vs[vs.length - 1], one = v => `${MV.coinSvg()}<span class="num">${v}</span>`;
        const val = q === 'g' ? t('pu.v.g', { a: lo, b: hi }) : q === 's' ? t('pu.v.s') : q === 'x' || q === 'k' || q === 'm' ? t('pu.v.' + q) : q === 't' ? one(lo === hi ? whole(lo * coin) : `${whole(lo * coin)} - ${whole(hi * coin)}`) : q === 'r' || q === 'w' ? (lo === hi ? t('pu.v.r1', { a: lo }) : t('pu.v.r', { a: lo, b: hi })) : one(whole(lo * coin));
        return `<div class="pu-pr">${A.img(q, id, q === 'g' ? 10 : hi)}<b>${t('pu.k.' + q)}</b><span class="mut">${val}</span></div>`;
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
    const play = $('.pu-play', stage), cv = $('canvas', stage), bDrop = $('.pu-drop', panel), bAuto = $('.pu-auto', panel), call = $('.pu-call', stage), won = $('.pu-won', stage), fl = $('.pu-float', stage);
    try { G = MV.Pu3(cv, id); } catch (e) { MV.log('error', e.stack || String(e)); }
    if (!G) { $('.pu-load', stage).innerHTML = `<span>${t('pu.no3d')}</span>`; bDrop.disabled = bAuto.disabled = true; }
    const autoSync = () => { bAuto.innerHTML = auto ? t('pu.stop') : `${MV.icon('refresh')}${t('pu.auto')}`; bAuto.classList.toggle('red', auto); };
    const netSync = () => { const b = $('.pu-net b', panel); if (!b) return; b.textContent = (net > 0 ? '+' : '') + MV.fmt(net); b.className = 'num ' + (net > 0 ? 'pos' : net < 0 ? 'neg' : ''); };
    const cards = () => { const n = MV.Packs ? MV.Packs.count() : 0, b = $('.pu-cards', panel); if (!b) return; b.hidden = !n; b.innerHTML = `${MV.icon('packs')}${t('pu.cards', { n })}`; };
    autoSync(); netSync(); cards();
    const offCards = MV.on('cards', cards);
    const shout = (s, cls = '') => { call.innerHTML = `<b class="${cls}">${s}</b>`; };

    const load = async () => {
      const j = await MV.B.push({ m: id, i, op: 'in' });
      if (j.done) j.done();
      if (!live) return;
      const l = $('.pu-load', stage);
      if (j.error) {
        if (l) { l.innerHTML = `<span>${t('pu.fail')}</span><button class="btn pri">${t('pu.retry')}</button>`; $('button', l).onclick = () => { l.innerHTML = `<span>${t('pu.load')}</span>`; load(); }; }
        return;
      }
      Z = PU.dec(j.s); queue = []; acc = 0; owed = 0; lastAct = Z.t; snap = null; dirty = false;
      Z.b.forEach(b => { b.rest = 1; });
      if (j.pay > 0) UI.toast(t('pu.away'), '+' + MV.fmt(j.pay), 'good', 'pusher', 4500);
      if (l) l.remove();
    };
    const send = async (e, amt) => {
      const j = await MV.B.push({ m: id, i, op: 'go', d: e.D, aim: e.aim }, amt);
      if (!live) { if (j.done) j.done(); return; }
      if (j.error) { e.bad = true; if (j.error !== 'slow') { setAuto(false); unhold(); } if (j.error !== 'funds' && j.error !== 'slow' && ++fails < 5) load(); return; }
      fails = 0; e.j = j;
      if (e.show && j.out.o) { e.show.p0 = e.show.p; e.show.x0 = e.show.x; e.show.to = j.out.o.x; e.show.k = j.out.o.k; e.show.v = j.out.o.v; }
    };
    const drop = () => {
      if (!Z || !G || !live || queue.filter(e => e.aim != null && !e.bad).length >= 5) return false;
      if (MV.bal() < coin) { MV.emit('nofunds'); MV.audio.play('err'); setAuto(false); unhold(); return false; }
      const last = queue.length ? queue[queue.length - 1].D : Z.ld, e = { D: Math.max(Z.t + PU.DELAY, last + PU.GAP + 1), aim: Math.round(aim), yaw: Math.random() * 6 };
      e.show = { k: 'c', v: 1, x: e.aim, x0: e.aim, p: 0, p0: 0 };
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
    const look = old => Z.b.forEach((b, n) => { const o = old[n]; if (!o || o.k !== b.k) return; b.ya = o.ya; b.tx = o.tx; b.tz = o.tz; b.ox = o.ox == null ? b.x : o.ox; b.oy = o.oy == null ? b.y : o.oy; b.oz = o.oz == null ? b.z : o.oz; b.rest = o.rest; });
    const apply = e => {
      const o = e.j.out, old = Z.b;
      Z = PU.dec(o.s); look(old); owed = 0;
      e.j.done();
      for (const q of o.tk || []) {
        const c = q.c;
        MV.audio.play('fanfare'); UI.fx.at(play, 70, 9);
        UI.toast(t('pu.tk'), q.v ? t('pu.tkS', { v: MV.fmt(q.v) }) : t('pu.tkD', { b: t(`mx.${c.g}.${c.b}`), g: t('g.' + c.g) }), 'good', 'ticket', 5500);
      }
      if (e.aim == null) return;
      dirty = true; snap = null; lastAct = Z.t;
      const b = Z.b[Z.b.length - 1];
      if (b) b.ya = e.yaw;
      if (o.o.k === 'g' && !o.o.pz) { shout(`${A.img('g', id, o.o.v)}×${o.o.v}`, 'sm'); MV.audio.play('gem'); }
      if (o.o.pz) { shout(`${A.img(o.o.pz[0], id, o.o.pz[1])}${t('pu.new')}`, 'sm'); MV.audio.play('lvl'); }
    };
    const pop = (wx, wy, wz, txt, cls) => {
      if (floats > 14) return;
      const [fx0, fy] = G.at(wx, wy, wz), el = document.createElement('span');
      el.className = cls; el.textContent = txt; el.style.left = MV.clamp(fx0 * 100, 8, 92) + '%'; el.style.top = fy * 100 + '%';
      fl.appendChild(el); floats++;
      setTimeout(() => { el.remove(); floats--; }, 1100);
    };
    const endCombo = () => { if (combo.v >= coin * 25 && now() > combo.big) UI.bigWin({ m: combo.v / coin, p: combo.v }); combo = { v: 0, n: 0, t: 0, s: 0, big: combo.big }; won.classList.remove('on'); };
    let clink = 0;
    const onEv = e => {
      const b = e.b;
      if (e.e === 'land') { if (now() - clink > 60) { clink = now(); MV.audio.play(b.k === 'c' || b.k === 's' ? 'tick' : 'stop'); } return; }
      if (e.e === 'in') { lastAct = Z.t; if (b.k !== 'c') MV.audio.play('whoosh'); return; }
      dirty = true; snap = null;
      fx.push({ k: b.k, v: b.v, x: b.x, y: b.y, z: b.z, ya: b.ya || 0, rx: b.tx || 0, rz: b.tz || 0, vx: e.e === 'side' ? (b.x < 0 ? -2 : 2) : (Math.random() - .5) * 3, vy: e.e === 'side' ? 0 : 1.5 + Math.random() * 3.5, vz: b.w || -6, wr: (Math.random() - .5) * .5, win: e.e === 'win', t: now() });
      owed++; lastWin = Z.t; winAt = now();
      const v = Math.round((e.v || 0) * coin);
      if (v) {
        if (combo.n && now() - combo.s > 5000) endCombo();
        if (!combo.n) combo.s = now();
        net += v; netSync(); combo.v += v; combo.n++; combo.t = now();
        pop(b.x, PU.L + 30, -20, '+' + whole(v) + (e.m ? ' ×' + e.m : ''), e.m ? 'mx' : b.k === 'c' || b.k === 's' ? '' : 'hi');
        won.textContent = '+' + MV.fmt(combo.v); won.classList.add('on'); won.classList.remove('hit'); void won.offsetWidth; won.classList.add('hit');
      }
      burst.push(now()); burst = burst.filter(q => now() - q < 1300);
      if (burst.length >= 9 && now() - lastAva > 4000) { lastAva = now(); shout(t('pu.ava')); MV.audio.play('big'); play.classList.remove('shake'); void play.offsetWidth; play.classList.add('shake'); }
      if (b.k === 'c' || b.k === 's') { if (now() - clink > 45) { clink = now(); MV.audio.play('coin'); } }
      else if (b.k === 'm') { shout(t('pu.moon')); MV.audio.play('fanfare'); UI.bigWin({ m: e.v, p: v }); combo.big = now() + 6000; }
      else { MV.audio.play(b.k === 't' ? 'scatter' : 'gem'); UI.fx.at(play, 36, 7); }
      if (e.rain) { shout(t('pu.storm')); lastAct = Z.t; MV.audio.play('gong'); }
    };

    const setAuto = on => { if (auto === on) return; auto = on; if (live) autoSync(); };
    const autoLoop = async () => { while (live && auto) { await MV.awake(); if (!live || !auto) break; drop(); await MV.sleep(MV.save.opt.fast ? 360 : 560); } };
    const unhold = () => { clearTimeout(holdT); holdT = 0; };
    const hold = () => { unhold(); const again = () => { if (!live) return; holdT = setTimeout(again, 340); drop(); }; holdT = setTimeout(again, 400); };
    const setAim = ev => { if (!G) return; const r = cv.getBoundingClientRect(); aim = MV.clamp(G.aim((ev.clientX - r.left) / r.width), 24, PU.W - 24); };
    cv.onpointermove = ev => { if (ev.pointerType === 'mouse' || tp) setAim(ev); if (tp && Math.abs(ev.clientY - tp.y) > 14) { tp = null; unhold(); } };
    cv.onpointerdown = ev => {
      if (ev.button > 0) return;
      setAim(ev); hold();
      if (ev.pointerType === 'mouse') { cv.setPointerCapture(ev.pointerId); drop(); } else tp = { y: ev.clientY, at: Date.now() };
    };
    cv.onpointerup = () => { unhold(); if (tp && Date.now() - tp.at < 400) drop(); tp = null; };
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
      else if (ev.code === 'ArrowLeft' || ev.code === 'ArrowRight') { ev.preventDefault(); aim = MV.clamp(aim + (ev.code === 'ArrowLeft' ? -18 : 18), 24, PU.W - 24); }
    };
    const keyUp = ev => { if (ev.code === 'Space') { if (ev.target.closest && ev.target.closest('button')) ev.preventDefault(); unhold(); } };
    document.addEventListener('keydown', key); document.addEventListener('keyup', keyUp); addEventListener('blur', unhold);

    const sync = () => {
      const n = now(), c = PU.cost(Z.nx[0], Z.nx[1]), p = Math.max(0, Math.min(100, Math.floor(Z.p / c * 100))), key1 = Z.nx.join() + p;
      if (hud.a !== key1) { if (hud.k !== Z.nx.join()) { hud.k = Z.nx.join(); $('.pu-nx', stage).innerHTML = `${A.img(Z.nx[0], id, Z.nx[1])}<b>${t('pu.k.' + Z.nx[0])}</b>`; } hud.a = key1; $('.pu-next i b', stage).style.width = p + '%'; }
      $('.pu-next', stage).classList.toggle('hot', n - (hud.hot || -999) < 260);
      let lb = t('pu.net').toUpperCase(), v = (net > 0 ? '+' : '') + whole(net), hot = false;
      if (Z.m.length) { lb = t('pu.mult'); v = `×${Z.m[0][0]} · ${Z.m.reduce((a, q) => a + (q[0] === Z.m[0][0] ? q[1] : 0), 0)}`; hot = true; }
      else if (id === 'storm' || (id === 'royal' && Z.n)) { lb = t('pu.comets'); v = [0, 1, 2].map(q => `<em class="${q < Z.n ? 'on' : ''}">${A.img('k', id, 1)}</em>`).join(''); }
      else if (D.jp) { lb = t('pu.jack'); v = whole(Math.floor(Z.j) * coin); hot = Z.j >= PU.JMIN * .9; }
      else if (id === 'office') { lb = t('pu.tks'); v = String(MV.Packs ? MV.Packs.count() : 0); }
      if (hud.b !== lb + v) { hud.b = lb + v; $('.pu-extra small', stage).textContent = lb; $('.pu-extra span', stage).innerHTML = v; }
      $('.pu-extra', stage).classList.toggle('hot', hot);
      if (combo.n && n - combo.t > 2200) endCombo();
    };
    const lean = () => {
      const V = Z.b.slice().sort((a, b) => a.y - b.y), S = PU.shelf(Z.t);
      for (let q = 0; q < V.length; q++) {
        const b = V[q], r = PU.R[b.k], h = PU.H[b.k];
        let gx = 0, gy = 0;
        if (h < 20 && b.w > -3) {
          let m = 0;
          const see = c => { const top = c.z + PU.H[c.k], d = r + PU.R[c.k], dx = c.x - b.x, dy = c.y - b.y; if (Math.abs(top - b.z) > 3 || dx * dx + dy * dy > d * d * .9) return; gx += dx; gy += dy; m++; };
          for (let w = q - 1; w >= 0 && b.y - V[w].y < 60; w--) see(V[w]);
          for (let w = q + 1; w < V.length && V[w].y - b.y < 60; w++) see(V[w]);
          if (m) { gx /= m; gy /= m; const l = Math.hypot(gx, gy), f = l > 6 ? Math.min(.34, l / 100) / l : 0; gx *= f; gy *= f; }
          if (b.y > PU.L - 5 && b.z < 12) gy = -Math.min(.5, (b.y - PU.L + 5) * .05);
          else if (b.z >= PU.HS - 2 && b.z < PU.HS + 8 && !m && b.y > S - 8) gy = -.25;
        }
        b.tx = (b.tx || 0) + (-gy - (b.tx || 0)) * .25; b.tz = (b.tz || 0) + (gx - (b.tz || 0)) * .25;
      }
    };
    const frame = ts => {
      if (!live) return;
      raf = requestAnimationFrame(frame);
      const dt = Math.min(1500, ts - prev); prev = ts;
      if (!G) return;
      if (Z) {
        acc += Math.max(0, dt) * PU.TPS / 1000;
        let guard = 0;
        while (acc >= 1 && guard++ < 60) {
          while (queue.length && queue[0].bad) { const e = queue.shift(); if (e.aim != null) { net += coin; netSync(); } }
          const hd = queue[0];
          if (hd && Z.t >= hd.D) { if (!hd.j) { acc = 1; break; } queue.shift(); apply(hd); continue; }
          Z.b.forEach(b => { b.ox = b.x; b.oy = b.y; b.oz = b.z; });
          const ev = []; PU.step(Z, ev); ev.forEach(onEv); lean();
          acc--; tend();
        }
        if (guard >= 60) acc = 0;
        sync();
      }
      const w = cv.clientWidth, d = Math.min(2, devicePixelRatio || 1), cw = Math.round(w * d), ch = Math.round(w * d * 720 / 640);
      if (w && cv.width !== cw) { cv.width = cw; cv.height = ch; }
      if (w) draw(Math.min(1, acc), dt / 33.3);
    };
    const draw = (al, f) => {
      const n = now(), S = Z ? PU.shelf(Math.max(0, Z.t - 1 + al)) : PU.S0;
      aimShown += (aim - aimShown) * .35;
      fx = fx.filter(q => n - q.t < (q.win ? 3600 : 900));
      for (const q of fx) {
        q.x += q.vx * f; q.y += q.vy * f; q.vz -= 1.6 * f; q.z += q.vz * f;
        const floor = -130;
        if (q.win && q.z < floor) { q.z = floor; q.vz = q.vz < -5 ? -q.vz * .34 : 0; q.vx *= .7; q.vy *= .72; q.wr *= .5; if (!q.vz) { q.rx *= .6; q.rz *= .6; q.wr = 0; q.vx = q.vy = 0; } }
        q.rx += (q.win ? .16 : .1) * (q.z > floor + 4 ? f : 0); q.rz += q.wr * f * (q.z > floor + 4 ? 1 : 0);
        if (q.win && q.y > PU.L + 122) { q.y = PU.L + 122; q.vy *= -.4; }
        if (q.win && q.y < PU.L + 24 && q.z < 0) q.y += 2 * f;
      }
      G.frame(S, aimShown, n, n - winAt < 900, () => {
        if (!Z) return;
        for (const b of Z.b) {
          if (b.ya == null) b.ya = Math.random() * 6.28;
          const L = (o, c) => o == null ? c : o + (c - o) * al;
          G.body(b.k, b.v, L(b.ox, b.x), L(b.oy, b.y), L(b.oz, b.z), b.ya, b.tx || 0, b.tz || 0);
        }
        for (const q of fx) { const age = (n - q.t) / (q.win ? 3600 : 900); G.body(q.k, q.v, q.x, q.y, q.z, q.ya, q.rx, q.rz, age > .88 ? Math.max(.01, (1 - age) / .12) : 1); }
        for (const e of queue) if (e.show && !e.bad) {
          const s = e.show, p = Math.min(e.j ? 1 : .9, 1 - Math.max(0, e.D - Z.t - al + 1) / PU.DELAY);
          if (p < 0) continue;
          s.p = p;
          if (s.to != null) s.x = s.x0 + (s.to - s.x0) * MV.clamp((p - s.p0) / Math.max(.05, 1 - s.p0), 0, 1);
          G.body(s.k, s.v, s.x, 24 + p * 2, 196 - p * p * 95, e.yaw, (1 - p) * 1.5, 0);
        }
      });
    };
    load();
    raf = requestAnimationFrame(frame);
    return () => {
      const tail = Z && owed > 0 && !queue.length, d = Z && Z.t;
      live = false; auto = false; unhold(); cancelAnimationFrame(raf); offCards();
      queue.forEach(e => { if (e.j && e.j.done) e.j.done(); });
      queue = [];
      document.removeEventListener('keydown', key); document.removeEventListener('keyup', keyUp); removeEventListener('blur', unhold);
      if (G) G.kill();
      if (tail) MV.B.push({ m: id, i, op: 'go', d }).then(j => { if (j.done) j.done(); });
    };
  };
})();
