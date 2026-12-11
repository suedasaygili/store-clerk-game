import { test, expect } from 'vitest';
import { ISIMLER, adSec, adlariVer, teslimKaydi, defteriGuncelle, DEFTER_SINIRI, geriGelenleriSec, hatirlamaSozu, ozelHatirlamaEki } from '../src/musteri/hatirlama.js';
import { TURLER } from '../src/veri/musteriTipleri.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';

const sira = (...sayilar) => { let i = 0; return () => sayilar[i++ % sayilar.length]; };

test('her türün en az 8 adı var, özel müşteri adlarıyla çakışmaz', () => {
  for (const t of TURLER) expect(ISIMLER[t.id]?.length ?? 0).toBeGreaterThanOrEqual(8);
  const hepsi = Object.values(ISIMLER).flat();
  for (const ozel of ['Orin', 'Grimsa', 'Pip', 'Lirael', 'Mırnav', 'Bay Tak']) expect(hepsi).not.toContain(ozel);
});

test('adSec: müşterinin türünden bir ad seçer', () => {
  expect(ISIMLER.elf).toContain(adSec('elf-okcu', () => 0));
  expect(adSec('elf-okcu', () => 0)).toBe(ISIMLER.elf[0]);
  expect(ISIMLER.kedi).toContain(adSec('kedi-tuccar', () => 0.99));
});

