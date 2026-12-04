(() => {
  const SYM = {
    W: `<svg viewBox="0 0 64 64"><defs><radialGradient id="sw" cx=".35" cy=".35"><stop offset="0" stop-color="#fff6d6"/><stop offset=".6" stop-color="#ffcb52"/><stop offset="1" stop-color="#e0882a"/></radialGradient></defs><circle cx="32" cy="30" r="24" fill="#2a1d7a"/><path d="M43 37A15 15 0 0 1 25 19a15 15 0 1 0 18 18z" fill="url(#sw)"/><circle cx="42" cy="19" r="2" fill="#fff"/><rect x="10" y="46" width="44" height="13" rx="6.5" fill="#ffcb52"/><text x="32" y="56.5" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="10" fill="#2a1d7a">WILD</text></svg>`,
    S: `<svg viewBox="0 0 64 64"><defs><linearGradient id="ss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1f2"/><stop offset="1" stop-color="#ff3dac"/></linearGradient></defs><path d="M32 5l7.6 16.2 17.4 2.1-12.8 12 3.3 17.4L32 44l-15.5 8.7 3.3-17.4L7 23.3l17.4-2.1z" fill="url(#ss)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><circle cx="32" cy="29" r="6" fill="#fff" opacity=".85"/><text x="32" y="62" text-anchor="middle" font-family="Bahnschrift,sans-serif" font-weight="900" font-size="9" fill="#ff6fcf">BONUS</text></svg>`,
    '7': `<svg viewBox="0 0 64 64"><defs><linearGradient id="s7" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8aa0"/><stop offset="1" stop-color="#d81e48"/></linearGradient></defs><path d="M14 10h36v8L32 56H20l17-36H14z" fill="url(#s7)" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`,
    D: `<svg viewBox="0 0 64 64"><defs><linearGradient id="sd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8f6ff"/><stop offset=".5" stop-color="#3ad8ff"/><stop offset="1" stop-color="#1f6fd6"/></linearGradient></defs><path d="M32 56L6 24l10-13h32l10 13z" fill="url(#sd)"/><path d="M6 24h52M16 11l8 13 8-13 8 13 8-13M24 24l8 32 8-32" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/></svg>`,
    B: `<svg viewBox="0 0 64 64"><defs><linearGradient id="sb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#f0a92b"/></linearGradient></defs><path d="M32 8c-11 0-16 9-16 20v10l-6 8h44l-6-8V28c0-11-5-20-16-20z" fill="url(#sb)"/><circle cx="32" cy="52" r="6" fill="#e0882a"/><rect x="29" y="4" width="6" height="6" rx="3" fill="#e0882a"/><path d="M22 26c0-6 3-11 8-12" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`,
    C: `<svg viewBox="0 0 64 64"><g fill="#2ef2a6" stroke="#0a9e6b" stroke-width="2"><circle cx="24" cy="22" r="11"/><circle cx="40" cy="22" r="11"/><circle cx="24" cy="38" r="11"/><circle cx="40" cy="38" r="11"/></g><circle cx="32" cy="30" r="5" fill="#bfffe6"/><path d="M34 40c2 8 6 14 12 18" stroke="#0a9e6b" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
    H: `<svg viewBox="0 0 64 64"><path d="M22 36C26 22 34 12 46 8M44 38C42 26 42 16 46 8" stroke="#2ea05a" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M46 8c6 0 10 4 10 8-6 1-10-2-10-8z" fill="#2ef2a6"/><circle cx="20" cy="44" r="13" fill="#ff3d5e"/><circle cx="44" cy="46" r="12" fill="#e8264a"/><circle cx="15" cy="39" r="3.5" fill="#fff" opacity=".7"/><circle cx="40" cy="41" r="3" fill="#fff" opacity=".7"/></svg>`,
    L: `<svg viewBox="0 0 64 64"><defs><radialGradient id="sl" cx=".35" cy=".35"><stop offset="0" stop-color="#fff9c4"/><stop offset="1" stop-color="#f5d020"/></radialGradient></defs><ellipse cx="32" cy="34" rx="24" ry="18" fill="url(#sl)" stroke="#d1a800" stroke-width="2"/><path d="M8 34l-4 0M56 34h4" stroke="#d1a800" stroke-width="4" stroke-linecap="round"/><path d="M38 14c4-6 12-6 14-4-4 4-10 6-14 4z" fill="#2ef2a6"/></svg>`,
    G: `<svg viewBox="0 0 64 64"><g fill="#a46bff" stroke="#6a3fd0" stroke-width="1.5"><circle cx="24" cy="22" r="8"/><circle cx="40" cy="22" r="8"/><circle cx="32" cy="32" r="8"/><circle cx="18" cy="35" r="7"/><circle cx="46" cy="35" r="7"/><circle cx="25" cy="46" r="7.5"/><circle cx="39" cy="46" r="7.5"/><circle cx="32" cy="57" r="6"/></g><path d="M32 14V5M32 8c5-4 10-3 13 0" stroke="#2ea05a" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
  };
  const LCOL = ['#ffcb52', '#2ef2a6', '#3ad8ff', '#ff6fcf', '#8c6bff', '#ff8a3d', '#7cf', '#f7a', '#af7', '#fa7'];

  MV.register({
    id: 'slots', icon: 'slots', col: ['#8c6bff', '#2a1d7a'], edge: '4%', max: '6,000×',
    bg: 'radial-gradient(circle at 50% 25%, #b39cff, transparent 55%), linear-gradient(160deg, #6a4be0, #241860)',
    art: () => `<svg viewBox="0 0 120 120"><rect x="10" y="22" width="100" height="76" rx="16" fill="#1a1245" stroke="#ffcb52" stroke-width="4"/><rect x="18" y="32" width="26" height="56" rx="6" fill="#fff"/><rect x="47" y="32" width="26" height="56" rx="6" fill="#fff"/><rect x="76" y="32" width="26" height="56" rx="6" fill="#fff"/>${[31, 60, 89].map(x => `<path d="M${x - 7} 50h14v4L${x + 1} 72h-6l8-17h-11z" fill="#e8264a"/>`).join('')}<circle cx="60" cy="14" r="8" fill="#ffcb52"/><path d="M63 17A5 5 0 0 1 57 11a5 5 0 1 0 6 6z" fill="#2a1d7a"/></svg>`,
    sym: SYM,
    mount({ panel, stage }) {
      const t = MV.t, UI = MV.UI, $ = UI.$, $$ = UI.$$, s = MV.save, S = MM.SLOT;
      stage.innerHTML = `<div class="s-machine"><div class="s-top"><div class="s-title">Moon<b>Reels</b></div><div class="s-fs num"></div></div><div class="s-reels">${Array.from({ length: 5 }, () => `<div class="reel"><div class="strip"></div></div>`).join('')}<svg class="s-lines" viewBox="0 0 500 300" preserveAspectRatio="none"></svg></div><div class="s-win num"></div></div>`;
      const reels = $$('.reel', stage), lines = $('.s-lines', stage), winEl = $('.s-win', stage), fsEl = $('.s-fs', stage);
      let grid = MM.slotSpin(MV.rnd);
      const cell = sy => `<div class="sym s-${sy === '7' ? 'n7' : sy}">${SYM[sy]}</div>`;
      const show = g => reels.forEach((r, x) => { const sp = $('.strip', r); sp.style.transition = 'none'; sp.style.transform = 'translateY(0)'; sp.innerHTML = g[x].map(cell).join(''); });
      show(grid);
      const spinOnce = async () => {
        const g = MM.slotSpin(MV.rnd), fast = s.opt.fast;
        lines.innerHTML = ''; $$('.sym.hit', stage).forEach(e => e.classList.remove('hit'));
        await Promise.all(reels.map((r, x) => new Promise(res => {
          const sp = $('.strip', r), n = (fast ? 6 : 14) + x * (fast ? 2 : 5);
          const filler = Array.from({ length: n }, () => MM.slotSym(MV.rnd));
          sp.style.transition = 'none'; sp.innerHTML = [...g[x], ...filler, ...grid[x]].map(cell).join('');
          const h = r.clientHeight / 3;
          sp.style.transform = `translateY(${-(n + 3) * h}px)`; r.classList.add('blur'); void sp.offsetWidth;
          const d = (fast ? 0.35 : 0.9) + x * (fast ? 0.08 : 0.22);
          sp.style.transition = `transform ${d}s cubic-bezier(.3,.1,.25,1.08)`; sp.style.transform = 'translateY(0)';
          setTimeout(() => { r.classList.remove('blur'); MV.audio.play('tick'); res(); }, d * 1000);
        })));
        grid = g; show(g);
        return MM.slotEval(g);
      };
      const mark = async (ev, mult) => {
        if (!ev.lines.length && !ev.scatPos.length) return;
        const W = 100, H = 100;
        ev.lines.forEach(l => {
          const pts = S.lines[l.i].map((y, x) => `${x * W + W / 2},${y * H + H / 2}`).join(' ');
          lines.insertAdjacentHTML('beforeend', `<polyline points="${pts}" stroke="${LCOL[l.i]}" />`);
          S.lines[l.i].slice(0, l.n).forEach((y, x) => reels[x].querySelectorAll('.sym')[y].classList.add('hit'));
          if (l.n === 5) MV.flag('slots5', 1);
        });
        ev.scatPos.forEach(([x, y]) => reels[x].querySelectorAll('.sym')[y].classList.add('hit'));
        MV.audio.play(ev.total * mult >= 5 ? 'win' : 'coin');
        await MV.sleep(s.opt.fast ? 250 : 750);
      };
      const play = async amt => {
        const tok = MV.place('slots', amt); if (!tok) return null;
        MV.audio.play('bet'); winEl.className = 's-win num'; fsEl.textContent = '';
        let total = 0;
        const ev = await spinOnce(); total += ev.total; await mark(ev, 1);
        let fs = ev.fs, played = 0;
        if (fs) {
          MV.flag('slotsFs', 1); stage.classList.add('fsmode');
          winEl.innerHTML = `<small>${t('slots.fs', { n: fs })}</small>`; winEl.className = 's-win num on'; MV.audio.play('lvl'); UI.fx.at(stage, 60, 8);
          await MV.sleep(s.opt.fast ? 500 : 1400);
          while (fs > 0 && played < 200) {
            fs--; played++;
            fsEl.innerHTML = `${t('slots.fsLeft', { n: fs })} · <b>${MV.fmt(Math.floor(amt * total))}</b>`;
            winEl.className = 's-win num';
            const f = await spinOnce(); total += f.total * S.fsMult; fs += f.fs; await mark(f, S.fsMult);
            if (f.fs) { winEl.innerHTML = `<small>+${f.fs} ${t('slots.more')}</small>`; winEl.className = 's-win num on'; await MV.sleep(600); }
          }
          stage.classList.remove('fsmode'); fsEl.textContent = '';
        }
        const row = MV.settle(tok, Math.floor(amt * total), total);
        if (total > 0) { winEl.innerHTML = `<small>${t('slots.win')}</small>${MV.fmt(Math.floor(amt * total))}`; winEl.className = 's-win num on'; UI.celebrate(row, stage); }
        else MV.audio.play('lose');
        return { win: total > 1, profit: row.p };
      };
      const bp = UI.betPanel(panel, { game: 'slots', auto: true, label: t('slots.spin'), onBet: play });
      bp.extra.innerHTML = `<button class="btn pt" style="width:100%">${MV.icon('stack')}${t('slots.paytable')}</button><div class="mut s-note">${t('slots.note')}</div>`;
      $('.pt', panel).addEventListener('click', () => {
        const rows = ['W', '7', 'D', 'B', 'C', 'H', 'L', 'G'].map(k => `<div class="pt-r"><div class="pt-s">${SYM[k]}</div><div class="pt-v num">${S.pay[k].map((v, i) => `<span><i>${i + 3}×</i>${(v / 10).toFixed(1)}×</span>`).join('')}</div></div>`).join('');
        UI.modal(`<div class="mhead">${MV.icon('slots')}<h3>${t('slots.paytable')}</h3><button class="ibtn" data-close>${MV.icon('close')}</button></div><div class="mbody"><p class="mut" style="margin-top:0">${t('slots.ptNote')}</p>${rows}<div class="pt-r"><div class="pt-s">${SYM.S}</div><div class="pt-v num">${[3, 4, 5].map(n => `<span><i>${n}×</i>${S.scat[n][0]}× + ${S.scat[n][1]} FS</span>`).join('')}</div></div></div>`, 'wide');
      });
      return { destroy() { bp.destroy(); } };
    }
  });
})();
