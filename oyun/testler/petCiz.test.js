// Evcil hayvan kareleri (Görev 3): kodla piksel boyama, palet değişince kareler aynı kalır.
import { test, expect } from 'vitest';
import { PET_KARELERI, PALETLER, kareSec, kareBoya } from '../src/pet/petCiz.js';
import { PET_BOY } from '../src/pet/petKurallari.js';

const boyama = (tur, renk, hal, i) => {
  const m = new Map();
  kareBoya(tur, renk, hal, i, (r, x, y, w = 1, h = 1) => { for (let a = 0; a < w; a += 1) for (let b = 0; b < h; b += 1) m.set(`${x + a},${y + b}`, r); });
  return m;
};

test('kedinin hâllerinin kare sayısı tasarımdaki gibi: dolaş 4, otur 2, uyu 2, ye 2', () => {
  const k = PET_KARELERI.kedi;
  expect({ dolas: k.dolas.length, otur: k.otur.length, uyu: k.uyu.length, ye: k.ye.length }).toEqual({ dolas: 4, otur: 2, uyu: 2, ye: 2 });
});

test('kareler türün boyunda, kutu dışına boyamaz, ayakları alt satırda', () => {
  const { w, h } = PET_BOY.kedi;
  for (const hal of Object.keys(PET_KARELERI.kedi)) {
    PET_KARELERI.kedi[hal].forEach((_, i) => {
      const b = boyama('kedi', 'tekir', hal, i);
      for (const k of b.keys()) {
        const [x, y] = k.split(',').map(Number);
        expect(x >= 0 && x < w && y >= 0 && y < h, `${hal}/${i} ${k}`).toBe(true);
      }
      expect([...b.keys()].some((k) => k.endsWith(`,${h - 1}`)), `${hal}/${i} alt satır`).toBe(true);
    });
  }
});

test('bir hâlin kareleri birbirinden farklı (hareket görünür)', () => {
  for (const hal of Object.keys(PET_KARELERI.kedi)) {
    const ilk = JSON.stringify([...boyama('kedi', 'tekir', hal, 0)]);
    expect(JSON.stringify([...boyama('kedi', 'tekir', hal, 1)]), hal).not.toBe(ilk);
  }
});

test('kare seçimi: yürürken her karede, otururken ve uyurken yavaş değişir', () => {
  expect([0, 1, 2, 3, 4].map((k) => kareSec('kedi', 'dolas', k))).toEqual([0, 1, 2, 3, 0]);
  expect(kareSec('kedi', 'otur', 1)).toBe(0);
  expect(kareSec('kedi', 'uyu', 1)).toBe(0);
  expect(new Set([...Array(20).keys()].map((k) => kareSec('kedi', 'uyu', k))).size).toBe(2);
});

test('tekir paleti: koyu dış çizgi ve tekir çizgileri var', () => {
  expect(PALETLER.kedi.tekir).toMatchObject({ kenar: 0x1b1020 });
  const renkler = new Set(boyama('kedi', 'tekir', 'dolas', 0).values());
  expect(renkler.has(0x1b1020)).toBe(true);
  expect(renkler.has(PALETLER.kedi.tekir.cizgi)).toBe(true);
});

test('sevil: 2 kare (mutlu gözler)', () => {
  expect(PET_KARELERI.kedi.sevil.length).toBe(2);
});

test('oyala: 2 kare (pervazda patiyle uzanır)', () => {
  expect(PET_KARELERI.kedi.oyala.length).toBe(2);
});

test('6 kedi rengi: hepsinin paleti var, birbirinden farklı, kareler aynı biçimde (yalnız renk değişir)', () => {
  const renkler = ['tekir', 'sarman', 'kara', 'beyaz', 'ucrenkli', 'smokin'];
  expect(Object.keys(PALETLER.kedi)).toEqual(renkler);
  const anahtar = ['kenar', 'orta', 'koyu', 'acik', 'cizgi', 'goz', 'burun'];
  for (const r of renkler) expect(Object.keys(PALETLER.kedi[r]).sort(), r).toEqual([...anahtar].sort());
  expect(new Set(renkler.map((r) => JSON.stringify(PALETLER.kedi[r]))).size).toBe(6);
  const bicim = (r) => [...boyama('kedi', r, 'otur', 0).keys()].sort().join(' ');
  for (const r of renkler) expect(bicim(r), r).toBe(bicim('tekir'));
});

test('kara kedi dış çizgiden ayrılır (gövde çizgi renginden açık)', () => {
  const parlak = (c) => ((c >> 16) & 255) + ((c >> 8) & 255) + (c & 255);
  expect(parlak(PALETLER.kedi.kara.orta) - parlak(PALETLER.kedi.kara.kenar)).toBeGreaterThan(40);
});

