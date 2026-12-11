MV.PuArt = (() => {
  const A = {}, F = '"Segoe UI", system-ui, sans-serif';
  A.TH = {
    pier: { a: '#ffb547', b: '#1c6fa8', c: '#0c2f55', d: '#0a2036', deck: ['#2d88b8', '#14507c'], shelf: ['#e8a860', '#a9672c'], coin: ['#ffe9a8', '#f3b23a', '#9a5d0c'] },
    mill: { a: '#ff6fe0', b: '#6a2bc2', c: '#2b1062', d: '#170736', deck: ['#6b3bd0', '#371880'], shelf: ['#ff8de6', '#a82a98'], coin: ['#fff0c4', '#ffc94d', '#a4690f'] },
    office: { a: '#ffd76a', b: '#c23a3a', c: '#661a26', d: '#330a14', deck: ['#c75a4c', '#7f2430'], shelf: ['#ffeccb', '#c99a64'], coin: ['#fff0c4', '#f7bf45', '#9c610f'] },
    storm: { a: '#54e6ff', b: '#23439c', c: '#0f1c56', d: '#070c2c', deck: ['#3458b8', '#152a72'], shelf: ['#9beaff', '#2f7fb8'], coin: ['#ffffff', '#b9cdea', '#5a7098'] },
    falls: { a: '#ffe07a', b: '#0f8a78', c: '#064640', d: '#032422', deck: ['#1b9c88', '#0a564e'], shelf: ['#ffe9a0', '#c48a1e'], coin: ['#fff3c8', '#ffc53d', '#a0670a'] },
    royal: { a: '#ffcf5c', b: '#8a1538', c: '#3e0820', d: '#1c030f', deck: ['#a82650', '#520c2a'], shelf: ['#ffe9ad', '#b9822c'], coin: ['#fffbe4', '#ffd24a', '#b06d06'] }
  };
  const memo = {};
  const ell = (x, cx, cy, r, f, sq = .7) => { x.beginPath(); x.ellipse(cx, cy, r, r * sq, 0, 0, 7); x.fillStyle = f; x.fill(); };
  const lg = (x, x0, y0, x1, y1, L) => { const g = x.createLinearGradient(x0, y0, x1, y1); L.forEach((c, i) => g.addColorStop(i / (L.length - 1), c)); return g; };
  const rg = (x, cx, cy, r, L) => { const g = x.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r * 1.15); L.forEach((c, i) => g.addColorStop(i / (L.length - 1), c)); return g; };
  A.lg = lg; A.F = F;
  const star = (x, cx, cy, R, r, n, sq = 1) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, d = i % 2 ? r : R; x.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d * sq); } x.closePath(); };
  const disc = (x, r, col, th, inner) => {
    ell(x, 0, th * .5 + 3, r + 1.5, 'rgba(0,0,0,.33)');
    ell(x, 0, th * .5, r, col[2]);
    x.fillStyle = col[2]; x.fillRect(-r, -th * .5, r * 2, th);
    for (let i = -5; i <= 5; i++) { x.fillStyle = 'rgba(255,255,255,.13)'; x.fillRect(i * r / 5.4 - .8, Math.sqrt(Math.max(0, 1 - (i / 5.4) ** 2)) * r * .7 - th * .5, 1.6, th); }
    ell(x, 0, -th * .5, r, lg(x, -r, -r * .7, r, r * .7, [col[0], col[1], col[1], col[2]]));
    x.lineWidth = 1.6; x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); x.ellipse(0, -th * .5, r - 1.2, (r - 1.2) * .7, 0, Math.PI * 1.05, Math.PI * 1.75); x.stroke();
    ell(x, 0, -th * .5, r * .78, lg(x, -r, -r, r, r, [col[1], col[0], col[1]]));
    x.lineWidth = 1.4; x.strokeStyle = col[2]; x.stroke();
    if (inner) { x.save(); x.translate(0, -th * .5); x.scale(1, .7); inner(); x.restore(); }
  };
  const text = (x, s, size, fill, stroke) => { x.font = `900 ${size}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (stroke) { x.lineWidth = size * .2; x.lineJoin = 'round'; x.strokeStyle = stroke; x.strokeText(s, 0, 1); } x.fillStyle = fill; x.fillText(s, 0, 1); };
  const moonShape = (x, r, f) => { x.beginPath(); x.arc(0, 0, r, .9, 5.6); x.arc(r * .42, -r * .12, r * .78, 5.1, 1.35, true); x.closePath(); x.fillStyle = f; x.fill(); };
  const D = {
    c: (x, th, v, n) => disc(x, 27, th.coin, 7, () => { x.rotate(n * 1.7); moonShape(x, 12, th.coin[2]); }),
    s: x => disc(x, 27, ['#ffffff', '#cdd5e4', '#6f7a90'], 7, () => text(x, '½', 27, '#5b6579', '#fff')),
    g: (x, th, v) => { const c = v >= 25 ? ['#ffe2b0', '#ff9a1f', '#8f4300'] : v >= 10 ? ['#ffd0d0', '#ff4d5a', '#8c0f24'] : v >= 5 ? ['#efd9ff', '#b066ff', '#4c148c'] : v >= 3 ? ['#d3e8ff', '#469bff', '#0c418c'] : ['#cfffe0', '#34cf7c', '#0c6b3a']; x.shadowColor = c[1]; x.shadowBlur = 12; disc(x, 28, c, 10, () => { x.shadowBlur = 0; text(x, '×' + v, v >= 10 ? 19 : 24, '#fff', c[2]); }); },
    x: (x, th, v) => { const c = v >= 5 ? ['#ffd0dc', '#ff4d6d', '#8c0f34'] : v >= 3 ? ['#f3d6ff', '#b45cff', '#4c148c'] : ['#cfe9ff', '#3d9bff', '#0c418c']; disc(x, 30, c, 11, () => { for (let i = 0; i < 8; i++) { x.rotate(Math.PI / 4); x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(-3.5, 23, 7, 6); } text(x, '×' + v, 25, '#fff', c[2]); }); },
    k: x => { ell(x, 0, 6, 26, 'rgba(0,0,0,.35)'); x.shadowColor = '#54e6ff'; x.shadowBlur = 16; x.beginPath(); x.arc(0, -10, 25, 0, 7); x.fillStyle = rg(x, 0, -10, 25, ['#f4feff', '#54dfff', '#1b50c8']); x.fill(); x.shadowBlur = 0; x.save(); x.translate(0, -10); x.fillStyle = '#fff'; star(x, -4, 3, 13, 5, 5); x.fill(); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 3; x.lineCap = 'round'; for (const [a, b] of [[4, -6], [9, -2], [0, -11]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a + 8, b - 8); x.stroke(); } x.restore(); },
    d: x => { ell(x, 0, 7, 22, 'rgba(0,0,0,.35)'); x.shadowColor = '#7ff'; x.shadowBlur = 12; const P = [[-24, -20], [-13, -34], [13, -34], [24, -20], [0, 12]]; x.beginPath(); P.forEach(p => x.lineTo(...p)); x.closePath(); x.fillStyle = lg(x, -20, -34, 20, 12, ['#e6ffff', '#5fe0ff', '#1688e0']); x.fill(); x.shadowBlur = 0; x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 1.5; x.stroke(); x.beginPath(); x.moveTo(-24, -20); x.lineTo(24, -20); x.moveTo(-13, -34); x.lineTo(-8, -20); x.lineTo(0, 12); x.lineTo(8, -20); x.lineTo(13, -34); x.stroke(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(-22, -20); x.lineTo(-13, -32); x.lineTo(-9, -20); x.fill(); },
    h: x => { ell(x, 0, 12, 32, 'rgba(0,0,0,.38)'); x.fillStyle = lg(x, 0, -14, 0, 18, ['#b06a2c', '#6b3610']); x.beginPath(); x.roundRect(-30, -14, 60, 30, 4); x.fill(); x.fillStyle = lg(x, 0, -40, 0, -12, ['#d98a3d', '#8a4a18']); x.beginPath(); x.roundRect(-32, -38, 64, 26, [16, 16, 3, 3]); x.fill(); x.fillStyle = lg(x, 0, -38, 0, 16, ['#fff0a0', '#e09a14']); for (const a of [-24, 17]) x.fillRect(a, -37, 7, 53); x.fillRect(-32, -16, 64, 5); x.beginPath(); x.roundRect(-8, -20, 16, 18, 4); x.fill(); x.fillStyle = '#5a2c08'; x.beginPath(); x.arc(0, -12, 3.2, 0, 7); x.fill(); x.fillRect(-1.5, -12, 3, 7); },
    t: (x, th, v) => { ell(x, 0, 8, 30, 'rgba(0,0,0,.35)'); x.save(); x.rotate(-.12); const c = v >= 50 ? ['#fff2b0', '#f2a81d', '#8a4b00'] : v >= 20 ? ['#f2d4ff', '#b05cf0', '#4d148c'] : ['#ffd6df', '#ff5c7c', '#8c1636']; x.fillStyle = c[2]; x.beginPath(); x.roundRect(-33, -19, 66, 38, 6); x.fill(); x.fillStyle = lg(x, -30, -22, 30, 16, [c[0], c[1]]); x.beginPath(); x.roundRect(-33, -24, 66, 38, 6); x.fill(); x.globalCompositeOperation = 'destination-out'; for (const a of [-33, 33]) { x.beginPath(); x.arc(a, -4, 6, 0, 7); x.fill(); } x.globalCompositeOperation = 'source-over'; x.setLineDash([3, 3]); x.strokeStyle = c[2]; x.lineWidth = 1.5; x.beginPath(); x.moveTo(17, -22); x.lineTo(17, 13); x.stroke(); x.setLineDash([]); x.translate(-6, -5); star(x, 0, 0, 14, 6, 5); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = c[2]; x.lineWidth = 2; x.stroke(); x.restore(); },
    m: x => { ell(x, 0, 14, 36, 'rgba(0,0,0,.4)'); x.shadowColor = '#ffd23d'; x.shadowBlur = 26; x.beginPath(); x.arc(0, -16, 36, 0, 7); x.fillStyle = rg(x, 0, -16, 36, ['#fffdf0', '#ffdc6a', '#e0860a']); x.fill(); x.shadowBlur = 0; x.fillStyle = 'rgba(176,96,6,.3)'; for (const [a, b, r] of [[-12, -24, 7], [12, -6, 9], [-6, 4, 5], [16, -30, 5]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); } x.fillStyle = 'rgba(255,255,255,.95)'; star(x, -14, -32, 9, 2.5, 4); x.fill(); },
    w: (x, th) => { for (let i = 0; i < 6; i++) { x.save(); x.translate(i % 2 ? 1.5 : -1.5, 20 - i * 8.5); x.scale(.8, .8); D.c(x, th, 1, 0); x.restore(); } },
    r: (x, th) => { for (const [a, b, n] of [[-13, 6, 0], [13, 6, 1], [0, -8, 2]]) { x.save(); x.translate(a, b); x.scale(.72, .72); D.c(x, th, 1, n); x.restore(); } }
  };
  A.sprite = (k, id, v = 1, n = 0) => {
    const key = k + (k === 'c' || k === 'r' || k === 'w' ? id + n : k === 'x' || k === 't' || k === 'g' ? v : '');
    if (memo[key]) return memo[key];
    const c = document.createElement('canvas'); c.width = c.height = 220; const x = c.getContext('2d'); x.scale(2, 2); x.translate(55, 62); D[k](x, A.TH[id], v, n);
    return memo[key] = c;
  };
  A.img = (k, id, v) => `<img alt="" src="${A.sprite(k, id, v).toDataURL()}">`;
  A.face = id => {
    const key = 'f' + id; if (memo[key]) return memo[key];
    const c = document.createElement('canvas'); c.width = c.height = 110; const x = c.getContext('2d'), col = A.TH[id].coin; x.translate(55, 55); x.scale(1.8, 1.8);
    x.beginPath(); x.arc(0, 0, 27, 0, 7); x.fillStyle = lg(x, -27, -27, 27, 27, [col[0], col[1], col[2]]); x.fill(); x.beginPath(); x.arc(0, 0, 21, 0, 7); x.fillStyle = lg(x, -20, -20, 20, 20, [col[1], col[0], col[1]]); x.fill(); x.strokeStyle = col[2]; x.lineWidth = 1.5; x.stroke(); moonShape(x, 13, col[2]);
    return memo[key] = c;
  };
  return A;
})();
