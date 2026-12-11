(() => {
  const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, D = MV.Duel;
  const inner = (side, k) => side === 1
    ? `<defs><radialGradient id="cfs${k}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff6f0"/><stop offset=".5" stop-color="#ffb3d9"/><stop offset="1" stop-color="#c23d8f"/></radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#cfs${k})"/><circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="2 5"/><path d="M50 22l7 17 18 2-14 12 4 18-15-9-15 9 4-18-14-12 18-2z" fill="#fff"/>`
    : `<defs><radialGradient id="cfm${k}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff8dc"/><stop offset=".5" stop-color="#ffd76a"/><stop offset="1" stop-color="#d08412"/></radialGradient></defs><circle cx="50" cy="50" r="47" fill="url(#cfm${k})"/><circle cx="50" cy="50" r="40" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="2.5" stroke-dasharray="2 5"/><path d="M62 70A24 24 0 0 1 40 30a24 24 0 1 0 22 40z" fill="#7a4a00" opacity=".75"/>`;
  const face = (side, cls = '') => `<svg class="cf-face ${side ? 'sun' : 'moon'} ${cls}" viewBox="0 0 100 100" aria-hidden="true">${inner(side, cls)}</svg>`;
  const sideName = k => t(k ? 'cf.star' : 'cf.moon');
  const coin = () => `<div class="cf-stage"><div class="cf-coin"><div class="cf-f a">${face(0, 'a')}</div><div class="cf-f b">${face(1, 'b')}</div></div><div class="cf-sh"></div></div>`;

  MV.register({
    id: 'coinflip', cat: 'duel', icon: 'coinflip', col: ['#ffcb52', '#ff6fcf'], edge: '2%', max: '1.96×',
    bg: 'radial-gradient(circle at 30% 25%, #ffe9a8, transparent 55%), linear-gradient(160deg, #f2a516, #d43aa0)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-12 44 60) translate(6 24) scale(.72)">${inner(0, 'x')}</g><g transform="rotate(14 84 50) translate(52 18) scale(.58)">${inner(1, 'y')}</g></svg>`,
    def: { side: 0 },
    opts: {
      html: st => UI.field(t('cf.side'), `<div class="cf-pick">${[0, 1].map(k => `<button class="${st.side === k ? 'on' : ''}" data-side="${k}">${face(k, 'p' + k)}<b>${sideName(k)}</b></button>`).join('')}</div>`),
      bind: (el, st, ch) => el.addEventListener('click', e => { const b = e.target.closest('[data-side]'); if (!b || b.disabled) return; st.side = +b.dataset.side; $$('[data-side]', el).forEach(x => x.classList.toggle('on', x === b)); MV.audio.play('click'); ch(); })
    },
    params: st => ({ side: st.side }),
    again: (d, side, st) => { st.side = side === 'b' ? 1 - d.p.side : d.p.side; },
    tag: d => `<span class="cf-tag">${face(d.p.side, 't' + d.id)}${sideName(d.p.side)}</span>`,
    sideTag: (d, k) => { const sd = k === 'a' ? d.p.side : 1 - d.p.side; return `<span class="cf-tag">${face(sd, 's' + k + d.id)}${sideName(sd)}</span>`; },
    recTag: d => d.pub && d.pub.r != null ? `<span class="cf-tag sm">${face(d.pub.r, 'r' + d.id)}</span>` : '',
    final: (sh, d) => { sh.innerHTML = coin(); $('.cf-coin', sh).style.transform = `rotateY(${d.pub.r ? 180 : 0}deg)`; },
    async reveal(sh, d, o) {
      sh.innerHTML = coin();
      const c = $('.cf-coin', sh), shd = $('.cf-sh', sh), r = d.pub.r, turns = o.fast ? 4 : 8, dur = o.fast ? 1200 : 2600;
      const end = turns * 360 + (r ? 180 : 0);
      MV.audio.play('rise');
      const a = c.animate([{ transform: 'translateY(0) rotateY(0deg) scale(1)' }, { transform: `translateY(-70px) rotateY(${end * 0.55}deg) scale(1.15)`, offset: 0.45 }, { transform: `translateY(0) rotateY(${end}deg) scale(1)` }], { duration: dur, easing: 'cubic-bezier(.3,.1,.25,1)', fill: 'forwards' });
      shd.animate([{ transform: 'scale(1)', opacity: .5 }, { transform: 'scale(.6)', opacity: .2, offset: .45 }, { transform: 'scale(1)', opacity: .5 }], { duration: dur, fill: 'forwards' });
      let tk = 0; const iv = setInterval(() => { if (++tk < turns * 2) MV.audio.play('tick'); }, dur / (turns * 2.2));
      await Promise.race([a.finished.catch(() => { }), MV.sleep(dur + 150)]);
      clearInterval(iv); MV.audio.play('coin');
      sh.insertAdjacentHTML('beforeend', `<div class="cf-land">${sideName(r)}</div>`);
      await D.sleep(500);
    }
  });
  const G = MV.games.coinflip; G.mount = o => D.mount(o, G);
})();
