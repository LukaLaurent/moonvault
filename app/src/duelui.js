(() => {
  const D = MV.Duel, t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$;
  const now = () => MV.mode === 'multi' ? MV.Net.now() : Date.now();
  const multi = () => MV.mode === 'multi';

  D.mount = ({ panel, stage }, G) => {
    const api = D.api(), s = MV.save, st = s[G.id] = Object.assign({}, G.def || {}, s[G.id] || {});
    let open = [], recent = [], mine = [], focus = null, seeds = {}, busy = false, view = null, alive = true;
    const shown = new Set(), revealing = new Set();

    stage.innerHTML = `<div class="dl">
      <div class="dl-arena"></div>
      <div class="dl-sec"><div class="dl-h"><h3>${MV.icon('swords')}${t('dl.open')}</h3><span class="mut num dl-cnt"></span></div><div class="dl-open"></div></div>
      <div class="dl-sec"><div class="dl-h"><h3>${MV.icon('clock')}${t('dl.recent')}</h3></div><div class="dl-recent"></div></div>
    </div>`;
    const arena = $('.dl-arena', stage), openEl = $('.dl-open', stage), recEl = $('.dl-recent', stage);

    const bp = UI.betPanel(panel, { game: G.id, auto: false, label: `${MV.icon('swords')}${t('dl.create')}`, custom: () => create() });
    bp.extra.innerHTML = `${G.opts ? G.opts.html(st) : ''}
      ${G.cost ? UI.field(t('dl.cost'), `<div class="amt ro dlCost"></div>`) : ''}
      <div class="mut s-note">${t(multi() ? 'dl.botAsk' : 'dl.soloBot')}${multi() && D.CAPPED.includes(G.id) ? ' ' + t('dl.botCap') : ''}</div>
      <div class="dl-fee mut">${MV.icon('info')}<span>${t(G.feeKey || 'dl.fee')}</span></div>`;
    const costEl = $('.dlCost', panel);
    const amt = () => G.cost ? G.cost(bp.amt(), st) : bp.amt();
    const upd = () => { if (costEl) costEl.innerHTML = UI.money(amt(), amt() > MV.bal() ? 'neg' : ''); };
    if (G.opts) G.opts.bind(bp.extra, st, () => { MV.persist(); upd(); });
    const offAmt = MV.on('bal', upd);
    panel.addEventListener('input', upd); panel.addEventListener('click', () => setTimeout(upd));
    upd();

    const err = e => {
      if (!e || e === 'quiet') return;
      if (e === 'name') return MV.Gate.name();
      if (['gone', 'many', 'self', 'botmax', 'botday'].includes(e)) { MV.audio.play('err'); UI.toast(t('dl.e.' + e), '', 'bad', 'swords', 3000); return; }
      MV.B.fail(e);
    };

    const create = async (o) => {
      if (busy) return;
      if (multi() && !MV.Net.name) return MV.Gate.name();
      const a = o ? o.amt : amt(), p = o ? o.p : G.params ? G.params(st) : {};
      if (!(a >= 1) || a > MV.bal() || (G.valid && !G.valid(bp.amt(), st))) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      busy = true; ui();
      const j = await api.create(G.id, a, p, !multi());
      busy = false;
      if (!alive) return;
      if (j && j.ok) { MV.audio.play('bet'); if (j.seed != null) seeds[j.d.id] = j.seed; take(j.d); if (focus !== j.d.id) setFocus(j.d.id, j.d); }
      else err(j && j.error);
      ui();
    };
    const join = async id => {
      if (busy) return;
      if (multi() && !MV.Net.name) return MV.Gate.name();
      const d = open.find(x => x.id === id); if (!d) return;
      if (d.amt > MV.bal()) { MV.emit('nofunds'); MV.audio.play('err'); return; }
      busy = true; ui();
      const j = await api.join(id);
      busy = false;
      if (!alive) return;
      if (j && j.ok) { MV.audio.play('bet'); if (j.seed != null) seeds[j.d.id] = j.seed; take(j.d); if (focus !== j.d.id) setFocus(j.d.id, j.d); }
      else { err(j && j.error); if (j && j.error === 'gone') { open = open.filter(x => x.id !== id); lists(); } }
      ui();
    };
    const cancel = async id => {
      if (busy) return;
      busy = true;
      const j = await api.cancel(id);
      busy = false;
      if (!alive) return;
      if (j && j.ok) { MV.audio.play('click'); const d = mine.find(x => x.id === id); if (d) take(Object.assign({}, d, { st: 'cancel' })); if (focus === id) setFocus(null); }
      else err(j && j.error);
      ui();
    };

    const callBot = async id => {
      if (busy || !api.bot) return;
      busy = true; ui(); $$('[data-dl=bot]', arena).forEach(b => b.disabled = true);
      const j = await api.bot(id);
      busy = false;
      if (!alive) return;
      if (j && j.ok) { MV.audio.play('bet'); if (j.seed != null) seeds[j.d.id] = j.seed; take(j.d); if (focus !== j.d.id) setFocus(j.d.id, j.d); }
      else { err(j && j.error); $$('[data-dl=bot]', arena).forEach(b => b.disabled = false); }
      ui();
    };

    const isMine = d => !!D.side(d);
    const take = d => {
      if (!d) return;
      if (d.seed != null) seeds[d.id] = d.seed;
      if (d.game === G.id) {
        open = open.filter(x => x.id !== d.id);
        if (d.st === 'open') open.push(d);
        if (d.st === 'done' && !recent.some(x => x.id === d.id)) { recent.unshift(d); recent.length = Math.min(recent.length, 12); }
      }
      mine = mine.filter(x => x.id !== d.id);
      if (isMine(d) && ['play_a', 'open', 'play_b', 'live'].includes(d.st)) mine.push(d);
      if (isMine(d) && d.st === 'done' && !shown.has(d.id)) {
        if (d.game !== G.id) { shown.add(d.id); D.notify(d); }
        else if (focus == null) setFocus(d.id, d);
        else if (focus === d.id) { cur = d; render(); }
        else if (revealing.size || (cur && cur.st === 'done')) { if (!queue.some(x => x.id === d.id)) queue.push(d); }
        else setFocus(d.id, d);
      } else if (focus === d.id) { cur = d; render(); }
      lists();
    };
    let cur = null, queue = [];
    const setFocus = (id, d) => {
      if (view && view.destroy) view.destroy(); view = null;
      focus = id; arena.dataset.key = ''; arena.dataset.id = ''; cur = d || mine.find(x => x.id === id) || open.find(x => x.id === id) || recent.find(x => x.id === id) || null;
      arena.innerHTML = ''; render(); lists();
    };
    const next = () => { const d = queue.shift(); if (d) setFocus(d.id, d); else setFocus(null); };

    const sideHtml = (sd, d, k) => `<div class="dl-side ${k} ${sd && D.isMe(sd) ? 'me' : ''} ${d.win === (k === 'a' ? 0 : 1) && d.st === 'done' && !revealing.has(d.id) ? 'won' : ''}">${D.av(sd, 'lg')}<b>${sd ? D.who(sd) : `<span class="mut">${t('dl.waitS')}</span>`}</b>${G.sideTag ? `<span class="dl-st">${G.sideTag(d, k)}</span>` : ''}</div>`;
    const frame = d => {
      arena.innerHTML = `<div class="dl-vs">${sideHtml(d.a, d, 'a')}<div class="dl-mid"><span class="dl-vsb">${t('dl.vs')}</span><span class="dl-pot num">${MV.coinSvg()}${MV.fmtShort(d.amt * 2)}</span><small class="mut">${t('dl.pot')}</small></div>${sideHtml(d.b, d, 'b')}</div><div class="dl-show"></div><div class="dl-res"></div>`;
      return $('.dl-show', arena);
    };
    const hero = () => {
      if (view && view.destroy) view.destroy(); view = null;
      const w = (s.c && s.c.duelWins) || 0;
      arena.innerHTML = `<div class="dl-hero"><div class="dl-hart">${G.art()}</div><div class="dl-ht"><span class="gd-k">${MV.icon('swords')}${t('dl.k')}</span><h2>${t('g.' + G.id)}</h2><p class="mut">${t('dl.hero.' + G.id)}</p><div class="dl-hs"><span>${MV.icon('trophy')}${t('dl.wins', { n: w })}</span><button class="chip btn-chip" data-rules>${MV.icon('book')}${t('gb.rules')}</button></div></div></div>`;
    };

    const result = (d, k) => {
      const side = D.side(d), i = side === 'a' ? 0 : 1, res = $('.dl-res', arena); if (!res) return;
      if (api.claim) api.claim(d.id);
      const pay = D.pays(d)[i], prof = pay - d.amt, won = d.win === i, win = won && prof >= 0, tie = d.win === -1;
      const other = side === 'a' ? d.b : d.a;
      res.className = 'dl-res on ' + (win ? 'win' : won ? 'lose' : tie ? 'tie' : 'lose');
      res.innerHTML = `<div class="dl-rt"><b>${win ? t('dl.won') : won ? t('dl.wonNeg') : tie ? t('dl.draw') : t('dl.lost', { n: UI.esc(D.nm(other)) })}</b><span class="num">${tie ? t('dl.drawD') : (prof >= 0 ? '+' : '-') + MV.fmt(Math.abs(prof))}</span></div><div class="dl-ra"><button class="btn" data-dl="close">${t('dl.back')}</button><button class="btn pri" data-dl="again">${MV.icon('refresh')}${t('dl.again')}</button></div>`;
      $$('.dl-side', arena).forEach((el, n) => el.classList.toggle('won', d.win === n));
      MV.audio.play(win ? 'win' : tie || won ? 'click' : 'lose');
      if (win) UI.celebrate({ g: d.game, a: d.amt, m: Math.round(pay / d.amt * 100) / 100, p: prof }, res);
      D.after(d);
    };

    const render = () => {
      const d = cur;
      if (!d || d.st === 'cancel') { if (!d && focus == null) hero(); else if (d && d.st === 'cancel') setFocus(null); return; }
      const side = D.side(d);
      const key = d.id + ':' + d.st + ':' + (d.st === 'live' ? JSON.stringify(d.pub) : '') + ':' + (d.b ? d.b.n : '');
      if (arena.dataset.key === key) return;
      const prevId = arena.dataset.id; arena.dataset.key = key; arena.dataset.id = d.id;
      if (d.st === 'done') {
        if (shown.has(d.id)) {
          if (!revealing.has(d.id) && !$('.dl-res.on', arena)) { const sh = frame(d); if (G.final) G.final(sh, d); else sh.innerHTML = ''; if (side) result(d); }
          return;
        }
        shown.add(d.id); revealing.add(d.id);
        if (view && view.destroy && !(view.keep && prevId == d.id)) { view.destroy(); view = null; }
        const sh = view && view.keep && prevId == d.id ? $('.dl-show', arena) : frame(d);
        if (view && view.keep && prevId == d.id) refreshSides(d);
        Promise.resolve(G.reveal(sh, d, { side, fast: s.opt.fast, view })).catch(e => MV.log('error', e.stack)).then(() => {
          revealing.delete(d.id); if (view && view.destroy) view.destroy(); view = null; lists();
          if (!alive || cur !== d && cur && cur.id !== d.id) return;
          if (side) result(d); else { $$('.dl-side', arena).forEach((el, n) => el.classList.toggle('won', d.win === n)); }
        });
        return;
      }
      if (view && view.update && prevId == d.id) { view.update(d); refreshSides(d); return; }
      if (view && view.destroy) view.destroy(); view = null;
      const sh = frame(d);
      if (d.st === 'open' && side === 'a') view = waiting(sh, d);
      else if ((d.st === 'play_a' && side === 'a') || (d.st === 'play_b' && side === 'b')) view = play(sh, d);
      else if (d.st === 'play_b' && side === 'a') view = waiting(sh, d, true);
      else if (d.st === 'live') view = G.live(sh, d, { side, pick: v => pick(d.id, v), now, score: async e => { const j = await api.score(d.id, e); if (alive && j && j.ok && j.d) take(j.d); return j; } });
      else sh.innerHTML = '';
    };
    const refreshSides = d => { const vs = $('.dl-vs', arena); if (!vs) return; const n = UI.h(`<div>${sideHtml(d.a, d, 'a')}${sideHtml(d.b, d, 'b')}</div>`); const old = $$('.dl-side', vs); if (old.length === 2) { old[0].replaceWith(n.children[0]); old[1].replaceWith(n.children[0]); } };

    const waiting = (sh, d, playing) => {
      sh.innerHTML = `<div class="dl-wait"><div class="dl-orb"><i></i><i></i><i></i>${MV.icon(playing ? 'snake' : 'swords')}</div><b>${playing ? t('dl.oppPlays') : t('dl.wait')}</b><span class="mut dl-wt"></span>${G.waitInfo ? `<div class="dl-wi">${G.waitInfo(d)}</div>` : ''}${!playing ? `<div class="dl-wb">${multi() ? `<button class="btn pri" data-dl="bot">${MV.icon('bot')}${t('dl.callBot')}</button>` : ''}<button class="btn" data-dl="cancel">${MV.icon('close')}${t('dl.cancel')}</button></div>` : ''}</div>`;
      const wt = $('.dl-wt', sh);
      const tick = () => {
        if (playing) { wt.textContent = ''; return; }
        const left = d.until ? Math.max(0, d.until - now()) : 0;
        wt.textContent = !multi() ? t('dl.soloWait') : t('dl.waitReal', { t: Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0') });
      };
      tick(); const iv = setInterval(tick, 250);
      return { destroy() { clearInterval(iv); } };
    };

    const play = (sh, d) => {
      const seed = d.seed != null ? d.seed : seeds[d.id];
      if (seed == null) { sh.innerHTML = `<div class="dl-wait"><div class="spin"></div></div>`; return null; }
      let sent = false;
      const v = G.play(sh, d, { seed, side: D.side(d), fast: s.opt.fast, done: async inputs => {
        if (sent) return; sent = true;
        const j = await api.score(d.id, inputs);
        if (!alive) return;
        if (j && j.ok) take(j.d); else { err(j && j.error); setFocus(null); }
      } });
      return v;
    };

    const pick = async (id, val) => {
      const j = await api.pick(id, val);
      if (!alive) return false;
      if (j && j.ok) { take(j.d); return true; }
      if (j && !['wait', 'twice'].includes(j.error)) err(j.error);
      return false;
    };

    let lastOpen = '', lastRec = '';
    const lists = () => {
      const mineOpen = mine.filter(x => x.game === G.id && x.st === 'open' && D.side(x) === 'a');
      const others = open.filter(x => !D.side(x)).sort((x, y) => (x.a.bot ? 1 : 0) - (y.a.bot ? 1 : 0) || y.t - x.t);
      const L = [...mineOpen, ...others];
      $('.dl-cnt', stage).textContent = L.length;
      const h = L.length ? L.map(d => {
        const me = D.side(d) === 'a';
        return `<div class="dl-card ${me ? 'mine' : ''} ${focus === d.id ? 'foc' : ''}" data-id="${d.id}">${D.av(d.a)}<div class="dl-ct"><b>${D.who(d.a)}</b><span class="mut">${G.tag ? G.tag(d) : ''}</span></div><div class="dl-ca num">${MV.coinSvg()}${MV.fmtShort(d.amt)}</div>${me ? `<button class="btn" data-dl="view" data-id="${d.id}">${t('dl.yours')}</button>` : `<button class="btn pri" data-dl="join" data-id="${d.id}" ${busy ? 'disabled' : ''}>${t('dl.join')}</button>`}</div>`;
      }).join('') : `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('dl.none')}</div>`;
      if (h !== lastOpen) { lastOpen = h; openEl.innerHTML = h; }
      const rv = recent.filter(d => !revealing.has(d.id) && !queue.some(q => q.id === d.id) && !(D.side(d) && focus === d.id && !shown.has(d.id)));
      const r = rv.length ? rv.map(d => {
        const w = d.win, pot = d.game === 'battle' ? (+d.pub.va || 0) + (+d.pub.vb || 0) : Math.floor(d.amt * 2 * D.FEE);
        return `<div class="dl-rec ${D.side(d) ? 'me' : ''}"><span class="${w === 0 ? 'w' : w === 1 ? 'l' : ''}">${D.who(d.a)}</span><i class="mut">${t('dl.vs')}</i><span class="${w === 1 ? 'w' : w === 0 ? 'l' : ''}">${D.who(d.b)}</span><span class="dl-rr num">${G.recTag ? G.recTag(d) : ''}</span><span class="num ${w === -1 ? 'mut' : 'pos'}">${w === -1 ? t('dl.draw') : MV.fmtShort(pot)}</span></div>`;
      }).join('') : `<div class="empty"><img src="assets/nova-icon.svg" alt="">${t('dl.noRec')}</div>`;
      if (r !== lastRec) { lastRec = r; recEl.innerHTML = r; }
    };

    const ui = () => { bp.btn.disabled = busy; $$('[data-dl=join]', openEl).forEach(b => b.disabled = busy); };

    stage.addEventListener('click', e => {
      const b = e.target.closest('[data-dl]');
      if (e.target.closest('[data-rules]')) { MV.audio.play('click'); UI.guide(G.id); return; }
      if (!b) return;
      const a = b.dataset.dl, id = +b.dataset.id;
      if (a === 'join') join(id);
      else if (a === 'view') { MV.audio.play('click'); setFocus(id); }
      else if (a === 'cancel' && cur) cancel(cur.id);
      else if (a === 'bot' && cur) callBot(cur.id);
      else if (a === 'close') { MV.audio.play('click'); next(); }
      else if (a === 'again' && cur) {
        const d = cur, side = D.side(d);
        if (G.again) G.again(d, side, st, bp);
        bp.setAmt(G.cost ? Math.round(d.amt / (d.p.n || 1)) : d.amt); upd();
        create({ amt: d.amt, p: G.params ? G.params(st) : {} });
      }
    });

    const load = async () => {
      const j = await api.list(G.id);
      if (!alive || !j || j.error) return;
      open = j.open || []; recent = j.recent || [];
      const prevMine = mine; mine = j.mine || [];
      mine.forEach(d => { if (d.seed != null) seeds[d.id] = d.seed; });
      prevMine.forEach(d => { if (!mine.some(x => x.id === d.id)) refetch(d.id); });
      if (focus != null) { const d = mine.find(x => x.id === focus); if (d) { cur = d; render(); } }
      else { const p = mine.find(x => x.game === G.id && (x.st === 'live' || (x.st === 'play_a' && D.side(x) === 'a') || (x.st === 'play_b' && D.side(x) === 'b'))); if (p) setFocus(p.id, p); }
      lists();
      const pd = D.pend;
      if (pd && pd.g === G.id) { D.pend = null; if (Date.now() - pd.t < 15000) { if (open.some(x => x.id === pd.id)) join(pd.id); else err('gone'); } }
    };
    const refetch = async id => { if (!api.get) return; const j = await api.get(id); if (alive && j && j.d) take(j.d); };
    const offEv = api.on((d, ev) => { if (!alive) return; if (ev === 'joined') { load(); return; } if (d) take(d); });
    const pollMs = () => multi() ? (MV.Net.live() ? 6000 : 2000) : 4000;
    const stopPoll = MV.MP.poll(async () => { await load(); if (focus != null && cur && !['done', 'cancel'].includes(cur.st)) refetch(focus); }, pollMs);
    hero(); lists();

    return {
      destroy() {
        alive = false; D.pend = null; offEv(); stopPoll(); offAmt(); bp.destroy();
        if (view && view.destroy) view.destroy();
        if (multi()) MV.B.syncSoon(1500);
      }
    };
  };

  D.after = d => { if (MV.mode === 'multi') MV.B.syncSoon(400); };
  D.notify = d => {
    const side = D.side(d); if (!side) return;
    const api = D.api(); if (api.claim) api.claim(d.id);
    const i = side === 'a' ? 0 : 1, pay = D.pays(d)[i], win = d.win === i;
    UI.toast(t(win ? 'dl.nWin' : d.win === -1 ? 'dl.nTie' : 'dl.nLose', { g: t('g.' + d.game) }), pay !== d.amt ? (pay > d.amt ? '+' : '-') + MV.fmt(Math.abs(pay - d.amt)) : '', win ? 'ok' : 'info', 'swords', 3500);
    D.after(d);
  };

  D.sleep = ms => MV.sleep(MV.save.opt.fast ? ms * 0.4 : ms);
})();
