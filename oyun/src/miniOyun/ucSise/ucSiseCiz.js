// Üç şişe çizimleri, piksel sanat (4 px): yuvarlak cam şişe (boş / parlayan yeşil iksirli) ve üstüne inen kadife başlık.
export const SISE_PIKSEL = 5;
export const SISE = { w: 18, h: 23 }; // ekranda 90 × 115

// x kontur, n mantar, g cam, G cam ışığı, s cam gölgesi, i iksir, I iksir ışığı, o iksir koyu
const SISE_SATIRLARI = [
  '.......xxxx.......', '......xnnnnx......', '......xnnnnx......', '.......xggx.......',
  '.......xGgx.......', '.......xGgx.......', '......xxGgxx......', '.....xgGgggsx.....',
  '....xgGggggggx....', '...xgGgggggggsx...', '..xgGgggggggggsx..', '..xGggggggggggsx..',
  '.xgGiiiiiiiiiiisx.', '.xgIiiiiiiiiiiiox.', '.xgIiiiiiiiiiiiox.', '.xgiiiiiiiiiiiiox.',
  '.xgiiiiiiiiiiiiox.', '.xsiiiiiiiiiiiiox.', '..xsiiiiiiiiiiox..', '..xsiiiiiiiiiiox..',
  '...xsooooooooox...', '....xssssssssx....', '.....xxxxxxxx.....',
];
// k kadife, K kadife ışığı, d koyu kıvrım, a altın püskül
const BASLIK_SATIRLARI = [
  '........aa........', '.......aaaa.......', '........xx........', '.......xKkx.......',
  '......xKkkkx......', '......xKkkkx......', '.....xKkkkkdx.....', '.....xKkkkkdx.....',
  '....xKkkdkkkdx....', '....xKkkdkkkdx....', '...xKkkkdkkkkdx...', '...xKkkkdkkkkdx...',
  '..xKkkkkdkkkkkdx..', '..xKkkkkdkkkkkdx..', '.xKkkkkkdkkkkkkdx.', '.xKkkkkkdkkkkkkdx.',
  'xKkkkkkkdkkkkkkkdx', 'xKkkkkkkdkkkkkkkdx', 'xKkkkkkkdkkkkkkkdx', 'xKkkkkkkdkkkkkkkdx',
  'xddddddddddddddddx', 'xaxaxaxaxaxaxaxaxa', '..................',
];

const BOS = { x: 0x1a1020, n: 0x8a5a30, g: 0x5a6a7a, G: 0xc8e0f0, s: 0x3a4a5a, i: 0x5a6a7a, I: 0x8aa0b0, o: 0x3a4a5a };
const IKSIR = { ...BOS, i: 0x50e070, I: 0xc0ffc0, o: 0x208a40 };
const BASLIK = { x: 0x1a0a14, k: 0x8a2050, K: 0xc84080, d: 0x5a1034, a: 0xe8b030 };

const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

/** tur: 'bos' | 'iksir' | 'ortulu'. */
export function siseDokusu(sahne, tur) {
  const anahtar = `uc-sise-${tur}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const t = sahne.textures.createCanvas(anahtar, SISE.w, SISE.h);
  const c = t.context;
  const ciz = (satirlar, R, dy = 0) => satirlar.forEach((s, y) => [...s].forEach((h, x) => {
    if (R[h] === undefined) return;
    c.fillStyle = hex(R[h]); c.fillRect(x, y + dy, 1, 1);
  }));
  if (tur === 'ortulu') { ciz(SISE_SATIRLARI.slice(20), BOS, 20); ciz(BASLIK_SATIRLARI, BASLIK); } else ciz(SISE_SATIRLARI, tur === 'iksir' ? IKSIR : BOS);
  t.refresh();
  return anahtar;
}

/** Masa: koyu ahşap tezgâh, üstte mum ışığı halkası. */
export function masayiCiz(sahne, alan) {
  const g = sahne.add.graphics();
  g.fillStyle(0x1a1424).fillRect(alan.x, alan.y, alan.w, alan.h);
  g.fillStyle(0x2a1e3a).fillCircle(alan.x + alan.w / 2, alan.y + 250, 300);
  const masaY = alan.y + 400;
  g.fillStyle(0x5a3a1a).fillRect(alan.x + 40, masaY, alan.w - 80, 24);
  g.fillStyle(0x8a5a30).fillRect(alan.x + 40, masaY, alan.w - 80, 6);
  g.fillStyle(0x3a2410).fillRect(alan.x + 40, masaY + 24, alan.w - 80, 60);
  for (let x = alan.x + 60; x < alan.x + alan.w - 60; x += 48) g.fillStyle(0x2a1a0a).fillRect(x, masaY + 30, 4, 48);
  return g;
}
