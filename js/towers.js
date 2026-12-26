// 祭りの5つの塔。下の段から順に、手前・右・左の3人。
// n: ふつう / f: 漁師（揺れない） / r: 新人（早く震える） / b: パン屋（くしゃみ） / t: 双子（片方が震えると、もう片方も）
const T = s => s.split(' ').map(x => [...x]);
export const TOWERS = [
  { levels: 4, who: T('nnn nfr rnf fnr') },
  { levels: 4, who: T('nnf nbn rnf nfr') },
  { levels: 5, who: T('nnn tfn rnt nfr fnn') },
  { levels: 5, who: T('nfn bnr rnf trt nfb') },
  { levels: 6, who: T('fnn nbt rtn nrf bnr nfr') },
];
