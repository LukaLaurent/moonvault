const crypto = require('crypto'), fs = require('fs'), path = require('path');
globalThis.window = globalThis;
require('../src/math.js');
const N = Number(process.argv[2]) || 5000, BASE = 1000, KEEP = 3;
const out = path.join(__dirname, '..', 'assets', 'bonus');
const buf = Buffer.alloc(1 << 16);
let at = buf.length;
const rnd = () => { if (at >= buf.length) { crypto.randomFillSync(buf); at = 0; } const v = buf.readUInt32BE(at) / 4294967296; at += 4; return v; };
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const list = [], R = MVMath.REELS;
for (const g of Object.keys(R)) for (const b of Object.keys(R[g].buys)) {
  const price = R[g].buys[b], xs = [];
  let top = [], sum = 0;
  for (let i = 0; i < N; i++) {
    const o = R[g].run(rnd, b);
    xs.push(o.x); sum += o.x;
    if (top.length < KEEP || o.x > top[KEEP - 1].x) { top.push({ st: o.st, x: o.x, base: BASE, buy: b }); top.sort((p, q) => q.x - p.x); top = top.slice(0, KEEP); }
  }
  xs.sort((p, q) => p - q);
  const won = xs.filter(x => x > price).length;
  list.push({ g, b, price, top: top.map(o => o.x), avg: Math.round(sum / N * 100) / 100, med: xs[N >> 1], won: Math.round(won / N * 10000) / 10000 });
  fs.writeFileSync(path.join(out, `${g}.${b}.json`), JSON.stringify(top));
  console.log(`${g}.${b}`.padEnd(16), 'price', String(price).padEnd(5), 'top', top.map(o => o.x).join(' / ').padEnd(30), 'avg', (sum / N).toFixed(1).padEnd(8), 'back', (sum / N / price * 100).toFixed(1) + '%', 'won', (won / N * 100).toFixed(1) + '%', 'cap', R[g].cap);
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ n: N, base: BASE, list }));
