const UI = MV.UI = {};
const t = MV.t;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
UI.$ = $; UI.$$ = $$;
UI.h = (html) => { const d = document.createElement('div'); d.innerHTML = html.trim(); return d.firstElementChild; };
UI.esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
UI.grad = g => `linear-gradient(135deg, ${g.col[0]}, ${g.col[1]})`;
UI.money = (c, cls = '') => `<span class="money ${cls}">${MV.coinSvg()}<span class="num">${MV.fmt(c)}</span></span>`;
UI.dur = ms => { const s = Math.ceil(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}:${String(x).padStart(2, '0')}`; };
UI.avCol = n => { let h = 0; for (const c of n) h = (h * 31 + c.charCodeAt(0)) % 360; return `hsl(${h} 65% 52%)`; };

UI.medal = (i, cls = '') => {
  const T = MV.TIERS[i], c = T.col, id = 'md' + i + Math.floor(MV.rnd() * 1e6);
  const stars = Array.from({ length: Math.min(i, 7) }, (_, k) => { const a = (-90 + (k - (Math.min(i, 7) - 1) / 2) * 18) * Math.PI / 180; return `<circle cx="${50 + Math.cos(a) * 41}" cy="${50 + Math.sin(a) * 41}" r="2.6" fill="#fff"/>`; }).join('');
  return `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".55"/></linearGradient></defs><path d="M50 4l38 22v48L50 96 12 74V26z" fill="url(#${id})" stroke="${c}" stroke-width="2"/><path d="M50 16l28 16v36L50 84 22 68V32z" fill="rgba(10,12,30,.35)"/><path d="M60.5 57A15 15 0 0 1 43 39.5a15 15 0 1 0 17.5 17.5z" fill="#fff"/>${stars}</svg>`;
};

UI.toast = (title, desc, kind = '', icon = 'trophy', ms = 4000) => {
  const el = UI.h(`<div class="toast ${kind}"><div class="ti">${MV.icon(icon)}</div><div><div class="tt">${title}</div>${desc ? `<div class="td">${desc}</div>` : ''}</div></div>`);
  el.style.setProperty('--d', ms + 'ms');
  $('#toasts').prepend(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
  while ($('#toasts').children.length > 4) $('#toasts').lastElementChild.remove();
};

UI.modal = (html, cls = '') => {
  const m = $('#modal');
  m.innerHTML = `<div class="mbox ${cls}">${html}</div>`;
  m.classList.add('on');
  m.onclick = e => { if (e.target === m || e.target.closest('[data-close]')) UI.closeModal(); };
  return m.firstElementChild;
};
UI.closeModal = () => { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; clearInterval(UI.modalT); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') { UI.closeModal(); document.body.classList.remove('drawer'); } });

UI.fly = (text, cls, el) => {
  const r = (el || $('.wallet .bal') || document.body).getBoundingClientRect();
  const f = UI.h(`<div class="fly ${cls}">${text}</div>`);
  f.style.left = r.left + r.width / 2 + 'px'; f.style.top = r.bottom + 4 + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1300);
};

UI.fx = (() => {
  const cv = () => $('#fx'); let parts = [], running = false;
  const cols = ['#ffcb52', '#2ef2a6', '#8c6bff', '#3ad8ff', '#ff6fcf', '#ffffff'];
  const loop = () => {
    const c = cv(), x = c.getContext('2d'), dpr = devicePixelRatio || 1;
    if (c.width !== innerWidth * dpr) { c.width = innerWidth * dpr; c.height = innerHeight * dpr; }
    x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0);
    parts.forEach(p => {
      p.vy += p.g; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      x.save(); x.globalAlpha = Math.min(1, p.life / 30); x.translate(p.x, p.y); x.rotate(p.rot);
      if (p.coin) { x.fillStyle = '#ffcb52'; x.beginPath(); x.ellipse(0, 0, p.s, p.s * Math.abs(Math.cos(p.rot * 2)) + 1, 0, 0, 7); x.fill(); x.strokeStyle = '#c47f12'; x.lineWidth = 1.5; x.stroke(); }
      else { x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      x.restore();
    });
    if (parts.length) requestAnimationFrame(loop); else { running = false; x.clearRect(0, 0, innerWidth, innerHeight); }
  };
  const start = () => { if (!running) { running = true; requestAnimationFrame(loop); } };
  return {
    burst(x, y, n = 60, power = 9) {
      if (MV.save.opt.fast) n = Math.floor(n / 2);
      for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = power * (0.4 + Math.random()); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * .5, g: 0.25, s: 6 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - .5) * .4, c: MV.pick(cols), life: 70 + Math.random() * 50 }); }
      start();
    },
    rain(n = 90, coin = true) {
      for (let i = 0; i < n; i++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .6, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 4, g: 0.12, s: coin ? 8 + Math.random() * 5 : 8, rot: Math.random() * 6, vr: (Math.random() - .5) * .25, c: MV.pick(cols), coin: coin && Math.random() < .6, life: 160 + Math.random() * 60 });
      start();
    },
    at(el, n, p) { const r = el.getBoundingClientRect(); this.burst(r.left + r.width / 2, r.top + r.height / 2, n, p); }
  };
})();

UI.bigWin = (row) => {
  const old = $('.bigwin'); if (old) old.remove();
  const L = [[1000, 'epic', 4], [200, 'mega', 3], [50, 'huge', 2], [0, 'big', 1]].find(x => row.m >= x[0]);
  const lv = L[2], fast = MV.save.opt.fast, word = t('fx.' + L[1]);
  const letters = [...word].map((c, i) => c === ' ' ? '<i class="sp"></i>' : `<i style="--i:${i}">${c}</i>`).join('');
  const stars = Array.from({ length: 10 + lv * 5 }, () => `<em style="--a:${Math.floor(Math.random() * 360)}deg;--d:${(0.15 + Math.random() * 0.5).toFixed(2)}s;--r:${Math.floor(130 + Math.random() * 190)}px;--s:${(0.6 + Math.random() * 0.9).toFixed(2)}"></em>`).join('');
  const moon = `<svg viewBox="0 0 120 120"><defs><radialGradient id="bwm" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#fff8dc"/><stop offset=".45" stop-color="#ffd76a"/><stop offset="1" stop-color="#e98a12"/></radialGradient></defs><circle cx="60" cy="60" r="44" fill="url(#bwm)"/><circle cx="78" cy="48" r="38" fill="#120d2e" opacity=".92"/><circle cx="40" cy="74" r="5" fill="#f3b23a" opacity=".55"/><circle cx="30" cy="52" r="3" fill="#f3b23a" opacity=".5"/><path d="M92 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3zM100 78l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z" fill="#fff"/></svg>`;
  const el = UI.h(`<div class="bigwin lv${lv}" role="status"><div class="bw-dim"></div><div class="bw-rays"></div><div class="bw-ring"></div><div class="bw-ring r2"></div><div class="bw-stars">${stars}</div><div class="bw"><div class="bw-moon">${moon}</div><div class="bw-t">${letters}</div><div class="bw-x num">0.00×</div><div class="bw-p num">${MV.coinSvg()}<span>+0.00</span></div></div><div class="bw-skip">${t('fx.tap')}</div></div>`);
  document.body.appendChild(el);
  MV.audio.play('rise');
  const dur = fast ? 2200 : 3000 + lv * 450, cnt = fast ? 600 : 900 + lv * 250;
  const xe = $('.bw-x', el), pe = $('.bw-p span', el), t0 = performance.now() + (fast ? 150 : 450);
  let tk = 0;
  const step = now => {
    if (!el.isConnected) return;
    const k = MV.clamp((now - t0) / cnt, 0, 1), e = 1 - Math.pow(1 - k, 3);
    xe.textContent = MV.fmtX(1 + (row.m - 1) * e);
    pe.textContent = '+' + MV.fmt(Math.round(row.p * e));
    if (k > 0 && k < 1 && now - tk > 70) { tk = now; MV.audio.play('tick'); }
    if (k < 1) requestAnimationFrame(step);
    else { el.classList.add('land'); MV.audio.play('big'); UI.fx.rain(40 + lv * 40); UI.fx.burst(innerWidth / 2, innerHeight / 2, 40 + lv * 25, 10 + lv); }
  };
  requestAnimationFrame(step);
  const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 450); };
  el.addEventListener('click', close);
  setTimeout(close, dur);
};

