// Kristal hafıza çizimleri, piksel sanat (4 px): kartın sırtı (mor, ortada altın elmas) ve yüzü (krem, renkli kristal).
export const KART_PIKSEL = 4; // kart 28 × 35 sanat pikseli = 112 × 140
const KW = 28; const KH = 35;

export const KRISTAL_RENK = {
  mor: { a: 0xe0c0ff, o: 0xa060e0, k: 0x5a2a90 },
  mavi: { a: 0xc0f4ff, o: 0x60c8f0, k: 0x2a78c0 },
  yesil: { a: 0xc8ffc8, o: 0x50c870, k: 0x1a7a3a },
  kirmizi: { a: 0xffc0c0, o: 0xe04848, k: 0x8a1a2a },
  altin: { a: 0xfff4b0, o: 0xe8b030, k: 0x9a6010 },
  pembe: { a: 0xffd8f0, o: 0xf080c0, k: 0xa03a7a },
};

// 16 × 16 kristal: a açık yüz, o orta, k koyu yüz, x kontur
const KRISTAL = [
  '................', '.......xx.......', '......xaax......', '.....xaaokx.....',
  '....xaaookkx....', '...xaaaookkkx...', '..xaaaaookkkkx..', '.xaaaaaookkkkkx.',
  '.xoooooookkkkkx.', '..xooooookkkkx..', '...xoooookkkx...', '....xooookkx....',
  '.....xoookx.....', '......xokx......', '.......xx.......', '................',
];

const hex = (r) => `#${r.toString(16).padStart(6, '0')}`;

function tuval(sahne, anahtar) {
  const t = sahne.textures.createCanvas(anahtar, KW, KH);
  const c = t.context;
  return { t, n: (renk, x, y, w = 1, h = 1) => { c.fillStyle = hex(renk); c.fillRect(x, y, w, h); } };
}

/** Kartın sırtı. */
export function sirtDokusu(sahne) {
  const anahtar = 'hafiza-sirt';
  if (sahne.textures.exists(anahtar)) return anahtar;
  const { t, n } = tuval(sahne, anahtar);
  n(0x120a20, 0, 0, KW, KH);
  n(0x3a2458, 1, 1, KW - 2, KH - 2);
  n(0x6a48a0, 3, 3, KW - 6, 1); n(0x6a48a0, 3, KH - 4, KW - 6, 1); n(0x6a48a0, 3, 3, 1, KH - 6); n(0x6a48a0, KW - 4, 3, 1, KH - 6);
  for (let y = 5; y < KH - 5; y += 3) for (let x = 5 + (y % 2); x < KW - 5; x += 3) n(0x4a3070, x, y);
  // ortada altın elmas
  const ox = 14; const oy = 17;
  for (let d = 0; d < 5; d++) { n(0xe8b030, ox - d, oy - 4 + d, 2 * d, 1); n(0xe8b030, ox - d, oy + 4 - d, 2 * d, 1); }
  n(0xfff4b0, ox - 1, oy - 2, 1, 2);
  t.refresh();
  return anahtar;
}

/** Kartın yüzü: krem zemin, ahşap kenar, ortada renkli kristal. */
export function yuzDokusu(sahne, renk) {
  const anahtar = `hafiza-yuz-${renk}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const { t, n } = tuval(sahne, anahtar);
  const R = { ...KRISTAL_RENK[renk], x: 0x2a1a10 };
  n(0x5a3a1a, 0, 0, KW, KH);
  n(0xf4ead0, 1, 1, KW - 2, KH - 2);
  n(0xe0d0a8, 1, KH - 3, KW - 2, 2);
  KRISTAL.forEach((s, y) => [...s].forEach((h, x) => { if (R[h] !== undefined) n(R[h], x + 6, y + 9); }));
  n(0xffffff, 12, 12); // parıltı
  t.refresh();
  return anahtar;
}
