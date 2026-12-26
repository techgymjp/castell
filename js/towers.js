// 祭りの塔。下の段から順に、1段に立つ人を並べる（1段1〜4人）。
// n: ふつう / f: 漁師（揺れない） / r: 新人（早く震える） / b: パン屋（くしゃみ） / t: 双子（片方が震えると、もう片方も）
const make = (s, more) => { const who = s.split(' ').map(x => [...x]); return { levels: who.length, width: who[0].length, who, ...more }; };
export const TOWERS = [
  make('nnn nfr rnf fnr'),
  make('nnf nbn rnf nfr'),
  make('nn nf rn fr nf'),                       // 2人組で5段：細くて、よく揺れる
  make('nnn tfn rnt nfr fnn'),
  make('nnnf nrfn bnnr rnfn nfrb fnrn'),        // 4人組で6段：太いが、長い
  make('n f r f n'),                              // 1人ずつの柱：逃げ場がない
  make('fnn nbt ftn nrf fnr nfr', { pot: true, water: true }), // つぼ割り
];

// 今日の塔：日付だけで決まるので、同じ日は全員が同じ塔になる
export function dailyTower(y, m, d) {
  let s = ((y * 372 + m * 31 + d) * 48271) % 2147483647; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
  const width = [2, 3, 3, 4][rnd() * 4 | 0], levels = width === 2 ? 4 + (rnd() * 2 | 0) : 4 + (rnd() * 3 | 0), who = [];
  let bakers = 0, twins = rnd() < .5 && width > 2 ? 2 : 0;
  for (let t = 0; t < levels; t++) {
    const row = Array(width).fill('n'), at = rnd() * width | 0; if (rnd() < .6) row[at] = 'f';
    if (t && rnd() < .75) row[(at + 1) % width] = 'r'; if (t && bakers < 1 && rnd() < .3) { row[(at + width - 1) % width] = 'b'; bakers++; }
    who.push(row);
  }
  if (twins) { who[1][who[1].indexOf('n') < 0 ? 0 : who[1].indexOf('n')] = 't'; const r = who[levels - 1], i = r.indexOf('n'); r[i < 0 ? 0 : i] = 't'; }
  return { levels, width, who, pot: rnd() < .35, water: rnd() < .35 };
}

// 仲間集め：塔を完成させるたびに、この順で1人ずつ加わる
export const MATES = ['base', 'fish', 'baker', 'twins'], MATE_MAX = 16;
export const mateCount = n => Object.fromEntries(MATES.map((k, i) => [k, Math.max(0, Math.floor((Math.min(n, MATE_MAX) + 3 - i) / 4))]));

// どこまでも：登るほど上に伸びる塔。並びはいつも同じで、仲間が増えると支える人が良くなる
export function endlessTower(mates = 0) {
  const m = mateCount(mates); let s = 90210; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return {
    endless: true, levels: Infinity, width: 3, who: [], water: true, waterFrom: 12, steady: m.base, bread: m.baker,
    restart() { s = 90210; this.who.length = 0; },
    row() {
      const t = this.who.length, r = Array.from({ length: 7 }, rnd), at = r[0] * 3 | 0, out = ['n', 'n', 'n']; if (t < 2) return out;
      if (r[1] < .2 + .1 * m.fish) out[at] = 'f';
      if (r[2] < Math.min(.85, .45 + t * .02)) out[(at + 1) % 3] = r[4] < .2 * m.twins ? 't' : 'r';
      if (t > 7 && r[3] < Math.min(.6, t * .025)) out[(at + 2) % 3] = r[5] < .2 * m.twins ? 't' : 'r';
      if (t % 9 === 6) out[(at + 2) % 3] = 'b'; return out;
    },
  };
}