UI.countTo = (el, from, to, ms = 450) => {
  const t0 = performance.now(); cancelAnimationFrame(el._raf);
  const step = now => { const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = MV.fmt(Math.round(from + (to - from) * e)); if (k < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
};

UI.ring = (pct, inner) => `<svg class="ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="none" stroke="var(--panel3)" stroke-width="3.5"/><circle cx="20" cy="20" r="17" fill="none" stroke="url(#ringg)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${(pct * 106.8).toFixed(1)} 107" transform="rotate(-90 20 20)"/><defs><linearGradient id="ringg"><stop offset="0" stop-color="#8c6bff"/><stop offset="1" stop-color="#3ad8ff"/></linearGradient></defs><foreignObject x="8" y="8" width="24" height="24">${inner}</foreignObject></svg>`;
UI.vipProg = () => {
  const s = MV.save, i = s.vip, cur = MV.TIERS[i], nx = MV.TIERS[i + 1];
  if (!nx) return { i, pct: 1, cur, nx: null, left: 0 };
  return { i, cur, nx, pct: MV.clamp((s.st.wager - cur.need) / (nx.need - cur.need), 0, 1), left: nx.need - s.st.wager };
};

UI.renderSide = () => {
  const r = UI.route || '', s = MV.save;
  const a = (href, icon, label, extra = '', on = false) => `<button class="nav-a ${on ? 'on' : ''}" data-go="${href}">${icon}<span>${label}</span>${extra}</button>`;
  const gl = L => L.map(id => { const g = MV.games[id]; return a('g/' + id, `<span class="gdot" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>`, t('g.' + id), MV.isNew(id) ? `<i class="nav-new" title="${t('tag.new')}" aria-label="${t('tag.new')}"></i>` : '', r === 'g/' + id); }).join('');
  const games = gl(MV.soloList()), reels = gl(MV.reelList()), duels = gl(MV.mpList()), club = gl(MV.clubList());
  const pend = MV.rewards.pending();
  const got = MV.ACH.filter(a => s.ach[a.id]).length;
  const rb = MV.rewards.rb();
  $('#side').innerHTML = `
    <div class="brand" data-go="">${MV.logoSvg()}<div class="brand-name">Moon<b>Vault</b></div><span class="mode-pill ${MV.mode === 'multi' ? 'on' : ''}" title="${t(MV.mode === 'multi' ? 'mode.on' : 'mode.solo')}" aria-label="${t(MV.mode === 'multi' ? 'mode.on' : 'mode.solo')}">${MV.icon(MV.mode === 'multi' ? 'globe' : 'device')}</span></div>
    <div class="nav-sec">${a('', MV.icon('home'), t('nav.lobby'), '', r === '')}${MV.Evt && MV.Evt.open() ? a('event', MV.icon('snow'), t('ev.nav'), MV.Evt.ready() ? `<span class="badge">${MV.Evt.ready()}</span>` : '', r === 'event') : ''}</div>
    <div class="nav-sec"><div class="nav-h">${t('nav.originals')}</div>${games}</div>
    <div class="nav-sec"><div class="nav-h">${t('nav.reels')}</div>${reels}</div>
    <div class="nav-sec"><div class="nav-h">${t('nav.duels')}</div>${duels}</div>
    <div class="nav-sec"><div class="nav-h">${t('nav.club')}</div>
      ${club}
      ${a('vip', MV.icon('medal'), t('nav.vip'), pend ? `<span class="badge">${pend}</span>` : '', r === 'vip')}
      ${a('ach', MV.icon('trophy'), t('nav.ach'), `<span class="mut" style="margin-left:auto;font-size:12px">${got}/${MV.ACH.length}</span>`, r === 'ach')}
      ${a('boosters', MV.icon('packs'), t('bk.nav'), MV.Packs && MV.Packs.free() ? `<span class="badge">${MV.Packs.free()}</span>` : MV.Packs && MV.Packs.count() ? `<span class="mut num" style="margin-left:auto;font-size:12px">${MV.Packs.count()}</span>` : '', r === 'boosters')}
      ${a('wheel', MV.icon('wheel'), t('wh.nav'), MV.Wheel && MV.Wheel.badge() ? '<span class="badge">!</span>' : '', r === 'wheel')}
      ${a('free', MV.icon('slots'), t('nav.free'), '', r === 'free')}
      ${a('points', MV.mpIcon(), t('nav.points'), `<span class="mut num" style="margin-left:auto;font-size:12px">${MV.fmtMp(s.mp)}</span>`, r === 'points')}
      ${a('board', MV.icon('podium'), t('nav.board'), '', r === 'board')}
      ${a('replays', MV.icon('replay'), t('rp.nav'), MV.Replay && MV.Replay.unseen() ? `<span class="badge">${MV.Replay.unseen()}</span>` : '', r === 'replays')}
      ${a('bonus', MV.icon('gift'), t('bn.nav'), MV.Bonus && MV.Bonus.count() ? `<span class="badge">${MV.Bonus.count()}</span>` : '', r === 'bonus')}
      ${a('guide', MV.icon('book'), t('nav.guide'), '', r.startsWith('guide'))}
      ${a('stats', MV.icon('chart'), t('nav.stats'), '', r === 'stats')}
      ${a('settings', MV.icon('gear'), t('nav.settings'), '', r === 'settings')}
      ${a('about', MV.icon('info'), t('nav.about'), '', r === 'about')}
      ${MV.admin ? a('admin', MV.icon('shield'), t('nav.admin'), '', r === 'admin') : ''}
    </div>
    <div class="side-promo" data-open="rewards"><div class="sp-t">${MV.icon('gift')}${t('side.rewards')}</div><div class="sp-d">${MV.rewards.dailyIn() === 0 ? t('side.daily') : rb >= 100 ? t('side.rb', { v: MV.fmt(rb) }) : t('side.keep')}</div></div>
    <div class="side-foot">${t('foot.fake')}</div>`;
};

UI.renderTop = () => {
  const s = MV.save, v = UI.vipProg();
  $('#top').innerHTML = `
    <div class="top-l"><button class="ibtn" id="menuBtn" aria-label="Menu">${MV.icon('menu')}</button><button class="ibtn snd" data-act="sound" aria-label="${t('set.sound')}">${MV.icon(s.opt.sound ? 'sound' : 'mute')}</button><button class="ibtn fsbtn" data-act="fs" aria-label="${t('fs.on')}">${MV.icon('fs')}</button></div>
    <div class="wallet"><div class="bal">${MV.coinSvg()}<span class="num" id="balNum">${MV.fmt(MV.bal())}</span></div><button class="wbtn" data-open="rewards">${MV.icon('gift')}<span>${t('top.rewards')}</span><i class="badge" id="pendB" style="${MV.rewards.pending() ? '' : 'display:none'}">${MV.rewards.pending()}</i></button><button class="wbtn bkb" id="bkTop" data-go="boosters" style="${MV.Packs && MV.Packs.free() ? '' : 'display:none'}" aria-label="${t('bk.nav')}">${MV.icon('packs')}<span>${t('bk.top')}</span></button><button class="wbtn whb" id="whTop" data-go="wheel" style="${MV.Wheel && MV.Wheel.ready() ? '' : 'display:none'}" aria-label="${t('wh.nav')}">${MV.icon('wheel')}<span>${t('wh.nav')}</span></button></div>
    <div class="top-r"><span class="accw">${MV.Gate.chip()}</span><div class="vipchip" data-go="vip">${UI.ring(v.pct, UI.medal(v.i))}<div class="vt"><b>${t('tier.' + v.cur.id)}</b><span class="mut">${v.nx ? Math.floor(v.pct * 100) + '%' : 'MAX'}</span></div></div></div>`;
  UI.shownBal = MV.bal();
  if (MV.Fs) MV.Fs.sync();
};

UI.syncWh = () => { const w = $('#whTop'); if (w) w.style.display = MV.Wheel && MV.Wheel.ready() ? '' : 'none'; const b = $('#bkTop'); if (b) b.style.display = MV.Packs && MV.Packs.free() ? '' : 'none'; };

UI.updateBal = () => {
  const el = $('#balNum'); if (!el) return;
  const bal = MV.bal(), from = UI.shownBal ?? bal;
  if (from !== bal) {
    UI.countTo(el, from, bal);
    const b = el.parentElement; b.classList.remove('up', 'down'); void b.offsetWidth; b.classList.add(bal > from ? 'up' : 'down');
  }
  UI.shownBal = bal;
  UI.syncWh();
  const p = MV.rewards.pending(), pb = $('#pendB'); if (pb) { pb.textContent = p; pb.style.display = p ? '' : 'none'; }
};

UI.rewards = () => {
  const box = UI.modal(`<div class="mhead">${MV.icon('gift')}<h3>${t('rw.title')}</h3><button class="ibtn" data-close aria-label="${t('close')}">${MV.icon('close')}</button></div><div class="mbody" id="rwb"></div>`);
  const draw = () => {
    const R = MV.rewards, s = MV.save, rb = R.rb(), din = R.dailyIn(), T = MV.TIERS[s.vip];
    $('#rwb', box).innerHTML = `
      <div class="rw" style="background:linear-gradient(135deg,rgba(140,107,255,.25),rgba(58,216,255,.08))"><div class="ri" style="background:var(--panel3)">${MV.coinSvg()}</div><div class="rt"><span>${t('rw.balance')}</span><b class="num" style="font-size:22px">${MV.fmt(MV.bal())}</b></div></div>
      <div class="rw"><div class="ri" style="background:linear-gradient(135deg,#8c6bff,#3ad8ff);color:#fff">${MV.icon('refresh')}</div><div class="rt"><b>${t('rw.rb')}</b><span>${t('rw.rbD', { p: +(R.rate() * 100).toFixed(1) })}</span><div class="num" style="font-weight:800;margin-top:4px">${MV.fmt(rb)}</div></div><button class="btn pri" data-claim="rb" ${rb < 1 || busy ? 'disabled' : ''}>${t('rw.claim')}</button></div>
      <div class="rw"><div class="ri" style="background:linear-gradient(135deg,#ffe08a,#f5b02e);color:#3a2300">${MV.icon('calendar')}</div><div class="rt"><b>${t('rw.daily')}</b><span>${t('rw.dailyD', { n: R.dailyStreakNext() })}</span><div class="num" style="font-weight:800;margin-top:4px">${MV.fmt(R.dailyAmt())}</div></div><button class="btn ${din ? '' : 'gold'}" data-claim="daily" ${din || busy ? 'disabled' : ''}>${din ? UI.dur(din) : t('rw.claim')}</button></div>
      <div class="rw"><div class="ri" style="background:linear-gradient(135deg,#2ef2a6,#12b8c9);color:#032a20">${MV.icon('heart')}</div><div class="rt"><b>${t('rw.refill')}</b><span>${t('rw.refillD2', { v: MV.fmtShort(R.refillAmt()), u: MV.fmtShort(R.cfg().under), m: Math.round(R.cfg().cd / 60000) })}</span></div><button class="btn" data-claim="refill" ${R.canRefill() && !busy ? '' : 'disabled'}>${R.refillIn() && s.bal < R.cfg().under ? UI.dur(R.refillIn()) : t('rw.claim')}</button></div>
      <div class="row2" style="margin-top:6px"><button class="btn vio big" data-go="vip" data-close>${MV.icon('medal')}${t('rw.vip')}</button><button class="btn big" data-go="points" data-close>${MV.mpIcon()}${t('nav.points')}</button></div>`;
  };
  let busy = false;
  draw(); UI.modalT = setInterval(draw, 1000);
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-claim]'); if (!b || b.disabled || busy) return;
    busy = true; draw();
    const v = await MV.B.claim(b.dataset.claim);
    busy = false;
    if (v) { MV.audio.play('coin'); UI.fx.at(b, 50, 8); UI.fly('+' + MV.fmt(v), 'pos'); UI.toast(t('rw.got'), '+' + MV.fmt(v), 'ok', 'coin', 2500); }
    if (box.isConnected) draw(); UI.renderSide();
  });
};

