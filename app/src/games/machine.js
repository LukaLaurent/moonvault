MV.Machine = (() => {
  const TAU = Math.PI * 2;
  const EZ = {
    lin: k => k, out: k => 1 - Math.pow(1 - k, 3), in: k => k * k, io: k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2,
    back: k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2),
    reel: k => { const a = 1.04; return k < .85 ? a * (1 - Math.pow(1 - k / .85, 2.2)) : a - .04 * EZ.io((k - .85) / .15); },
    land: k => k < .7 ? Math.pow(k / .7, 2) : 1 - Math.sin((k - .7) / .3 * Math.PI) * .045
  };
  const hex = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

  return (id, D, { panel, stage, replay }) => {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, A = MV.ReelArt, T = MM.REELS[id], opt = () => MV.save.opt;
    const { cols, rows } = T, N = cols * rows, VIEW = T.view || rows, TALL = VIEW + (T.deep ? T.deep + 1 : 0), snd = n => { if (!halt) MV.audio.play(n); };
    stage.classList.add('mx-stage');
    stage.innerHTML = `<div class="mx mx-${id}"><div class="mx-stick"><div class="mx-box"><div class="mx-fs num"></div><div class="mx-win num"><small>${t('mx.win')}</small><b>0.00</b></div></div></div><canvas class="mx-c"></canvas><div class="mx-logo">${D.logo}</div><div class="mx-ban"></div><div class="mx-full"></div></div>`;
    const root = $('.mx', stage), cv = $('.mx-c', stage), x = cv.getContext('2d'), fsEl = $('.mx-fs', stage), ban = $('.mx-ban', stage), winEl = $('.mx-win', stage), box = $('.mx-box', stage), full = $('.mx-full', stage);
    let W = 0, H = 0, cell = 60, gx = 0, gy = 0, dpr = 1, dead = false, raf = 0, lastT = 0, clock = 0, rush = 1, shake = 0, flash = 0, flashC = '#ffffff';
    let mode = '', base = 100, tot = 0, shown = { v: 0 }, running = false, lines = [], dim = 0, spots = null, sockets = null, rolling = null, reelWild = {}, hold = new Set(), antic = -1, wheel = null, blocks = null, chests = {}, tools = [], digSum = 0, winSeq = 0, golds = null, lucky = {}, floorN = 1, holdV = {}, pace = 1, halt = false, got = 0, lvlX = 1;
    let tws = [], parts = [], texts = [], bolts = [], dust = [];
    const img = {}, spr = {}, bgs = {};
    const orbTier = v => v >= 100 ? 'o4' : v >= 25 ? 'o3' : v >= 10 ? 'o2' : v >= 5 ? 'o1' : 'o0';
    const orbVal = ch => T.orb && ch >= 'A' && ch <= 'O' ? T.orb[ch.charCodeAt(0) - 65] : 0;
    const key = ch => T.orb && orbVal(ch) ? orbTier(orbVal(ch)) : ch;
    const C = i => [Math.floor(i / rows), i % rows];
    const px = c => gx + c * cell + cell / 2, colH = c => T.vary ? cell * VIEW / G[c].length : cell, py = (r, c = 0) => gy + (r + .5) * colH(c), sz = c => T.vary ? Math.min(cell * 1.04, colH(c) * 1.1) : cell, GH = () => cell * VIEW, by = r => gy + (rows + r + .5) * cell;
    const at = i => { const [c, r] = C(i); return [px(c), py(r, c)]; };

    const tw = (o, to, ms, ez = 'out', delay = 0) => new Promise(res => {
      if (dead || halt) { Object.assign(o, to); return res(); }
      tws.push({ o, to, from: null, ms: Math.max(1, ms), e: EZ[ez], t: -delay, res });
    });
    const wait = ms => tw({}, {}, ms);
    const fly = (txt, X, Y, col = '#fff3a8', size = 26, life = 1100) => texts.push({ txt: String(txt), x: X, y: Y, col, size, life, max: life });
    const burst = (X, Y, n, col, pow = 4, o = {}) => { if (opt().fast) n = Math.ceil(n / 2); for (let i = 0; i < n && parts.length < 500; i++) { const a = Math.random() * TAU, v = pow * (.3 + Math.random()); parts.push({ x: X, y: Y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0), g: o.g == null ? .14 : o.g, s: (o.s || 4) * (.5 + Math.random()), col: Array.isArray(col) ? col[Math.floor(Math.random() * col.length)] : col, life: 500 + Math.random() * 500, max: 1000, k: o.k || 'dot', r: Math.random() * 6, vr: (Math.random() - .5) * .3 }); } };
    const bolt = (x1, y1, x2, y2, col = '#bfe6ff') => { const L = [], n = 9; for (let i = 0; i <= n; i++) { const k = i / n, j = i && i < n ? (Math.random() - .5) * 46 : 0; L.push([x1 + (x2 - x1) * k + j, y1 + (y2 - y1) * k + j * .6]); } bolts.push({ L, life: 320, max: 320, col }); };
    const boom = (n = 12, f = 0, c = '#ffffff') => { shake = Math.max(shake, n); if (f) { flash = f; flashC = c; } };
    const banner = async (html, ms = 1100, cls = '') => { ban.innerHTML = `<div class="mx-b ${cls}">${html}</div>`; await wait(ms); ban.innerHTML = ''; };

    const cellOf = ch => ({ ch, dx: 0, dy: 0, s: 1, a: 1, rot: 0, hl: 0, val: 0 });
    const rndCh = () => { const L = D.filler; return L[Math.floor(Math.random() * L.length)]; };
    let G = Array.from({ length: cols }, () => Array.from({ length: VIEW }, () => cellOf(rndCh())));
    let R = Array.from({ length: cols }, () => null);
    const each = f => { for (let c = 0; c < cols; c++) for (let r = 0; r < G[c].length; r++) f(G[c][r], c, r, c * rows + r); };
    const g = i => { const [c, r] = C(i); return G[c][r]; };

    const raster = (k, size) => {
      const id2 = k + '@' + size; if (spr[id2]) return spr[id2];
      const im = img[k]; if (!im || !im.complete || !im.naturalWidth) return null;
      const c = document.createElement('canvas'); c.width = c.height = size; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, size, size);
      const b = document.createElement('canvas'); b.width = size; b.height = Math.round(size * 1.5); const z = b.getContext('2d'); z.globalAlpha = .16; for (let i = 0; i < 9; i++) z.drawImage(c, 0, size * .5 * i / 8);
      return spr[id2] = { c, b };
    };
    Promise.all(Object.keys(A[id]).map(k => new Promise(res => { const im = img[k] = new Image(); im.onload = im.onerror = res; im.src = A.uri(id, k); }))).then(() => { for (const k in spr) delete spr[k]; });

    const layout = () => {
      const w = stage.clientWidth; if (!w) return;
      const narrow = w < 560, top = narrow ? 104 : 78, bot = narrow ? 20 : 26;
      const cm = Math.min((w - (narrow ? 20 : 48)) / cols, (narrow ? Math.max(300, Math.min(innerHeight - 200, 560)) : Math.max(320, Math.min(innerHeight - 230, T.deep ? 600 : 540))) / TALL);
      W = w; cell = Math.floor(Math.min(cm, 150)); H = Math.max(cell * TALL + top + bot, stage.clientHeight > 300 ? stage.parentElement.clientHeight && !narrow ? Math.min(stage.parentElement.clientHeight - 2, 760) : 0 : 0);
      gx = (W - cell * cols) / 2; gy = top + Math.max(0, (H - top - bot - cell * TALL) / 2);
      dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; root.style.height = H + 'px';
      for (const k in spr) delete spr[k]; for (const k in bgs) delete bgs[k];
      dust = Array.from({ length: narrow ? 18 : 34 }, () => ({ x: Math.random() * W, y: Math.random() * H, s: 1 + Math.random() * 3, v: .2 + Math.random() * .6, p: Math.random() * 6 }));
    };
    const bg = () => {
      if (bgs[mode]) return bgs[mode];
      const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const q = c.getContext('2d'); q.scale(dpr, dpr); A.bg[id](q, W, H, mode);
      return bgs[mode] = c;
    };
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
    const label = (s, X, Y, z, f = '#fff', st = '#2a1000', max = 0) => {
      x.font = `900 ${z}px "Arial Black",Bahnschrift,Arial,sans-serif`; if (max) { const m = x.measureText(s).width; if (m > max) x.font = `900 ${z * max / m}px "Arial Black",Bahnschrift,Arial,sans-serif`; }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = Math.max(3, z * .18); x.strokeStyle = st; x.strokeText(s, X, Y); x.fillStyle = f; x.fillText(s, X, Y);
    };
    const drawSym = (ch, X, Y, o, blur, q) => drawZ(ch, X, Y, o, blur, q || cell);
    const drawZ = (ch, X, Y, o, blur, cell) => {
      const k = o && o.k || key(ch), z = cell * (D.scale || .88), sp = raster(k, Math.max(8, Math.round(z * dpr))); if (!sp) return;
      if (blur) { x.drawImage(sp.b, X - z / 2, Y - z * .75, z, z * 1.5); return; }
      const s = o ? o.s : 1; if (s <= .01) return;
      x.save(); x.translate(X, Y); if (o && o.rot) x.rotate(o.rot); x.scale(s, s);
      if (o && o.hl > 0) { const gr = x.createRadialGradient(0, 0, 0, 0, 0, cell * .62); gr.addColorStop(0, hex(D.hl || '#ffe36b', .75 * o.hl)); gr.addColorStop(1, hex(D.hl || '#ffe36b', 0)); x.fillStyle = gr; x.fillRect(-cell * .62, -cell * .62, cell * 1.24, cell * 1.24); const p = 1 + Math.sin(clock / 110) * .07 * o.hl; x.scale(p, p); }
      x.globalAlpha *= o ? Math.max(0, Math.min(1, o.a)) : 1;
      x.drawImage(sp.c, -z / 2, -z / 2, z, z);
      if (ch === 'X' && o && o.val) label('x' + o.val, 0, cell * .06, cell * .34, '#fff', '#0a4a1a', cell * .6);
      const ov = orbVal(ch); if (ov) label('x' + ov, 0, cell * .04, cell * .27, '#fff', '#2a0a4a', cell * .6);
      if (o && o.val && ch === 'W') label('x' + o.val, cell * .22, -cell * .3, cell * .28, '#fff', '#b01060', cell * .5); else if (o && o.val && ch !== 'X' && o.tag !== 'dbl') { const nm = o.tag && ['mini', 'minor', 'major'].includes(o.tag) ? o.tag.toUpperCase() : 0; if (nm) { label(nm, 0, -cell * .06, cell * .19, '#fff', '#14040a', cell * .66); label(o.val + 'x', 0, cell * .14, cell * .17, '#fff3a8', '#14040a', cell * .6); } else label(+o.val.toFixed(1) + 'x', 0, o.tag && o.tag !== 'coin' ? cell * .26 : 0, cell * .26, '#fff', '#5a2400', cell * .66); }
      x.restore();
    };

    const draw = dt => {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      const b = bg(); x.globalAlpha = 1; x.drawImage(b, 0, 0, W, H);
      x.save(); if (shake > .3) x.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
      dust.forEach(d => { d.y += (D.rise ? -1 : 1) * d.v * dt * .06; d.x += Math.sin(clock / 900 + d.p) * .3; if (d.y < -5) d.y = H + 5; if (d.y > H + 5) d.y = -5; x.globalAlpha = .25 + .25 * Math.sin(clock / 500 + d.p); x.fillStyle = D.dust || '#fff'; x.beginPath(); x.arc(d.x, d.y, d.s, 0, TAU); x.fill(); });
      x.globalAlpha = 1;
      const fw = cell * cols, fh = cell * TALL, pad = 8;
      x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26; x.shadowOffsetY = 8; rr(gx - pad, gy - pad, fw + pad * 2, fh + pad * 2, 16); x.fillStyle = D.frame[mode ? 1 : 0]; x.fill(); x.shadowBlur = 0; x.shadowOffsetY = 0;
      const lg = x.createLinearGradient(0, gy - pad, 0, gy + fh + pad); D.rim.forEach((c, i) => lg.addColorStop(i / (D.rim.length - 1), c)); x.strokeStyle = lg; x.lineWidth = 5; x.stroke();
      for (let c = 0; c < cols; c++) { x.fillStyle = c % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.12)'; x.fillRect(gx + c * cell, gy, cell, fh); if (antic === c) { x.fillStyle = hex(D.hl || '#ffe36b', .22 + .16 * Math.sin(clock / 70)); x.fillRect(gx + c * cell, gy, cell, fh); } }
      x.save(); rr(gx - 2, gy - 2, fw + 4, fh + 4, 8); x.clip();
      if (golds) golds.forEach(i => { const [X, Y] = at(i), w = cell * .96, q = x.createLinearGradient(X - w / 2, Y - w / 2, X + w / 2, Y + w / 2); q.addColorStop(0, '#fff6c8'); q.addColorStop(.45, '#ffc83a'); q.addColorStop(1, '#a86a08'); x.globalAlpha = .78 + .1 * Math.sin(clock / 260 + i); rr(X - w / 2, Y - w / 2, w, w, 10); x.fillStyle = q; x.fill(); x.globalAlpha = 1; });
      if (spots) spots.forEach((v, i) => { if (!v) return; const [X, Y] = at(i), w = cell * .92; rr(X - w / 2, Y - w / 2, w, w, 10); x.fillStyle = v >= 2 ? hex(v >= 32 ? '#ff3b55' : v >= 8 ? '#ff9c1f' : '#ffd21f', .5) : 'rgba(255,255,255,.16)'; x.fill(); if (v >= 2) { x.strokeStyle = '#fff3a8'; x.lineWidth = 1.5; x.stroke(); } });
      if (sockets) for (let i = 0; i < N; i++) { const [X, Y] = at(i); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(X, Y, cell * .41, 0, TAU); x.fill(); x.strokeStyle = 'rgba(255,200,110,.3)'; x.lineWidth = 2; x.stroke(); if (rolling && !sockets.has(i)) { x.globalAlpha = .4; const o = ((clock * .9 + i * 37) % (cell * 1.3)) - cell * .65; x.save(); x.beginPath(); x.arc(X, Y, cell * .41, 0, TAU); x.clip(); drawSym('O', X, Y + o, null, true); x.restore(); x.globalAlpha = 1; } }
      for (let c = 0; c < cols; c++) {
        const S = R[c];
        if (S && !S.done) { const sp = S.v > .012; for (let j = Math.max(0, Math.floor(S.p) - 1); j < Math.min(S.list.length, S.p + rows + 1); j++) drawSym(S.list[j], px(c), gy + (j - S.p) * cell + cell / 2, null, sp); continue; }
        for (let r = 0; r < G[c].length; r++) { const o = G[c][r]; if (!o || !o.ch) continue; if (o.hl > 0) continue; x.globalAlpha = 1 - dim * .62; drawSym(o.ch, px(c) + o.dx, py(r, c) + o.dy, o, false, sz(c)); x.globalAlpha = 1; }
      }
      if (blocks) drawMine();
      if (hold.size && !sockets) hold.forEach(i => { const [X, Y] = at(i), w = cell * .94; const [c] = C(i); if (R[c] && !R[c].done) { x.fillStyle = D.frame[1]; x.fillRect(X - cell / 2, Y - cell / 2, cell, cell); const q = cellOf('W'); q.val = holdV[i] > 1 ? holdV[i] : 0; drawSym('W', X, Y, q); } rr(X - w / 2, Y - w / 2, w, w, 10); x.strokeStyle = hex('#ffd45a', .6 + .3 * Math.sin(clock / 200)); x.lineWidth = 3; x.stroke(); });
      x.restore();
      for (const c in reelWild) drawWild(+c, reelWild[c]);
      each((o, c, r) => { if (o.hl > 0 && o.ch && !(R[c] && !R[c].done)) drawSym(o.ch, px(c) + o.dx, py(r, c) + o.dy, o, false, sz(c)); });
      tools.forEach(q => drawSym(q.ch, q.x, q.y, q));
      if (wheel) drawWheel();
      if (spots) spots.forEach((v, i) => { if (v >= 2) { const [X, Y] = at(i); label('x' + v, X + cell * .2, Y + cell * .32, cell * .21, '#fff', '#b01060'); } });
      lines.forEach(L => { const k = Math.min(1, L.k); x.strokeStyle = L.col; x.lineWidth = 5; x.lineJoin = x.lineCap = 'round'; x.shadowColor = L.col; x.shadowBlur = 12; x.globalAlpha = .9; x.beginPath(); const n = (L.p.length - 1) * k; L.p.forEach(([X, Y], i) => { if (i <= n) x[i ? 'lineTo' : 'moveTo'](X, Y); else if (i - 1 < n) { const [a, d] = L.p[i - 1], f = n - i + 1; x.lineTo(a + (X - a) * f, d + (Y - d) * f); } }); x.stroke(); x.shadowBlur = 0; x.globalAlpha = 1; });
      bolts.forEach(B => { x.globalAlpha = B.life / B.max; [[9, hex(B.col, .35)], [3.5, '#fff']].forEach(([w, c]) => { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); B.L.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); }); x.globalAlpha = 1; });
      parts.forEach(p => { x.globalAlpha = Math.max(0, p.life / p.max); x.fillStyle = p.col; if (p.k === 'coin') { x.beginPath(); x.ellipse(p.x, p.y, p.s * 1.6, p.s * 1.6 * Math.abs(Math.cos(p.r)) + .6, 0, 0, TAU); x.fill(); } else if (p.k === 'shard') { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.beginPath(); x.moveTo(0, -p.s); x.lineTo(p.s * .8, p.s); x.lineTo(-p.s * .8, p.s * .6); x.fill(); x.restore(); } else { x.beginPath(); x.arc(p.x, p.y, p.s, 0, TAU); x.fill(); } });
      x.globalAlpha = 1;
      texts.forEach(f => { const k = f.life / f.max; x.globalAlpha = Math.min(1, k * 3); const s = k > .85 ? 1 + (k - .85) * 3 : 1; const hw = Math.min(W / 2 - 4, 60); label(f.txt, MV.clamp(f.x, hw, W - hw), Math.max(24, f.y - (1 - k) * 34), f.size * s, f.col, '#2a0a10', W - 20); x.globalAlpha = 1; });
      x.restore();
      if (flash > .01) { x.globalAlpha = Math.min(1, flash); x.fillStyle = flashC; x.fillRect(0, 0, W, H); x.globalAlpha = 1; }
    };
    const drawMine = () => {
      x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(gx, gy + rows * cell, cell * cols, cell * (T.deep + 1));
      const z = cell * .96;
      for (let c = 0; c < cols; c++) {
        if (R[c] && !R[c].done) { x.fillStyle = hex('#0c0812', .55); x.fillRect(gx + c * cell, gy + rows * cell, cell, 0); }
        for (let r = 0; r < T.deep; r++) {
          const b = blocks[c][r]; if (b.hp <= 0) continue;
          const sp = raster(T.art ? T.art[r] : 'b' + r, Math.max(8, Math.round(z * dpr))); if (!sp) continue;
          const X = px(c) + (Math.random() - .5) * b.sh, Y = by(r) + (Math.random() - .5) * b.sh;
          x.drawImage(sp.c, X - z / 2, Y - z / 2, z, z);
          const jw = lucky[c + '.' + r]; if (jw) { const js = raster('j', Math.max(8, Math.round(cell * .62 * dpr))), p = cell * (.6 + .03 * Math.sin(clock / 180 + c + r)); if (js) x.drawImage(js.c, X - p / 2, Y - p / 2, p, p); label(jw + 'x', X, Y + cell * .26, cell * .22, '#fff3a8', '#2a0a4a', cell * .8); }
          const k = 1 - b.hp / T.hp[r];
          if (k > 0) { x.strokeStyle = 'rgba(0,0,0,.75)'; x.lineWidth = Math.max(2, cell * .045); x.lineCap = 'round'; x.beginPath(); for (let j = 0; j < 2 + Math.round(k * 5); j++) { const a = j * 2.4 + c + r, l = cell * (.2 + .22 * k); x.moveTo(X, Y); x.lineTo(X + Math.cos(a) * l * .55 + Math.sin(a) * 4, Y + Math.sin(a) * l * .55); x.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); } x.stroke(); }
        }
        const open = chests[c], sp = raster(open ? 'c1' : 'c0', Math.max(8, Math.round(cell * .8 * dpr))), w = cell * .8 * (open ? 1 + .04 * Math.sin(clock / 160) : 1);
        if (sp) x.drawImage(sp.c, px(c) - w / 2, by(T.deep) - w / 2, w, w);
        if (open) label('x' + open, px(c), by(T.deep), cell * .32, '#fff3a8', '#5a2400', cell * .8);
      }
      x.fillStyle = 'rgba(255,255,255,.16)'; x.fillRect(gx, gy + rows * cell - 1, cell * cols, 2);
    };
    const drawWheel = () => {
      const X = W / 2, Y = gy + cell * TALL / 2, r = Math.min(W * .44, H * .5 - 62) * wheel.s, L = T.wheel[wheel.g], n = L.length, st = TAU / n, gold = wheel.g; if (r < 4) return;
      x.save(); x.fillStyle = hex('#12041f', .72); x.fillRect(0, 0, W, H); x.translate(X, Y);
      const gl = x.createRadialGradient(0, 0, r * .6, 0, 0, r * 1.3); gl.addColorStop(0, hex(gold ? '#ffd45a' : '#ff5ad0', .6)); gl.addColorStop(1, hex('#ff5ad0', 0)); x.fillStyle = gl; x.fillRect(-r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
      x.beginPath(); x.arc(0, 0, r, 0, TAU); x.fillStyle = gold ? '#8a4a08' : '#3a0a5a'; x.fill(); x.lineWidth = Math.max(4, r * .035); x.strokeStyle = '#ffd45a'; x.stroke();
      const R0 = r * .91, pal = gold ? ['#ffd45a', '#e0861a', '#fff0b0', '#c9600f'] : ['#ff3b6a', '#ffc21f', '#3a9aff', '#3edb8a', '#b44dff', '#ff8a3d'];
      x.rotate(wheel.a);
      for (let i = 0; i < n; i++) {
        const z = L[i], sp = typeof z === 'string';
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R0, i * st - st / 2, i * st + st / 2); x.closePath(); x.fillStyle = sp ? (z === 'up' ? '#ffffff' : '#1a0a3a') : pal[i % pal.length]; x.fill(); x.lineWidth = 2; x.strokeStyle = 'rgba(40,0,50,.55)'; x.stroke();
        if (wheel.hit === i) { x.fillStyle = hex('#ffffff', .4 + .4 * Math.sin(clock / 70)); x.fill(); }
        x.save(); x.rotate(i * st); x.translate(R0 * .7, 0); x.rotate(Math.PI / 2); label(z === 'up' ? t('mx.gold') : sp ? z : z + 'x', 0, 0, r * .115, sp ? (z === 'up' ? '#ffb01f' : '#ffe36b') : '#fff', '#2a0a3a', r * .34); x.restore();
      }
      x.rotate(-wheel.a);
      for (let i = 0; i < 24; i++) { const a = i * TAU / 24; x.fillStyle = (i + Math.floor(clock / 180)) % 2 ? '#fff8d0' : '#ff9a3a'; x.beginPath(); x.arc(Math.cos(a) * r * .955, Math.sin(a) * r * .955, r * .02, 0, TAU); x.fill(); }
      x.beginPath(); x.arc(0, 0, r * .2, 0, TAU); x.fillStyle = '#ffd45a'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#8a4a08'; x.stroke(); label('x' + wheel.m, 0, 0, r * .17, '#fff', '#8a2a08', r * .32);
      x.beginPath(); x.moveTo(0, -r * .84); x.lineTo(-r * .075, -r * 1.07); x.lineTo(r * .075, -r * 1.07); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#8a0c3a'; x.stroke();
      x.restore();
    };
    const drawWild = (c, w) => {
      const X = px(c), k = w.k, fh = cell * rows, h = fh * k, cy = gy + (w.r + .5) * cell, y0 = Math.max(gy, cy - h * (w.r + .5) / rows - (k < 1 ? 0 : 0)), y = gy + (y0 - gy) * (1 - k);
      x.save(); x.beginPath(); x.rect(gx + c * cell, y, cell, Math.max(2, h)); x.clip();
      const q = x.createLinearGradient(gx + c * cell, 0, gx + c * cell + cell, 0); q.addColorStop(0, '#4a0410'); q.addColorStop(.5, '#d0202a'); q.addColorStop(1, '#4a0410'); x.fillStyle = q; x.fillRect(gx + c * cell, gy, cell, fh);
      x.fillStyle = 'rgba(255,212,90,.16)'; for (let i = -2; i < 12; i++) { x.save(); x.translate(X, gy + fh / 2); x.rotate(i * TAU / 12 + clock / 4000); x.fillRect(0, -5, fh, 10); x.restore(); }
      if (w.st < 1) {
        const z = cell * .8, sp = raster('a', Math.max(8, Math.round(cell * .88 * dpr))), off = w.hit ? w.fall * fh * .5 : 0;
        if (sp) { x.drawImage(sp.c, X - z / 2, gy + fh * .08, z, z); x.globalAlpha = 1 - (w.fall || 0); x.drawImage(sp.c, X - z / 2, gy + fh * .92 - z + off, z, z); x.globalAlpha = 1; }
        label('x' + w.m, X, gy + fh * .08 + z + cell * .12, cell * .3, '#fff3a8', '#3a0408', cell * .9); x.globalAlpha = 1 - (w.fall || 0); label('x' + w.o, X, gy + fh * .92 - z - cell * .12 + off, cell * .3, '#fff', '#3a0408', cell * .9); x.globalAlpha = 1;
      } else { drawSym('W', X, gy + fh * .36, cellOf('W')); label('x' + w.m, X, gy + fh * .36 + cell * .72, cell * (.42 + .03 * Math.sin(clock / 150)), '#fff3a8', '#3a0408', cell * .94); }
      x.restore(); x.strokeStyle = '#ffd45a'; x.lineWidth = 3; x.strokeRect(gx + c * cell + 1.5, y + 1, cell - 3, Math.max(2, h) - 2);
    };

    const frame = now => {
      if (dead) return; raf = requestAnimationFrame(frame);
      const real = Math.min(50, now - lastT || 16); lastT = now; const dt = real * rush * pace * (opt().fast ? 2.1 : 1);
      if (!W || (stage.clientWidth && stage.clientWidth !== W)) layout(); if (!W) return;
      clock += real;
      const L = tws; tws = [];
      L.forEach(q => { q.t += dt; if (q.t < 0) { tws.push(q); return; } if (!q.from) { q.from = {}; for (const k in q.to) q.from[k] = q.o[k]; } const k = Math.min(1, q.t / q.ms), e = q.e(k); for (const p in q.to) q.o[p] = q.from[p] + (q.to[p] - q.from[p]) * e; if (k < 1) tws.push(q); else q.res(); });
      R.forEach(S => { if (S && !S.done) { S.v = Math.abs((S.lp == null ? S.p : S.lp) - S.p) / real; S.lp = S.p; } });
      const u = real / 16;
      parts = parts.filter(p => (p.life -= real) > 0); parts.forEach(p => { p.vy += p.g * u; p.x += p.vx * u; p.y += p.vy * u; p.r += p.vr * u; });
      texts = texts.filter(f => (f.life -= real) > 0); bolts = bolts.filter(b => (b.life -= real) > 0);
      shake *= Math.pow(.88, u); flash *= Math.pow(.9, u);
      draw(real);
    };

    const amt = v => MV.fmt(Math.floor(base * v + 1e-6));
    const showWin = async (v, ms = 450) => {
      const k = ++winSeq, el = $('b', winEl);
      if (v <= 0) { shown.v = 0; winEl.classList.remove('on'); el.textContent = amt(0); return; }
      winEl.classList.add('on'); const o = { v: v < shown.v ? 0 : shown.v }; let tick = 0;
      const p = tw(o, { v }, ms, 'out'); const iv = setInterval(() => { if (dead || k !== winSeq) return clearInterval(iv); shown.v = o.v; el.textContent = amt(o.v); if (ms > 600 && ++tick % 2) snd('tick'); }, 40);
      await p; clearInterval(iv); if (k === winSeq && !dead) { shown.v = v; el.textContent = amt(v); }
    };
    const fsDraw = o => { box.classList.toggle('fs', !!mode); fsEl.innerHTML = o || ''; };
    let left = 0, mult = 0, special = '';
    const hud = () => { if (!mode) return fsDraw(id === 'reef' && mult > 1 ? `<span>${t('mx.mult')} <b>x${mult}</b></span>` : ''); if (mode === 'hold') return fsDraw(`<span>${t('mx.resp')} <b>${left}</b></span>`); fsDraw(`<span>${t('mx.left')} <b>${left}</b></span>${id === 'miner' && floorN > 1 ? `<span>${t('mx.floor')} <b>${floorN}</b></span>` : ''}${['titan', 'temple', 'frost', 'hole', 'reef', 'miner'].includes(id) || D.mult ? `<span>${t('mx.mult')} <b>x${Math.max(1, mult)}</b></span>` : ''}${id === 'lagoon' ? `<span>${A.img(id, 'M')}<b>${got}</b>${lvlX > 1 ? `<b>x${lvlX}</b>` : ''}</span>` : ''}${special ? `<span class="mx-sp">${A.img(id, special)}</span>` : ''}`); };
    const clear = () => { lines = []; dim = 0; reelWild = {}; each(o => { o.hl = 0; o.s = 1; o.a = 1; o.rot = 0; }); };

    const put = (gr, v) => gr.map((col, c) => [...col].map((ch, r) => { const o = cellOf(ch); const q = v && v[c * rows + r]; if (q && !(ch === 'W' && q < 2)) o.val = q; return o; }));
    const scatN = (gr, upto) => { let best = 0; for (const s of D.scat) { let n = 0; for (let c = 0; c < upto; c++) if (gr[c].includes(s)) n += D.multi && D.multi.includes(s) ? [...gr[c]].filter(q => q === s).length : 1; if (n >= D.need[s] - 1) best = Math.max(best, n); } return best; };
    const landed = (gr, c) => { let hit = false; D.scat.forEach(s => { [...gr[c]].forEach((ch, r) => { if (ch === s) { hit = true; const o = G[c][r]; tw(o, { s: 1.22 }, 120).then(() => tw(o, { s: 1 }, 220, 'back')); burst(px(c), py(r, c), 12, D.cols, 3); } }); }); snd(hit ? 'scatter' : 'stop'); };

    const ST = {
      async spin(s) {
        clear(); if (s.left != null) { left = s.left; hud(); }
        if (s.m != null) { mult = s.m; hud(); }
        if (!mode && !s.re) { showWin(0); tot = 0; } else shown.v = tot;
        if (s.hp) newFloor(s.lk, 1);
        if (s.gold) golds = s.gold; else if (id === 'alley') golds = null;
        if (!mode && id === 'miner') { mult = 0; }
        if (id === 'candy' && !s.keep) spots = null;
        hold = new Set(s.hold || []); holdV = s.v || {};
        snd('whoosh');
        const next = put(s.g, s.v);
        if (D.kind === 'drop') {
          await Promise.all(G.map((col, c) => Promise.all(col.map((o, r) => tw(o, { dy: H }, 240, 'in', c * 28 + (col.length - r) * 12)))));
          if (dead) return;
          let extra = 0; const ps = [];
          G = next; each((o, c, r) => { o.dy = -(gy + colH(c) * (G[c].length - r + 1)); });
          for (let c = 0; c < cols; c++) {
            if (scatN(s.g, c) && c < cols) extra += 380;
            const d = c * 60 + extra; if (extra) wait(d - 200).then(() => { if (!dead) { antic = c; snd('antic'); } });
            ps.push(Promise.all(G[c].map((o, r) => tw(o, { dy: 0 }, 380, 'land', d + (G[c].length - 1 - r) * 26))).then(() => { if (!dead) { antic = -1; landed(s.g, c); } }));
          }
          await Promise.all(ps);
        } else {
          let extra = 0; const ps = [];
          R = G.map((col, c) => {
            if (s.nud && s.nud.includes(c)) { G[c] = next[c]; G[c].forEach(o => { o.dy = -cell; }); ps.push(Promise.all(G[c].map(o => tw(o, { dy: 0 }, 420, 'back'))).then(() => { if (!dead) snd('lock'); })); return null; }
            const want = s.re ? 0 : scatN(s.g, c); if (want) extra += 1050;
            const n = 9 + c * 3 + Math.round(extra / 55), list = [...s.g[c], ...Array.from({ length: n }, rndCh), ...col.map(o => o.ch && A[id][key(o.ch)] ? o.ch : rndCh())];
            const S = { list, p: n + rows, v: 0, done: false };
            if (want) wait(560 + (c - 1) * 170 + extra - 1050).then(() => { if (!dead) { antic = c; snd('antic'); } });
            ps.push(tw(S, { p: 0 }, 560 + c * 170 + extra, 'reel').then(() => { if (dead) return; S.done = true; G[c] = next[c]; antic = -1; landed(s.g, c); }));
            return S;
          });
          await Promise.all(ps); R = R.map(() => null); G = next;
        }
        if (s.nud && s.m > 1) { fly('x' + s.m, W / 2, gy + GH() / 2, '#8affc0', Math.max(30, cell * .6), 900); }
        antic = -1;
      },
      async win(s) {
        const cells = [...new Set(s.w.flatMap(w => w.c))];
        tw({ get d() { return dim; }, set d(v) { dim = v; } }, { d: 1 }, 160);
        cells.forEach(i => { const o = g(i); tw(o, { hl: 1 }, 160); });
        if (T.lines) s.w.forEach((w, i) => { const L = { p: T.lines[w.l].map((y, c) => [px(c), py(y)]).slice(0, w.c.length), col: ['#ffd45a', '#3edb8a', '#4ac8ff', '#ff6fcf', '#b48cff', '#ff8a3d'][w.l % 6], k: 0 }; lines.push(L); tw(L, { k: 1 }, 300, 'out', Math.min(400, i * 60)); });
        else s.w.forEach(w => { const X = w.c.reduce((a, i) => a + at(i)[0], 0) / w.c.length, Y = w.c.reduce((a, i) => a + at(i)[1], 0) / w.c.length; fly(amt(w.x), X, Y, '#fff3a8', Math.max(18, cell * .3)); if (w.m > 1) fly('x' + w.m, X, Y + cell * .4, '#ff9aff', Math.max(18, cell * .34), 1300); });
        if (T.lines) fly('+' + amt(s.x), W / 2, gy + GH() / 2, '#fff3a8', Math.max(26, cell * .36), 1200);
        snd(s.x >= 5 ? 'win' : 'coin'); if (s.x >= 10) { boom(10); burst(W / 2, gy + GH() / 2, 50, '#ffd45a', 8, { k: 'coin', up: 3 }); }
        if (s.um > 1) fly('x' + s.um, W / 2, gy + GH() / 2, '#8affc0', Math.max(30, cell * .6), 1100);
        showWin(tot + s.run, 350);
        await wait(D.kind === 'drop' ? 620 : 850);
        if (s.sp) spots = s.sp;
        if (s.gold) { golds = s.gold; snd('gem'); }
        if (s.nm) { mult = s.nm; hud(); }
        if (D.kind === 'drop') {
          snd('pop');
          cells.forEach(i => { const [X, Y] = at(i), o = g(i); burst(X, Y, 9, D.cols, 4, { k: D.shard || 'shard' }); tw(o, { s: 0, rot: .5 }, 200, 'in'); });
          if (id === 'titan' || D.bolt) { const i = cells[0]; bolt(W / 2, 0, ...at(i)); snd('zap'); }
          await wait(210); cells.forEach(i => { const [c, r] = C(i); G[c][r] = { ...G[c][r], gone: true, ch: '' }; }); lines = []; dim = 0;
        } else { await wait(150); }
      },
      async fall(s) {
        const next = put(s.g);
        for (let c = 0; c < cols; c++) {
          const keep = []; G[c].forEach((o, r) => { if (!o.gone) keep.push([o, r]); });
          const len = G[c].length, n = len - keep.length, h = colH(c); for (let r = 0; r < len; r++) { const o = next[c][r]; o.dy = r < n ? -(n + .6) * h - gy * .2 : (keep[r - n][1] - r) * h; }
        }
        G = next; const ps = []; each((o, c, r) => { if (o.dy) ps.push(tw(o, { dy: 0 }, 300, 'land', c * 14 + (G[c].length - r) * 10)); });
        await Promise.all(ps); snd('stop');
      },
      async orb(s) {
        dim = .6;
        for (const [i, v] of s.o) { const [X, Y] = at(i), o = g(i); o.hl = 1; snd('zap'); bolt(X, Y, W / 2, 40, '#ffe36b'); burst(X, Y, 18, ['#ffe36b', '#fff'], 5); fly('x' + v, X, Y - cell * .3, '#fff', 34); boom(6); await wait(430); }
        if (mode) { mult = s.m; hud(); }
        await banner(`<b>x${s.m}</b>`, 750, 'mult'); snd('rise'); boom(14, .4, '#ffe9a0'); await showWin(tot + s.x, 700); await wait(250);
      },
      async end(s) {
        tot = s.t; if (s.x > 0) await showWin(tot, 250);
        if (s.x >= 15 && mode) { snd('big'); boom(10); burst(W / 2, H / 2, 70, ['#ffd45a', '#ffe9a0'], 9, { k: 'coin', up: 4 }); await banner(`<span>${t(s.x >= 100 ? 'fx.mega' : s.x >= 40 ? 'fx.huge' : 'fx.big')}</span><b>${amt(s.x)}</b>`, 1500, 'big'); }
        else if (mode) await wait(s.x ? 350 : 220);
        if (D.kind !== 'drop' && s.x) { lines = []; }
      },
      async scat(s) {
        dim = .7; if (s.g) s.c.forEach(i => { const o = g(i); o.ch = '*'; }); s.c.forEach(i => { g(i).hl = 1; }); snd('fanfare'); boom(8);
        for (let k = 0; k < 3; k++) { s.c.forEach(i => burst(...at(i), 10, D.cols, 4)); await wait(330); }
        if (s.x) { tot = s.t; fly('+' + amt(s.x), W / 2, H / 2, '#fff3a8', 40); showWin(tot, 400); await wait(500); }
      },
      async more(s) { left = s.left; hud(); snd('lvl'); boom(8, .3, '#ffe9a0'); await banner(`<b>+${s.n}</b><span>${t('mx.fs')}</span>`, 1400, 'big'); dim = 0; clear(); },
      async spots(s) { spots = s.sp; },
      async myst(s) {
        lines = []; snd('rise'); const L = s.c.map(i => g(i)); L.forEach(o => { o.hl = 1; });
        await Promise.all(L.map((o, k) => tw(o, { s: 0, rot: .4 }, 180, 'in', k * 40))); if (dead) return;
        L.forEach(o => { o.ch = s.s; o.rot = 0; }); s.c.forEach(i => burst(...at(i), 10, D.cols, 4)); snd('gem');
        await Promise.all(L.map((o, k) => tw(o, { s: 1 }, 300, 'back', k * 40))); L.forEach(o => { o.hl = 0; }); await wait(220);
      },
      async intro(s) {
        const ids = Object.keys(A[id]).filter(k => D.reveal && D.reveal.includes(k));
        full.className = 'mx-full on'; full.innerHTML = `<div class="mx-card"><div class="mx-ci">${A.img(id, s.s ? D.reveal[0] : D.icon[s.b])}</div><h3>${t(`mx.${id}.${s.b}`)}</h3>${s.b === 'hold' ? '' : `<div class="mx-n num">${s.n}</div><em>${t(s.b === 'wheel' ? 'mx.wspins' : 'mx.fs')}</em>`}<p>${t(`mx.${id}.${s.b}D`)}</p><small>${t('mx.go')}</small></div>`;
        snd('gong'); boom(16, .7, D.rim[0]);
        if (s.s) { const im = $('.mx-ci img', full); for (let k = 0; k < 16 && !dead; k++) { im.src = A.uri(id, ids[k % ids.length]); snd('tick'); await wait(60 + k * 14); } if (!dead) { im.src = A.uri(id, s.s); $('.mx-ci', full).classList.add('got'); snd('gem'); } }
        await tap(opt().fast || replay || bp.auto() ? 1700 : 4200);
        full.className = 'mx-full'; full.innerHTML = '';
        mode = s.b; left = s.n; mult = 0; special = s.s || ''; stage.classList.add('mx-bonus'); clear(); if (id !== 'candy') spots = null; flash = 1; flashC = '#ffffff';
        if (s.b === 'hold') { sockets = new Map(); each((o, c, r, i) => { const v = s.v[i]; if (v) { o.ch = 'O'; o.k = v.t === 'coin' ? '' : v.t; o.val = v.v; o.tag = v.t; sockets.set(i, v); } else o.ch = ''; }); }
        if (s.hp) newFloor(s.lk, 1); golds = null;
        got = 0; lvlX = 1; mult = s.m || 1;
        if (s.b === 'wheel') { wheel = { g: 0, a: -Math.PI / 2, s: 0, m: 1, hit: -1 }; hud(); await tw(wheel, { s: 1 }, 600, 'back'); }
        hud(); await wait(300);
      },
      async outro(s) {
        if (s.x > 0) { snd('big'); UI.fx.rain(s.x >= 50 ? 160 : 70); }
        full.className = 'mx-full on out'; full.innerHTML = `<div class="mx-card"><h3>${t('mx.total')}</h3><div class="mx-n num sm">0.00</div><em class="num">${MV.fmtX(s.x)}</em><small>${t('mx.go')}</small></div>`;
        const o = { v: 0 }, el = $('.mx-n', full), iv = setInterval(() => { if (dead) return clearInterval(iv); el.textContent = amt(o.v); if (o.v < s.x) snd('tick'); }, 50);
        tw(o, { v: s.x }, s.x >= 50 ? 2200 : 1200, 'out').then(() => { clearInterval(iv); if (dead) return; el.textContent = amt(s.x); snd('lvl'); boom(8); });
        await tap(opt().fast || replay || bp.auto() ? 3600 : 6000, 900);
        clearInterval(iv);
        full.className = 'mx-full'; full.innerHTML = ''; mode = ''; special = ''; spots = null; wheel = null; golds = null; mult = 0; if (blocks) newFloor([], 1); hold = new Set(); stage.classList.remove('mx-bonus'); clear(); flash = .8; flashC = '#ffffff';
        if (sockets) { sockets = null; each(q => { q.ch = rndCh(); q.val = 0; q.tag = ''; q.k = ''; }); }
        hud();
      },
      async cap() { snd('big'); UI.fx.rain(200); await banner(`<span>${t('mx.cap')}</span><b>${MV.fmtX(T.cap)}</b>`, 2600, 'big'); },
      async stick(s) { s.c.forEach(i => { hold.add(i); const o = g(i); o.s = 1.4; tw(o, { s: 1 }, 320, 'back'); burst(...at(i), 14, ['#ffd45a', '#fff'], 4); }); snd('lock'); await wait(380); },
      async duel(s) {
        for (const d of s.v) {
          const w = reelWild[d.c] = { r: d.r, m: d.m, o: d.o, k: 0, st: 0, fall: 0 };
          snd('rise'); await tw(w, { k: 1 }, 380, 'out'); await wait(600);
          snd('shot'); w.hit = 1; boom(16, .5, '#ffe9a0'); burst(px(d.c), gy + cell * rows * .8, 26, ['#ff5a3a', '#ffd45a'], 6); await tw(w, { fall: 1 }, 420, 'in'); w.st = 1; await wait(320);
        }
      },
      async exp(s) {
        lines = []; dim = .5; special = s.s; snd('rise');
        for (const c of s.cols) { const r0 = G[c].findIndex(o => o.ch === s.s); G[c].forEach((o, r) => { if (r !== r0) { o.ch = s.s; o.s = 0; o.hl = 1; tw(o, { s: 1 }, 320, 'back', Math.abs(r - r0) * 90); } else o.hl = 1; }); burst(px(c), gy + cell * rows / 2, 20, D.cols, 5); snd('gem'); await wait(300); }
        boom(10); fly('+' + amt(s.x), W / 2, gy + cell * rows / 2, '#fff3a8', 44, 1500); snd(s.x >= 10 ? 'big' : 'win'); burst(W / 2, H / 2, 40, '#ffd45a', 7, { k: 'coin', up: 3 }); await showWin(tot + s.run, 800); await wait(500);
      },
      async walk(s) {
        lines = []; each(o => { o.hl = 0; }); dim = .35; snd('whoosh');
        const go = s.m.map(([a]) => g(a)), off = s.out.map(i => g(i)); go.forEach(o => { o.hl = .6; }); off.forEach(o => { o.hl = .6; });
        s.m.forEach(([a]) => burst(...at(a), 8, D.cols, 3));
        await Promise.all([...go.map(o => tw(o, { dx: -cell }, 460, 'io')), ...off.map(o => tw(o, { dx: -cell * .9, a: 0 }, 420, 'in'))]); if (dead) return;
        s.m.forEach(([a]) => { const [c, r] = C(a); G[c][r] = cellOf(rndCh()); }); s.out.forEach(i => { const [c, r] = C(i); G[c][r] = cellOf(rndCh()); });
        s.m.forEach(([, b]) => { const [c, r] = C(b); G[c][r] = cellOf('W'); });
        dim = 0; snd('lock'); await wait(160);
      },
      async howl(s) { mult = s.m; hud(); snd('rise'); s.c.forEach(i => { const o = g(i); o.s = 1.4; tw(o, { s: 1 }, 320, 'back'); burst(...at(i), 16, D.cols, 5); }); fly('x' + s.m, W / 2, gy + GH() / 2, '#bff0ff', Math.max(34, cell * .6), 1100); boom(8); await wait(520); },
      async fish(s) {
        each(o => { o.hl = 0; }); lines = []; dim = .6; got = s.got - s.m.length;
        for (const m of s.m) {
          const o = g(m); o.hl = 1; got++; hud(); snd('gem'); burst(...at(m), 14, D.cols, 4);
          for (const [i, v] of s.f) { const f = g(i), q = { ch: 'F', ...cellOf('F'), x: at(i)[0], y: at(i)[1], val: v }; f.hl = 1; tools.push(q); snd('coin'); tw(q, { x: at(m)[0], y: at(m)[1], s: .35 }, 420, 'io').then(() => { tools = tools.filter(z => z !== q); if (!dead) burst(...at(m), 5, '#ffd45a', 3, { k: 'coin', up: 2 }); }); await wait(170); }
          await wait(s.f.length ? 430 : 200); tw(o, { s: 1.25 }, 110).then(() => tw(o, { s: 1 }, 200, 'back'));
        }
        if (s.x) { if (s.u > 1) await banner(`<b>x${s.u}</b>`, 600, 'mult'); fly('+' + amt(s.x), W / 2, gy + GH() / 2, '#fff3a8', 40, 1300); snd(s.x >= 10 ? 'big' : 'win'); if (s.x >= 5) burst(W / 2, gy + GH() / 2, 40, '#ffd45a', 7, { k: 'coin', up: 3 }); await showWin(tot + s.run, 600); }
        await wait(250);
      },
      async level(s) { left = s.left; hud(); snd('lvl'); boom(10, .4, '#ffe9a0'); await banner(`<b>+${s.n}</b><span>${t('mx.fs')}</span>`, 1400, 'big'); },
      async lvl(s) { lvlX = s.u; hud(); snd('fanfare'); boom(12, .4, '#bfe6ff'); await banner(`<span>${t('mx.catch')}</span><b>x${s.u}</b>`, 1500, 'big'); },
      async wheel(s) {
        if (!wheel) return; wheel.hit = -1; const n = T.wheel[s.g].length, st = TAU / n, base0 = -Math.PI / 2 - s.i * st + (Math.random() - .5) * st * .6; let to = base0; while (to < wheel.a + TAU * 4) to += TAU;
        let last = Math.floor(wheel.a / st); const iv = setInterval(() => { if (dead || !wheel) return clearInterval(iv); const k = Math.floor(wheel.a / st); if (k !== last) { last = k; snd('tick'); } }, 45);
        snd('whoosh'); await tw(wheel, { a: to }, 3400, 'out'); clearInterval(iv); if (dead) return;
        wheel.hit = s.i; boom(8, .25, '#ffe9a0'); left = s.left; hud();
        if (s.z === 'up') { snd('fanfare'); await banner(`<b>${t('mx.gold')}</b>`, 1200, 'big'); await tw(wheel, { s: 0 }, 260, 'in'); wheel.g = 1; wheel.hit = -1; snd('gong'); await tw(wheel, { s: 1 }, 500, 'back'); }
        else if (s.x) { snd(s.x >= 30 ? 'big' : 'win'); burst(W / 2, gy + cell * TALL / 2, 50, ['#ffd45a', '#ff5ad0', '#fff'], 8, { up: 3 }); await banner(`<b>${MV.fmtX(s.x)}</b><span>+${amt(s.x)}</span>`, 1200, 'big'); await showWin(tot + s.sum, 500); await wait(250); }
        else { wheel.m = s.m; snd('lvl'); await banner(`<b>${s.z}</b>`, 900, 'mult'); }
      },
      async dig(s) {
        const from = tot + digSum;
        for (const e of s.h) {
          if (dead) return;
          const o = g(e.i), [X, Y] = at(e.i), c0 = e.to != null ? e.to : C(e.i)[0], top = () => { const k = (blocks[c0] || []).findIndex(b => b.hp > 0); return k < 0 ? T.deep : k; };
          const q = { ...cellOf(e.t), x: X, y: Y }; tools.push(q); o.a = .25;
          q.s = 1.15; snd('whoosh'); await tw(q, { x: px(c0), y: by(top()) - cell * .68, s: 1.05 }, 210, 'io'); if (dead) return;
          const strike = z => {
            const b = blocks[z.c] && blocks[z.c][z.r]; if (!b) return; b.hp = z.hp; b.sh = 8; tw(b, { sh: 0 }, 200); const bx = px(z.c), b2 = by(z.r);
            burst(bx, b2, 6, ['#b08a6a', '#8a8e9a', '#fff'], 3, { k: 'shard' });
            if (z.hp) return snd('stop');
            snd('pop'); burst(bx, b2, 16, [['#b07a4a'], ['#a8aeb8'], ['#ffd45a'], ['#59e0ff', '#b48cff']][z.r] || ['#fff'], 5, { k: 'shard' });
            if (z.j) { snd('gem'); boom(8); burst(bx, b2, 24, ['#ff7ad0', '#b48cff', '#fff'], 6); delete lucky[z.c + '.' + z.r]; }
            if (z.x) fly('+' + amt(z.x), bx, b2, z.j ? '#ff9aff' : '#fff3a8', Math.max(16, cell * (z.j ? .42 : .28)), z.j ? 1500 : 900);
          };
          if (e.t === 'T') {
            q.hl = 1; for (let k = 0; k < 3; k++) { snd('tick'); await tw(q, { s: 1.45 }, 110); await tw(q, { s: 1 }, 90); }
            if (dead) return; tools = tools.filter(z => z !== q); snd('boom'); boom(26, .6, '#ffb05a');
            burst(q.x, q.y + cell * .4, 70, ['#ff8a1f', '#ffd45a', '#ff3a1f', '#5a3a2a'], 10); burst(q.x, q.y + cell * .4, 20, '#4a4048', 5, { s: 9, g: -.03 });
            fly('BOOM', q.x, q.y, '#ff8a1f', Math.max(28, cell * .6), 800); e.d.forEach(strike); await wait(380);
          } else if (e.t === 'R') {
            snd('rise'); for (const z of e.d) { await tw(q, { y: by(z.r) - cell * .2, rot: q.rot + 3 }, 120, 'lin'); if (dead) return; strike(z); boom(6); } await wait(120);
          } else for (const z of e.d) {
            tw(q, { x: px(z.c), y: by(z.r) - cell * .6 }, 90);
            for (let k = 0; k < z.n; k++) { await tw(q, { rot: -.6 }, 60, 'out'); await tw(q, { rot: .5 }, 50, 'in'); if (dead) return; if (k === z.n - 1) strike(z); else { const b = blocks[z.c] && blocks[z.c][z.r]; if (b) { b.hp = z.hp + z.n - 1 - k; b.sh = 6; tw(b, { sh: 0 }, 130); } snd('stop'); burst(px(z.c), by(z.r) - cell * .3, 4, ['#b08a6a', '#fff'], 2, { k: 'shard' }); } }
          }
          tools = tools.filter(z => z !== q); if (e.run) showWin(from + e.run, 160);
          for (const ch of e.o || []) { chests[ch.c] = ch.m; if (ch.t) { mult = ch.t; hud(); } snd('gem'); boom(12, .3, '#ffe9a0'); burst(px(ch.c), by(T.deep), 34, ['#ffd45a', '#fff3a8'], 7, { k: 'coin', up: 3 }); await banner(`<b>x${ch.m}</b>`, 750, 'mult'); }
          if (e.fl) { snd('fanfare'); boom(18, .5, '#ffe9a0'); await banner(`<span>${t('mx.floor')} ${e.fl.n}</span><b>x${e.fl.n}</b>`, 1300, 'big'); if (dead) return; newFloor(e.fl.lk, e.fl.n); hud(); }
          await wait(40);
        }
        each(o => { o.a = 1; });
      },
      async rain(s) {
        lines = []; each(o => { o.hl = 0; }); dim = .6; const set = new Map(s.v.map(e => [e[0], e])); snd('rise'); boom(10, .5, '#bfe6ff');
        if (id === 'alley') each(o => { if (o.ch === 'R') { o.hl = 1; o.s = 1.4; tw(o, { s: 1 }, 400, 'back'); } });
        await wait(id === 'alley' ? 600 : 200);
        const tier = v => v >= 25 ? 'co2' : v >= 4 ? 'co1' : 'co0', done = [];
        const open = async e => { const o = g(e[0]); tw(o, { s: 0 }, 90, 'in').then(() => { if (dead) return; o.ch = e[1]; o.k = e[1] === 'O' ? tier(e[2]) : ''; o.val = e[1] === 'P' ? 0 : e[2]; o.tag = ''; o.rot = 0; o.hl = 1; tw(o, { s: 1 }, 240, 'back'); burst(...at(e[0]), 6, ['#ffd45a', '#fff'], 4); snd(e[1] === 'O' ? 'coin' : 'gem'); }); await wait(Math.max(50, 110 - s.v.length * 3)); };
        for (const e of set.values()) { if (dead) return; await open(e); }
        await wait(420); const coins = s.v.filter(e => e[1] === 'O').map(e => g(e[0])); let sum = coins.reduce((a, o) => a + o.val, 0);
        for (const e of s.v.filter(z => z[1] === 'X')) { if (dead) return; const o = g(e[0]); o.s = 1.4; tw(o, { s: 1 }, 260, 'back'); snd('zap'); boom(8); coins.forEach(z => { z.val *= e[2]; z.k = tier(z.val); z.s = 1.25; tw(z, { s: 1 }, 260, 'back'); }); s.v.forEach(z => { if (z[1] === 'O') bolt(...at(e[0]), ...at(z[0]), '#8affc0'); }); sum *= e[2]; await wait(520); }
        for (const e of s.v.filter(z => z[1] === 'P')) { if (dead) return; const o = g(e[0]); o.s = 1.4; tw(o, { s: 1 }, 260, 'back'); snd('gem'); boom(8); s.v.forEach(z => { if (z[0] !== e[0]) bolt(...at(z[0]), ...at(e[0]), '#ffd45a'); }); o.val = e[2]; await wait(560); }
        fly('+' + amt(s.x), W / 2, gy + GH() / 2, '#fff3a8', Math.max(34, cell * .5), 1400); snd(s.x >= 10 ? 'big' : 'win'); if (s.x >= 5) burst(W / 2, gy + GH() / 2, 50, '#ffd45a', 8, { k: 'coin', up: 3 });
        await showWin(tot + s.run, 600); await wait(450); dim = 0; each(o => { o.hl = 0; });
      },
      async dug(s) { digSum = s.sum; await wait(160); },
      async chests(s) { snd('rise'); boom(14, .4, '#ffe9a0'); await banner(`<b>x${s.m}</b>`, 900, 'mult'); await showWin(tot + s.x, 800); await wait(250); },
      async resp(s) {
        rolling = true; snd('whoosh'); left = Math.max(0, left - 1); hud(); await wait(750); rolling = null;
        for (const q of s.got) {
          const o = g(q.i); o.ch = 'O'; o.k = q.t === 'coin' ? '' : q.t; o.tag = q.t; o.val = q.v; o.s = 0; sockets.set(q.i, q); tw(o, { s: 1 }, 320, 'back'); burst(...at(q.i), 16, ['#ffd45a', '#ff8a1f'], 5); snd(q.t === 'coin' ? 'coin' : 'gem');
          if (q.t === 'coll') { o.hl = 1; sockets.forEach((_, i) => { if (i !== q.i) bolt(...at(i), ...at(q.i), '#c88aff'); }); snd('zap'); boom(10); await wait(600); o.hl = 0; }
          else if (q.t === 'dbl') { snd('zap'); boom(12, .3, '#ff8a1f'); sockets.forEach((_, i) => { const z = g(i); if (i !== q.i && z.tag === 'coin') { z.val *= 2; z.s = 1.3; tw(z, { s: 1 }, 320, 'back'); burst(...at(i), 8, '#ff8a1f', 4); } }); await wait(700); }
          else if (['mini', 'minor', 'major'].includes(q.t)) { snd('lvl'); boom(12, .4, '#ffe9a0'); await banner(`<b>${q.t.toUpperCase()}</b><span>${amt(q.v)}</span>`, 1300, 'big'); }
          showWin(tot + q.sum, 200); await wait(240);
        }
        if (s.got.length) { left = s.life; hud(); await wait(150); }
      },
      async act(s) {
        const o = g(s.i), ty = s.t.replace(/^p/, ''), c = ty === 'col' ? '#c88aff' : ty === 'pay' ? '#3edb8a' : '#ff5a3a'; o.hl = 1; o.s = 1.25; tw(o, { s: 1 }, 260, 'back');
        fly(t('mx.' + id + '.a.' + ty), ...at(s.i), c, Math.max(16, cell * .24), 900);
        if (ty === 'col') { snd('zap'); s.from.forEach(j => { bolt(...at(j), ...at(s.i), c); burst(...at(j), 6, c, 3); }); await wait(420); }
        for (const [j, v] of s.up) {
          const q = g(j); if (j !== s.i && ty !== 'col') { bolt(...at(s.i), ...at(j), c); snd(ty === 'snp' ? 'shot' : 'coin'); }
          q.val = v; q.s = 1.3; tw(q, { s: 1 }, 260, 'back'); burst(...at(j), 10, [c, '#ffd45a'], 4);
          if (ty === 'snp') { boom(6); await wait(230); } else await wait(70);
        }
        showWin(tot + s.sum, 300); await wait(380); o.hl = 0;
      },
      async grand(s) { snd('big'); boom(26, 1, '#fff3a8'); UI.fx.rain(220); await banner(`<b>GRAND</b><span>${amt(s.x)}</span>`, 3000, 'big'); },
      async collect(s) {
        const ids = [...sockets.keys()].sort((a, b) => a - b);
        for (const i of ids) { const o = g(i); o.hl = 1; snd('coin'); burst(...at(i), 6, '#ffd45a', 4, { k: 'coin', up: 2 }); await wait(90); }
        tot = s.t; await showWin(tot, 500); await wait(300);
      }
    };
    function mine() { return Array.from({ length: cols }, () => T.hp.map(hp => ({ hp, sh: 0 }))); }
    function newFloor(lk, n) { blocks = mine(); chests = {}; lucky = {}; floorN = n; if (n === 1) digSum = 0; (lk || []).forEach(v => { lucky[v[0] + '.' + v[1]] = v[2]; }); }
    if (T.deep) blocks = mine();
    let tapF = null;
    const tap = async (ms, min = 500) => { let go = false; tapF = () => { go = true; }; let n = 0; while (!dead && !halt && n < ms && !(go && n >= min)) { await MV.sleep(60); n += 60 * pace; } tapF = null; };
    root.addEventListener('click', () => { if (tapF) tapF(); else if (running) rush = 3; });

    let doneF = null;
    const tell = async out => {
      base = out.base; tot = 0; shown.v = 0; winEl.classList.remove('on'); let bonus = false;
      for (const s of out.st) { if (dead || halt) break; if (s.k === 'intro') bonus = true; if (s.k === 'spin') rush = 1; if (Object.prototype.hasOwnProperty.call(ST, s.k)) await ST[s.k](s); }
      return bonus;
    };
    const settle = () => { full.className = 'mx-full'; full.innerHTML = ''; ban.innerHTML = ''; mode = ''; special = ''; spots = null; golds = null; mult = 0; wheel = null; tools = []; if (blocks) newFloor([], 1); hold = new Set(); antic = -1; rolling = null; R = R.map(() => null); texts = []; bolts = []; shake = 0; flash = 0; stage.classList.remove('mx-bonus'); sockets = null; G = G.map(col => col.map(q => cellOf(q.ch || rndCh()))); clear(); hud(); };
    if (replay) {
      full.className = 'mx-full'; layout(); raf = requestAnimationFrame(frame);
      return {
        async play(out) { if (running || dead) return false; running = true; rush = 1; mode = ''; try { snd('bet'); await tell(out); if (halt) { settle(); halt = false; } dim = 0; if (!dead && out.x > 0) await showWin(out.x, 200); } finally { running = false; rush = 1; halt = false; } return !dead; },
        speed(v) { pace = v; },
        skip() { if (!running || halt || dead) return; halt = true; const L = tws; tws = []; L.forEach(q => { Object.assign(q.o, q.to); q.res(); }); },
        destroy() { dead = true; cancelAnimationFrame(raf); tws.forEach(q => q.res()); tws = []; }
      };
    }
    const go = async (bet, buy, gift) => {
      if (running || dead) return null;
      running = true; rush = 1;
      try {
        const cost = buy ? T.buys[buy] : 1;
        const res = gift === 'wheel' ? await MV.B.whPlay() : /^c/.test(gift || '') ? await MV.B.card(+gift.slice(1)) : gift ? await MV.B.gift(gift) : await MV.B.play(id, bet * cost, buy ? { buy } : {}, 420000); if (!res) return null;
        if (gift === 'wheel') MV.emit('wheel'); else if (/^c/.test(gift || '')) MV.emit('cards'); else if (gift) MV.Bonus.used(gift);
        if (dead) { res.done(); return null; }
        doneF = res.done; snd('bet'); 
        const bonus = await tell(res.out); MV.Replay.keep(id, res);
        doneF = null; res.done();
        const row = res.row; if (dead) return { win: row.p > 0, profit: row.p };
        dim = 0; if (res.out.x > 0) { await showWin(res.out.x, 200); if (bonus) { if (row.p > 0) UI.fly('+' + MV.fmt(row.p), 'pos'); } else UI.celebrate(row, root); }
        return { win: row.p > 0, profit: row.p };
      } finally { running = false; rush = 1; buyState(); }
    };

    const bp = UI.betPanel(panel, { game: id, auto: true, label: t('slots.spin'), onBet: a => go(a), onAmt: () => buyState() });
    const buys = Object.keys(T.buys);
    bp.extra.innerHTML = `<div class="bn-slot"></div><div class="fld"><label>${t('mx.buy')}</label><div class="mx-buys">${buys.map(b => `<button class="mx-buy" data-buy="${b}" style="--ba:${D.col[0]};--bb:${D.col[1]}">${A.img(id, D.icon[b])}<span><b>${t(`mx.${id}.${b}`)}</b><i class="num"></i></span></button>`).join('')}</div></div><button class="btn bn-open" style="width:100%">${MV.icon('gift')}${t('bn.offer')}</button><button class="btn pt" style="width:100%">${MV.icon('stack')}${t('slots.paytable')}</button><button class="btn rp-open" style="width:100%">${MV.icon('replay')}${t('rp.nav')}</button><div class="mut s-note">${t(`mx.${id}.note`)}</div>`;
    function buyState() { if (!bp) return; $$('[data-buy]', panel).forEach(b => { const c = bp.amt() * T.buys[b.dataset.buy]; $('i', b).innerHTML = MV.coinSvg() + MV.fmtShort(c); b.classList.toggle('poor', c > MV.bal()); }); }
    const offBal = MV.on('bal', buyState); buyState();
    const giftState = () => { const el = $('.bn-slot', panel); if (el) el.innerHTML = MV.Packs.strip(id) + MV.Wheel.strip(id) + MV.Bonus.strip(id); };
    const runGift = async n => { if (running || dead || bp.btn.disabled) return; bp.lock(true); bp.btn.disabled = true; try { await go(0, '', n); } finally { if (!dead) { bp.lock(false); bp.btn.disabled = false; buyState(); giftState(); } } };
    const offGift = MV.on('bonus', giftState), offWh = MV.on('wheel', giftState), offCd = MV.on('cards', giftState); giftState();
    const want = MV.Packs.take(id) || MV.Wheel.take(id) || MV.Bonus.take(id); if (want) setTimeout(() => runGift(want), 700);
    bp.extra.addEventListener('click', e => {
      const b = e.target.closest('[data-buy]');
      if (b && !b.disabled && !running) {
        const k = b.dataset.buy, bet = bp.amt(), c = bet * T.buys[k]; snd('click');
        if (bet < 1 || c > MV.bal()) { MV.emit('nofunds'); snd('err'); return; }
        const m = UI.modal(`<div class="mhead">${MV.icon('slots')}<h3>${t('mx.buy')}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div><div class="mbody mx-conf">${A.img(id, D.icon[k])}<h2>${t(`mx.${id}.${k}`)}</h2><p class="mut">${t(`mx.${id}.${k}D`)}</p><div class="mx-cost num">${MV.coinSvg()}${MV.fmt(c)}</div><button class="btn gold big mx-ok">${t('mx.buyOk')}</button></div>`);
        $('.mx-ok', m).onclick = async () => { UI.closeModal(); if (running || dead) return; bp.lock(true); bp.btn.disabled = true; try { await go(bet, k); } finally { if (!dead) { bp.lock(false); bp.btn.disabled = false; buyState(); } } };
      }
      const bg = e.target.closest('[data-bonus]'); if (bg) { snd('click'); runGift(/^(wheel|c\d+)$/.test(bg.dataset.bonus) ? bg.dataset.bonus : +bg.dataset.bonus); }
      if (e.target.closest('.bn-open')) { snd('click'); MV.Bonus.offer({ game: id, bet: bp.amt() }); }
      if (e.target.closest('.rp-open')) { snd('click'); MV.Replay.recent(id); }
      if (e.target.closest('.pt')) { snd('click'); UI.modal(`<div class="mhead">${MV.icon('slots')}<h3>${t('slots.paytable')}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div><div class="mbody">${MV.Machines.paytable(id)}</div>`, 'wide'); }
    });
    layout(); raf = requestAnimationFrame(frame);
    return { destroy() { dead = true; cancelAnimationFrame(raf); tws.forEach(q => q.res()); tws = []; if (doneF) doneF(); offBal(); offGift(); offWh(); offCd(); bp.destroy(); } };
  };
})();
