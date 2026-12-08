// Tuhaf telefon: Yabancı'nın eşyası (yalnız sahibiyle gelir). Ekrandaki leke süngerle silinir; telefon yine açılmaz
// (hikâye: burada kimse tamir edemez, son ziyarette hatıra olur). Gece modu: Claude'un önerisi, Sueda sabah bakacak.
import { it, expect } from 'vitest';
import { TUHAF_TELEFON, MUSTERILER, OZEL_ESYALAR, esyaBul } from '../src/veri/esyalar.js';
import { YABANCI } from '../src/veri/ozelMusteriler.js';
import { EKRANLAR, hazirDurum, adrestenEkran, ekranEsyasi } from '../src/durum/hazirDurumlar.js';
import { yeniDukkan, yeniHikaye, koseHedefi, aletHedefi } from '../src/tezgah/dukkan.js';
import { lanetHucreleri, silSur, silBittiMi } from '../src/aletler/sil/silKurallari.js';
import { ALAN } from '../src/ayarlar.js';

it('telefon: rün köşesi (sünger orada), Gelen › Sil › Hazır; yalnız sahibiyle', () => {
  expect(TUHAF_TELEFON).toMatchObject({ id: 'tuhaf-telefon', ad: 'Tuhaf telefon', kose: 'run', cizim: 'telefon', kusurlar: [] });
  expect(TUHAF_TELEFON.akis.map((a) => [a.sahne, a.ad])).toEqual([['Tezgah', 'Gelen'], ['Sil', 'Sil'], ['Teslim', 'Hazır']]);
  expect(OZEL_ESYALAR).toContain(TUHAF_TELEFON);
  expect(MUSTERILER).not.toContain(TUHAF_TELEFON);
  expect(esyaBul('tuhaf-telefon')).toBe(TUHAF_TELEFON);
  expect(TUHAF_TELEFON.teslimSatirlari.some((s) => s.includes('açılmıyor'))).toBe(true); // tamir edilemez
});

it('Yabancı telefonunu kendi dalgalarında getirir; fişte telefondan söz eder, tılsımdan değil', () => {
  expect(YABANCI.esya).toBe('tuhaf-telefon');
  for (const d of YABANCI.dalgalar) {
    const dk = yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: d });
    expect(dk.pencere).toContain('tuhaf-telefon');
    expect(dk.musteriler['tuhaf-telefon'].ozel).toBe('yabanci');
  }
  expect(YABANCI.fisSozleri.every((s) => s.toLowerCase().includes('telefon'))).toBe(true);
  expect(YABANCI.fisSozleri.some((s) => s.includes('ılsım'))).toBe(false);
  expect(YABANCI.hatira).toBe('telefon');
});

it('kısayol ?ekran=telefon Sil’i telefonla açar; rün köşesindeki sünger Sil’i açar', () => {
  expect(EKRANLAR.telefon).toBe('Sil');
  expect(adrestenEkran('?ekran=telefon', '')).toBe('telefon');
  expect(ekranEsyasi('telefon')).toBe(TUHAF_TELEFON);
  const d = hazirDurum('telefon', TUHAF_TELEFON);
  expect(koseHedefi(d, 'run').sahne).toBe('Sil');
  expect(aletHedefi(d, 'run', 'Sil')).toEqual({ sahne: 'Sil' });
  expect(aletHedefi(d, 'run', 'Run').ileti).toBe('Tuhaf telefonda rün kalemi kullanılmaz');
});

it('leke ekranın içinde; ovulunca silinir', () => {
  const h = lanetHucreleri(TUHAF_TELEFON);
  expect(h.length).toBeGreaterThan(10);
  for (const p of h) {
    expect(p.x).toBeGreaterThan(330); expect(p.x).toBeLessThan(470);
    expect(p.y).toBeGreaterThan(150); expect(p.y).toBeLessThan(ALAN.h - 120);
  }
  let a = [];
  for (let k = 0; k < 6; k++) for (const p of h) a = silSur(a, h, { x: p.x - 40, y: p.y }, { x: p.x + 40, y: p.y });
  expect(silBittiMi(a, h)).toBe(true);
});
