// Listeden kalan eşyaların ortak sözleşmesi: her grup kendi dosyasına eşya ekledikçe bu testler hepsini denetler.
import { describe, it, expect } from 'vitest';
import { YENI_ESYALAR, YENI_KISAYOLLAR } from '../src/veri/yeniEsyalar.js';
import { MUSTERILER, OZEL_ESYALAR, esyaBul } from '../src/veri/esyalar.js';
import { EKRANLAR, ekranSahnesi, ekranEsyasi, adrestenEkran, hazirDurum } from '../src/durum/hazirDurumlar.js';

describe('yeni eşyalar', () => {
  it('kimlikler ve çizim adları eşsiz, eskilerle çakışmaz', () => {
    const hepsi = [...MUSTERILER, ...OZEL_ESYALAR, ...YENI_ESYALAR];
    expect(new Set(hepsi.map((e) => e.id)).size).toBe(hepsi.length);
    const cizimler = hepsi.map((e) => e.cizim).filter(Boolean);
    expect(new Set(cizimler).size).toBe(cizimler.length);
  });
  it('kısayol anahtarları eski ekranlarla çakışmaz', () => {
    for (const anahtar of Object.keys(YENI_KISAYOLLAR)) expect(EKRANLAR[anahtar]).toBeUndefined();
    const hepsi = YENI_ESYALAR.flatMap((e) => Object.keys(e.kisayollar ?? {}));
    expect(new Set(hepsi).size).toBe(hepsi.length);
  });
  it.each(YENI_ESYALAR.map((e) => [e.id, e]))('%s: akış Gelen ile başlar, Hazır ile biter; kısayolu akışta', (_, e) => {
    expect(e.akis[0].sahne).toBe('Tezgah');
    expect(e.akis.at(-1).sahne).toBe('Teslim');
    expect(Object.keys(e.kisayollar ?? {}).length).toBeGreaterThan(0);
    for (const [anahtar, sahne] of Object.entries(e.kisayollar)) {
      expect(e.akis.map((a) => a.sahne)).toContain(sahne);
      expect(adrestenEkran(`?ekran=${anahtar}`, '')).toBe(anahtar);
      expect(ekranEsyasi(anahtar)).toBe(e);
      expect(ekranSahnesi(anahtar)).toBe(sahne);
      expect(hazirDurum(anahtar, e).esya).toBe(e);
    }
    expect(esyaBul(e.id)).toBe(e);
    for (const alan of ['ad', 'adDe', 'kose', 'cizim', 'musteriSozu', 'mutluSoz']) expect(e[alan], alan).toBeTruthy();
    expect(e.teslimSatirlari.length).toBeGreaterThan(0);
  });
});

it('eski ekranlar ekranSahnesi ile aynı sahneyi açar', () => {
  for (const [anahtar, sahne] of Object.entries(EKRANLAR)) expect(ekranSahnesi(anahtar)).toBe(sahne);
  expect(ekranSahnesi('yok-boyle')).toBeUndefined();
});