test('adlariVer: adsızlara ad verir; özel müşteri ve adı olan değişmez; aynı dalgada ad tekrarlanmaz', () => {
  const m = {
    a: { tip: 'elf-okcu', varyant: 0 },
    b: { tip: 'elf-buyucu', varyant: 1 },
    c: { tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' },
    d: { tip: 'cuce-demirci', varyant: 0, ad: 'Borka' },
  };
  const y = adlariVer(m, () => 0);
  expect(ISIMLER.elf).toContain(y.a.ad);
  expect(ISIMLER.elf).toContain(y.b.ad);
  expect(y.a.ad).not.toBe(y.b.ad);
  expect(y.c).toEqual(m.c);
  expect(y.d.ad).toBe('Borka');
  expect(m.a.ad).toBeUndefined(); // girdi değişmez
});

test('teslimKaydi: ad, görünüş, eşya, ruh hâli, iz sayısı ve paket', () => {
  const d = { ...yeniOyunDurumu(KRISTAL_KURE, { musteriler: { 'kristal-kure': { tip: 'elf-okcu', varyant: 2, ad: 'Nirel' } } }), gelen: { paket: true } };
  expect(teslimKaydi(d)).toEqual({ ad: 'Nirel', tip: 'elf-okcu', varyant: 2, esya: 'kristal-kure', ruh: 'mutlu', iz: 0, paket: true });
  const izli = { ...d, hasarlar: ['cizik', 'cizik', 'cizik'], gelen: {} };
  expect(teslimKaydi(izli)).toMatchObject({ ruh: 'uzgun', iz: 3, paket: false });
  const ozel = yeniOyunDurumu(KRISTAL_KURE, { musteriler: { 'kristal-kure': { tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' } } });
  expect(teslimKaydi(ozel)).toMatchObject({ ozel: 'yasli-orin' });
  expect(teslimKaydi({ ...d, esya: null })).toBe(null);
});

test('defteriGuncelle: aynı kişi (ad + tip ya da özel) güncellenir, sona geçer; en çok DEFTER_SINIRI kişi', () => {
  const k = (ad, ruh = 'mutlu') => ({ ad, tip: 'elf-okcu', varyant: 0, esya: 'kristal-kure', ruh, iz: 0, paket: false });
  let defter = defteriGuncelle([], k('Nirel'));
  defter = defteriGuncelle(defter, k('Aelin'));
  defter = defteriGuncelle(defter, k('Nirel', 'uzgun'));
  expect(defter.map((x) => [x.ad, x.ruh])).toEqual([['Aelin', 'mutlu'], ['Nirel', 'uzgun']]);
  const ozel = { ad: null, ozel: 'grimsa', tip: 'cuce-demirci', varyant: 0, esya: 'koruyucu-tilsim', ruh: 'memnun', iz: 1, paket: false };
  defter = defteriGuncelle(defteriGuncelle(defter, ozel), { ...ozel, ruh: 'mutlu' });
  expect(defter.filter((x) => x.ozel === 'grimsa')).toHaveLength(1);
  let dolu = [];
  for (let i = 0; i < DEFTER_SINIRI + 5; i++) dolu = defteriGuncelle(dolu, k(`K${i}`));
  expect(dolu).toHaveLength(DEFTER_SINIRI);
  expect(dolu[0].ad).toBe('K5'); // en eskiler düşer
  expect(defteriGuncelle(defter, null)).toBe(defter);
});

test('geriGelenleriSec: şans tutan yere defterden biri gelir (aynı yüz ve ad, önceki ziyaret); korunan yer değişmez', () => {
  const defter = [
    { ad: 'Nirel', tip: 'elf-okcu', varyant: 2, esya: 'kristal-kure', ruh: 'mutlu', iz: 0, paket: false },
    { ad: 'Borka', tip: 'cuce-demirci', varyant: 1, esya: 'iksir-sisesi', ruh: 'uzgun', iz: 3, paket: true },
  ];
  const m = { x: { tip: 'ork-gezgin', varyant: 0, ad: 'Grub' }, y: { tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' }, z: { tip: 'kedi-tuccar', varyant: 0, ad: 'Pamuk' } };
  // şans: 0 (< 0,25 tuttu), seçim 0 → Nirel; y korunan; z: şans 0, seçim → kalan tek kişi Borka
  const y = geriGelenleriSec(m, ['y'], defter, () => 0);
  expect(y.x).toEqual({ tip: 'elf-okcu', varyant: 2, ad: 'Nirel', onceki: { esya: 'kristal-kure', ruh: 'mutlu', iz: 0, paket: false } });
  expect(y.y).toBe(m.y);
  expect(y.z.ad).toBe('Borka');
  // şans tutmazsa kimse gelmez
  expect(geriGelenleriSec(m, [], defter, () => 0.9)).toEqual(m);
  // özel müşteri kaydı sıradan yere gelmez; adı dalgada zaten olan gelmez
  const yalnizOzel = [{ ad: null, ozel: 'grimsa', tip: 'cuce-demirci', varyant: 0, esya: 'koruyucu-tilsim', ruh: 'mutlu', iz: 0, paket: false }];
  expect(geriGelenleriSec(m, [], yalnizOzel, () => 0)).toEqual(m);
  expect(geriGelenleriSec(m, [], [{ ...defter[0], ad: 'Pamuk' }], sira(0, 0, 0.9))).toEqual(m);
  expect(geriGelenleriSec(m, [], [], () => 0)).toEqual(m);
});

test('hatirlamaSozu: geçen seferki ruh hâline göre, eşyanın adıyla; paketliyse kurdele; kısa', () => {
  const s = (ruh, paket = false) => hatirlamaSozu({ esya: 'kristal-kure', ruh, iz: 0, paket });
  expect(s('mutlu')).toMatch(/Kristal küre/);
  expect(s('mutlu')).not.toBe(s('uzgun'));
  expect(s('memnun')).toMatch(/Kristal küre/);
  expect(s('uzgun')).toMatch(/iz/);
  expect(s('mutlu', true)).toMatch(/kurdele/);
  expect(s('uzgun', true)).not.toMatch(/kurdele/); // izli işte kurdeleyle övünmez
  expect(s('mutlu')).not.toMatch(/kurdele/);
  for (const r of ['mutlu', 'memnun', 'uzgun']) for (const p of [false, true]) expect(s(r, p).length).toBeLessThanOrEqual(50); // fişe sığsın
  expect(hatirlamaSozu(null)).toBe(null);
});

test('ozelHatirlamaEki: özel müşterinin ikinci ziyaretine geçen tamire göre kısa ek', () => {
  expect(ozelHatirlamaEki({ ruh: 'mutlu' })).toBeTruthy();
  expect(ozelHatirlamaEki({ ruh: 'uzgun' })).toMatch(/iz/);
  expect(ozelHatirlamaEki({ ruh: 'mutlu' })).not.toBe(ozelHatirlamaEki({ ruh: 'uzgun' }));
  expect(ozelHatirlamaEki(null)).toBe(null);
});
