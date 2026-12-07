MV.register({
  id: 'blackjack', icon: 'cards', col: ['#12c987', '#0b6b5a'], edge: '0.5%', max: '2.5×',
  bg: 'radial-gradient(circle at 50% 30%, #4cf0b5, transparent 55%), linear-gradient(160deg, #0fa877, #0b4f5a)',
  art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-12 50 64)"><rect x="22" y="26" width="48" height="68" rx="8" fill="#fff"/><text x="30" y="46" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="16" fill="#1a1540">A</text><path d="M46 52c-6 8-12 12-12 18a6 6 0 0 0 11 3l-2 7h6l-2-7a6 6 0 0 0 11-3c0-6-6-10-12-18z" fill="#1a1540"/></g><g transform="rotate(12 76 60)"><rect x="52" y="24" width="48" height="68" rx="8" fill="#fff"/><text x="60" y="44" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="16" fill="#e8264a">K</text><path d="M76 74c-10-7-14-12-14-17a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-4 10-14 17z" fill="#e8264a"/></g></svg>`,
  mount(o) { return MV.mode === 'multi' && this.multi ? this.multi(o) : this.solo(o); },
  solo({ panel, stage }) {
    const t = MV.t, UI = MV.UI, $ = UI.$, s = MV.save;
    const SU = ['♠', '♥', '♦', '♣'], RK = ['', 'A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    stage.innerHTML = `<div class="bj-table"><div class="bj-shoe"></div><div class="bj-arc">${t('bj.arc')}</div><div class="bj-side dealer"><div class="bj-cards"></div><div class="bj-tot"></div></div><div class="bj-hands"></div><div class="bj-msg"></div></div>`;
    const dEl = $('.dealer .bj-cards', stage), dTot = $('.dealer .bj-tot', stage), handsEl = $('.bj-hands', stage), msg = $('.bj-msg', stage), shoe = $('.bj-shoe', stage);
    let G = null;
    const bp = UI.betPanel(panel, { game: 'blackjack', auto: false, label: t('bj.deal'), custom: () => { if (!G) deal(); } });
    bp.extra.innerHTML = `<div class="bj-acts"><button class="btn" data-a="hit">${MV.icon('plus')}${t('bj.hit')}</button><button class="btn" data-a="stand">${MV.icon('lock')}${t('bj.stand')}</button><button class="btn" data-a="double">2× ${t('bj.double')}</button><button class="btn" data-a="split">${MV.icon('swap')}${t('bj.split')}</button></div>`;
    const cardHtml = (c, hidden) => `<div class="pcard ${hidden ? 'back' : ''} ${c.s === 1 || c.s === 2 ? 'red' : ''}"><div class="in"><div class="face"><span class="ck">${RK[c.r]}<i>${SU[c.s]}</i></span><span class="cs">${SU[c.s]}</span><span class="ck br">${RK[c.r]}<i>${SU[c.s]}</i></span></div><div class="bk"><svg viewBox="0 0 24 24"><path d="M17 15A7 7 0 0 1 9 7a7 7 0 1 0 8 8z" fill="#ffcb52"/></svg></div></div></div>`;
    const deal1 = async (host, c, hidden) => {
      const el = UI.h(cardHtml(c, hidden)); host.appendChild(el);
      const a = shoe.getBoundingClientRect(), b = el.getBoundingClientRect();
      el.style.transform = `translate(${a.left - b.left}px, ${a.top - b.top}px) rotate(-20deg) scale(.7)`; el.style.opacity = '0';
      void el.offsetWidth; el.classList.add('dealt'); el.style.transform = ''; el.style.opacity = '';
      MV.audio.play('card'); await MV.sleep(s.opt.fast ? 110 : 300);
      return el;
    };
    const totTxt = (cards, one = true) => { const h = MM.hand(cards); return h.bj && one ? 'BJ' : h.soft && h.total < 21 ? `${h.total - 10}/${h.total}` : `${h.total}`; };
    const drawHands = () => {
      handsEl.innerHTML = G.hands.map((h, i) => `<div class="bj-side hand ${G.hands.length > 1 && i === G.cur && !G.over ? 'act' : ''} ${h.res || ''}"><div class="bj-cards"></div><div class="bj-tot">${totTxt(h.cards, G.hands.length === 1)}</div>${G.hands.length > 1 || h.dbl ? `<div class="bj-bet num">${MV.fmt(h.bet)}</div>` : ''}</div>`).join('');
      G.hands.forEach((h, i) => { const host = handsEl.children[i].querySelector('.bj-cards'); h.cards.forEach(c => host.insertAdjacentHTML('beforeend', cardHtml(c))); });
    };
    const hostOf = i => handsEl.children[i].querySelector('.bj-cards');
    const setTot = i => { handsEl.children[i].querySelector('.bj-tot').textContent = totTxt(G.hands[i].cards, G.hands.length === 1); };
    const acts = () => {
      bp.lock(!!G);
      const on = G && !G.over && !G.busy, h = on && G.hands[G.cur];
      const set = (a, v) => { panel.querySelector(`[data-a=${a}]`).disabled = !v; };
      set('hit', on); set('stand', on);
      set('double', on && h.cards.length === 2 && MV.bal() >= h.bet);
      set('split', on && G.hands.length === 1 && h.cards.length === 2 && MM.cardVal(h.cards[0]) === MM.cardVal(h.cards[1]) && MV.bal() >= h.bet);
      bp.btn.disabled = !!G;
      panel.querySelectorAll('[data-a]').forEach(b => b.classList.toggle('ready', !b.disabled));
    };
    const deal = async () => {
      const tok = MV.place('blackjack', bp.amt()); if (!tok) return;
      MV.audio.play('bet');
      G = { tok, d: [], hands: [{ cards: [], bet: tok.amt }], cur: 0, busy: true, over: false };
      dEl.innerHTML = ''; dTot.textContent = ''; msg.className = 'bj-msg'; handsEl.innerHTML = '<div class="bj-side hand"><div class="bj-cards"></div><div class="bj-tot"></div></div>';
      acts();
      const R = () => MM.card(MV.rnd);
      G.hands[0].cards.push(R()); await deal1(hostOf(0), G.hands[0].cards[0]); if (!G) return;
      G.d.push(R()); await deal1(dEl, G.d[0]); if (!G) return;
      G.hands[0].cards.push(R()); await deal1(hostOf(0), G.hands[0].cards[1]); if (!G) return; setTot(0);
      G.d.push(R()); G.hole = await deal1(dEl, G.d[1], true); if (!G) return;
      dTot.textContent = totTxt([G.d[0]]);
      const pb = MM.hand(G.hands[0].cards).bj, db = MM.hand(G.d).bj;
      if (pb || db) { await reveal(); return G && finish(); }
      G.busy = false; acts();
    };
    const reveal = async () => { if (G.hole) { G.hole.classList.remove('back'); MV.audio.play('card'); G.hole = null; dTot.textContent = totTxt(G.d); await MV.sleep(s.opt.fast ? 120 : 380); } };
    const next = async () => {
      const h = G.hands[G.cur];
      if (G.cur < G.hands.length - 1) { G.cur++; drawHands(); const nh = G.hands[G.cur]; if (nh.cards.length < 2) { nh.cards.push(MM.card(MV.rnd)); await deal1(hostOf(G.cur), nh.cards[1]); setTot(G.cur); } if (nh.ace || MM.hand(nh.cards).total === 21) return next(); G.busy = false; acts(); return; }
      G.busy = true; acts();
      await reveal();
      if (G.hands.some(x => MM.hand(x.cards).total <= 21)) {
        while (MM.hand(G.d).total < 17) { const c = MM.card(MV.rnd); G.d.push(c); await deal1(dEl, c); dTot.textContent = totTxt(G.d); }
      }
      void h; finish();
    };
    const finish = () => {
      G.over = true; G.busy = false;
      const d = MM.hand(G.d); let pay = 0, wins = 0;
      G.hands.forEach(h => {
        const p = MM.hand(h.cards), nat = p.bj && G.hands.length === 1;
        let r;
        if (p.total > 21) r = 'lose';
        else if (nat && !d.bj) { r = 'bj'; pay += h.bet * 2.5; }
        else if (d.bj && !nat) r = 'lose';
        else if (d.total > 21 || p.total > d.total) { r = 'win'; pay += h.bet * 2; }
        else if (p.total === d.total) { r = 'push'; pay += h.bet; }
        else r = 'lose';
        h.res = r; if (r === 'win' || r === 'bj') wins++;
      });
      drawHands();
      const ex = {};
      if (G.hands.some(h => h.res === 'bj')) ex.bjNatural = 1;
      if (G.hands.some(h => h.dbl && h.res === 'win')) ex.bjDouble = 1;
      if (G.hands.length === 2 && wins === 2) ex.bjSplit = 1;
      const row = MV.settle(G.tok, pay, null, ex);
      const k = pay > G.tok.amt ? 'win' : pay === G.tok.amt ? 'push' : 'lose';
      msg.innerHTML = `<b>${t('bj.' + (G.hands[0].res === 'bj' ? 'bj' : k))}</b>${k === 'win' ? `<span class="num">+${MV.fmt(row.p)}</span>` : ''}`;
      msg.className = 'bj-msg on ' + k;
      MV.audio.play(k === 'win' ? 'win' : k === 'push' ? 'click' : 'lose');
      if (k === 'win') UI.celebrate(row, msg);
      if (d.total > 21) dTot.textContent = t('bj.bust');
      G = null; acts(); bp.setLabel(t('bj.deal'));
    };
    panel.addEventListener('click', async e => {
      const b = e.target.closest('[data-a]'); if (!b || !G || G.busy || G.over || b.disabled) return;
      const a = b.dataset.a, h = G.hands[G.cur];
      G.busy = true; acts();
      if (a === 'hit') {
        const c = MM.card(MV.rnd); h.cards.push(c); await deal1(hostOf(G.cur), c); setTot(G.cur);
        const v = MM.hand(h.cards).total;
        if (v > 21) { handsEl.children[G.cur].classList.add('lose'); MV.audio.play('lose'); return next(); }
        if (v === 21) return next();
      } else if (a === 'stand') return next();
      else if (a === 'double') {
        if (!MV.raise(G.tok, h.bet)) { G.busy = false; acts(); return; }
        h.bet *= 2; h.dbl = true; drawHands(); MV.audio.play('chip');
        const c = MM.card(MV.rnd); h.cards.push(c); await deal1(hostOf(G.cur), c); setTot(G.cur); return next();
      } else if (a === 'split') {
        if (!MV.raise(G.tok, h.bet)) { G.busy = false; acts(); return; }
        const c2 = h.cards.pop(), ace = h.cards[0].r === 1;
        G.hands.push({ cards: [c2], bet: h.bet, ace }); h.ace = ace;
        MV.audio.play('chip'); drawHands();
        h.cards.push(MM.card(MV.rnd)); await deal1(hostOf(0), h.cards[1]); setTot(0);
        if (ace || MM.hand(h.cards).total === 21) return next();
      }
      G.busy = false; acts();
    });
    acts();
    return { destroy() { if (G && !G.over) { G.hands.forEach(h => { if (h.cards.length < 2) h.cards.push(MM.card(MV.rnd)); }); if (G.hands.some(x => MM.hand(x.cards).total <= 21)) while (MM.hand(G.d).total < 17) G.d.push(MM.card(MV.rnd)); G.hole = null; finish(); } bp.destroy(); } };
  }
});