UI.feed = [];
UI.pushBot = () => { const b = MV.botBet(); UI.feed.unshift(b); if (UI.feed.length > 50) UI.feed.length = 50; MV.emit('feed', b); };

UI.liveBets = (host, onlyGame) => {
  let tab = 'all';
  host.innerHTML = `<div class="sec-h"><h2>${MV.icon('flame')}${t('lb.title')}</h2></div><div class="tabs-line">${['my', 'all', 'high', 'lucky'].map(k => `<button data-t="${k}" class="${k === tab ? 'on' : ''}">${t('lb.' + k)}</button>`).join('')}</div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>${t('lb.game')}</th><th>${t('lb.player')}</th><th class="r hide-s">${t('lb.bet')}</th><th class="r">${t('lb.mult')}</th><th class="r">${t('lb.payout')}</th></tr></thead><tbody></tbody></table></div>`;
  const tb = $('tbody', host);
  const rowHtml = (r, isNew) => {
    const g = MV.games[r.g]; if (!g) return '';
    const nm = r.bot || r.name;
    const name = r.bot ? `<span class="botn">${UI.esc(MV.botName(r.bot))}</span>` : r.name ? UI.esc(r.name) : `<span class="me">${t('you')}</span>`;
    const av = r.bot ? `<span class="av bot">${MV.icon('bot')}</span>` : nm ? `<span class="av" style="background:${UI.avCol(nm)}">${UI.esc(nm[0].toUpperCase())}</span>` : `<span class="av" style="background:linear-gradient(135deg,#8c6bff,#3ad8ff)">${MV.icon('user')}</span>`;
    return `<tr class="${isNew ? 'new' : ''}"><td><div class="gcell"><span class="tg" style="background:${UI.grad(g)}">${MV.icon(g.icon)}</span>${t('g.' + r.g)}</div></td><td><div class="who">${av}${name}</div></td><td class="r num hide-s">${UI.money(r.a)}</td><td class="r num ${r.m > 0 && r.p > 0 ? 'pos' : 'mut'}">${MV.fmtX(r.m)}</td><td class="r num ${r.p > 0 ? 'pos' : r.p < 0 ? 'neg' : ''}">${r.p > 0 ? '+' : ''}${MV.fmt(r.p)}</td></tr>`;
  };
  const list = () => {
    let L;
    const hist = MV.save.hist.filter(r => !MV.B.open.has(r.id));
    if (tab === 'my') L = hist;
    else {
      const mine = hist.slice(0, 10);
      L = [...UI.feed, ...mine].sort((a, b) => b.t - a.t);
      if (tab === 'high') L = L.filter(r => r.a >= 50000);
      if (tab === 'lucky') L = L.filter(r => r.m >= 5 && r.p > 0);
    }
    if (onlyGame && tab === 'my') L = L.filter(r => r.g === onlyGame);
    return L.slice(0, 12);
  };
  let last = null;
  const draw = (fresh) => {
    const L = list();
    if (!L.length) { tb.innerHTML = `<tr><td colspan="5" style="border-radius:12px"><div class="empty"><img src="assets/nova-icon.svg" alt="">${t('lb.empty')}</div></td></tr>`; return; }
    tb.innerHTML = L.map(r => rowHtml(r, fresh && r === L[0] && r !== last)).join('');
    last = L[0];
  };
  host.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; tab = b.dataset.t; $$('[data-t]', host).forEach(x => x.classList.toggle('on', x === b)); draw(false); });
  draw(false);
  const off1 = MV.on('feed', () => { if (tab !== 'my') draw(true); });
  const off2 = MV.on('settle', () => draw(true));
  return () => { off1(); off2(); };
};

