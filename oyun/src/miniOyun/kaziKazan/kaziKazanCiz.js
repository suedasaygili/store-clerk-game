// Kazı kazan çizimleri, piksel sanat: parşömen, gümüş toz ve 6 sembol (16 × 16 sanat pikseli, ekranda 5 kat).
import { KAZI, kutuKutusu } from './kaziKazanKurallari.js';

export const SEMBOL_OLCEK = 5;
const R = {
  k: 0x2a1a10, w: 0xffffff,
  s: 0x8a8aa0, S: 0xb8b8d0, d: 0x5a5a70, p: 0xb060f0,
  c: 0x60c8f0, C: 0xc0f4ff, b: 0x2a78c0,
  y: 0xe8a830, Y: 0xffd860, o: 0xb87818,
  r: 0xc83858, R: 0xf080a0, g: 0xc8e4e4, n: 0x8a5a30,
  m: 0xd8d8ec, M: 0xffffff, a: 0x9a9ac0,
};

export const SEMBOL_CIZIMLERI = {
  run: [
    '................', '....kkkkkkkk....', '...kSSSSSSSSk...', '..kSssssssssdk..',
    '.kSsssspsssssdk.', '.kSsssspppsssdk.', '.kSsssspsspssdk.', '.kSsssspsssssdk.',
    '.kSsssspppsssdk.', '.kSsssspsspssdk.', '.kSsssspsssssdk.', '.kSsssspsssssdk.',
    '..ksssssssssdk..', '...kddddddddk...', '....kkkkkkkk....', '................',
  ],
  kristal: [
    '................', '.......kk.......', '......kCCk......', '.....kCcCbk.....',
    '....kCCccbbk....', '...kCCcccbbbk...', '..kCCccccbbbbk..', '.kCCcccccbbbbbk.',
    '.kCcccccbbbbbbk.', '..kcccccbbbbbk..', '...kcccbbbbbk...', '....kccbbbbk....',
    '.....kcbbbk.....', '......kbbk......', '.......kk.......', '................',
  ],
  sikke: [
    '................', '.....kkkkkk.....', '...kkYYYYYYkk...', '..kYYyyyyyyyok..',
    '.kYyyyoooooyyok.', '.kYyyoyyyyyoyok.', '.kYyyoyYYyyoyok.', '.kYyyoyYyyyoyok.',
    '.kYyyoyyyyyoyok.', '.kYyyoyyyyyoyok.', '.kYyyyoooooyyok.', '..kyyyyyyyyyok..',
    '...kkooooookk...', '.....kkkkkk.....', '................', '................',
  ],
  iksir: [
    '................', '......kkkk......', '......knnk......', '......knnk......',
    '.....kkkkkk.....', '......kggk......', '......kggk......', '....kkgggwkk....',
    '...kgggggggwk...', '..kRRRRRRRRRgk..', '..kRRrrrrrrRRk..', '..krrrrrrrrrrk..',
    '..krrRrrrrrrrk..', '...krrrrrrrrk...', '....kkkkkkkk....', '................',
  ],
  yildiz: [
    '................', '.......kk.......', '......kYYk......', '......kYyk......',
    '.....kYyyyk.....', '.kkkkkYyyyokkkk.', '..kYYyyyyyyyok..', '...kYyyyyyyok...',
    '....kyyyyyok....', '....kyyyyyyk....', '...kyyokkoyyk...', '..kyok....kyok..',
    '..kkk......kkk..', '................', '................', '................',
  ],
  ay: [
    '................', '.....kkkk.......', '...kkMMmk.......', '..kMMmmk........',
    '.kMmmmk.........', '.kMmmk..........', 'kMmmmk..........', 'kMmmmk..........',
    'kMmmmak.........', 'kMmmmmak.....kk.', '.kMmmmmakkkkkak.', '.kmmmmmmmmmmak..',
    '..kammmmmmaak...', '...kkaaaaakk....', '.....kkkkk......', '................',
  ],
};

