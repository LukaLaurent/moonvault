(() => {
  const A = globalThis.MVAtlas, UI = MV.UI, t = MV.t, $ = UI.$, $$ = UI.$$;
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => { let a = seed || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let z = Math.imul(a ^ a >>> 15, 1 | a); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) / 4294967296; }; };
  const SPEC = { O: '#9bb0ff', B: '#aabfff', A: '#dfe7ff', F: '#fbf8ff', G: '#fff1b8', K: '#ffc77a', M: '#ff8f63' };
  const f1 = n => n.toFixed(1);
  let uidN = 0;

  const craters = (R, cx, cy, r, n, col) => { let o = ''; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * r * 0.75, s = r * (0.07 + R() * 0.14); o += `<circle cx="${f1(cx + Math.cos(a) * d)}" cy="${f1(cy + Math.sin(a) * d)}" r="${f1(s)}" fill="${col}" opacity=".35"/>`; } return o; };
  const ball = (u, c1, c2, r = 30) => `<defs><radialGradient id="${u}b" cx=".35" cy=".32" r=".8"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient><radialGradient id="${u}s" cx=".3" cy=".3" r=".9"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient><clipPath id="${u}c"><circle cx="50" cy="50" r="${r}"/></clipPath></defs>`;
  const glow = (u, col, r, o = 1) => `<defs><radialGradient id="${u}${r}"><stop offset="0" stop-color="${col}" stop-opacity="${o}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs>`;

  const ART = {
    planet(it, u, R) {
      const [c1, c2, kind] = it.a.split(' '), r = 30;
      let body = `<circle cx="50" cy="50" r="${r}" fill="url(#${u}b)"/>`, back = '', front = '';
      if (kind === 'bands') { let b = ''; for (let i = 0; i < 7; i++) { const y = 24 + i * 8 + R() * 3; b += `<rect x="18" y="${f1(y)}" width="64" height="${f1(2 + R() * 3)}" fill="${i % 2 ? c2 : '#fff'}" opacity=".25"/>`; } if (it.id === 'jupiter') b += `<ellipse cx="60" cy="60" rx="6" ry="3.4" fill="#c8553a" opacity=".85"/>`; body += `<g clip-path="url(#${u}c)">${b}</g>`; }
      if (kind === 'earth') body += `<g clip-path="url(#${u}c)" fill="#4fc26a" opacity=".9"><path d="M30 38c6-6 14-4 16 2s-4 8-2 14-6 8-10 4-8-14-4-20z"/><path d="M56 30c8-2 16 4 18 10s-4 6-8 4-6 4-10 0 0-12 0-14z"/><path d="M58 60c6-2 12 2 12 8s-6 10-10 6-6-12-2-14z"/></g><g clip-path="url(#${u}c)" fill="#fff" opacity=".55"><ellipse cx="50" cy="21" rx="16" ry="4"/><ellipse cx="44" cy="52" rx="10" ry="2"/><ellipse cx="66" cy="44" rx="8" ry="1.6"/></g>`;
      if (kind === 'plain') body += `<g clip-path="url(#${u}c)">${craters(R, 50, 50, r, it.id === 'neptune' ? 0 : 6, c2)}</g>`;
      if (kind === 'ring') { back = `<ellipse cx="50" cy="50" rx="46" ry="13" fill="none" stroke="${c1}" stroke-width="5" opacity=".55" transform="rotate(-18 50 50)"/>`; front = `<path d="M5 56a46 13 0 0 0 90-12" transform="rotate(-18 50 50)" fill="none" stroke="${c1}" stroke-width="5" opacity=".95"/><path d="M8 56a42 11 0 0 0 84-11" transform="rotate(-18 50 50)" fill="none" stroke="${c2}" stroke-width="1.5" opacity=".8"/>`; }
      if (kind === 'thin') front = `<ellipse cx="50" cy="50" rx="12" ry="44" fill="none" stroke="#dff" stroke-width="1" opacity=".6" transform="rotate(-8 50 50)"/>`;
      return ball(u, c1, c2, r) + back + body + `<circle cx="50" cy="50" r="${r}" fill="url(#${u}s)"/>` + front;
    },
    dwarf(it, u, R) { const c = it.a; return ball(u, c, '#3a3540', 22) + `<circle cx="50" cy="50" r="22" fill="url(#${u}b)"/><g clip-path="url(#${u}c)">${craters(R, 50, 50, 22, 5, '#222')}</g>` + (it.id === 'pluto' ? `<path d="M50 52c4-6 12-6 14 0s-6 10-10 8-6-4-4-8z" fill="#fff" opacity=".7"/>` : '') + `<circle cx="50" cy="50" r="22" fill="url(#${u}s)"/>`; },
    moon(it, u, R) { const c = it.a, r = it.id === 'moon' ? 30 : 18 + R() * 9; return ball(u, c, '#2a2830', r) + `<circle cx="50" cy="50" r="${f1(r)}" fill="url(#${u}b)"/><g clip-path="url(#${u}c)">${craters(R, 50, 50, r, 4 + Math.floor(R() * 6), '#000')}</g><circle cx="50" cy="50" r="${f1(r)}" fill="url(#${u}s)"/>`; },
    star(it, u, R) {
      const c = SPEC[it.a] || '#fff', big = it.r === 'l' || it.r === 'm' || ['M', 'O'].includes(it.a), s = big ? 16 : 11;
      return glow(u, c, 'g', 0.9) + `<circle cx="50" cy="50" r="44" fill="url(#${u}g)"/><path d="M50 ${50 - s * 2.6}L${50 + s * .22} ${50 - s * .22}L${50 + s * 2.6} 50L${50 + s * .22} ${50 + s * .22}L50 ${50 + s * 2.6}L${50 - s * .22} ${50 + s * .22}L${50 - s * 2.6} 50L${50 - s * .22} ${50 - s * .22}z" fill="#fff" opacity=".85"/><circle cx="50" cy="50" r="${s * .55}" fill="#fff"/><circle cx="50" cy="50" r="${s * .9}" fill="${c}" opacity=".5"/>`;
    },
    const(it, u, R) {
      const n = 5 + Math.floor(R() * 4), P = [];
      for (let i = 0; i < n; i++) P.push([16 + R() * 68, 16 + R() * 68]);
      P.sort((a, b) => a[0] - b[0]);
      let d = `M${f1(P[0][0])} ${f1(P[0][1])}`; for (let i = 1; i < n; i++) d += `L${f1(P[i][0])} ${f1(P[i][1])}`;
      const k = 1 + Math.floor(R() * (n - 2)), j = Math.min(n - 1, k + 2);
      d += `M${f1(P[k][0])} ${f1(P[k][1])}L${f1(P[j][0])} ${f1(P[j][1])}`;
      let dust = ''; for (let i = 0; i < 14; i++) dust += `<circle cx="${f1(R() * 100)}" cy="${f1(R() * 100)}" r="${f1(.3 + R() * .6)}" fill="#fff" opacity=".5"/>`;
      return dust + `<path d="${d}" fill="none" stroke="#9ab8ff" stroke-width="1.1" opacity=".7" stroke-linejoin="round"/>` + P.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(1.6 + R() * 1.6)}" fill="#fff"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="5" fill="#bcd0ff" opacity=".18"/>`).join('');
    },
    nebula(it, u, R) {
      const [c1, c2] = it.a.split(' '), ty = it.v.split(' ')[0];
      let o = glow(u, c1, 'a', .85) + glow(u, c2, 'b', .8) + glow(u, '#ffffff', 'w', .9);
      if (ty === 'pn') return o + `<circle cx="50" cy="50" r="34" fill="url(#${u}b)"/><circle cx="50" cy="50" r="22" fill="none" stroke="${c1}" stroke-width="9" opacity=".75"/><circle cx="50" cy="50" r="13" fill="url(#${u}b)"/><circle cx="50" cy="50" r="2.2" fill="#fff"/>`;
      if (ty === 'dark') return o + `<ellipse cx="50" cy="50" rx="44" ry="40" fill="url(#${u}a)"/><path d="M38 90c0-16 2-24-4-34s4-22 12-24 14 4 14 10-6 6-6 10 8 6 8 14-4 10-4 24z" fill="${c2}"/>`;
      for (let i = 0; i < 6; i++) o += `<ellipse cx="${f1(28 + R() * 44)}" cy="${f1(28 + R() * 44)}" rx="${f1(16 + R() * 18)}" ry="${f1(12 + R() * 16)}" fill="url(#${u}${i % 2 ? 'b' : 'a'})" transform="rotate(${Math.floor(R() * 180)} 50 50)"/>`;
      if (ty === 'snr') o += `<ellipse cx="50" cy="50" rx="30" ry="26" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="4 3" opacity=".8"/>`;
      for (let i = 0; i < 6; i++) o += `<circle cx="${f1(15 + R() * 70)}" cy="${f1(15 + R() * 70)}" r="${f1(.6 + R())}" fill="#fff"/>`;
      return o + `<circle cx="50" cy="50" r="12" fill="url(#${u}w)" opacity=".6"/>`;
    },
    cluster(it, u, R) {
      const glob = it.v.startsWith('glob'), c = it.a; let o = glow(u, c, 'g', glob ? .8 : .3) + `<circle cx="50" cy="50" r="${glob ? 30 : 40}" fill="url(#${u}g)"/>`;
      const n = glob ? 90 : 18;
      for (let i = 0; i < n; i++) { const a = R() * 6.283, d = (glob ? Math.pow(R(), 1.6) * 34 : 8 + R() * 34); o += `<circle cx="${f1(50 + Math.cos(a) * d)}" cy="${f1(50 + Math.sin(a) * d)}" r="${f1(glob ? .5 + R() * .9 : 1.2 + R() * 2)}" fill="${R() < .3 ? c : '#fff'}"/>`; }
      return o;
    },
    galaxy(it, u, R) {
      const [c1, c2] = it.a.split(' '), ty = it.v.split(' ')[0];
      let o = glow(u, c1, 'c', 1) + glow(u, c2, 'h', .7);
      if (ty === 'bh') return o + `<circle cx="50" cy="50" r="40" fill="url(#${u}h)"/><ellipse cx="50" cy="50" rx="38" ry="11" fill="none" stroke="${c1}" stroke-width="6" opacity=".85"/><circle cx="50" cy="50" r="15" fill="#000"/><circle cx="50" cy="50" r="15.5" fill="none" stroke="${c1}" stroke-width="2"/><path d="M14 52a36 9 0 0 0 72 0" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>`;
      if (ty === 'ell') return o + `<ellipse cx="50" cy="50" rx="36" ry="27" fill="url(#${u}h)"/><ellipse cx="50" cy="50" rx="22" ry="16" fill="url(#${u}c)"/>`;
      if (ty === 'len') return o + `<ellipse cx="50" cy="50" rx="42" ry="14" fill="url(#${u}h)"/><ellipse cx="50" cy="50" rx="18" ry="9" fill="url(#${u}c)"/><path d="M8 51.5h84" stroke="${c2}" stroke-width="2.6" opacity=".9"/>`;
      if (ty === 'ring') return o + `<circle cx="50" cy="50" r="10" fill="url(#${u}c)"/><circle cx="50" cy="50" r="30" fill="none" stroke="${c2}" stroke-width="7" opacity=".7"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>`;
      if (ty === 'irr' || ty === 'merge') { for (let i = 0; i < 7; i++) o += `<ellipse cx="${f1(26 + R() * 48)}" cy="${f1(30 + R() * 40)}" rx="${f1(10 + R() * 12)}" ry="${f1(7 + R() * 9)}" fill="url(#${u}${i % 3 ? 'h' : 'c'})"/>`; for (let i = 0; i < 30; i++) o += `<circle cx="${f1(20 + R() * 60)}" cy="${f1(25 + R() * 50)}" r="${f1(.4 + R() * .7)}" fill="#fff" opacity=".8"/>`; return o; }
      o += `<circle cx="50" cy="50" r="42" fill="url(#${u}h)" opacity=".7"/>`;
      const tilt = R() * 180, bar = ty === 'barred';
      for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 46; i++) { const k = i / 46, a = arm * Math.PI + k * 4.2 + (bar ? .3 : 0), d = (bar ? 9 : 4) + k * 36, x = 50 + Math.cos(a) * d + (R() - .5) * 5, y = 50 + Math.sin(a) * d * .62 + (R() - .5) * 4; o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(.5 + R() * 1.4 * (1 - k * .5))}" fill="${R() < .4 ? c2 : '#fff'}" opacity="${f1(.5 + R() * .5)}"/>`; }
      if (bar) o += `<rect x="38" y="47.5" width="24" height="5" rx="2.5" fill="${c1}" opacity=".85"/>`;
      return `<g transform="rotate(${Math.floor(tilt)} 50 50)">${o}<ellipse cx="50" cy="50" rx="11" ry="8" fill="url(#${u}c)"/></g>`;
    },
    small(it, u, R) {
      if (it.a === 'comet') return glow(u, '#bfe8ff', 'n', 1) + `<defs><linearGradient id="${u}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9ad8ff" stop-opacity="0"/><stop offset="1" stop-color="#dff4ff" stop-opacity=".9"/></linearGradient></defs><path d="M6 10L66 60L60 68Z" fill="url(#${u}t)"/><path d="M14 6L68 58L64 62Z" fill="#fff" opacity=".35"/><circle cx="66" cy="64" r="14" fill="url(#${u}n)"/><circle cx="66" cy="64" r="4.5" fill="#fff"/>`;
      let d = ''; const n = 11; for (let i = 0; i < n; i++) { const a = i / n * 6.283, r = 20 + R() * 9, x = 50 + Math.cos(a) * r * (it.id === 'arrokoth' ? 1.3 : 1.15), y = 50 + Math.sin(a) * r * .8; d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }
      if (it.id === 'arrokoth') return ball(u, '#c87a5a', '#4a2a20', 20) + `<circle cx="36" cy="50" r="18" fill="url(#${u}b)"/><circle cx="62" cy="50" r="13" fill="url(#${u}b)"/>`;
      return ball(u, '#b0a89c', '#3a3430', 30) + `<path d="${d}Z" fill="url(#${u}b)"/>${craters(R, 50, 50, 20, 6, '#000')}`;
    },
    mission(it, u) {
      const k = it.a, st = 'fill="none" stroke="#e8ecff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"', gold = '#ffcb52', pan = '#5b7cff';
      const D = {
        sat: `<circle cx="50" cy="44" r="13" fill="#d8dce8"/><circle cx="46" cy="40" r="4" fill="#fff" opacity=".7"/><path d="M40 52L18 84M47 56L38 88M53 56L62 88M60 52L82 84" ${st}/>`,
        capsule: `<path d="M38 74L44 30h12l6 44z" fill="#d8dce8"/><path d="M38 74h24" ${st}/><circle cx="50" cy="48" r="4" fill="${pan}"/><path d="M46 30l4-10 4 10" ${st}/>`,
        lander: `<path d="M36 46h28v16H36z" fill="${gold}"/><path d="M40 36h20l4 10H36z" fill="#d8dce8"/><path d="M36 62L26 80M64 62L74 80M42 62L38 80M58 62L62 80M22 80h8M70 80h8" ${st}/>`,
        probe: `<path d="M30 34a20 20 0 0 1 30 16" fill="#e8ecff"/><path d="M45 42L62 64" ${st}/><rect x="56" y="60" width="14" height="10" rx="2" fill="${gold}"/><path d="M70 66L90 82M60 70L50 90" ${st}/>`,
        scope: `<rect x="34" y="20" width="22" height="56" rx="4" fill="#d8dce8"/><rect x="34" y="20" width="22" height="8" fill="#5a6070"/><rect x="12" y="40" width="20" height="20" fill="${pan}"/><rect x="58" y="40" width="20" height="20" fill="${pan}"/>`,
        webb: `<path d="M18 80h64L72 88H28z" fill="#b48cff" opacity=".7"/><g fill="${gold}">${[[50, 30], [38, 37], [62, 37], [38, 51], [62, 51], [50, 44], [50, 58]].map(([x, y]) => `<path d="M${x - 6} ${y}l3-5.2h6l3 5.2-3 5.2h-6z"/>`).join('')}</g><path d="M50 64v16" ${st}/>`,
        station: `<path d="M14 50h72" ${st}/><g fill="${pan}"><rect x="16" y="28" width="12" height="18"/><rect x="16" y="54" width="12" height="18"/><rect x="72" y="28" width="12" height="18"/><rect x="72" y="54" width="12" height="18"/></g><rect x="40" y="42" width="20" height="16" rx="3" fill="#d8dce8"/><path d="M50 30v12M50 58v12" ${st}/>`,
        rover: `<rect x="28" y="46" width="44" height="14" rx="3" fill="#d8dce8"/><path d="M62 46V28h8M32 60l-6 10M50 60v10M68 60l6 10" ${st}/><g fill="#4a4f60" stroke="#e8ecff" stroke-width="1.5"><circle cx="26" cy="74" r="6"/><circle cx="50" cy="74" r="6"/><circle cx="74" cy="74" r="6"/></g><rect x="66" y="22" width="10" height="7" rx="2" fill="${gold}"/>`,
        heli: `<rect x="40" y="50" width="20" height="16" rx="4" fill="#d8dce8"/><path d="M50 50V26M20 30h60M24 22h52M42 66L32 82M58 66L68 82" ${st}/>`
      };
      return glow(u, '#5b7cff', 'g', .35) + `<circle cx="50" cy="50" r="44" fill="url(#${u}g)"/>` + (D[k] || D.probe);
    }
  };

  const AU = MV.Atlas = {};
  AU.name = it => MV.save.opt.lang === 'fr' ? it.fr : it.en;
  AU.art = (it, cls = '') => { const u = 'at' + (++uidN), R = rng(hash(it.id)); return `<svg class="atart ${cls}" viewBox="0 0 100 100" aria-hidden="true">${ART[it.set](it, u, R)}</svg>`; };
  AU.fact = it => {
    const v = it.v;
    if (it.set === 'planet') return [t('at.f.diam'), (+v).toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US') + ' km'];
    if (it.set === 'dwarf') return [t('at.f.found'), v];
    if (it.set === 'moon') return [t('at.f.orbits'), AU.name(A.BY[v])];
    if (it.set === 'star') return [t('at.f.const'), v ? AU.name(A.BY['c-' + v]) : t('at.solar')];
    if (it.set === 'const') return [t('at.f.iau'), v];
    if (it.set === 'small') return [t('at.f.desig'), v];
    if (it.set === 'mission') return [t('at.f.launch'), v];
    const i = v.indexOf(' '), ty = v.slice(0, i), d = v.slice(i + 1);
    return [t('at.f.type'), t('at.ty.' + ty) + (d && d !== '-' ? ' · ' + d : '')];
  };
  AU.capArt = (c, cls = '') => { const u = 'cp' + (++uidN); return `<svg class="capart ${cls}" viewBox="0 0 100 120" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.col[0]}"/><stop offset="1" stop-color="${c.col[1]}"/></linearGradient><radialGradient id="${u}g"><stop offset="0" stop-color="${c.col[0]}" stop-opacity=".7"/><stop offset="1" stop-color="${c.col[0]}" stop-opacity="0"/></radialGradient></defs><ellipse cx="50" cy="60" rx="48" ry="58" fill="url(#${u}g)"/><g class="cp-top"><path d="M26 58V38a24 24 0 0 1 48 0v20z" fill="url(#${u}a)"/><path d="M34 34a16 16 0 0 1 14-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/></g><g class="cp-bot"><path d="M26 62h48v20a24 24 0 0 1-48 0z" fill="#e9ecff"/><path d="M26 62h48v6H26z" fill="#c9cfee"/></g><rect x="22" y="56" width="56" height="8" rx="4" fill="#20253f"/><circle cx="50" cy="60" r="5" fill="${c.col[0]}"/></svg>`; };
  AU.own = () => MV.save.col || {};
  AU.count = () => { const o = AU.own(); return A.ITEMS.reduce((a, i) => a + (o[i.id] ? 1 : 0), 0); };
  const rar = r => `<span class="at-rar" style="--rc:${A.RCOL[r]}">${t('at.r.' + r)}</span>`;
  const shardSvg = (cls = '') => `<svg class="shd ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l6 7-6 13-6-13z" fill="#8fd8ff"/><path d="M12 2l6 7H6z" fill="#d8f4ff"/><path d="M12 22L6 9h12z" fill="#3ab8ff" opacity=".6"/></svg>`;
  AU.shard = shardSvg;
  const card = (it, own, i) => {
    const n = own[it.id] || 0, sh = MV.save.sh || 0, can = !n && sh >= A.CRAFT[it.r];
    return `<button class="atc ${n ? '' : 'lock'} ${can ? 'can' : ''}" style="--rc:${A.RCOL[it.r]};--d:${Math.min(i, 40) * 12}ms" data-it="${it.id}"><div class="atc-a">${AU.art(it)}</div>${n > 1 ? `<span class="atc-n num">×${n}</span>` : ''}${can ? `<span class="atc-c">${shardSvg()}</span>` : ''}<b>${UI.esc(AU.name(it))}</b><small>${t('at.r.' + it.r)}</small></button>`;
  };

  AU.detail = id => {
    const it = A.BY[id], own = AU.own(), n = own[id] || 0, sh = MV.save.sh || 0, c = A.CRAFT[it.r], [fl, fv] = AU.fact(it);
    const m = UI.modal(`<div class="mhead">${MV.icon('atlas')}<h3>${t('at.s.' + it.set)}</h3><button class="ibtn" data-close aria-label="${t('at.close')}">${MV.icon('close')}</button></div><div class="mbody at-det" style="--rc:${A.RCOL[it.r]}">
      <div class="at-det-a ${n ? '' : 'lock'}">${AU.art(it)}</div>
      ${rar(it.r)}<h2>${UI.esc(AU.name(it))}</h2>
      <div class="at-fact"><span>${fl}</span><b>${UI.esc(fv)}</b></div>
      ${n ? `<p class="mut">${t('at.owned', { n })}</p><p class="mut sm">${t('at.dupV', { n: A.DUP[it.r] })}</p>` : `<p class="mut">${t('at.missing')}</p><button class="btn ${sh >= c ? 'pri' : ''} big atCraft" ${sh >= c ? '' : 'disabled'}>${shardSvg()}<span>${t('at.craft', { n: c.toLocaleString() })}</span></button><p class="mut sm">${t('at.have', { n: sh.toLocaleString() })}</p>`}
    </div>`, 'at-m');
    const b = $('.atCraft', m);
    if (b) b.onclick = async () => {
      b.disabled = true;
      const ok = await MV.B.craft(id);
      if (!ok) { b.disabled = false; return; }
      MV.audio.play('gem'); UI.fx.at(b, 50, 8); AU.detail(id);
    };
  };

  AU.open = (cap, got) => {
    const C = A.CAPS.find(c => c.id === cap), fast = MV.save.opt.fast;
    const best = got.reduce((a, g) => Math.max(a, A.RAR.indexOf(A.BY[g.id].r)), 0);
    const m = UI.modal(`<div class="at-open" style="--ca:${C.col[0]};--cb:${C.col[1]};--rc:${A.RCOL[A.RAR[best]]}"><div class="at-cap">${AU.capArt(C, 'big')}</div><div class="at-got"></div><div class="at-ob"></div></div>`, 'wide at-om');
    const box = $('.at-open', m), cp = $('.at-cap', m);
    let shown = false;
    const reveal = () => {
      if (shown || !m.isConnected) return; shown = true;
      cp.classList.add('pop'); setTimeout(() => cp.classList.add('gone'), fast ? 150 : 420);
      MV.audio.play(best >= 4 ? 'big' : best >= 3 ? 'lvl' : 'win');
      if (best >= 4) UI.fx.rain(110, false); else if (best >= 3) UI.fx.burst(innerWidth / 2, innerHeight / 2, 70, 9);
      const order = got.map((g, i) => [g, i]);
      $('.at-got', m).innerHTML = order.map(([g, i]) => { const it = A.BY[g.id]; return `<div class="atc rev ${got.length === 1 ? 'one' : ''}" style="--rc:${A.RCOL[it.r]};--d:${(fast ? 60 : 180) * i + (fast ? 150 : 450)}ms" data-it="${it.id}"><div class="atc-a">${AU.art(it)}</div>${g.dup ? `<span class="atc-d">${shardSvg()}+${g.sh}</span>` : `<span class="atc-new">${t('at.new')}</span>`}<b>${UI.esc(AU.name(it))}</b><small>${t('at.r.' + it.r)}</small></div>`; }).join('');
      const nw = got.filter(g => !g.dup).length, sh = got.reduce((a, g) => a + g.sh, 0);
      $('.at-ob', m).innerHTML = `<p class="mut">${t('at.sum', { a: nw, b: sh })}</p><div class="row2"><button class="btn big" data-close>${t('at.done')}</button><button class="btn gold big atAgain">${MV.icon('capsule')}${t('at.again', { n: got.length })}</button></div>`;
      box.classList.add('shown');
      const ag = $('.atAgain', m);
      ag.onclick = async () => { ag.disabled = true; const g = await MV.B.cap(cap, got.length); if (g) AU.open(cap, g); else ag.disabled = false; };
      $$('.at-got .atc', m).forEach(el => el.onclick = () => AU.detail(el.dataset.it));
    };
    MV.audio.play('rise');
    cp.classList.add('shake');
    cp.onclick = reveal;
    setTimeout(reveal, fast ? 350 : 1300);
  };

  MV.Pages.atlas = box => {
    let set = MV.ls.get('moonvault.atSet') || 'planet', show = MV.ls.get('moonvault.atShow') || 'all', busy = false;
    if (!A.SETS.includes(set)) set = 'planet';
    const draw = () => {
      const own = AU.own(), n = AU.count(), N = A.ITEMS.length, sh = MV.save.sh || 0;
      const setN = s => { const L = A.ITEMS.filter(i => i.set === s); return [L.filter(i => own[i.id]).length, L.length]; };
      const done = A.SETS.filter(s => { const [a, b] = setN(s); return a === b; }).length;
      let L = A.ITEMS.filter(i => i.set === set);
      if (show === 'own') L = L.filter(i => own[i.id]); if (show === 'miss') L = L.filter(i => !own[i.id]);
      L.sort((a, b) => A.RAR.indexOf(b.r) - A.RAR.indexOf(a.r));
      const capCard = c => `<div class="card atcap" style="--ca:${c.col[0]};--cb:${c.col[1]}"><div class="atcap-a">${AU.capArt(c)}</div><div class="atcap-t"><b>${t('at.cap.' + c.id)}</b><span class="mut">${t('at.capd.' + c.id)}</span></div><div class="atcap-o">${A.RAR.filter(r => c.odds[r]).map(r => `<span style="--rc:${A.RCOL[r]}"><i></i>${t('at.r.' + r)}<b class="num">${c.odds[r].toLocaleString(MV.save.opt.lang === 'fr' ? 'fr-FR' : 'en-US', { maximumFractionDigits: 3 })}${MV.save.opt.lang === 'fr' ? ' ' : ''}%</b></span>`).join('')}</div><div class="atcap-b">${[1, 5, 10].map(k => `<button class="btn ${k === 1 ? 'gold' : ''}" data-cap="${c.id}" data-n="${k}" ${c.price * k > MV.bal() || busy ? 'disabled' : ''}><span>${k === 1 ? t('at.open1') : '×' + k}</span><span class="num">${MV.coinSvg()}${MV.fmtShort(c.price * k)}</span></button>`).join('')}</div></div>`;
      box.innerHTML = `
        <h1 class="h1">${t('at.title')}</h1><p class="sub">${t('at.sub', { n: N })}</p>
        <div class="at-top">
          <div class="card at-prog">${UI.ring(n / N, `<span class="at-pi">${MV.icon('atlas')}</span>`)}<div><span class="mut">${t('at.prog')}</span><b class="num">${n} / ${N}</b><small class="mut">${t('at.sets', { a: done, b: A.SETS.length })}</small></div></div>
          <div class="card at-sh">${shardSvg('big')}<div><span class="mut">${t('at.shards')}</span><b class="num">${sh.toLocaleString()}</b><small class="mut">${t('at.shD')}</small></div></div>
        </div>
        <div class="sec-h"><h2>${MV.icon('capsule')}${t('at.caps')}</h2></div>
        <div class="atcaps">${A.CAPS.map(capCard).join('')}</div>
        <div class="sec-h"><h2>${MV.icon('atlas')}${t('at.col')}</h2><span class="more">${t('at.tap')}</span></div>
        <div class="at-sets">${A.SETS.map(s => { const [a, b] = setN(s); return `<button class="${s === set ? 'on' : ''} ${a === b ? 'full' : ''}" data-set="${s}"><span>${t('at.s.' + s)}</span><small class="num">${a}/${b}</small></button>`; }).join('')}</div>
        <div class="seg at-show">${['all', 'own', 'miss'].map(k => `<button data-show="${k}" class="${k === show ? 'on' : ''}">${t('at.show.' + k)}</button>`).join('')}</div>
        ${L.length ? `<div class="atgrid">${L.map((it, i) => card(it, own, i)).join('')}</div>` : `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t(show === 'own' ? 'at.noneOwn' : 'at.noneMiss')}</div>`}`;
    };
    box.addEventListener('click', async e => {
      const s = e.target.closest('[data-set]'); if (s) { set = s.dataset.set; MV.ls.put('moonvault.atSet', set); MV.audio.play('click'); draw(); return; }
      const w = e.target.closest('[data-show]'); if (w) { show = w.dataset.show; MV.ls.put('moonvault.atShow', show); MV.audio.play('click'); draw(); return; }
      const it = e.target.closest('[data-it]'); if (it) { MV.audio.play('click'); AU.detail(it.dataset.it); return; }
      const c = e.target.closest('[data-cap]');
      if (c && !busy && !c.disabled) {
        const C = A.CAPS.find(x => x.id === c.dataset.cap), k = +c.dataset.n;
        if (C.price * k > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
        busy = true; draw();
        const got = await MV.B.cap(C.id, k);
        busy = false; if (!box.isConnected) return;
        draw(); if (got) AU.open(C.id, got);
      }
    });
    draw();
    const off = MV.on('atlas', () => { if (!busy) draw(); }), off2 = MV.on('bal', () => { if (!busy) $$('[data-cap]', box).forEach(b => { const C = A.CAPS.find(x => x.id === b.dataset.cap); b.disabled = C.price * +b.dataset.n > MV.bal(); }); });
    return { destroy() { off(); off2(); } };
  };
})();
