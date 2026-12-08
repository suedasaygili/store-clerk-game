// Sikke harcama, 2. adım (Sueda, 2026-12-07): sikkeyle dükkân süsü almak
import { test, expect } from 'vitest';
import { SUSLER, susBul } from '../src/veri/susler.js';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt, raftanSec, penceredenAl } from '../src/tezgah/dukkan.js';

const sikkeli = (n, susler = []) => baslangicDurumu({ ...yeniDukkan(), sikke: n, susler });

test('katalog (2026-12-08 gerçek süsler): fiyatlar ikinin kuvveti (Sueda 2026-12-08): çiçekli kaktüs 16, üç kollu şamdan 32, asma fener 64', () => {
  expect(['kaktus', 'uc-kollu-samdan', 'asma-fener'].map((id) => susBul(id).fiyat)).toEqual([16, 32, 64]);
  expect(susBul('uc-kollu-samdan').ad).toBe('Üç kollu şamdan');
});

test('başta süs yok', () => {
  expect(yeniDukkan().susler).toEqual([]);
});

test('yeterli sikke varsa alınır: sikke düşer, süs listeye girer', () => {
  const { durum, ileti } = satinAl(sikkeli(50), 'uc-kollu-samdan');
  expect(ileti).toBe(null);
  expect(durum.dukkan.sikke).toBe(18);
  expect(durum.dukkan.susler).toEqual(['uc-kollu-samdan']);
});

test('sikke yetmezse alınmaz, ileti ne kadar lazım olduğunu söyler', () => {
  const d = sikkeli(15);
  const { durum, ileti } = satinAl(d, 'kaktus');
  expect(durum).toBe(d);
  expect(ileti).toBe('Çiçekli kaktüs için 1 sikke daha lazım');
});

test('aynı süs iki kez alınmaz', () => {
  const d = sikkeli(100, ['kaktus']);
  const { durum, ileti } = satinAl(d, 'kaktus');
  expect(durum).toBe(d);
  expect(ileti).toBe('Çiçekli kaktüs zaten dükkânda');
});

test('süs durumu: alindi / alinabilir / pahali / yakinda (zemin)', () => {
  const d = sikkeli(45, ['kaktus']);
  expect(['kaktus', 'uc-kollu-samdan', 'asma-fener', 'kedi-koltuk'].map((id) => susDurumu(d, id))).toEqual(['alindi', 'alinabilir', 'pahali', 'yakinda']);
});

test('süsler teslimde ve yeni dalgada korunur', () => {
  let d = sikkeli(100, ['asma-fener']);
  while (d.dukkan.pencere.length) d = penceredenAl(d); // döngü sınırı her turda küçülüyordu: hepsi alınmıyordu
  for (const id of [...d.dukkan.raf]) d = teslimEt(raftanSec(d, id).durum);
  expect(d.dukkan.pencere.length).toBeGreaterThan(0); // pencere boşalmıştı: yeni dalga geldi
  expect(d.dukkan.susler).toEqual(['asma-fener']);
});

// Dekorasyon yapısı (gece, 2026-12-07): yer alanı ve Katalog sayfaları
test('her süsün yeri dört alandan biri', async () => {
  const { YERLER } = await import('../src/veri/susler.js');
  expect(YERLER).toEqual(['duvar', 'tavan', 'yuzey', 'zemin']);
  for (const s of SUSLER) {
    expect(s.yer.length).toBeGreaterThan(0);
    for (const y of s.yer) expect(YERLER).toContain(y);
  }
});

test('katalog sayfaları: 4 süs bir sayfa (2026-12-08), sınırda kırpılır', async () => {
  const { katalogSayfasi } = await import('../src/veri/susler.js');
  const liste = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i'];
  expect(katalogSayfasi(liste, 0)).toEqual({ ogeler: ['a', 'b', 'c', 'd'], sayfa: 0, sayfaSayisi: 3 });
  expect(katalogSayfasi(liste, 2)).toEqual({ ogeler: ['i'], sayfa: 2, sayfaSayisi: 3 });
  expect(katalogSayfasi(liste, 9).sayfa).toBe(2);
  expect(katalogSayfasi(liste, -1).sayfa).toBe(0);
  expect(katalogSayfasi([], 0)).toEqual({ ogeler: [], sayfa: 0, sayfaSayisi: 1 });
});
