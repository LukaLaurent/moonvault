const fs = require('fs'), path = require('path');
const app = path.join(__dirname, '..'), out = path.join(app, 'server', 'mv');
for (const f of ['math.js', 'engine.js']) fs.copyFileSync(path.join(app, 'src', f), path.join(out, f));
const A = require(path.join(app, 'src', 'atlas.js'));
const src = fs.readFileSync(path.join(app, 'src', 'atlas.js'), 'utf8');
const sets = {};
A.ITEMS.forEach(i => (sets[i.set] = sets[i.set] || []).push(i.id + '|' + i.r));
const head = src.slice(0, src.indexOf('  const RAW = {'));
const tail = src.slice(src.indexOf('  A.SETS = Object.keys(RAW);'))
  .replace('A.SETS.forEach(set => RAW[set].forEach(line => {', "A.SETS.forEach(set => RAW[set].split(',').forEach(line => {")
  .replace("const id = set === 'const' ? 'c-' + p[0] : p[0];", 'const id = p[0];')
  .replace("const it = { id, set, r: p[1], en: p[2], fr: p[3], v: set === 'const' ? p[0] : p[4] || '', a: p[5] || '' };", 'const it = { id, set, r: p[1] };');
const raw = '  const RAW = {\n' + Object.entries(sets).map(([k, v]) => `    ${k}: '${v.join(',')}'`).join(',\n') + '\n  };\n';
fs.writeFileSync(path.join(out, 'atlas.js'), head + raw + tail);
delete require.cache[require.resolve(path.join(app, 'src', 'atlas.js'))];
const B = require(path.join(out, 'atlas.js'));
const same = JSON.stringify(B.ITEMS.map(i => i.id + i.r + i.set)) === JSON.stringify(A.ITEMS.map(i => i.id + i.r + i.set));
console.log(same ? `ready: ${B.ITEMS.length} cards` : 'atlas mismatch');
if (!same) process.exit(1);
