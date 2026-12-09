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
