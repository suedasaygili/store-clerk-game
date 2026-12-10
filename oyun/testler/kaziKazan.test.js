// Mini oyun 2: Kazı kazan parşömen (2026-12-09).
import { test, expect } from 'vitest';
import { KAZI, SEMBOLLER, yeniKart, kutuKutusu, kazi, acikMi, acikOrani, hepsiniAc, kartBittiMi, kartSonucu, ucluVarMi } from '../src/miniOyun/kaziKazan/kaziKazanKurallari.js';

const sayac = (s) => s.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {});
const tohum = (n) => { let x = n; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };

test('6 sembol, 3 × 3 kutu; kutular çalışma alanında, çakışmıyor', () => {
  expect(SEMBOLLER).toEqual(['run', 'kristal', 'sikke', 'iksir', 'yildiz', 'ay']);
  const kutular = Array.from({ length: 9 }, (_, i) => kutuKutusu(i));
  for (const k of kutular) { expect(k.x).toBeGreaterThan(0); expect(k.x + k.w).toBeLessThan(800); expect(k.y + k.h).toBeLessThan(560); }
  expect(kutular[1].x).toBeGreaterThanOrEqual(kutular[0].x + kutular[0].w);
});

test('kazandıran kart tam bir üçlü taşır; kazandırmayan kartta her sembol en çok iki', () => {
  let kazandiran = 0;
  for (let n = 1; n <= 60; n++) {
    const k = yeniKart(tohum(n));
    expect(k.semboller.length).toBe(9);
    const say = Object.values(sayac(k.semboller));
    if (ucluVarMi(k)) { kazandiran++; expect(say.filter((v) => v === 3).length).toBe(1); expect(Math.max(...say)).toBe(3); } else expect(Math.max(...say)).toBeLessThanOrEqual(2);
  }
  expect(kazandiran).toBeGreaterThan(8); // ~üçte biri
  expect(kazandiran).toBeLessThan(35);
});

test('kazımak: kutunun üstünden geçen sürüş tozu siler; %70 olunca kutu açılır', () => {
  const k0 = yeniKart(tohum(3));
  const kk = kutuKutusu(0);
  expect(acikOrani(k0, 0)).toBe(0);
  let k = kazi(k0, { x: kk.x - 10, y: kk.y + kk.h / 2 }, { x: kk.x + kk.w + 10, y: kk.y + kk.h / 2 });
  expect(acikOrani(k, 0)).toBeGreaterThan(0);
  expect(acikMi(k, 0)).toBe(false);
  for (let y = kk.y; y <= kk.y + kk.h; y += KAZI.yaricap) k = kazi(k, { x: kk.x - 10, y }, { x: kk.x + kk.w + 10, y });
  expect(acikMi(k, 0)).toBe(true);
  expect(acikOrani(k, 1)).toBe(0); // komşu kutuya dokunmadı
  expect(k0.ortu[0].every((v) => v)).toBe(true); // girdi değişmez
});

test('hepsini aç: kart biter; sonuç üçlüye göre', () => {
  const kazan = { semboller: ['ay', 'ay', 'ay', 'run', 'run', 'sikke', 'sikke', 'iksir', 'yildiz'], ortu: Array.from({ length: 9 }, () => Array(KAZI.alt * KAZI.alt).fill(true)) };
  expect(kartBittiMi(kazan)).toBe(false);
  expect(kartSonucu(kazan)).toBeNull();
  const acik = hepsiniAc(kazan);
  expect(kartBittiMi(acik)).toBe(true);
  expect(kartSonucu(acik)).toBe('kazandi');
  const bos = hepsiniAc({ ...kazan, semboller: ['ay', 'ay', 'run', 'run', 'sikke', 'sikke', 'iksir', 'yildiz', 'kristal'] });
  expect(kartSonucu(bos)).toBe('kaybetti');
});
