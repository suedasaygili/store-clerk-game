import { describe, test, expect } from 'vitest';
import { PALET, RENK_NO, bayer, pikselCizgisi, kureyiBoya } from '../src/aletler/incele/pikselSanat.js';

const R = 41; // ekranda 164 px / 4
const boyut = 2 * R + 3;
const al = (dizi, x, y) => dizi[y * boyut + x];
const merkez = R + 1;

describe('pikselCizgisi', () => {
  test('iki ucu da içerir', () => {
    const c = pikselCizgisi({ x: 0, y: 0 }, { x: 5, y: 2 });
    expect(c[0]).toEqual({ x: 0, y: 0 });
    expect(c.at(-1)).toEqual({ x: 5, y: 2 });
  });

  test('kesintisiz: ardışık pikseller birbirine değer', () => {
    const c = pikselCizgisi({ x: 3, y: 9 }, { x: -4, y: 1 });
    for (let i = 1; i < c.length; i++) {
      expect(Math.abs(c[i].x - c[i - 1].x)).toBeLessThanOrEqual(1);
      expect(Math.abs(c[i].y - c[i - 1].y)).toBeLessThanOrEqual(1);
    }
  });

  test('tek nokta', () => {
    expect(pikselCizgisi({ x: 2, y: 2 }, { x: 2, y: 2 })).toEqual([{ x: 2, y: 2 }]);
  });
});

describe('bayer', () => {
  test('0 ile 1 arasında ve 4×4 tekrar eder', () => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      expect(bayer(x, y)).toBeGreaterThanOrEqual(0);
      expect(bayer(x, y)).toBeLessThan(1);
      expect(bayer(x + 4, y + 4)).toBe(bayer(x, y));
    }
  });
});

describe('kureyiBoya', () => {
  const on = kureyiBoya(R, 0);

  test('boyut (2R+3)², kürenin dışı saydam (0)', () => {
    expect(on).toHaveLength(boyut * boyut);
    expect(al(on, 0, 0)).toBe(0);
    expect(al(on, boyut - 1, boyut - 1)).toBe(0);
  });

  test('en dış halka kontur renginde', () => {
    expect(al(on, merkez, merkez - R)).toBe(RENK_NO.kontur);
    expect(al(on, merkez - R, merkez)).toBe(RENK_NO.kontur);
  });

  test('ışık sol üstten: sol üst taraf sağ alttan daha açık', () => {
    const parlaklik = (i) => { const [r, g, b] = PALET[i]; return r + g + b; };
    const solUst = al(on, merkez - 18, merkez - 18);
    const sagAlt = al(on, merkez + 18, merkez + 18);
    expect(parlaklik(solUst)).toBeGreaterThan(parlaklik(sagAlt));
  });

  test('parlama ışığa bağlı, küre dönünce yerinde kalır', () => {
    const doksan = kureyiBoya(R, 90);
    const parlamaNo = RENK_NO.parlama;
    const parlamaPikselleri = (d) => [...d.keys()].filter((i) => d[i] === parlamaNo);
    expect(parlamaPikselleri(on).length).toBeGreaterThan(0);
    expect(parlamaPikselleri(doksan)).toEqual(parlamaPikselleri(on));
  });

  test('içteki sis küreyle döner: başka açıda görüntü değişir', () => {
    const doksan = kureyiBoya(R, 90);
    const farkli = [...on.keys()].filter((i) => on[i] !== doksan[i]).length;
    expect(farkli).toBeGreaterThan(50);
  });

  test('aynı açı her seferinde aynı görüntü (rastgelelik yok)', () => {
    expect(kureyiBoya(R, 37)).toEqual(kureyiBoya(R, 37));
  });

  test('piksel sanat disiplini: kürede en fazla 16 renk', () => {
    const renkler = new Set([0, 45, 90, 180, 270].flatMap((a) => [...kureyiBoya(R, a)]));
    renkler.delete(0);
    expect(renkler.size).toBeLessThanOrEqual(16);
    // Palet eşyalar arasında ortak (küre + iksir şişesi); kural her çizimin kendi renk sayısı için
    const sise = new Set([0, 90, 180].flatMap((a) => [...kureyiBoya(R, a, { sise: { seviye: 0.5 } })]));
    sise.delete(0);
    expect(sise.size).toBeLessThanOrEqual(16);
  });
});
