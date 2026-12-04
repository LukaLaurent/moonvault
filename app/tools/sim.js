const M = require('../src/math.js');
const N = +(process.argv[2] || 2000000);
const rnd = Math.random;
function slots() {
  let paid = 0, fsTot = 0;
  for (let i = 0; i < N; i++) {
    let e = M.slotEval(M.slotSpin(rnd)); paid += e.total; let fs = e.fs;
    while (fs > 0 && fs < 200) { fs--; fsTot++; const f = M.slotEval(M.slotSpin(rnd)); paid += f.total * M.SLOT.fsMult; fs += f.fs; }
  }
  return { rtp: paid / N, fsPerSpin: fsTot / N };
}
function plinko() {
  const out = {};
  for (const r in M.PLINKO) M.PLINKO[r].forEach((t, k) => { let s = 0; const n = 200000; for (let i = 0; i < n; i++) s += t[M.plinkoPath(+r, rnd).reduce((a, b) => a + b, 0)]; out[r + '/' + k] = (s / n).toFixed(4); });
  return out;
}
function limbo() { let s = 0; for (let i = 0; i < N; i++) if (M.crashPoint(rnd()) >= 2) s += 2; return s / N; }
function mines() { let s = 0; const n = 500000; for (let i = 0; i < n; i++) { const b = new Set(); while (b.size < 5) b.add(Math.floor(rnd() * 25)); let ok = true; for (let k = 0; k < 4; k++) if (b.has(k)) ok = false; if (ok) s += M.minesMult(5, 4); } return s / n; }
console.log('slots', slots());
console.log('limbo 2x', limbo().toFixed(4), 'mines 5/4', mines().toFixed(4));
console.log('plinko', plinko());
