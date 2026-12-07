// Sikke harcama, 2. adım (Sueda, 2026-12-07): sikkeyle dükkân süsü almak
import { test, expect } from 'vitest';
import { SUSLER, susBul } from '../src/veri/susler.js';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt, raftanSec, penceredenAl } from '../src/tezgah/dukkan.js';

const sikkeli = (n, susler = []) => baslangicDurumu({ ...yeniDukkan(), sikke: n, susler });

test('katalog: saksı 20, mum şamdanı 40, yıldız bayrakları 60', () => {
  expect(SUSLER.map((s) => [s.id, s.fiyat])).toEqual([['saksi', 20], ['samdan', 40], ['flama', 60]]);
  expect(susBul('samdan').ad).toBe('Mum şamdanı');
});

test('başta süs yok', () => {
  expect(yeniDukkan().susler).toEqual([]);
});

test('yeterli sikke varsa alınır: sikke düşer, süs listeye girer', () => {
  const { durum, ileti } = satinAl(sikkeli(50), 'samdan');
  expect(ileti).toBe(null);
  expect(durum.dukkan.sikke).toBe(10);
  expect(durum.dukkan.susler).toEqual(['samdan']);
});

test('sikke yetmezse alınmaz, ileti ne kadar lazım olduğunu söyler', () => {
  const d = sikkeli(15);
  const { durum, ileti } = satinAl(d, 'saksi');
  expect(durum).toBe(d);
  expect(ileti).toBe('Saksı bitkisi için 5 sikke daha lazım');
});

test('aynı süs iki kez alınmaz', () => {
  const d = sikkeli(100, ['saksi']);
  const { durum, ileti } = satinAl(d, 'saksi');
  expect(durum).toBe(d);
  expect(ileti).toBe('Saksı bitkisi zaten dükkânda');
});

test('süs durumu: alindi / alinabilir / pahali', () => {
  const d = sikkeli(45, ['saksi']);
  expect(SUSLER.map((s) => susDurumu(d, s.id))).toEqual(['alindi', 'alinabilir', 'pahali']);
});

test('süsler teslimde ve yeni dalgada korunur', () => {
  let d = sikkeli(100, ['flama']);
  while (d.dukkan.pencere.length) d = penceredenAl(d); // döngü sınırı her turda küçülüyordu: hepsi alınmıyordu
  for (const id of [...d.dukkan.raf]) d = teslimEt(raftanSec(d, id).durum);
  expect(d.dukkan.pencere.length).toBeGreaterThan(0); // pencere boşalmıştı: yeni dalga geldi
  expect(d.dukkan.susler).toEqual(['flama']);
});
