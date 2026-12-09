// Alet yükseltmelerinin Katalog kart resimleri (piksel sanat, kodla). Süs çizimleriyle aynı sözleşme:
// { w, h, ciz(px) }, px(renk, x, y, w = 1, h = 1). Her satır bir dizgi; '.' boş, harf → RENK.
const RENK = {
  k: 0x1c1410, // kontur
  a: 0xffe27a, A: 0xe8b830, o: 0xa87818, // altın: açık, orta, koyu
  s: 0x3a2a5a, // kalem sapı
  u: 0xcfd8e0, // kalem ucu (gümüş)
  y: 0xf4d050, Y: 0xe8c040, d: 0xb8902a, // sünger
  p: 0xf2e6ff, P: 0xd8c4f4, m: 0xa890cc, // ipek bez: açık, orta, gölge
  w: 0xffffff, // parıltı
  r: 0xd84860, R: 0x9a2a40, // kurdele: açık, koyu
  b: 0x5aa8c8, B: 0x3a7a9a, // paket kâğıdı: açık, koyu
};

const satirlardan = (satirlar) => ({
  w: Math.max(...satirlar.map((s) => s.length)),
  h: satirlar.length,
  ciz: (px) => satirlar.forEach((s, y) => [...s].forEach((c, x) => { if (RENK[c] !== undefined) px(RENK[c], x, y); })),
});

// Altın rün kalemi: çapraz duran kalem, altın gövde, gümüş uç, yanında parıltı
const ALTIN_KALEM = [
  '..............w.....',
  '.............www....',
  '..............w..kk.',
  '................kaak',
  '...............kaAok',
  '..............kaAok.',
  '.............kaAok..',
  '............kaAok...',
  '...........kaAok....',
  '..........kaAok.....',
  '.........kssok......',
  '........kssok.......',
  '.......kssok........',
  '......kuuk..........',
  '.....kuuk...........',
  '.....kuk............',
  '....kkk.............',
  '....k...............',
];

// Büyük sünger: geniş, delikli sarı blok
const BUYUK_SUNGER = [
  '.kkkkkkkkkkkkkkkkkk.',
  'kyyyyyyyyyyyyyyyyyyk',
  'kyYYdYYYYYYdYYYYYYYk',
  'kyYYYYYYdYYYYYYdYYYk',
  'kyYdYYYYYYYYYdYYYYYk',
  'kyYYYYYdYYYYYYYYYdYk',
  'kyYYYYYYYYYdYYYYYYYk',
  'kyYYdYYYYYYYYYYdYYYk',
  'kyYYYYYYdYYYYYYYYYYk',
  'kdYYYYYYYYYYYdYYYYdk',
  'kddddddddddddddddddk',
  '.kkkkkkkkkkkkkkkkkk.',
];

// İpek bez: katlanmış yumuşak kumaş, açık lavanta, parlak kıvrım
const IPEK_BEZ = [
  '....kkkkkkkkkkk.....',
  '...kppppppppppPk....',
  '..kppwwppppppPPPk...',
  '..kpppppppppPPPPk...',
  '.kkkkkkkkkkkkkkPPk..',
  '.kpppppppppppppkPk..',
  'kpwwppppppppppppkk..',
  'kppppppppppppPPPPk..',
  'kPPPPPPPPPPPPPPPPk..',
  'kmmmmmmmmmmmmmmmmk..',
  '.kkkkkkkkkkkkkkkk...',
];

// Hediye paketi (yeni alet): mavi kutu, kırmızı kurdele, üstte fiyonk
const HEDIYE_PAKETI = [
  '.....kk....kk.......',
  '....krRk..kRrk......',
  '....krrRkkRrrk......',
  '.....kRrrrrRk.......',
  '..kkkkkkrrkkkkkkk...',
  '..kbbbbbrRbbbbbbk...',
  '..kbbbbbrRbbbbbbk...',
  '..krrrrrrRrrrrrrk...',
  '..kRRRRRRRRRRRRRk...',
  '..kbBbbbrRbbbbBbk...',
  '..kbbbbbrRbbbbbbk...',
  '..kbbbbbrRbbbbbbk...',
  '..kBBBBBrRBBBBBBk...',
  '..kkkkkkkkkkkkkkk...',
];

export const YUKSELTME_CIZIMLERI = {
  'altin-kalem': satirlardan(ALTIN_KALEM),
  'buyuk-sunger': satirlardan(BUYUK_SUNGER),
  'ipek-bez': satirlardan(IPEK_BEZ),
  'hediye-paketi': satirlardan(HEDIYE_PAKETI),
};
