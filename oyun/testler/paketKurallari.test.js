// Yeni alet: hediye paketi (2026-12-09, Sueda kartta seçti).
import { test, expect } from 'vitest';
import { PAKET, teslimBahsisi } from '../src/aletler/paket/paketKurallari.js';
import { MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, penceredenAl, raftanSec, teslimEt, teslimOdemesi, hazirla } from '../src/tezgah/dukkan.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';

const HEPSI = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
const tepside = () => hazirla(raftanSec(HEPSI.reduce((d) => penceredenAl(d), baslangicDurumu()), 'kristal-kure').durum);

test('bahşiş 4 sikke; yalnız paketli eşyada', () => {
  expect(PAKET.bahsis).toBe(4);
  const d = tepside();
  expect(teslimBahsisi(d)).toBe(0);
  expect(teslimBahsisi(gelenGuncelle(d, { paket: true }))).toBe(4);
  expect(teslimBahsisi(baslangicDurumu())).toBe(0);
});

test('paketli teslim: sikke = ödeme + bahşiş; sıradaki eşyada paket bayrağı yok', () => {
  const d = gelenGuncelle(tepside(), { paket: true });
  const odeme = teslimOdemesi(d);
  const t = teslimEt(d);
  expect(t.dukkan.sikke).toBe(odeme + 4);
  const sonraki = raftanSec(t, HEPSI[1]).durum;
  expect(sonraki.gelen.paket).toBeFalsy();
  expect(teslimBahsisi(sonraki)).toBe(0);
});

test('paketsiz teslim: yalnız ödeme', () => {
  const d = tepside();
  expect(teslimEt(d).dukkan.sikke).toBe(teslimOdemesi(d));
});

// --- Görev 2: kurdele ve fiyonk ---
import { yeniPaket, kurdeleCek, fiyonkBagla, paketBittiMi, kutuOrtasi } from '../src/aletler/paket/paketKurallari.js';
const K = PAKET.kutu;
const o = kutuOrtasi();
const yatayYol = (x0, x1, y = o.y) => Array.from({ length: 11 }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / 10, y: y + (i % 2) * 6 }));
const dikeyYol = (y0, y1, x = o.x) => Array.from({ length: 11 }, (_, i) => ({ x: x + (i % 2) * 6, y: y0 + ((y1 - y0) * i) / 10 }));

test('kutu çalışma alanının içinde, ortası tam sayı', () => {
  expect(K.x).toBeGreaterThan(0);
  expect(K.x + K.w).toBeLessThan(800);
  expect(K.y + K.h).toBeLessThan(560);
  expect(Number.isInteger(o.x) && Number.isInteger(o.y)).toBe(true);
});

test('iki kenarı da geçen yatay sürüş yatay kurdele; iki yönden de olur', () => {
  expect(kurdeleCek(yeniPaket(), yatayYol(K.x - 10, K.x + K.w + 10)).paket.yatay).toBe(true);
  expect(kurdeleCek(yeniPaket(), yatayYol(K.x + K.w + 10, K.x - 10)).paket.yatay).toBe(true);
});

test('yalnız bir kenarı geçen kısa sürüş sayılmaz, ileti yönlendirir', () => {
  const r = kurdeleCek(yeniPaket(), yatayYol(K.x - 10, o.x));
  expect(r.paket).toEqual(yeniPaket());
  expect(r.ileti).toBe('Kurdeleyi kutunun bir ucundan öbür ucuna çek');
});

test('kutunun dışından (üstünden) geçen yatay sürüş sayılmaz', () => {
  expect(kurdeleCek(yeniPaket(), yatayYol(K.x - 10, K.x + K.w + 10, K.y - 40)).paket.yatay).toBe(false);
});

test('dikey önce de çekilebilir; ikisi bitince ileti fiyonku söyler', () => {
  let r = kurdeleCek(yeniPaket(), dikeyYol(K.y - 10, K.y + K.h + 10));
  expect(r.paket).toEqual({ yatay: false, dikey: true, fiyonk: false });
  expect(r.ileti).toBe('Dikey kurdele tamam. Şimdi soldan sağa çek.');
  r = kurdeleCek(r.paket, yatayYol(K.x - 10, K.x + K.w + 10));
  expect(r.paket).toEqual({ yatay: true, dikey: true, fiyonk: false });
  expect(r.ileti).toBe('Kurdeleler tamam. Ortaya tıkla, fiyonk bağla.');
});

test('aynı yönü ikinci kez çekmek bir şey değiştirmez', () => {
  const p = { yatay: true, dikey: false, fiyonk: false };
  const r = kurdeleCek(p, yatayYol(K.x - 10, K.x + K.w + 10));
  expect(r.paket).toBe(p);
  expect(r.ileti).toBe('Yatay kurdele bağlandı. Şimdi yukarıdan aşağı çek.');
});

test('fiyonk: kurdeleler bitmeden olmaz; ortaya yakın tıklayınca bağlanır, uzak tıklama ileti', () => {
  expect(fiyonkBagla(yeniPaket(), o)).toEqual({ paket: yeniPaket(), ileti: 'Önce kurdeleyi iki yönde de çek' });
  const iki = { yatay: true, dikey: true, fiyonk: false };
  expect(fiyonkBagla(iki, { x: o.x + 80, y: o.y })).toEqual({ paket: iki, ileti: 'Fiyonk, kurdelelerin kesiştiği yere bağlanır' });
  const r = fiyonkBagla(iki, { x: o.x + 20, y: o.y - 20 });
  expect(r.paket.fiyonk).toBe(true);
  expect(paketBittiMi(r.paket)).toBe(true);
  expect(paketBittiMi(iki)).toBe(false);
});

test('kısayol paket: Paketle ekranı, kristal küre hazır, hediye paketi alınmış, paket başlamamış', async () => {
  const { hazirDurum, ekranSahnesi, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  expect(ekranSahnesi('paket')).toBe('Paket');
  const d = hazirDurum('paket', ekranEsyasi('paket'));
  expect(d.esya.id).toBe('kristal-kure');
  expect(d.gelen).toMatchObject({ alindi: true, hazir: true });
  expect(d.gelen.paket).toBeFalsy();
  expect(d.dukkan.yukseltmeler).toEqual(['hediye-paketi']);
});

test('paketIletisi: eşya yokken ve hazır değilken yönlendirir, hazırken null', async () => {
  const { paketIletisi } = await import('../src/aletler/paket/paketKurallari.js');
  expect(paketIletisi(baslangicDurumu())).toBe('Paket bitmiş eşyaya yapılır. Önce raftan bir eşya seç.');
  const tepsi = raftanSec(HEPSI.reduce((d) => penceredenAl(d), baslangicDurumu()), 'kristal-kure').durum;
  expect(paketIletisi(tepsi)).toBe('Önce eşyayı bitir, paket bitmiş eşyaya yapılır');
  expect(paketIletisi(hazirla(tepsi))).toBeNull();
});
