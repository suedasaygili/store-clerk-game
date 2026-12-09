// Alet yükseltmesi Görev 2: sikkeyle alma ve yeni dalgaya taşıma.
import { test, expect } from 'vitest';
import { MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, yukseltmeDurumu, yukseltmeAl } from '../src/tezgah/dukkan.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';

const sikkeli = (sikke, ek = {}) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke, ...ek });

test('yeni dükkânda yükseltme yok', () => {
  expect(yeniDukkan().yukseltmeler).toEqual([]);
});

test('yeterli sikkeyle alınır: sikke düşer, listeye girer', () => {
  const d = sikkeli(64);
  expect(yukseltmeDurumu(d, 'altin-kalem')).toBe('alinabilir');
  const { durum, ileti } = yukseltmeAl(d, 'altin-kalem');
  expect(durum.dukkan.sikke).toBe(0);
  expect(durum.dukkan.yukseltmeler).toEqual(['altin-kalem']);
  expect(ileti).toBe('Altın rün kalemi takıldı');
  expect(yukseltmeDurumu(durum, 'altin-kalem')).toBe('alindi');
});

test('yetmezse durum aynı kalır, ileti yönlendirir (ceza yok)', () => {
  const d = sikkeli(10);
  expect(yukseltmeDurumu(d, 'altin-kalem')).toBe('pahali');
  const { durum, ileti } = yukseltmeAl(d, 'altin-kalem');
  expect(durum).toBe(d);
  expect(ileti).toBe('Altın rün kalemi için 54 sikke daha lazım');
});

test('ikinci kez alınamaz, sikke düşmez; eski dükkânda (alan yok) de çalışır', () => {
  const d = sikkeli(100, { yukseltmeler: ['buyuk-sunger'] });
  const { durum, ileti } = yukseltmeAl(d, 'buyuk-sunger');
  expect(durum.dukkan.sikke).toBe(100);
  expect(ileti).toBe('Büyük sünger zaten takılı');
  const eski = sikkeli(32);
  delete eski.dukkan.yukseltmeler;
  expect(yukseltmeAl(eski, 'buyuk-sunger').durum.dukkan.yukseltmeler).toEqual(['buyuk-sunger']);
});

test('yükseltmeler dalga içinde ve yeni dalgada korunur', () => {
  const hepsi = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
  let d = hepsi.reduce((x) => penceredenAl(x), sikkeli(0, { yukseltmeler: ['ipek-bez'] }));
  d = teslimEt(raftanSec(d, hepsi[0]).durum);
  expect(d.dukkan.yukseltmeler).toEqual(['ipek-bez']);
  d = hepsi.slice(1).reduce((x, id) => teslimEt(raftanSec(x, id).durum), d);
  expect(d.dukkan.raf.length + d.dukkan.pencere.length).toBeGreaterThan(0); // yeni dalga geldi
  expect(d.dukkan.yukseltmeler).toEqual(['ipek-bez']);
});