UI.parseAmt = v => { const n = parseFloat(String(v).replace(',', '.').replace(/[^\d.]/g, '')); return isFinite(n) ? Math.round(n * 100) : 0; };

UI.put = (el, v) => { if (UI.typing !== el) el.value = v; };
UI.live = (el, fn) => {
  const num = () => parseFloat(el.value.replace(',', '.'));
  el.addEventListener('input', () => { UI.typing = el; try { fn(num(), true); } finally { UI.typing = null; } });
  el.addEventListener('change', () => fn(num(), false));
};

UI.betPanel = (panel, o) => {
  const s = MV.save;
  const last = (s.lastBet && s.lastBet[o.game]) || 100;
  panel.innerHTML = `
    ${o.auto ? `<div class="seg mode"><button class="on" data-m="man">${t('bp.manual')}</button><button data-m="auto">${t('bp.auto')}</button></div>` : ''}
    <div class="fld"><label><span>${t('bp.amount')}</span><span class="mut num amtHint"></span></label>
      <div class="amt"><span class="pre">${MV.coinSvg()}</span><input class="num amtIn" inputmode="decimal" value="${(last / 100).toFixed(2)}" aria-label="${t('bp.amount')}"><button data-k="half">½</button><button data-k="dbl">2×</button><button data-k="max">${t('bp.max')}</button></div>
    </div>
    <div class="extra"></div>
    <div class="autof" hidden>
      <div class="fld"><label><span>${t('bp.count')}</span><span class="mut">${t('bp.countH')}</span></label><div class="amt"><input class="num autoN" inputmode="numeric" value="0"><button class="inf" tabindex="-1">∞</button></div></div>
      <div class="row2">
        <div class="fld"><label>${t('bp.onWin')}</label><div class="pct"><div class="seg sm"><button class="on" data-w="r">${t('bp.reset')}</button><button data-w="i">${t('bp.inc')}</button></div><input class="num winP" value="0" disabled><i>%</i></div></div>
        <div class="fld"><label>${t('bp.onLoss')}</label><div class="pct"><div class="seg sm"><button class="on" data-l="r">${t('bp.reset')}</button><button data-l="i">${t('bp.inc')}</button></div><input class="num lossP" value="0" disabled><i>%</i></div></div>
      </div>
      <div class="row2">
        <div class="fld"><label>${t('bp.stopP')}</label><div class="amt"><span class="pre">${MV.coinSvg()}</span><input class="num stopP" inputmode="decimal" value="0.00"></div></div>
        <div class="fld"><label>${t('bp.stopL')}</label><div class="amt"><span class="pre">${MV.coinSvg()}</span><input class="num stopL" inputmode="decimal" value="0.00"></div></div>
      </div>
      ${o.multi ? `<div class="fld"><label>${t('bp.speed')}</label><div class="seg sm spd">${[0, 1, 2].map(i => `<button data-sp="${i}">${t('bp.sp' + i)}</button>`).join('')}</div></div>` : ''}
      <div class="autoStat mut"></div>
    </div>
    <button class="btn pri big play">${o.label || t('bp.bet')}</button>
    <div class="pan-after"></div>`;
  const inp = $('.amtIn', panel), btn = $('.play', panel);
  let mode = 'man', busy = false, autoOn = false, stopReq = false, winMode = 'r', lossMode = 'r', hold = 0, sp = +(localStorage.getItem('moonvault.autoSp.' + o.game) || 0);
  const free = () => !MV.B || (MV.B.busy || 0) < 2;
  const spSync = () => $$('[data-sp]', panel).forEach(x => x.classList.toggle('on', +x.dataset.sp === sp));
  spSync();
  const api = {
    panel, btn, extra: $('.extra', panel), after: $('.pan-after', panel),
    amt: () => UI.parseAmt(inp.value),
    setAmt: c => { inp.value = (Math.max(0, c) / 100).toFixed(2); api.changed(); },
    changed: () => { s.lastBet = s.lastBet || {}; s.lastBet[o.game] = api.amt(); MV.persist(); o.onAmt && o.onAmt(api.amt()); },
    lock: (b) => { $$('input, .amt button, .seg button, .extra button, .extra select', panel).forEach(e => { if (!e.closest('.keep')) e.disabled = b; }); if (!b) { $('.winP', panel).disabled = winMode === 'r'; $('.lossP', panel).disabled = lossMode === 'r'; } },
    setLabel: (txt, cls = 'pri') => { if (api.lb !== txt) { api.lb = txt; btn.innerHTML = txt; } const c = `btn big play ${cls}`; if (btn.className !== c) btn.className = c; },
    auto: () => autoOn,
    mode: () => mode
  };
  inp.addEventListener('input', () => api.changed());
  inp.addEventListener('change', () => { inp.value = (api.amt() / 100).toFixed(2); });
  inp.addEventListener('focus', () => inp.select());
  panel.addEventListener('click', e => {
    const k = e.target.closest('[data-k]'); if (k) {
      MV.audio.play('click');
      const a = api.amt();
      if (k.dataset.k === 'half') api.setAmt(Math.max(1, Math.floor(a / 2)));
      if (k.dataset.k === 'dbl') api.setAmt(Math.min(MV.bal(), Math.max(1, a * 2)));
      if (k.dataset.k === 'max') api.setAmt(MV.bal());
    }
    const m = e.target.closest('[data-m]'); if (m && !autoOn) {
      mode = m.dataset.m; $$('[data-m]', panel).forEach(x => x.classList.toggle('on', x === m));
      $('.autof', panel).hidden = mode !== 'auto'; api.setLabel(mode === 'auto' ? t('bp.startAuto') : (o.label || t('bp.bet')));
    }
    const w = e.target.closest('[data-w]'); if (w) { winMode = w.dataset.w; $$('[data-w]', panel).forEach(x => x.classList.toggle('on', x === w)); $('.winP', panel).disabled = winMode === 'r'; }
    const l = e.target.closest('[data-l]'); if (l) { lossMode = l.dataset.l; $$('[data-l]', panel).forEach(x => x.classList.toggle('on', x === l)); $('.lossP', panel).disabled = lossMode === 'r'; }
    if (e.target.closest('.inf')) $('.autoN', panel).value = 0;
    const v = e.target.closest('[data-sp]'); if (v && !v.disabled) { sp = +v.dataset.sp; localStorage.setItem('moonvault.autoSp.' + o.game, sp); spSync(); MV.audio.play('click'); }
  });
  const runAuto = async () => {
    autoOn = true; stopReq = false; api.lock(true); api.setLabel(t('bp.stopAuto'), 'red'); btn.disabled = false;
    const base = api.amt(); let n = parseInt($('.autoN', panel).value) || 0, done = 0, net = 0;
    const stopP = UI.parseAmt($('.stopP', panel).value), stopL = UI.parseAmt($('.stopL', panel).value);
    const wp = parseFloat($('.winP', panel).value) || 0, lp = parseFloat($('.lossP', panel).value) || 0;
    const st = $('.autoStat', panel);
    const show = () => { st.innerHTML = `${t('bp.done', { n: done })} · <span class="${net >= 0 ? 'pos' : 'neg'} num">${net >= 0 ? '+' : ''}${MV.fmt(net)}</span>`; };
    if (o.multi && sp > 0) {
      let fired = 0, fly = 0;
      const gap = sp === 1 ? 280 : 100, cap = sp === 1 ? 12 : 60;
      while (!stopReq && (n === 0 || fired < n)) {
        await MV.awake();
        if (fly >= cap || !free()) { await MV.sleep(25); continue; }
        if (api.amt() > MV.bal() || api.amt() < 1) { MV.emit('nofunds'); break; }
        fired++; fly++;
        Promise.resolve(o.onBet(api.amt())).then(r => {
          fly--;
          if (!r) { stopReq = true; return; }
          done++; net += r.profit; show();
          if (r.win) api.setAmt(winMode === 'r' ? base : Math.round(api.amt() * (1 + wp / 100)));
          else api.setAmt(lossMode === 'r' ? base : Math.round(api.amt() * (1 + lp / 100)));
          if ((stopP && net >= stopP) || (stopL && -net >= stopL)) stopReq = true;
        }, () => { fly--; stopReq = true; });
        await MV.sleep(gap);
      }
      if (fly) { api.setLabel(t('bp.stopping'), 'red'); btn.disabled = true; while (fly > 0) await MV.sleep(50); btn.disabled = false; }
      autoOn = false; api.lock(false); api.setLabel(t('bp.startAuto'));
      return;
    }
    while (!stopReq && (n === 0 || done < n)) {
      await MV.awake();
      if (api.amt() > MV.bal() || api.amt() < 1) { MV.emit('nofunds'); break; }
      const r = await o.onBet(api.amt());
      if (!r) break;
      done++; net += r.profit;
      st.innerHTML = `${t('bp.done', { n: done })} · <span class="${net >= 0 ? 'pos' : 'neg'} num">${net >= 0 ? '+' : ''}${MV.fmt(net)}</span>`;
      if (r.win) api.setAmt(winMode === 'r' ? base : Math.round(api.amt() * (1 + wp / 100)));
      else api.setAmt(lossMode === 'r' ? base : Math.round(api.amt() * (1 + lp / 100)));
      if (stopP && net >= stopP) break;
      if (stopL && -net >= stopL) break;
      await MV.sleep(MV.save.opt.fast ? 60 : 260);
    }
    autoOn = false; api.lock(false); api.setLabel(t('bp.startAuto'));
  };
  btn.addEventListener('click', async () => {
    if (o.custom) return o.custom();
    if (mode === 'auto') { if (autoOn) { stopReq = true; api.setLabel(t('bp.stopping'), 'red'); btn.disabled = true; } else runAuto(); return; }
    if (busy && !o.multi) return;
    if (o.multi && !free()) return;
    busy = true; if (!o.multi) { api.lock(true); btn.disabled = true; }
    try { await o.onBet(api.amt()); } finally { busy = false; if (!o.multi) { api.lock(false); btn.disabled = false; } }
  });
  api.stop = () => { stopReq = true; };
  const unhold = () => { clearInterval(hold); hold = 0; };
  document.addEventListener('keydown', api.key = e => { const f = document.activeElement; if (/^(Enter|Space)$/.test(e.code) && f.matches('.gwrap input.num')) { f.blur(); if (e.code === 'Enter') { e.preventDefault(); return; } } if (e.code === 'Space' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !$('#modal.on') && document.body.contains(btn)) { e.preventDefault(); if (e.repeat) return; if (!btn.disabled) btn.click(); if (o.multi && mode === 'man' && !hold) hold = setInterval(() => { if (!document.body.contains(btn)) return unhold(); if (!btn.disabled) btn.click(); }, 220); } });
  document.addEventListener('keyup', api.keyUp = e => { if (e.code === 'Space') unhold(); });
  addEventListener('blur', unhold);
  api.destroy = () => { stopReq = true; unhold(); document.removeEventListener('keydown', api.key); document.removeEventListener('keyup', api.keyUp); removeEventListener('blur', unhold); };
  return api;
};

