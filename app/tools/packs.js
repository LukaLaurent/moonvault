globalThis.window = globalThis;
require('../src/math.js'); require('../src/atlas.js'); require('../src/engine.js');
const E = MVE, N = Number(process.argv[2]) || 20000;
for (const P of E.PACKS) {
  let worth = 0, win = 0, best = 0; const seen = {}, ws = [];
  for (let i = 0; i < N; i++) {
    const s = E.fresh(1); s.bal = 1e15; const x = E.ctx(s, { now: 1e12 }); x.achBusy = true;
    const got = E.pack(x, P.id).got; let w = 0;
    got.forEach(c => { w += E.cardWorth(c); seen[c.r] = (seen[c.r] || 0) + 1; win += c.a * MVMath.REELS[c.g].run(Math.random, c.b).x; best = Math.max(best, E.cardWorth(c)); });
    worth += w; ws.push(w);
  }
  ws.sort((a, b) => a - b);
  const f = v => (v / 100).toFixed(0), n = P.t.length * N;
  console.log(P.id.padEnd(7), 'price', f(P.price).padEnd(8), 'ev', f(P.ev).padEnd(8), 'avg worth', f(worth / N).padEnd(8), 'median', f(ws[N >> 1]).padEnd(8), 'avg played', f(win / N).padEnd(8), P.price ? 'back ' + (win / N / P.price * 100).toFixed(1) + '% good ' + (ws.filter(w => w > P.price).length / N * 100).toFixed(1) + '%' : '', 'best', f(best), E.RAR.map(r => r + ' ' + ((seen[r] || 0) / n * 100).toFixed(2)).join(' '));
}
