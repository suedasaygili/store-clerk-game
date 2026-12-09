// Rün 21 (mini oyun 1): blackjack, kartların yerinde rün taşları.
import { test, expect } from 'vitest';
import { RUN21, yeniTorba, yeniEl, toplam, tasCek, dur, elBittiMi } from '../src/miniOyun/run21/run21Kurallari.js';

const torbali = (oyuncu, ziyaretci, kalan) => ({ torba: kalan, oyuncu, ziyaretci, kapaliAcik: false, sonuc: null });

test('torba: 1-11 arası her değerden iki taş (22), karışık', () => {
  const t = yeniTorba(() => 0.5);
  expect(t.length).toBe(22);
  expect([...t].sort((a, b) => a - b)).toEqual([1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11]);
  expect(RUN21).toEqual({ hedef: 21, ziyaretciDurur: 17 });
});

test('yeni el: oyuncuya iki, ziyaretçiye iki taş; ikincisi kapalı; torbada 18', () => {
  const el = yeniEl(() => 0.3);
  expect(el.oyuncu.length).toBe(2);
  expect(el.ziyaretci.length).toBe(2);
  expect(el.torba.length).toBe(18);
  expect(el.kapaliAcik).toBe(false);
  expect(toplam([3, 9, 4])).toBe(16);
});

test('ilk iki taş 21 ise hemen kazanır (Rün 21!)', () => {
  const el = yeniEl(() => 0, { torba: [10, 5, 11, 6, 2] }); // oyuncu 10+11? dağıtım: oyuncu, ziyaretçi, oyuncu, ziyaretçi
  expect(el.oyuncu).toEqual([10, 11]);
  expect(el.sonuc).toBe('kazandi');
  expect(el.kapaliAcik).toBe(true);
});

test("taş çek: torbadan sıradaki; 21'i geçince taştı, kaybetti", () => {
  let el = torbali([9, 8], [10, 7], [3, 6, 2]);
  el = tasCek(el);
  expect(el.oyuncu).toEqual([9, 8, 3]);
  expect(el.sonuc).toBeNull();
  el = tasCek(el);
  expect(toplam(el.oyuncu)).toBe(26);
  expect(el.sonuc).toBe('kaybetti');
  expect(el.ileti).toBe('Taş taştı: 26');
  expect(elBittiMi(el)).toBe(true);
  expect(tasCek(el)).toBe(el); // bitince bir şey yapmaz
});

test("dur: ziyaretçi 17 olana dek çeker; kim 21'e yakınsa kazanır", () => {
  expect(dur(torbali([10, 9], [10, 7], [5])).sonuc).toBe('kazandi'); // 19 > 17
  const z = dur(torbali([10, 6], [5, 4], [3, 6, 9]));
  expect(z.ziyaretci).toEqual([5, 4, 3, 6]); // 18'de durur
  expect(z.sonuc).toBe('kaybetti');
  expect(dur(torbali([10, 8], [10, 4], [4])).sonuc).toBe('berabere');
  const t = dur(torbali([10, 2], [10, 6], [9]));
  expect(t.sonuc).toBe('kazandi'); // ziyaretçi taştı (25)
  expect(t.kapaliAcik).toBe(true);
});

test('torba biterse: çekilemez, ziyaretçi elindekiyle durur; hata yok', () => {
  let el = torbali([2, 3], [2, 2], []);
  el = tasCek(el);
  expect(el.oyuncu).toEqual([2, 3]);
  expect(el.ileti).toBe('Torbada taş kalmadı: dur');
  el = dur(el);
  expect(el.sonuc).toBe('kazandi'); // 5 > 4
});

test('ziyaretçi tam 17 iken çekmez', () => {
  expect(dur(torbali([10, 8], [10, 7], [5])).ziyaretci).toEqual([10, 7]);
  expect(dur(torbali([10, 8], [10, 6], [1, 5])).ziyaretci).toEqual([10, 6, 1]);
});
