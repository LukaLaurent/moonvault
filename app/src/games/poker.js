(() => {
  const PK = MM.PK, E = MV.E, t = MV.t, UI = MV.UI, $ = UI.$;
  const SU = ['♠', '♥', '♦', '♣'], RK = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const whole = c => MV.fmt(c).replace(/[.,]00$/, '');
  const short = c => c < 1000000 ? whole(c) : MV.fmtShort(c);
  const cardHtml = c => c < 0 ? '<i class="pk-c bk"></i>' : `<i class="pk-c ${c >= 13 && c < 39 ? 'red' : ''}"><b>${RK[c % 13]}</b><em>${SU[Math.floor(c / 13)]}</em></i>`;
  const refund = () => { if (MV.mode !== 'multi' && MV.save.pk > 0) MV.local(x => { x.s.bal += x.s.pk; delete x.s.pk; }); };

  const solo = on => {
    let T = null, iv = 0;
    const take = ev => ev.forEach(e => {
      if (e.e === 'hand') MV.local(x => e.r.forEach(r => { E.applyShared(x, [{ game: 'poker', bet: r.bet, pay: r.pay, m: r.bet ? r.pay / r.bet : 0 }]).forEach(row => MV.emit('settle', row)); }));
      else if (e.e === 'cash') { MV.local(x => { x.s.bal += e.st; delete x.s.pk; }); clearInterval(iv); T = null; on.out(e.why); }
    });
    const push = () => {
      if (!T) return;
      const s = T.seats[PK.find(T, 'me')];
      if (s && MV.save.pk !== s.st + s.add) { MV.save.pk = s.st + s.add; MV.persist(); }
      on.view(PK.view(T, 'me'));
    };
    const step = () => { if (!T) return; const ev = []; if (PK.tick(T, Date.now(), MV.rnd, ev)) { take(ev); push(); } };
    const go = f => { const ev = []; f(ev); take(ev); push(); return { ok: true }; };
    return {
      now: () => Date.now(),
      list: async () => Object.keys(PK.TB).map(id => ({ id, names: [], real: 0, bots: 3 })),
      sit: async (id, st) => {
        if (st > MV.bal()) return { error: 'funds' };
        MV.local(x => { x.s.bal -= st; x.s.pk = st; });
        T = PK.table(id); PK.sit(T, 'me', 'me', st, Date.now());
        iv = setInterval(step, 100); push();
        return { ok: true };
      },
      act: async (a, amt) => go(ev => PK.act(T, PK.find(T, 'me'), a, amt, Date.now(), ev)),
      top: async amt => { if (amt > MV.bal()) return { error: 'funds' }; MV.local(x => { x.s.bal -= amt; }); T.seats[PK.find(T, 'me')].add += amt; push(); return { ok: true }; },
      leave: async () => { if (!T) return; clearInterval(iv); const s = T.seats[PK.find(T, 'me')], v = s ? s.st + s.add : 0; T = null; MV.local(x => { x.s.bal += v; delete x.s.pk; }); }
    };
  };

  const multi = on => {
    const N = MV.Net, B = MV.B;
    let tbl = null, off = null, stop = null, live = false;
    const call = async (op, o) => { const t0 = Date.now(), j = await N.call('poker', Object.assign({ op }, o)) || { error: 'offline' }; if (j.now) N.clock(j.now, t0); if (j.bal != null) B.local(j.bal); return j; };
    const shut = () => { if (off) off(); if (stop) stop(); off = stop = null; };
    const see = v => { if (!tbl || !v || !v.seats || v.id !== tbl) return; if (v.me < 0 && live) { tbl = null; live = false; shut(); B.syncSoon(300); on.out(v.why || 'gone'); return; } if (v.me >= 0) live = true; on.view(v); };
    const open = id => {
      tbl = id; live = false;
      off = N.sub('pk:' + id, (ev, p) => { if (ev === 'state') see(p); else if (ev === 'emote') on.emotes(p.emotes); else if (ev === 'out') { if (tbl) { tbl = null; live = false; shut(); B.syncSoon(300); on.out(p.why); } } on.live(N.live()); });
      stop = MV.MP.poll(async () => { const j = await call('get', { id }); if (j.v) see(j.v); on.live(N.live()); }, () => N.live() ? 8000 : 1500);
    };
    return {
      multi: true, open,
      now: () => N.now(),
      list: async () => { const j = await call('list'); return j.error ? j : j.tables; },
      sit: async (id, st) => { const j = await call('sit', { id, st }); if (j.ok) { open(id); if (j.v) see(j.v); } return j; },
      act: (a, amt) => call('act', { id: tbl, a, amt, no: on.no() }),
      top: amt => call('top', { id: tbl, st: amt }),
      emote: e => call('emote', { id: tbl, e }),
      leave: async () => { if (!tbl) return; const id = tbl; tbl = null; live = false; shut(); await call('leave', { id }); B.syncSoon(800); }
    };
  };

  MV.register({
    id: 'poker', icon: 'poker', col: ['#ff5f7a', '#7a1437'], edge: '2%', max: 'Pot',
    bg: 'radial-gradient(circle at 50% 25%, #ff8fa0, transparent 55%), linear-gradient(160deg, #d8324f, #4b0c2c)',
    art: () => `<svg viewBox="0 0 120 120"><g transform="rotate(-14 46 62)"><rect x="22" y="24" width="46" height="66" rx="8" fill="#fff"/><text x="29" y="44" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="17" fill="#e8264a">A</text><path d="M45 78c-10-7-14-12-14-17a6 6 0 0 1 14-3 6 6 0 0 1 14 3c0 5-4 10-14 17z" fill="#e8264a"/></g><g transform="rotate(10 76 58)"><rect x="50" y="18" width="46" height="66" rx="8" fill="#fff"/><text x="57" y="38" font-family="Bahnschrift,sans-serif" font-weight="800" font-size="17" fill="#1a1540">A</text><path d="M73 44c-6 8-12 12-12 18a6 6 0 0 0 11 3l-2 7h6l-2-7a6 6 0 0 0 11-3c0-6-6-10-12-18z" fill="#1a1540"/></g><g><circle cx="62" cy="94" r="18" fill="#ffcb52" stroke="#b77a14" stroke-width="2"/><circle cx="62" cy="94" r="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="6 5"/></g></svg>`,
    mount({ panel, stage }) {
      refund();
      const isMulti = MV.mode === 'multi';
      let alive = true, tbl = null, V = null, ch = null, stopList = null, iv = 0, busy = false, key = '', turnKey = '', doneNo = -1, boardN = 0, lastNo = -1, to = 0, D = null;
      let buyN = PK.BUY.includes(MV.save.pkN) ? MV.save.pkN : 100;
      const cost = id => PK.TB[id] * buyN;
      const on = {
        no: () => V ? V.no : 0,
        view: v => { if (!alive) return; if (!D) table(v.id); V = v; draw(); },
        out: why => { if (!alive) return; if (why === 'broke') UI.toast(t('pk.broke'), t('pk.brokeD'), 'info', 'poker', 4500); else if (why === 'afk') UI.toast(t('mp2.kicked'), t('mp2.kickedD'), 'info', 'poker', 4500); lobby(); },
        emotes: L => { if (ch) ch.emotes(L); },
        live: b => { if (ch) ch.live(b); }
      };
      const src = isMulti ? multi(on) : solo(on);
      const bad = code => { if (code === 'funds') { MV.emit('nofunds'); MV.audio.play('err'); } else if (code === 'name') MV.Gate.name(); else if (code === 'full' || code === 'wait' || code === 'seated') UI.toast(t('pk.e.' + code), '', 'bad', 'poker', 3500); else if (code === 'banned') MV.audio.play('err'); else if (code !== 'turn') MV.B.fail(code); };

      const lobby = () => {
        clearInterval(iv); V = null; D = null; tbl = null; ch = null; key = turnKey = '';
        stage.classList.remove('pk-on');
        stage.innerHTML = `<div class="bj-lobby pk-lobby"><div class="bl-h"><h3>${MV.icon('poker')}${t('pk.tables')}</h3><span class="mut">${t(isMulti ? 'pk.tablesD' : 'pk.tablesS')}</span></div><div class="bl-grid"></div></div>`;
        panel.innerHTML = `<div class="mp-side-n"><b>${t('pk.name')}</b><span class="mut">${t('pk.side')}</span></div>
          <div class="fld"><label>${t('pk.buy')}</label><div class="seg pk-buy">${PK.BUY.map(n => `<button data-n="${n}" class="${n === buyN ? 'on' : ''}">${t('pk.bb', { n })}</button>`).join('')}</div></div>
          <p class="mut pk-note">${t('pk.buyD')}</p>`;
        const grid = $('.bl-grid', stage);
        let L = null, sig = '';
        const paint = () => {
          if (!L || !grid.isConnected) return;
          if (L.error) { grid.innerHTML = `<div class="mut">${t('pk.soon')}</div>`; return; }
          const h = L.map(x => `<div class="bl-card pk-card ${x.mine ? 'mine' : ''}"><div class="bl-t"><b>${t('mp2.tbl.' + x.id)}</b><span class="bl-ph num">${t('pk.blinds', { a: whole(PK.TB[x.id] / 2), b: whole(PK.TB[x.id]) })}</span></div><div class="bl-seats">${Array.from({ length: 5 }, (_, i) => `<i class="${i < x.real ? 'p' : i < x.real + x.bots ? 'b' : ''}"></i>`).join('')}</div>${isMulti ? `<div class="bl-n mut">${x.names.length ? x.names.map(n => UI.esc(n)).join(', ') : t('mp2.empty')}</div>` : ''}<div class="pk-cost"><span>${t('pk.buyin')}</span><b class="num">${MV.coinSvg()}${whole(cost(x.id))}</b></div><button class="btn ${x.mine ? 'gold' : 'pri'}" data-sit="${x.id}" ${!x.mine && x.real >= 5 ? 'disabled' : ''}>${x.mine ? t('mp2.back') : x.real >= 5 ? t('mp2.e.full') : t('mp2.sit')}</button></div>`).join('');
          if (h !== sig) { sig = h; grid.innerHTML = h; }
        };
        const load = async () => { const r = await src.list(); if (!alive || tbl || !r) return; L = r; const m = !r.error && r.find(x => x.mine); if (m && isMulti) { stopList(); stopList = null; table(m.id); src.open(m.id); return; } paint(); };
        if (stopList) stopList();
        stopList = MV.MP.poll(load, isMulti ? 4000 : 60000);
        panel.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; buyN = MV.save.pkN = +b.dataset.n; MV.persist(); MV.audio.play('click'); [...b.parentNode.children].forEach(x => x.classList.toggle('on', x === b)); paint(); };
        grid.onclick = async e => {
          const b = e.target.closest('[data-sit]'); if (!b || b.disabled || busy) return;
          if (isMulti && !MV.Net.name) return MV.Gate.name();
          busy = true; b.disabled = true;
          const j = await src.sit(b.dataset.sit, cost(b.dataset.sit));
          busy = false; b.disabled = false;
          if (j.ok) MV.audio.play('chip'); else bad(j.error);
        };
      };

      const table = id => {
        if (stopList) { stopList(); stopList = null; }
        tbl = id; doneNo = lastNo = -1; boardN = 0; key = turnKey = '';
        stage.classList.add('pk-on');
        stage.innerHTML = `<div class="pk-table"><div class="pk-felt"></div><div class="pk-mid"><div class="pk-pot num"></div><div class="pk-board"></div><div class="pk-msg" aria-live="polite"></div></div>${[0, 1, 2, 3, 4].map(i => `<div class="pk-s s${i}"></div><div class="pk-bet b${i} num"></div>`).join('')}</div>`;
        const head = `<button class="chip btn-chip pk-leave">${MV.icon('logout')}${t('mp2.leave')}</button><b class="bj-name">${t('mp2.tbl.' + id)}</b>`;
        if (isMulti) { ch = MV.MP.chrome(stage, 'pk:' + id, e => src.emote(e)); $('.mp-bar', stage).insertAdjacentHTML('afterbegin', head); }
        else stage.insertAdjacentHTML('afterbegin', `<div class="mp-bar">${head}<span class="mp-cnt mut num">${t('pk.blinds', { a: whole(PK.TB[id] / 2), b: whole(PK.TB[id]) })}</span></div>`);
        panel.onclick = null;
        panel.innerHTML = `<div class="pk-you"><span class="pk-hn"></span><span class="pk-time"><i></i></span></div>
          <div class="pk-acts"><button class="btn red big" data-a="fold">${t('pk.fold')}</button><button class="btn big" data-a="call"></button><button class="btn gold big" data-a="raise"></button></div>
          <div class="pk-size"><div class="pk-rg"><input type="range" aria-label="${t('pk.amount')}"><b class="num"></b></div><div class="pk-q"><button class="btn" data-q="min">${t('pk.min')}</button><button class="btn" data-q="half">½ ${t('pk.pot')}</button><button class="btn" data-q="pot">${t('pk.pot')}</button><button class="btn" data-q="all">${t('pk.all')}</button></div></div>
          <div class="pk-st"></div><button class="btn pk-top"></button><div class="mut s-note">${t('pk.note')}</div>`;
        D = { pot: $('.pk-pot', stage), board: $('.pk-board', stage), msg: $('.pk-msg', stage), s: [0, 1, 2, 3, 4].map(i => $('.pk-s.s' + i, stage)), b: [0, 1, 2, 3, 4].map(i => $('.pk-bet.b' + i, stage)), hn: $('.pk-hn', panel), bar: $('.pk-time i', panel), fold: $('[data-a=fold]', panel), call: $('[data-a=call]', panel), raise: $('[data-a=raise]', panel), rg: $('input', panel), rv: $('.pk-rg b', panel), st: $('.pk-st', panel), top: $('.pk-top', panel), size: $('.pk-size', panel) };
        $('.pk-leave', stage).onclick = async () => { MV.audio.play('click'); await src.leave(); if (alive) lobby(); };
        D.rg.oninput = () => { const L = lim(), v = +D.rg.value / 1000; to = v >= 1 ? L.hi : snap(L.lo + (L.hi - L.lo) * v * v); labels(); };
        panel.onclick = e => {
          const q = e.target.closest('[data-q]'), a = e.target.closest('[data-a]');
          if (q && !q.disabled) { const L = lim(); MV.audio.play('click'); to = q.dataset.q === 'min' ? L.lo : q.dataset.q === 'all' ? L.hi : snap(V.cur + (V.pot + L.need) * (q.dataset.q === 'half' ? 0.5 : 1)); labels(true); }
          if (a && !a.disabled) act(a.dataset.a);
          if (e.target.closest('.pk-top') && !D.top.disabled) topUp();
        };
        clearInterval(iv); iv = setInterval(clock, 100);
      };
      const me = () => V && V.me >= 0 ? V.seats[V.me] : null;
      const lim = () => { const m = me(); const hi = m.b + m.st; return { hi, lo: Math.min(hi, V.cur + V.min), need: Math.min(m.st, Math.max(0, V.cur - m.b)) }; };
      const snap = v => { const L = lim(), st = V.bb / 2; return Math.max(L.lo, Math.min(L.hi, Math.round(v / st) * st)); };
      const myTurn = () => V && V.ph === 'bet' && V.me >= 0 && V.turn === V.me;
      const labels = sl => {
        const m = me(); if (!m) return;
        const turn = myTurn() && !busy, L = lim(), can = turn && m.st > L.need && !m.a;
        D.fold.disabled = !turn; D.call.disabled = !turn; D.raise.disabled = !can;
        D.call.innerHTML = turn && L.need ? `<span>${t(L.need === m.st ? 'pk.allin' : 'pk.call')}</span><small class="num">${short(L.need)}</small>` : `<span>${t('pk.check')}</span>`;
        D.raise.innerHTML = can ? `<span>${t(to >= L.hi ? 'pk.allin' : V.cur ? 'pk.raise' : 'pk.bet')}</span><small class="num">${short(to)}</small>` : `<span>${t('pk.raise')}</span>`;
        D.size.classList.toggle('off', !can);
        D.size.querySelectorAll('input, button').forEach(x => { x.disabled = !can; });
        D.rv.textContent = can ? whole(to) : '';
        if (sl && can) D.rg.value = L.hi > L.lo ? Math.round(Math.sqrt((to - L.lo) / (L.hi - L.lo)) * 1000) : 1000;
      };
      const act = async a => {
        if (!myTurn() || busy) return;
        const L = lim(), amt = a === 'raise' ? Math.max(L.lo, Math.min(L.hi, to)) : 0;
        busy = true; labels();
        MV.audio.play(a === 'fold' ? 'lose' : a === 'call' && !L.need ? 'click' : 'chip');
        const j = await src.act(a, amt);
        busy = false;
        if (!alive) return;
        if (j && j.error) bad(j.error);
        if (V && D) labels();
      };
      const topUp = async () => {
        const m = me(); if (!m || busy) return;
        const v = Math.min(V.bb * 100 - m.st - m.add, MV.bal());
        if (v < V.bb) { if (MV.bal() < V.bb) bad('funds'); return; }
        busy = true; const j = await src.top(v); busy = false;
        if (j.ok) { MV.audio.play('chip'); if (m && V && D) draw(); } else bad(j.error);
      };
      const clock = () => {
        if (!V || !D) return;
        const left = Math.max(0, V.until - src.now()), on2 = V.ph === 'bet' && V.turn >= 0;
        D.bar.style.width = myTurn() ? Math.min(100, left / PK.TURN * 100) + '%' : '0%';
        D.bar.parentNode.classList.toggle('hot', myTurn() && left < 6000);
        const el = $('.pk-s.turn .pk-p', stage); if (el && on2) el.style.setProperty('--w', V.seats[V.turn] && V.seats[V.turn].bot ? 1 : Math.min(1, left / PK.TURN));
      };
      const draw = () => {
        if (!V || !D) return;
        const base = Math.max(0, V.me), m = me(), fresh = !key;
        if (V.no !== lastNo) { lastNo = V.no; boardN = 0; D.board.innerHTML = ''; D.msg.className = 'pk-msg'; D.s.forEach(e => { e.dataset.c = ''; }); if (!fresh && V.ph === 'bet') MV.audio.play('card'); }
        if (V.board.length < boardN) { D.board.innerHTML = ''; boardN = 0; }
        for (; boardN < V.board.length; boardN++) { D.board.insertAdjacentHTML('beforeend', cardHtml(V.board[boardN])); D.board.lastChild.style.animationDelay = fresh ? '0s' : (boardN < 3 ? boardN * 0.12 : 0) + 's'; if (!fresh) MV.audio.play('card'); }
        D.pot.innerHTML = V.pot && V.ph !== 'idle' ? `${t('pk.potL')} ${MV.coinSvg()}<b>${whole(V.pot)}</b>` : '';
        for (let r = 0; r < 5; r++) {
          const i = (r + base) % 5, s = V.seats[i], el = D.s[r], turn = V.ph === 'bet' && V.turn === i;
          const h = !s ? `<div class="pk-p free"><span class="mut">${t('mp2.free')}</span></div>` : `<div class="pk-cs"></div><div class="pk-p"><div class="pk-n">${i === V.me ? `<span class="pn me">${t('you')}</span>` : MV.MP.who(s.name, s.bot)}</div><div class="pk-k num">${MV.coinSvg()}${short(s.st + s.add)}</div>${s.last ? `<div class="pk-l ${s.last}">${s.last === 'win' ? '+' + short(s.won) : t('pk.l.' + s.last)}</div>` : ''}${V.btn === i && V.ph !== 'idle' ? '<div class="pk-d">D</div>' : ''}</div>`;
          const cls = `pk-s s${r} ${i === V.me ? 'me' : ''} ${turn ? 'turn' : ''} ${s && s.f ? 'fold' : ''} ${s && s.last === 'win' ? 'won' : ''}`;
          if (el.className !== cls) el.className = cls;
          if (el._h !== h) { el._h = h; el.innerHTML = h; el.dataset.c = ''; }
          const cs = $('.pk-cs', el), c = s ? (s.f && i !== V.me ? '' : s.c.join()) : '';
          if (cs && el.dataset.c !== c + '|') { const old = el._c; el.dataset.c = c + '|'; cs.innerHTML = c ? s.c.map(cardHtml).join('') : ''; cs.classList.toggle('still', old === V.no + c); el._c = V.no + c; }
          const bh = s && s.b ? `${MV.coinSvg()}${short(s.b)}` : '';
          if (D.b[r]._h !== bh) { D.b[r]._h = bh; D.b[r].innerHTML = bh; D.b[r].classList.toggle('on', !!bh); if (bh && !fresh && !turn) MV.audio.play('chip'); }
        }
        if (V.ph === 'done' && doneNo !== V.no) {
          doneNo = V.no;
          const W = V.seats.map((s, i) => [s, i]).filter(([s]) => s && s.won), mine = m && m.won, top = W.slice().sort((a, b) => b[0].won - a[0].won)[0];
          if (top) {
            const s = mine ? m : top[0], split = W.length > 1 && W.every(([q]) => Math.abs(q.won - W[0][0].won) < 2);
            D.msg.innerHTML = `<b>${split && mine ? t('pk.split') : mine ? t('pk.win') : t('pk.wins', { n: UI.esc(s.bot ? MV.botName(s.name) : s.name) })}</b>${s.hn != null ? `<span>${t('pk.h' + s.hn)}</span>` : ''}`;
            D.msg.className = 'pk-msg on' + (mine ? ' win' : '');
          }
          if (m && m.tot) {
            if (m.won > m.tot) { MV.audio.play('win'); UI.celebrate({ g: 'poker', a: m.tot, m: Math.round(m.won / m.tot * 100) / 100, p: m.won - m.tot }, D.msg); }
            else if (!m.f) MV.audio.play('lose');
            if (isMulti) MV.B.syncSoon(900);
          }
        }
        if (V.ph !== 'done') D.msg.className = 'pk-msg';
        if (V.ph === 'idle') { D.msg.innerHTML = `<b>${t('pk.wait')}</b>`; D.msg.className = 'pk-msg on'; }
        D.hn.textContent = !m || !m.c.length || m.c[0] < 0 || V.ph === 'done' && !V.show ? t('pk.next') : m.f ? t('pk.folded') : m.c.length && V.board.length ? t('pk.have', { h: t('pk.h' + PK.cat(PK.rank(m.c.concat(V.board)))) }) : m.c[0] % 13 === m.c[1] % 13 ? t('pk.have', { h: t('pk.h1') }) : myTurn() ? t('mp2.yourTurn') : t('mp2.waitTurn');
        D.st.innerHTML = m ? `<span class="mut">${t('pk.stack')}</span><b class="num">${MV.coinSvg()}${whole(m.st + m.add)}</b>` : '';
        const room = m ? V.bb * 100 - m.st - m.add : 0;
        D.top.hidden = !m || room < V.bb * 10;
        D.top.innerHTML = m ? `${MV.icon('plus')}${t('pk.top')}` : '';
        const tk = V.no + ':' + V.sr + ':' + V.turn + ':' + V.cur;
        if (tk !== turnKey) { turnKey = tk; if (m) { to = lim().lo; } if (myTurn()) MV.audio.play('tick'); }
        labels(true);
        D.msg.closest('.pk-table').classList.toggle('end', V.show);
        if (ch) ch.count(V.seats.filter(s => s && !s.bot).length);
        key = 'x';
      };
      const hot = e => {
        if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && document.activeElement.type !== 'range' || $('#modal.on') || !D || e.repeat || e.ctrlKey || e.metaKey) return;
        const k = { f: 'fold', c: 'call', r: 'raise' }[e.key.toLowerCase()];
        if (k && !D[k].disabled) act(k);
      };
      document.addEventListener('keydown', hot);
      lobby();
      return { destroy() { alive = false; clearInterval(iv); if (stopList) stopList(); document.removeEventListener('keydown', hot); panel.onclick = null; src.leave(); } };
    }
  });
})();
