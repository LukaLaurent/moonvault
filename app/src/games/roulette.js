MV.roulInside = () => {
  const at = (key, col, row, cls) => `<button class="ri ${cls}" data-b="${key}" style="grid-column:${col};grid-row:${row}" aria-label="${key.slice(1).split('-').join(' + ')}"></button>`;
  let h = '';
  for (let c = 1; c <= 12; c++) for (let r = 1; r <= 3; r++) {
    const n = (c - 1) * 3 + r, col = c + 1, row = 4 - r;
    if (c < 12) h += at(`s${n}-${n + 3}`, col, row, 'v');
    if (r < 3) h += at(`s${n}-${n + 1}`, col, row, 'h');
    if (c < 12 && r < 3) h += at(`q${n}-${n + 1}-${n + 3}-${n + 4}`, col, row, 'x');
  }
  for (let r = 1; r <= 3; r++) h += at(`s0-${r}`, 1, 4 - r, 'v');
  return h + at('q0-1-2', 1, 2, 'x d') + at('q0-2-3', 1, 1, 'x d') + at('q0-1-2-3', 1, 3, 'x d');
};
MV.register({
  id: 'roulette', icon: 'roulette', col: ['#ff4d6d', '#7a1240'], edge: '2.7%', max: '36×',
  bg: 'radial-gradient(circle at 50% 30%, #ff9aae, transparent 55%), linear-gradient(160deg, #e8395a, #4a0f3a)',
  art: () => { let seg = ''; for (let i = 0; i < 18; i++) { const a0 = i * 20 * Math.PI / 180, a1 = (i + 1) * 20 * Math.PI / 180; seg += `<path d="M60 60L${60 + 44 * Math.cos(a0)} ${60 + 44 * Math.sin(a0)}A44 44 0 0 1 ${60 + 44 * Math.cos(a1)} ${60 + 44 * Math.sin(a1)}z" fill="${i === 0 ? '#12c987' : i % 2 ? '#1a1540' : '#e8264a'}"/>`; } return `<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" fill="#ffcb52"/>${seg}<circle cx="60" cy="60" r="26" fill="#3a1030" stroke="#ffcb52" stroke-width="3"/><circle cx="60" cy="60" r="7" fill="#ffcb52"/><circle cx="86" cy="30" r="6" fill="#fff"/></svg>`; },
  mount(o) { return MV.mode === 'multi' && this.multi ? this.multi(o) : this.solo(o); },
  solo({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save;
    const st = s.roulette = s.roulette || { chip: 100 };
    const CHIPS = [10, 100, 1000, 10000, 100000, 1000000];
    const chipLbl = c => c >= 100000 ? (c / 100000) + 'K' : c >= 100 ? String(c / 100) : (c / 100).toFixed(1);
    const chipCol = c => ({ 10: '#9aa3d6', 100: '#3ad8ff', 1000: '#2ef2a6', 10000: '#ffcb52', 100000: '#ff6fcf', 1000000: '#8c6bff' }[c]);
    let bets = {}, hist = [], spinning = false, lastBets = null;
    const cellN = n => `<button class="rc n ${MM.roulColor(n)}" data-b="n${n}"><span>${n}</span></button>`;
    let nums = ''; for (let c = 1; c <= 12; c++) for (let r = 3; r >= 1; r--) { const n = (c - 1) * 3 + r; nums += cellN(n).replace('class="rc', `style="grid-column:${c + 1};grid-row:${4 - r}" class="rc`); }
    stage.innerHTML = `
      <div class="hist-row"></div>
      <div class="r-top"><div class="r-wheel"><canvas></canvas><div class="r-res num"></div></div></div>
      <div class="r-board-wrap"><div class="r-board">
        <button class="rc n green zero" data-b="n0" style="grid-column:1;grid-row:1/4"><span>0</span></button>
        ${nums}
        ${[1, 2, 3].map(r => `<button class="rc o" data-b="c${r}" style="grid-column:14;grid-row:${4 - r}">2:1</button>`).join('')}
        ${[1, 2, 3].map(d => `<button class="rc o" data-b="d${d}" style="grid-column:${2 + (d - 1) * 4}/span 4;grid-row:4">${t('rou.d' + d)}</button>`).join('')}
        <button class="rc o" data-b="low" style="grid-column:2/span 2;grid-row:5">1-18</button>
        <button class="rc o" data-b="even" style="grid-column:4/span 2;grid-row:5">${t('rou.even')}</button>
        <button class="rc o" data-b="red" style="grid-column:6/span 2;grid-row:5"><i class="dia red"></i></button>
        <button class="rc o" data-b="black" style="grid-column:8/span 2;grid-row:5"><i class="dia black"></i></button>
        <button class="rc o" data-b="odd" style="grid-column:10/span 2;grid-row:5">${t('rou.odd')}</button>
        <button class="rc o" data-b="high" style="grid-column:12/span 2;grid-row:5">19-36</button>
        ${MV.roulInside()}
      </div></div><div class="mut s-note r-hint">${t('rou.inside')}</div>`;
    panel.innerHTML = `
      ${UI.field(t('rou.chip'), `<div class="chips">${CHIPS.map(c => `<button class="chip-b ${c === st.chip ? 'on' : ''}" data-c="${c}" style="--cc:${chipCol(c)}"><span class="num">${chipLbl(c)}</span></button>`).join('')}</div>`)}
      ${UI.field(t('rou.total'), `<div class="amt ro rTot"></div>`)}
      <div class="row2"><button class="btn rUndo">${MV.icon('refresh')}${t('rou.undo')}</button><button class="btn rClear">${MV.icon('close')}${t('rou.clear')}</button></div>
      <button class="btn big rDbl">${t('rou.double')}</button>
      <button class="btn pri big play">${t('rou.spin')}</button>
      <div class="mut s-note">${t('rou.note')}</div>`;
    const board = $('.r-board', stage), btn = $('.play', panel), res = $('.r-res', stage), histEl = $('.hist-row', stage), cv = $('canvas', stage);
    let order = [];
    const total = () => Object.values(bets).reduce((a, b) => a + b, 0);
    const paint = () => {
      $$('[data-b]', board).forEach(c => {
        const v = bets[c.dataset.b]; let ch = c.querySelector('.stk');
        if (v) { if (!ch) { ch = UI.h('<span class="stk num"></span>'); c.appendChild(ch); } ch.textContent = MV.fmtShort(v); ch.style.setProperty('--cc', chipCol(CHIPS.slice().reverse().find(x => x <= v) || 10)); }
        else if (ch) ch.remove();
      });
      $('.rTot', panel).innerHTML = UI.money(total());
      btn.disabled = spinning || !total(); $('.rDbl', panel).disabled = spinning || !total();
      $('.rUndo', panel).disabled = spinning || !order.length; $('.rClear', panel).disabled = spinning || !total();
    };
    const cover = key => { const L = []; for (let n = 0; n <= 36; n++) if (MM.roulWin(key, n)) L.push(n); return L; };
    board.addEventListener('mouseover', e => { const c = e.target.closest('.rc.o, .ri'); $$('.rc.hl', board).forEach(x => x.classList.remove('hl')); if (c) cover(c.dataset.b).forEach(n => board.querySelector(`[data-b=n${n}]`).classList.add('hl')); });
    board.addEventListener('mouseleave', () => $$('.rc.hl', board).forEach(x => x.classList.remove('hl')));
    board.addEventListener('click', e => {
      const c = e.target.closest('[data-b]'); if (!c || spinning) return;
      if (total() + st.chip > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      bets[c.dataset.b] = (bets[c.dataset.b] || 0) + st.chip; order.push([c.dataset.b, st.chip]);
      MV.audio.play('chip'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); paint();
    });
    panel.addEventListener('click', e => {
      const ch = e.target.closest('[data-c]');
      if (ch) { st.chip = +ch.dataset.c; $$('[data-c]', panel).forEach(x => x.classList.toggle('on', x === ch)); MV.persist(); MV.audio.play('chip'); }
      if (e.target.closest('.rUndo') && order.length) { const [k, v] = order.pop(); bets[k] -= v; if (bets[k] <= 0) delete bets[k]; paint(); MV.audio.play('click'); }
      if (e.target.closest('.rClear')) { bets = {}; order = []; paint(); MV.audio.play('click'); }
      if (e.target.closest('.rDbl')) { if (total() * 2 > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; } for (const k in bets) { order.push([k, bets[k]]); bets[k] *= 2; } paint(); MV.audio.play('chip'); }
    });
    let ang = 0, ballA = 0, ballR = 1, raf;
    const N = MM.ROUL_ORDER.length, segA = Math.PI * 2 / N;
    const drawWheel = () => {
      const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; }
      const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 6;
      x.beginPath(); x.arc(cx, cy, R, 0, 7); const rim = x.createRadialGradient(cx, cy, R * .8, cx, cy, R); rim.addColorStop(0, '#5a2a10'); rim.addColorStop(1, '#ffcb52'); x.fillStyle = rim; x.fill();
      x.save(); x.translate(cx, cy); x.rotate(ang);
      MM.ROUL_ORDER.forEach((n, i) => {
        const a0 = -Math.PI / 2 + i * segA - segA / 2;
        x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, R * .9, a0, a0 + segA); x.closePath();
        x.fillStyle = n === 0 ? '#12a874' : MM.roulColor(n) === 'red' ? '#d9264a' : '#1a1630'; x.fill();
        x.strokeStyle = 'rgba(255,203,82,.5)'; x.lineWidth = 1; x.stroke();
        x.save(); x.rotate(a0 + segA / 2 + Math.PI / 2); x.fillStyle = '#fff'; x.font = `700 ${Math.max(8, R * .075)}px Bahnschrift, sans-serif`; x.textAlign = 'center'; x.fillText(n, 0, -R * .78); x.restore();
      });
      x.beginPath(); x.arc(0, 0, R * .62, 0, 7); const inner = x.createRadialGradient(0, 0, 0, 0, 0, R * .62); inner.addColorStop(0, '#5b3a8a'); inner.addColorStop(1, '#241238'); x.fillStyle = inner; x.fill();
      x.strokeStyle = '#ffcb52'; x.lineWidth = 3; x.stroke();
      for (let i = 0; i < 4; i++) { x.save(); x.rotate(i * Math.PI / 2); x.fillStyle = '#ffcb52'; x.fillRect(-2.5, -R * .58, 5, R * .5); x.restore(); }
      x.beginPath(); x.arc(0, 0, R * .1, 0, 7); x.fillStyle = '#ffe08a'; x.fill();
      x.restore();
      const br = R * (0.72 + 0.2 * ballR), bx = cx + Math.cos(ballA - Math.PI / 2) * br, by = cy + Math.sin(ballA - Math.PI / 2) * br;
      const g = x.createRadialGradient(bx - 2, by - 2, 1, bx, by, R * .05); g.addColorStop(0, '#fff'); g.addColorStop(1, '#c9cde6');
      x.fillStyle = g; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 6; x.beginPath(); x.arc(bx, by, Math.max(4, R * .045), 0, 7); x.fill(); x.shadowBlur = 0;
      x.fillStyle = '#ffcb52'; x.beginPath(); x.moveTo(cx - 9, 2); x.lineTo(cx + 9, 2); x.lineTo(cx, 16); x.fill();
    };
    const idle = () => { if (!spinning) { ang += 0.002; ballA = ang + spunIdx * segA; } drawWheel(); raf = requestAnimationFrame(idle); };
    let spunIdx = 0;
    const spin = async () => {
      const amt = total(); if (!amt || spinning) return;
      const tok = MV.place('roulette', amt); if (!tok) return;
      spinning = true; paint(); lastBets = { ...bets }; MV.audio.play('bet');
      res.className = 'r-res num'; $$('.win', board).forEach(c => c.classList.remove('win'));
      const n = Math.floor(MV.rnd() * 37), idx = MM.ROUL_ORDER.indexOf(n);
      const dur = s.opt.fast ? 1300 : 4200, a0 = ang, b0 = ballA;
      const turns = s.opt.fast ? 2 : 4, endAng = a0 + Math.PI * 2 * turns + Math.random() * Math.PI * 2;
      const endBall = endAng + idx * segA - Math.PI * 2 * (turns + 2);
      const t0 = performance.now(); let lastTick = 0;
      await new Promise(done => {
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          ang = a0 + (endAng - a0) * e; ballA = b0 + (endBall - b0) * (1 - Math.pow(1 - k, 2.4));
          ballR = k < .7 ? 1 : 1 - (k - .7) / .3 + Math.sin(k * 60) * (1 - k) * .3;
          if (now - lastTick > 60 + k * 180) { lastTick = now; MV.audio.play('tick'); }
          k < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
      ballR = 0; spunIdx = idx;
      let pay = 0; const ex = {};
      for (const k in lastBets) { const m = MM.roulWin(k, n); if (m) { pay += lastBets[k] * m; if (k[0] === 'n') { ex.roulStraight = 1; if (n === 0) ex.roulZero = 1; } } }
      res.textContent = n; res.className = `r-res num on ${MM.roulColor(n)}`;
      board.querySelector(`[data-b=n${n}]`).classList.add('win');
      for (const k in lastBets) if (MM.roulWin(k, n)) board.querySelector(`[data-b=${k}]`).classList.add('win');
      hist.unshift(n); if (hist.length > 14) hist.length = 14;
      histEl.innerHTML = hist.map(h => `<span class="pill rp ${MM.roulColor(h)} num">${h}</span>`).join('');
      const row = MV.settle(tok, pay, null, ex);
      MV.audio.play(pay > amt ? 'win' : 'lose');
      if (pay > amt) UI.celebrate(row, res);
      spinning = false;
      if (total() > MV.bal()) { bets = {}; order = []; }
      paint();
    };
    btn.addEventListener('click', spin);
    const key = e => { if (e.code === 'Space' && !/INPUT|SELECT/.test(document.activeElement.tagName) && !$('#modal.on')) { e.preventDefault(); spin(); } };
    document.addEventListener('keydown', key);
    paint(); raf = requestAnimationFrame(idle);
    return { destroy() { cancelAnimationFrame(raf); document.removeEventListener('keydown', key); } };
  }
});
