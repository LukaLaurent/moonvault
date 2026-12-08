const M = require('../src/math.js');
const N = +(process.argv[2] || 200000), only = process.argv[3];
for (const id of M.REEL_IDS) {
  if (only && id !== only) continue;
  const T = M.REELS[id];
  for (const buy of ['', ...Object.keys(T.buys)]) {
    const n = buy ? Math.max(4000, Math.floor(N / 20)) : N, cost = buy ? T.buys[buy] : 1;
    let x = 0, bx = 0, nb = {}, hit = 0, prof = 0, best = 0, sq = 0;
    for (let i = 0; i < n; i++) {
      const o = T.run(Math.random, buy); x += o.x; sq += o.x * o.x; if (o.x > 0) hit++; if (o.x > cost) prof++; best = Math.max(best, o.x);
      o.st.forEach(s => { if (s.k === 'intro') nb[s.b] = (nb[s.b] || 0) + 1; if (s.k === 'outro') bx += s.x; });
    }
    const se = Math.sqrt(sq / n - (x / n) ** 2) / Math.sqrt(n) / cost;
    console.log(id.padEnd(7), (buy || 'spin').padEnd(6), 'rtp', (x / n / cost * 100).toFixed(2) + '% +-' + (se * 100).toFixed(2), 'bonus part', (bx / n / cost * 100).toFixed(1) + '%', 'hit', (hit / n * 100).toFixed(1), 'profit', (prof / n * 100).toFixed(1), Object.entries(nb).map(e => e[0] + ' 1/' + (n / e[1]).toFixed(0)).join(' '), 'avg bonus', (bx / (Object.values(nb).reduce((a, b) => a + b, 0) || 1)).toFixed(1), 'max', best);
  }
}