// Görev 9: köpek
import { HAZIR_TURLER } from '../src/pet/petKurallari.js';
const HALLER = { dolas: 4, otur: 2, uyu: 2, ye: 2, sevil: 2, oyala: 2 };

test('köpek sahiplenilebilir; kare sayıları kediyle aynı, kutuda, ayak alt satırda, kareler farklı', () => {
  expect(HAZIR_TURLER).toContain('kopek');
  const { w, h } = PET_BOY.kopek;
  for (const [hal, n] of Object.entries(HALLER)) {
    expect(PET_KARELERI.kopek[hal].length, hal).toBe(n);
    for (let i = 0; i < n; i += 1) {
      const b = boyama('kopek', 'sari', hal, i);
      for (const k of b.keys()) { const [x, y] = k.split(',').map(Number); expect(x >= 0 && x < w && y >= 0 && y < h, `${hal}/${i} ${k}`).toBe(true); }
      expect([...b.keys()].some((k) => k.endsWith(`,${h - 1}`)), `${hal}/${i} alt satır`).toBe(true);
    }
    expect(JSON.stringify([...boyama('kopek', 'sari', hal, 1)]), hal).not.toBe(JSON.stringify([...boyama('kopek', 'sari', hal, 0)]));
  }
});

test('köpeğin 4 rengi farklı, kareler aynı biçimde; köpek kediden farklı görünür', () => {
  const renkler = ['sari', 'kahvebeyaz', 'benekli', 'gri'];
  expect(Object.keys(PALETLER.kopek)).toEqual(renkler);
  expect(new Set(renkler.map((r) => JSON.stringify(PALETLER.kopek[r]))).size).toBe(4);
  const bicim = (r) => [...boyama('kopek', r, 'otur', 0).keys()].sort().join(' ');
  for (const r of renkler) expect(bicim(r), r).toBe(bicim('sari'));
  expect(bicim('sari')).not.toBe([...boyama('kedi', 'tekir', 'otur', 0).keys()].sort().join(' '));
});

// Görev 10: kurbağa (zıplar; dolaş = çömel + havada)
const KURBAGA_HALLER = { dolas: 2, otur: 2, uyu: 2, ye: 2, sevil: 2, oyala: 2 };

test('kurbağa sahiplenilebilir; 18×13 kutuda, ayak alt satırda, her hâlin kareleri farklı', () => {
  expect(HAZIR_TURLER).toEqual(['kedi', 'kopek', 'kurbaga']);
  const { w, h } = PET_BOY.kurbaga;
  expect({ w, h }).toEqual({ w: 18, h: 13 });
  for (const [hal, n] of Object.entries(KURBAGA_HALLER)) {
    expect(PET_KARELERI.kurbaga[hal].length, hal).toBe(n);
    for (let i = 0; i < n; i += 1) {
      const b = boyama('kurbaga', 'yesil', hal, i);
      for (const k of b.keys()) { const [x, y] = k.split(',').map(Number); expect(x >= 0 && x < w && y >= 0 && y < h, `${hal}/${i} ${k}`).toBe(true); }
      expect([...b.keys()].some((k) => k.endsWith(`,${h - 1}`)), `${hal}/${i} alt satır`).toBe(true);
    }
    expect(JSON.stringify([...boyama('kurbaga', 'yesil', hal, 1)]), hal).not.toBe(JSON.stringify([...boyama('kurbaga', 'yesil', hal, 0)]));
  }
});

test('kurbağa dolaşırken kare yüksekliğe göre: yerde çömel (0), havada sıçrayış (1)', () => {
  expect(kareSec('kurbaga', 'dolas', 3, { yuk: 0 })).toBe(0);
  expect(kareSec('kurbaga', 'dolas', 0, { yuk: 2 })).toBe(1);
  expect(kareSec('kedi', 'dolas', 2, { yuk: 0 })).toBe(2); // kedi etkilenmez
});

test('kurbağanın 4 rengi farklı; kristal ve ateşte parıltı pikseli var, yeşil ve mavide yok', () => {
  const renkler = ['yesil', 'mavi', 'kristal', 'ates'];
  expect(Object.keys(PALETLER.kurbaga)).toEqual(renkler);
  expect(new Set(renkler.map((r) => JSON.stringify(PALETLER.kurbaga[r]))).size).toBe(4);
  const renkleri = (r) => new Set(boyama('kurbaga', r, 'otur', 0).values());
  for (const r of ['kristal', 'ates']) {
    expect(PALETLER.kurbaga[r].parilti, r).toBeDefined();
    expect(renkleri(r).has(PALETLER.kurbaga[r].parilti), r).toBe(true);
  }
  for (const r of ['yesil', 'mavi']) expect(PALETLER.kurbaga[r].parilti, r).toBeUndefined();
});