(() => {
  const Q = 'button, [data-go], [data-open]';
  let dn = null;
  const sig = el => el.tagName + JSON.stringify(el.dataset) + (el.classList.contains('play') ? 'play' : '');
  document.addEventListener('pointerdown', e => { const el = e.button === 0 && e.target.closest(Q); dn = el ? { el, raw: e.target, sig: sig(el), t: Date.now() } : null; }, true);
  document.addEventListener('click', () => { dn = null; }, true);
  document.addEventListener('pointerup', e => {
    const d = dn; if (!d || (d.el.isConnected && d.raw.isConnected) || Date.now() - d.t > 1000) return;
    if (d.sig.length < 10 && !d.sig.endsWith('play')) return;
    const x = e.clientX, y = e.clientY;
    setTimeout(() => {
      if (dn !== d) return; dn = null;
      const p = document.elementFromPoint(x, y), el = p && p.closest(Q);
      if (el && sig(el) === d.sig) el.click();
    }, 60);
  }, true);
  document.addEventListener('keyup', e => { if (e.code === 'Space' && document.activeElement && document.activeElement.classList.contains('play')) e.preventDefault(); });
})();

UI.field = (label, inner, hint = '') => `<div class="fld"><label><span>${label}</span>${hint ? `<span class="mut">${hint}</span>` : ''}</label>${inner}</div>`;

