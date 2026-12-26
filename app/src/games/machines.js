MV.Machines = (() => {
  const A = MV.ReelArt, t = MV.t, P = {}, num = v => (+v.toFixed(3)) + '×';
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
  Object.assign(DEF, {
    temple: {
      kind: 'drop', logo: 'Jade <b>Temple</b>', filler: 'abcdAKQJT', scat: ['*'], need: { '*': 4 }, hl: '#8affc0', col: ['#1fae6a', '#0a4a30'], cols: ['#8affc0', '#ffd45a', '#fff'], icon: { fs: '*' },
      frame: ['rgba(20,44,30,.84)', 'rgba(4,26,22,.88)'], rim: ['#ffe9a0', '#2fae6a', '#ffe9a0'], dust: '#e8ffd0', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #d8ffb8, transparent 60%), linear-gradient(160deg, #2fae6a, #0c3a3a)', card: ['a', 'd', 'c'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J', 'T'], head: ['3', '4', '5', '6'], extra: ['W', '*']
    },
    lagoon: {
      kind: 'reel', logo: 'Lucky <b>Lagoon</b>', filler: 'abcdFAKQ', scat: ['*'], need: { '*': 3 }, hl: '#fff3a8', col: ['#1f9ae0', '#0c3f8a'], cols: ['#59e0ff', '#fff', '#ffd45a'], icon: { fs: '*' },
      frame: ['rgba(6,40,84,.84)', 'rgba(40,10,60,.86)'], rim: ['#fff3c0', '#e0a04a', '#fff3c0'], dust: '#e8fbff', rise: true, max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #e0fbff, transparent 60%), linear-gradient(160deg, #3ac8ff, #0c4aa0)', card: ['F', 'a', 'd'],
      pay: ['a', 'b', 'c', 'd', 'F', 'A', 'K', 'Q'], head: ['2', '3', '4', '5'], extra: ['F', 'M', '*']
    },
    carnival: {
      kind: 'reel', logo: 'Star <b>Carnival</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#ffe36b', col: ['#e02a9a', '#4a0c7a'], cols: ['#ff5ad0', '#ffd45a', '#3a9aff', '#fff'], icon: { wheel: '*' },
      frame: ['rgba(44,8,70,.86)', 'rgba(30,4,50,.9)'], rim: ['#fff3c0', '#ff5a8a', '#fff3c0'], dust: '#ffd8f4', max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd0f0, transparent 60%), linear-gradient(160deg, #ff4a9a, #4a0c8a)', card: ['a', 'c', 'd'],
      pay: ['W', 'a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', '*']
    },
    frost: {
      kind: 'reel', logo: 'Frost <b>Howl</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#9ae8ff', col: ['#3a7ae0', '#1a1a6a'], cols: ['#bff0ff', '#fff', '#8a6aff'], icon: { fs: '*' },
      frame: ['rgba(10,28,66,.84)', 'rgba(10,8,50,.88)'], rim: ['#f4faff', '#4a8ad0', '#f4faff'], dust: '#ffffff', max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #e0f6ff, transparent 60%), linear-gradient(160deg, #4a9ae8, #1a1a6a)', card: ['a', 'c', 'b'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', '*']
    },
    miner: {
      kind: 'reel', logo: 'Crystal <b>Mine</b>', filler: '..w.i.w.g.T.', scat: ['*'], need: { '*': 3 }, hl: '#ffd45a', col: ['#c9761f', '#4a2410'], cols: ['#ffd45a', '#59e0ff', '#fff'], icon: { fs: '*' },
      frame: ['rgba(30,20,22,.86)', 'rgba(24,10,50,.88)'], rim: ['#e0b070', '#5a3818', '#e0b070'], dust: '#ffe0a0', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #ffe0a0, transparent 60%), linear-gradient(160deg, #b0702a, #2a1438)', card: ['c1', 'd', 'b4'],
      rows: T => T.val.map((v, i) => [T.art[i], [T.hp[i], num(v * T.k[0])]]), head: ['', ''], extra: ['w', 'i', 'g', 'd', 'T', 'R', 'j', 'c0', '*']
    }
  });
  Object.assign(DEF, {
    vamp: {
      vol: 5, kind: 'reel', logo: 'Blood <b>Moon</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#ff6a6a', col: ['#b00c2a', '#2a0414'], cols: ['#ff3b4f', '#ffd0a0', '#fff'], icon: { fs: '*' },
      frame: ['rgba(30,8,28,.86)', 'rgba(30,2,8,.88)'], rim: ['#ffb0a0', '#8a0c1f', '#ffb0a0'], dust: '#ff8a8a', max: '25,000×', bg: 'radial-gradient(circle at 50% 30%, #ff8a7a, transparent 60%), linear-gradient(160deg, #b00c2a, #1c0418)', card: ['a', 'c', 'b'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', '*']
    },
    hell: {
      vol: 5, kind: 'reel', logo: 'Inferno <b>7</b>', filler: '.abcde.d.e.', scat: ['*'], need: { '*': 3 }, hl: '#ffb03a', col: ['#e0400f', '#4a0408'], cols: ['#ff5a1f', '#ffd45a', '#fff3a8'], icon: { wheel: '*' },
      frame: ['rgba(34,6,6,.86)', 'rgba(24,2,2,.9)'], rim: ['#ffe36b', '#e0400f', '#ffe36b'], dust: '#ffb03a', rise: true, max: '25,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd06a, transparent 60%), linear-gradient(160deg, #f0500f, #4a0408)', card: ['a', 'e', 'c'],
      pay: ['W', 'a', 'b', 'c', 'd', 'e'], pick: [0], head: ['3'], extra: ['W', '*']
    },
    hole: {
      vol: 5, kind: 'drop', logo: 'Black <b>Hole</b>', filler: 'abcdefgh', scat: ['*'], need: { '*': 4 }, hl: '#ffd08a', col: ['#6a2ae0', '#14063c'], cols: ['#ff9a4a', '#8a5aff', '#fff'], icon: { fs: '*', mega: 'h' },
      frame: ['rgba(10,6,32,.8)', 'rgba(20,2,44,.84)'], rim: ['#ffd08a', '#6a2ae0', '#ffd08a'], dust: '#ffe0c0', rise: true, max: '50,000×', bg: 'radial-gradient(circle at 50% 30%, #ffb07a, transparent 55%), linear-gradient(160deg, #6a2ae0, #080420)', card: ['f', 'd', 'g'],
      pay: ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['*']
    }
  });
  Object.assign(DEF, {
    cherry: {
      kind: 'reel', mult: true, logo: 'Cherry <b>Pop</b>', filler: 'abcdefg', scat: ['*'], need: { '*': 3 }, hl: '#fff3a8', col: ['#ff3a6a', '#a0104a'], cols: ['#ff2a3a', '#ffe36b', '#fff'], icon: { fs: '*' },
      frame: ['rgba(120,10,50,.78)', 'rgba(90,4,40,.86)'], rim: ['#fff3c0', '#ff5a8a', '#fff3c0'], dust: '#ffffff', rise: true, max: '1,000×', bg: 'radial-gradient(circle at 50% 30%, #ffe0ea, transparent 60%), linear-gradient(160deg, #ff7aa0, #b0104a)', card: ['g', 'a', 'd'],
      pay: ['W', 'a', 'b', 'c', 'd', 'e', 'f', 'g'], head: ['2', '3', '4', '5'], extra: ['W', '*']
    },
    koi: {
      kind: 'drop', mult: true, logo: 'Koi <b>Garden</b>', filler: 'abcdefg', scat: ['*'], need: { '*': 4 }, hl: '#fff3a8', col: ['#2ac0a0', '#0a5a6a'], cols: ['#ffb0d0', '#ffd45a', '#fff'], icon: { fs: '*' },
      frame: ['rgba(4,60,70,.72)', 'rgba(2,40,50,.84)'], rim: ['#ffe9c0', '#e0605a', '#ffe9c0'], dust: '#e8fff8', rise: true, max: '2,500×', bg: 'radial-gradient(circle at 50% 30%, #d0fff4, transparent 60%), linear-gradient(160deg, #3ac8b0, #0a4a5a)', card: ['g', 'f', 'd'],
      pay: ['g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['*']
    },
    magic: {
      kind: 'reel', logo: 'Magic <b>Hat</b>', filler: 'abcdAKQJT', scat: ['*'], need: { '*': 3 }, hl: '#ffe36b', col: ['#8a3ae0', '#2a0a5a'], cols: ['#c88aff', '#ffe36b', '#fff'], icon: { fs: '*' }, keys: { M: 'hat' },
      frame: ['rgba(30,8,60,.84)', 'rgba(50,6,60,.88)'], rim: ['#ffe36b', '#8a3ae0', '#ffe36b'], dust: '#fff3a8', max: '2,000×', bg: 'radial-gradient(circle at 50% 30%, #e0c0ff, transparent 60%), linear-gradient(160deg, #8a3ae0, #24064a)', card: ['M', 'W', 'a'],
      pay: ['W', 'a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J', 'T'], head: ['3', '4', '5'], extra: ['M', 'W', '*']
    },
    pirate: {
      kind: 'reel', logo: 'Pirate <b>Plunder</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#ffd45a', col: ['#c0702a', '#3a1a08'], cols: ['#ffd45a', '#fff', '#3a8ac0'], icon: { fs: '*' },
      frame: ['rgba(40,20,10,.84)', 'rgba(10,16,40,.88)'], rim: ['#ffe9a0', '#8a4a1c', '#ffe9a0'], dust: '#fff4d8', max: '5,000×', bg: 'radial-gradient(circle at 50% 30%, #ffe0b0, transparent 60%), linear-gradient(160deg, #e0904a, #1a3a6a)', card: ['b', 'a', 'd'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', '*']
    },
    panda: {
      kind: 'reel', logo: 'Lucky <b>Panda</b>', filler: 'abcdAKQJ', scat: ['*', 'O'], multi: ['O'], need: { '*': 3, O: 6 }, hl: '#ffd45a', col: ['#2fae6a', '#0a3a2a'], cols: ['#ffd45a', '#ff3a2a', '#fff'], icon: { hold: 'O', fs: '*' },
      frame: ['rgba(8,40,28,.84)', 'rgba(40,4,8,.88)'], rim: ['#ffe9a0', '#c0102a', '#ffe9a0'], dust: '#fff8d0', rise: true, max: '2,500×', bg: 'radial-gradient(circle at 50% 30%, #e0ffd0, transparent 60%), linear-gradient(160deg, #3ab870, #0a4a3a)', card: ['a', 'O', 'c'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', 'O', 'mini', 'minor', 'major', 'coll', 'dbl', '*']
    },
    neon: {
      kind: 'drop', mult: true, bolt: true, logo: 'Neon <b>Tokyo</b>', filler: 'abcdefghi', scat: ['*'], need: { '*': 4 }, hl: '#3af0ff', col: ['#ff3a8a', '#2a0a5a'], cols: ['#3af0ff', '#ff5ad0', '#ffe03a'], icon: { fs: '*' },
      frame: ['rgba(10,4,30,.8)', 'rgba(30,2,40,.86)'], rim: ['#3af0ff', '#ff3a8a', '#3af0ff'], dust: '#3af0ff', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #ff9ad8, transparent 55%), linear-gradient(160deg, #3a1a9a, #0a0420)', card: ['i', 'o4', 'g'],
      pay: ['i', 'h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['o2', '*']
    },
    viking: {
      kind: 'reel', logo: 'Viking <b>Runes</b>', filler: 'hpesAKQJT', scat: ['B'], need: { B: 3 }, hl: '#7af0ff', col: ['#3a6aa0', '#0a1a3a'], cols: ['#7af0ff', '#fff', '#ffd45a'], icon: { fs: 'B' }, reveal: ['B', 'h', 'p', 'e', 's', 'A', 'K', 'Q', 'J', 'T'],
      frame: ['rgba(10,20,36,.86)', 'rgba(4,16,30,.9)'], rim: ['#e8eef8', '#4a6a8a', '#e8eef8'], dust: '#ffffff', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #d0e8ff, transparent 60%), linear-gradient(160deg, #4a6a9a, #0a1a30)', card: ['h', 'B', 'p'],
      pay: ['h', 'p', 'e', 's', 'A', 'K', 'Q', 'J', 'T'], head: ['2', '3', '4', '5'], extra: ['B']
    },
    express: {
      kind: 'reel', logo: 'Gold Rush <b>Express</b>', filler: 'abcdAKQJ', scat: ['O'], multi: ['O'], need: { O: 3 }, hl: '#ffd45a', col: ['#c0402a', '#2a0a1a'], cols: ['#ffd45a', '#ff8a1f', '#fff'], icon: { hold: 'O' },
      frame: ['rgba(30,10,20,.86)', 'rgba(24,4,12,.9)'], rim: ['#ffe9a0', '#a0401a', '#ffe9a0'], dust: '#ffd8a0', max: '20,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd0a0, transparent 60%), linear-gradient(160deg, #c0502a, #2a0a2a)', card: ['a', 'psnp', 'O'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', 'O', 'col', 'pay', 'snp', 'pcol', 'ppay', 'psnp']
    },
    kraken: {
      kind: 'reel', logo: 'Kraken <b>Deep</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#7af0ff', col: ['#0a8aa0', '#04202a'], cols: ['#7af0ff', '#ff9ac8', '#fff'], icon: { fs: '*' },
      frame: ['rgba(2,20,30,.84)', 'rgba(20,2,24,.88)'], rim: ['#c0fff8', '#2a6a8a', '#c0fff8'], dust: '#c8f4ff', rise: true, max: '25,000×', bg: 'radial-gradient(circle at 50% 30%, #a0f0ff, transparent 55%), linear-gradient(160deg, #0a6a8a, #04101a)', card: ['a', 'c', 'b'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', '*']
    }
  });
  Object.assign(DEF, {
    sweet: {
      kind: 'drop', logo: 'Sweet <b>Paradise</b>', filler: 'abcdefghi', scat: ['*'], need: { '*': 4 }, hl: '#fff3a8', col: ['#ff6ab8', '#7a2ac0'], cols: ['#ff5aa0', '#ffe03a', '#3ac0ff', '#fff'], icon: { fs: '*' },
      frame: ['rgba(120,40,140,.5)', 'rgba(70,6,90,.72)'], rim: ['#ffffff', '#ff6ab8', '#ffffff'], dust: '#ffffff', rise: true, max: '25,000×', bg: 'radial-gradient(circle at 50% 30%, #fff0fa, transparent 60%), linear-gradient(160deg, #7ad0ff, #ff6ab8)', card: ['i', '*', 'f'],
      pay: ['i', 'h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['o2', '*']
    },
    alley: {
      kind: 'drop', logo: 'Alley <b>Cat</b>', filler: 'abcdefgh', scat: ['*'], need: { '*': 3 }, hl: '#fff3a8', col: ['#4a5ad0', '#1a1440'], cols: ['#ffd45a', '#ff5a9a', '#5ad8ff', '#fff'], icon: { fs: '*' },
      frame: ['rgba(14,14,44,.84)', 'rgba(26,10,56,.86)'], rim: ['#ffe9a0', '#5a5ad0', '#ffe9a0'], dust: '#fff3c0', max: '10,000×', bg: 'radial-gradient(circle at 50% 30%, #c0c8ff, transparent 60%), linear-gradient(160deg, #4a5ad0, #1a1440)', card: ['h', 'R', 'P'],
      pay: ['h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], pick: [0, 2, 4, 5, 6], head: ['5', '7', '9', '11', '13+'], extra: ['W', 'R', 'co2', 'X', 'P', '*']
    },
    reef: {
      kind: 'reel', logo: 'Razor <b>Reef</b>', filler: 'abcdAKQJ', scat: ['*'], need: { '*': 3 }, hl: '#8affe0', col: ['#1a9ad0', '#042a52'], cols: ['#8affe0', '#fff', '#5ad8ff'], icon: { fs: '*' },
      frame: ['rgba(2,30,56,.82)', 'rgba(2,8,26,.88)'], rim: ['#d0fbff', '#1a7ab0', '#d0fbff'], dust: '#d0fbff', rise: true, max: '20,000×', bg: 'radial-gradient(circle at 50% 30%, #c0f8ff, transparent 60%), linear-gradient(160deg, #2ab0e0, #042a52)', card: ['a', 'M', 'b'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', 'M', 'co2', '*']
    },
    sleigh: {
      kind: 'reel', logo: 'North Pole <b>Gifts</b>', filler: 'abcdAKQJ', scat: ['*', 'O'], multi: ['O'], need: { '*': 3, O: 6 }, hl: '#e8f8ff', col: ['#2a7ad0', '#0a1a40'], cols: ['#ffffff', '#ff3a4a', '#ffd45a'], icon: { hold: 'O', fs: '*' },
      frame: ['rgba(8,26,60,.82)', 'rgba(40,6,14,.86)'], rim: ['#ffffff', '#c0102a', '#ffffff'], dust: '#ffffff', rise: true, max: '2,500×', bg: 'radial-gradient(circle at 50% 30%, #e8f6ff, transparent 60%), linear-gradient(160deg, #3a8ae0, #0a1a40)', card: ['a', 'O', 'c'],
      pay: ['a', 'b', 'c', 'd', 'A', 'K', 'Q', 'J'], head: ['3', '4', '5'], extra: ['W', 'O', 'mini', 'minor', 'major', 'coll', 'dbl', '*']
    },
    fireworks: {
      kind: 'drop', mult: true, logo: 'Midnight <b>Fireworks</b>', filler: 'abcdefghi', scat: ['*'], need: { '*': 4 }, hl: '#ffe36b', col: ['#7a3ad0', '#0a0628'], cols: ['#ffe36b', '#ff5a9a', '#3ac0ff', '#fff'], icon: { fs: '*' },
      frame: ['rgba(10,6,40,.82)', 'rgba(30,4,46,.86)'], rim: ['#fff3c0', '#c9820f', '#fff3c0'], dust: '#ffe9a0', max: '25,000×', bg: 'radial-gradient(circle at 50% 30%, #ffd8a0, transparent 55%), linear-gradient(160deg, #4a2ab0, #06041a)', card: ['i', 'o4', 'g'],
      pay: ['i', 'h', 'g', 'f', 'e', 'd', 'c', 'b', 'a'], head: ['8+', '10+', '12+'], extra: ['o2', '*']
    }
  });
  const VOL = { dragon: 3, temple: 3, frost: 3, carnival: 3 };
  const KEY = { '*': 'bonus', W: 'wild', B: 'book', V: 'vs', D: 'duel', H: 'heist', O: 'coin', F: 'fish', M: 'man' };
  P.table = id => {
    const D = DEF[id], T = MM.REELS[id];
    if (D.rows) return `<div class="mx-pt" style="--n:2"><div class="mx-ph"><span></span><span>${t('mx.hits')}</span><span>${t('mx.pays')}</span></div>${D.rows(T).map(([k, v]) => `<div class="mx-pr">${A.img(id, k)}${v.map(z => `<span class="num">${z}</span>`).join('')}</div>`).join('')}</div>`;
    return `<div class="mx-pt" style="--n:${D.head.length}"><div class="mx-ph"><span></span>${D.head.map(h => `<span>${h}</span>`).join('')}</div>${D.pay.map(k => { const L = T.pay[k].map(q => q * (Array.isArray(T.k) ? T.k[0] : T.k || 1)), v = D.pick ? D.pick.map(i => L[i]) : L.length < D.head.length ? [null, ...L] : L; return `<div class="mx-pr">${A.img(id, k)}${v.map(z => `<span class="num">${z ? num(z) : '-'}</span>`).join('')}</div>`; }).join('')}</div>`;
  };
  P.paytable = id => `<p class="mut" style="margin-top:0">${t(`mx.${id}.how`)}</p><div class="mx-ex">${DEF[id].extra.map(k => `<div>${A.img(id, k)}<span>${t(`mx.${id}.x.${(DEF[id].keys && DEF[id].keys[k]) || KEY[k] || k}`)}</span></div>`).join('')}</div>${P.table(id)}<p class="mut">${t('mx.rtp', { x: DEF[id].max })}</p>`;
  P.DEF = DEF;
  Object.entries(DEF).forEach(([id, D]) => MV.register({
    id, reel: true, icon: 'slots', col: D.col, edge: '4%', max: D.max, vol: D.vol || MM.REELS[id].vol || VOL[id] || 4, bg: D.bg,
    art: () => `<div class="mx-art">${D.card.map((k, i) => A.img(id, k, 'a' + i)).join('')}</div>`,
    payouts: () => P.table(id),
    mount: o => MV.Machine(id, D, o)
  }));
  return P;
})();