/** Sembolün dokusu (16 × 16 tuval); sahnede SEMBOL_OLCEK ile büyütülür. */
export function sembolDokusu(sahne, sembol) {
  const anahtar = `kazi-sembol-${sembol}`;
  if (sahne.textures.exists(anahtar)) return anahtar;
  const satirlar = SEMBOL_CIZIMLERI[sembol];
  const t = sahne.textures.createCanvas(anahtar, 16, 16);
  const c = t.context;
  satirlar.forEach((s, y) => [...s].forEach((h, x) => {
    if (R[h] === undefined) return;
    c.fillStyle = `#${R[h].toString(16).padStart(6, '0')}`;
    c.fillRect(x, y, 1, 1);
  }));
  t.refresh();
  return anahtar;
}

/** Parşömen: kutuların arkasında krem kâğıt, üstte ve altta kıvrılmış rulo, kutu çukurları. alan: ekrandaki çalışma alanı. */
export function parsomeniCiz(sahne, alan) {
  const g = sahne.add.graphics();
  const ilk = kutuKutusu(0); const son = kutuKutusu(8);
  const p = { x: alan.x + ilk.x - 36, y: alan.y + ilk.y - 28, w: son.x + son.w - ilk.x + 72, h: son.y + son.h - ilk.y + 56 };
  g.fillStyle(0x1a1424).fillRect(alan.x, alan.y, alan.w, alan.h);
  g.fillStyle(0x3a2418).fillRect(p.x + 8, p.y + 8, p.w, p.h); // gölge
  g.fillStyle(0xe8d8a8).fillRect(p.x, p.y, p.w, p.h);
  g.fillStyle(0xd4c08a).fillRect(p.x, p.y, 8, p.h).fillRect(p.x + p.w - 8, p.y, 8, p.h);
  for (let y = 0; y < p.h; y += 8) for (let x = 0; x < p.w; x += 8) if (((x * 7 + y * 13) / 8) % 23 === 0) g.fillStyle(0xd8c48e).fillRect(p.x + x, p.y + y, 4, 4);
  // rulolar
  for (const ry of [p.y - 16, p.y + p.h - 8]) {
    g.fillStyle(0x8a6a3a).fillRect(p.x - 12, ry, p.w + 24, 24);
    g.fillStyle(0xc8a870).fillRect(p.x - 12, ry + 4, p.w + 24, 8);
    g.fillStyle(0x5a3a1a).fillRect(p.x - 20, ry - 4, 8, 32).fillRect(p.x + p.w + 12, ry - 4, 8, 32);
  }
  // kutu çukurları
  for (let i = 0; i < 9; i++) {
    const k = kutuKutusu(i);
    g.fillStyle(0x8a6a3a).fillRect(alan.x + k.x - 4, alan.y + k.y - 4, k.w + 8, k.h + 8);
    g.fillStyle(0xf4ead0).fillRect(alan.x + k.x, alan.y + k.y, k.w, k.h);
  }
  return p;
}

const TOZ = [0xa8a8b8, 0xb8b8c8, 0x9898ac, 0xc4c4d4];

/** Tozlu alt hücreleri boyar (açılmış kutularda toz kalmaz). g her çizimde temizlenir. */
export function tozuCiz(g, kart, alan, acikMi) {
  g.clear();
  const boy = KAZI.hucre / KAZI.alt;
  kart.ortu.forEach((ortu, i) => {
    if (acikMi(kart, i)) return;
    const k = kutuKutusu(i);
    ortu.forEach((tozlu, j) => {
      if (!tozlu) return;
      const sx = j % KAZI.alt; const sy = Math.floor(j / KAZI.alt);
      const x = alan.x + k.x + sx * boy; const y = alan.y + k.y + sy * boy;
      g.fillStyle(TOZ[(sx * 3 + sy * 5 + i) % TOZ.length]).fillRect(x, y, boy, boy);
      if ((sx + sy + i) % 3 === 0) g.fillStyle(0xe8e8f4).fillRect(x + 8, y + 4, 4, 4); // parıltı
    });
  });
}