UI.celebrate = (r, stageEl) => {
  if (r.p > 0) {
    UI.fly('+' + MV.fmt(r.p), 'pos');
    if (r.m >= 15) UI.bigWin(r); else if (r.m >= 4 && stageEl) UI.fx.at(stageEl, 40, 7);
  }
};

UI.go = (h) => { location.hash = '#/' + h; };
UI.route = null;
UI.cur = null;
UI.render = () => {
  const r = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (UI.cur && UI.cur.destroy) { try { UI.cur.destroy(); } catch (e) { MV.log('error', e.stack); } }
  UI.cur = null; UI.route = r;
  document.body.classList.remove('drawer');
  const v = $('#view'); v.innerHTML = ''; v.className = 'view-in'; void v.offsetWidth; v.className = '';
  const box = document.createElement('div'); box.className = 'view-in'; v.appendChild(box);
  const [p, arg] = r.split('/');
  try {
    if (p === 'g' && MV.games[arg]) UI.cur = MV.Pages.game(box, arg);
    else if (MV.Pages[p]) UI.cur = MV.Pages[p](box, arg);
    else UI.cur = MV.Pages.lobby(box);
  } catch (e) { MV.log('error', e.stack); box.innerHTML = `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('err')}</div>`; }
  UI.renderSide();
  $('#main').scrollTop = 0;
};

document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]');
  if (g) { MV.audio.play('click'); if (g.hasAttribute('data-close')) UI.closeModal(); UI.go(g.dataset.go); return; }
  const o = e.target.closest('[data-open]');
  if (o && o.dataset.open === 'rewards') { MV.audio.play('click'); UI.rewards(); return; }
  if (e.target.closest('#menuBtn')) { document.body.classList.toggle('drawer'); return; }
  if (e.target.closest('#scrim')) { document.body.classList.remove('drawer'); return; }
  const a = e.target.closest('[data-act]');
  if (a && a.dataset.act === 'gsign') { MV.audio.play('click'); MV.UI.closeModal(); MV.Gate.show(true); return; }
  if (a && a.dataset.act === 'acc') { MV.audio.play('click'); MV.Gate.panel(); return; }
  if (a && a.dataset.act === 'fs') { MV.audio.play('click'); MV.Fs.toggle(); return; }
  if (a && a.dataset.act === 'sound') { MV.save.opt.sound = !MV.save.opt.sound; MV.persist(); UI.renderTop(); MV.audio.play('click'); }
});
