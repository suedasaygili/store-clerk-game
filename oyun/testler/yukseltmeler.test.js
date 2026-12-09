// Alet yükseltmesi (2026-12-09): veri ve birleştirilmiş alet ayarı.
import { test, expect } from 'vitest';
import { YUKSELTMELER, yukseltmeBul, aletAyari } from '../src/veri/yukseltmeler.js';
import { RUN } from '../src/aletler/run/runKurallari.js';
import { SIL } from '../src/aletler/sil/silKurallari.js';
import { PARLAT } from '../src/aletler/parlat/parlatKurallari.js';

test('üç yükseltme + yeni alet (hediye paketi); fiyatlar ikinin kuvveti', () => {
  expect(YUKSELTMELER.map((y) => y.id)).toEqual(['altin-kalem', 'buyuk-sunger', 'ipek-bez', 'hediye-paketi']);
  expect(YUKSELTMELER.map((y) => y.fiyat)).toEqual([64, 32, 64, 128]);
  expect(YUKSELTMELER.map((y) => y.alet)).toEqual(['run', 'sil', 'parlat', 'paket']);
  for (const y of YUKSELTMELER) { expect(y.ad.length).toBeGreaterThan(0); expect(y.aciklama.length).toBeGreaterThan(0); }
  expect(yukseltmeBul('ipek-bez').ad).toBe('İpek bez');
  expect(yukseltmeBul('yok')).toBeNull();
});

test('aletAyari: yükseltme yoksa temel sabit aynen döner (alansız eski dükkân da)', () => {
  expect(aletAyari({}, 'run', RUN)).toEqual(RUN);
  expect(aletAyari(undefined, 'sil', SIL)).toEqual(SIL);
  expect(aletAyari({ yukseltmeler: ['buyuk-sunger'] }, 'run', RUN)).toEqual(RUN); // başka aletin yükseltmesi etkilemez
});

test('aletAyari: alınan yükseltme yalnız kendi değerlerini değiştirir', () => {
  const run = aletAyari({ yukseltmeler: ['altin-kalem'] }, 'run', RUN);
  expect(run.kalemYaricap).toBe(30);
  expect(run.parcaAraligi).toBe(RUN.parcaAraligi);
  expect(aletAyari({ yukseltmeler: ['buyuk-sunger'] }, 'sil', SIL)).toEqual({ ...SIL, yaricap: 42, ovma: 100 });
  expect(aletAyari({ yukseltmeler: ['ipek-bez'] }, 'parlat', PARLAT).surtunmeArtis).toBe(0.0015);
});

test('kısayol alet-katalog: Tezgâh, 200 sikke, Katalog Alet sekmesinde açık; her yükseltmenin kart çizimi var', async () => {
  const { hazirDurum, ekranSahnesi, ekranVerisi, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  const { YUKSELTME_CIZIMLERI } = await import('../src/veri/yukseltmeCiz.js');
  expect(ekranSahnesi('alet-katalog')).toBe('Tezgah');
  expect(hazirDurum('alet-katalog', ekranEsyasi('alet-katalog')).dukkan).toMatchObject({ sikke: 200, yukseltmeler: [] });
  expect(ekranVerisi('alet-katalog')).toEqual({ katalogAcik: true, katalogKategori: 'ALET' });
  expect(ekranVerisi('parlat')).toBeUndefined();
  for (const y of YUKSELTMELER) {
    const c = YUKSELTME_CIZIMLERI[y.id];
    expect(c.w).toBeGreaterThan(0);
    const boyalar = [];
    c.ciz((renk, x, yy) => boyalar.push([renk, x, yy]));
    expect(boyalar.length).toBeGreaterThan(10);
    expect(boyalar.every(([r, x, yy]) => typeof r === 'number' && x >= 0 && yy >= 0 && x < c.w && yy < c.h)).toBe(true);
  }
});

test('yükseltme kısayolları: aletin kendi kısayoluyla aynı ekran ve eşya, yükseltme takılı', async () => {
  const { hazirDurum, ekranSahnesi, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  for (const [kisayol, alet] of [['altin-kalem', 'run'], ['buyuk-sunger', 'kolye'], ['ipek-bez', 'parlat']]) {
    expect(ekranSahnesi(kisayol)).toBe(ekranSahnesi(alet));
    expect(ekranEsyasi(kisayol)).toBe(ekranEsyasi(alet));
    const d = hazirDurum(kisayol, ekranEsyasi(kisayol));
    const temel = hazirDurum(alet, ekranEsyasi(alet));
    expect(d).toEqual({ ...temel, dukkan: { ...temel.dukkan, yukseltmeler: [kisayol] } });
  }
});
