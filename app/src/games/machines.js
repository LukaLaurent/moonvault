MV.Machines = (() => {
  const A = MV.ReelArt, t = MV.t, P = {};
  const DEF = {
    titan: {
      kind: 'drop', logo: 'Thunder <b>Titan</b>', filler: 'abcdefghi', scat: ['*'], need: { '*': 4 }, hl: '#ffe36b', col: ['#7a5bff', '#2a1a78'], cols: ['#bfe6ff', '#ffe36b', '#c88aff'], icon: { fs: '*' },
      frame: ['rgba(22,20,66,.82)', 'rgba(26,8,56,.86)'], rim: ['#fff3c0', '#e0a02a', '#fff3c0'], dust: '#fff3c0', max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #c9b8ff, transparent 60%), linear-gradient(160deg, #4a6bff, #3a1a90)', card: ['i', 'e', 'o4'],
      pay: ['i', 'h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['*']
    },
    candy: {
      kind: 'drop', logo: 'Candy <b>Cosmos</b>', filler: 'abcdefg', scat: ['*'], need: { '*': 3 }, hl: '#fff3a8', col: ['#ff4db0', '#8a1a9a'], cols: ['#ff4db0', '#ffd21f', '#3edb5a', '#3aa0ff', '#fff'], icon: { fs: '*' }, scale: .84, shard: 'dot',
      frame: ['rgba(122,26,122,.62)', 'rgba(40,8,80,.8)'], rim: ['#ffffff', '#ff8ad0', '#ffffff'], dust: '#ffffff', rise: true, max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd6f4, transparent 60%), linear-gradient(160deg, #ff7ac8, #8a3af0)', card: ['g', 'f', 'e'],
      pay: ['g', 'f', 'e', 'd', 'c', 'b', 'a'], pick: [0, 3, 5, 7, 10], head: ['5', '8', '10', '12', '15+'], extra: ['W', '*']
    },
    book: {
      kind: 'reel', logo: 'Book of the <b>Moon</b>', filler: 'hpesAKQJT', scat: ['B'], need: { B: 3 }, hl: '#ffe36b', col: ['#f0a92b', '#7a3208'], cols: ['#ffd45a', '#fff3a8', '#59f0ff'], icon: { fs: 'B' }, reveal: ['B', 'h', 'p', 'e', 's', 'A', 'K', 'Q', 'J', 'T'],
      frame: ['rgba(46,20,12,.84)', 'rgba(6,18,52,.86)'], rim: ['#fff0b0', '#b3700f', '#fff0b0'], dust: '#ffd88a', max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #ffe9b0, transparent 60%), linear-gradient(160deg, #e0892a, #4a1a50)', card: ['p', 'e', 's'],
      pay: ['h', 'p', 'e', 's', 'A', 'K', 'Q', 'J', 'T'], head: ['2', '3', '4', '5'], extra: ['B']
    },
    outlaw: {
      kind: 'reel', logo: 'Midnight <b>Outlaws</b>', filler: 'abcdAKQJT', scat: ['D', 'H'], need: { D: 3, H: 3 }, hl: '#ffb05a', col: ['#e0402a', '#3a0c2a'], cols: ['#ff5a3a', '#ffd45a', '#fff'], icon: { duel: 'D', heist: 'H' },
      frame: ['rgba(40,16,28,.84)', 'rgba(20,6,14,.88)'], rim: ['#e0a05a', '#5a2c0a', '#e0a05a'], dust: '#ffcf9a', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #ffc48a, transparent 60%), linear-gradient(160deg, #d0452a, #2a1040)', card: ['a', 'd', 'b'],
      pay: ['W', 'a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J', 'T'], head: ['3', '4', '5'], extra: ['V', 'D', 'H']
    },
    dragon: {
      kind: 'reel', logo: 'Dragon <b>Hoard</b>', filler: 'abcdAKQJ', scat: ['*', 'O'], multi: ['O'], need: { '*': 3, O: 6 }, hl: '#ffd45a', col: ['#e0202a', '#5a0414'], cols: ['#ffd45a', '#ff8a1f', '#ff3b3b'], icon: { hold: 'O', fs: '*' },
      frame: ['rgba(52,4,14,.84)', 'rgba(26,2,10,.88)'], rim: ['#ffe9a0', '#c9820f', '#ffe9a0'], dust: '#ffb05a', rise: true, max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd08a, transparent 60%), linear-gradient(160deg, #e0302a, #4a0418)', card: ['a', 'O', 'b'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', 'O', 'mini', 'minor', 'major', 'coll', 'dbl', '*']
    }
  };
  const KEY = { '*': 'bonus', W: 'wild', B: 'book', V: 'vs', D: 'duel', H: 'heist', O: 'coin' };
  const num = v => (+v.toFixed(2)) + '×';
  P.table = id => {
    const D = DEF[id], T = MM.REELS[id];
    return `<div class="mx-pt" style="--n:${D.head.length}"><div class="mx-ph"><span></span>${D.head.map(h => `<span>${h}</span>`).join('')}</div>${D.pay.map(k => { const L = T.pay[k], v = D.pick ? D.pick.map(i => L[i]) : L.length < D.head.length ? [null, ...L] : L; return `<div class="mx-pr">${A.img(id, k)}${v.map(z => `<span class="num">${z ? num(z) : '-'}</span>`).join('')}</div>`; }).join('')}</div>`;
  };
  P.paytable = id => `<p class="mut" style="margin-top:0">${t(`mx.${id}.how`)}</p><div class="mx-ex">${DEF[id].extra.map(k => `<div>${A.img(id, k)}<span>${t(`mx.${id}.x.${KEY[k] || k}`)}</span></div>`).join('')}</div>${P.table(id)}<p class="mut">${t('mx.rtp', { x: DEF[id].max })}</p>`;
  Object.entries(DEF).forEach(([id, D]) => MV.register({
    id, reel: true, icon: 'slots', col: D.col, edge: '4%', max: D.max, bg: D.bg,
    art: () => `<div class="mx-art">${D.card.map((k, i) => A.img(id, k, 'a' + i)).join('')}</div>`,
    payouts: () => P.table(id),
    mount: o => MV.Machine(id, D, o)
  }));
  return P;
})();
