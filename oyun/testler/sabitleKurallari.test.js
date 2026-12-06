import { describe, test, expect } from 'vitest';
import {
  CENE_ACILARI, CENE_PAYI, BASLANGIC_ACISI, KOL_BOYU, YESIL,
  aciFarki, ceneAltindakiler, guvenliMi, kolGucu, sikmaSonucu, kolCekilebilirMi, bittiMi, buyumusKusurlar,
} from '../src/aletler/sabitle/sabitleKurallari.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const K = KRISTAL_KURE.kusurlar;
const TUM_ACILAR = Array.from({ length: 360 }, (_, i) => i);

test('sabitler tasarımdaki değerler', () => {
  expect(CENE_ACILARI).toEqual([90, 270]);
  expect(CENE_PAYI).toBe(20);
  expect(BASLANGIC_ACISI).toBe(95);
  expect(KOL_BOYU).toBe(200);
  expect(YESIL).toEqual({ alt: 0.38, ust: 0.64 });
});

describe('aciFarki (en kısa yay)', () => {
  test('355 ile 270 arası 85', () => expect(aciFarki(355, 270)).toBe(85));
  test('365, 5 ile aynı', () => expect(aciFarki(365, 5)).toBe(0));
  test('0/360 sınırından geçen yay', () => expect(aciFarki(10, 350)).toBe(20));
  test('en fazla 180', () => expect(aciFarki(0, 180)).toBe(180));
  test('eksi açılar', () => expect(aciFarki(-5, 355)).toBe(0));
});

describe('ceneAltindakiler', () => {
  test('başlangıç açısında büyük çatlak sağ çenenin, dal çatlak sol çenenin altında', () => {
    // −5+95 = 90 (sağ çene); 160+95 = 255, sol çeneye (270) 15° → o da altında
    expect(ceneAltindakiler(K, BASLANGIC_ACISI)).toEqual(['buyuk-catlak', 'dal-catlak']);
  });

  test('0 derecede hiçbir kusur çene altında değil', () => {
    expect(ceneAltindakiler(K, 0)).toEqual([]);
  });

  test('ayaktaki kılcal çatlak hiçbir açıda sayılmaz', () => {
    for (const a of TUM_ACILAR) expect(ceneAltindakiler(K, a)).not.toContain('kilcal-catlak');
  });

  test('sınır dahil: tam 20 derece uzakta altında, 21 derecede değil', () => {
    const k = [{ id: 'k', boylam: 0, enlem: 0, r: 10 }];
    expect(ceneAltindakiler(k, 70)).toEqual(['k']);
    expect(ceneAltindakiler(k, 69)).toEqual([]);
    expect(ceneAltindakiler(k, 290)).toEqual(['k']); // sol çene (270) tarafı
  });
});

describe('guvenliMi', () => {
  test('başlangıç açısı güvenli değil (yoksa adım kendiliğinden biterdi)', () => {
    expect(guvenliMi(K, BASLANGIC_ACISI)).toBe(false);
  });

  test('kristal kürede en az bir güvenli açı var', () => {
    expect(TUM_ACILAR.some((a) => guvenliMi(K, a))).toBe(true);
  });
});

describe('kolGucu', () => {
  test('yukarı çekmek 0', () => expect(kolGucu(-30)).toBe(0));
  test('yarı boy 0,5', () => expect(kolGucu(100)).toBe(0.5));
  test('boydan fazlası 1', () => expect(kolGucu(500)).toBe(1));
});

describe('sikmaSonucu', () => {
  test('yeşilin altı gevşek', () => expect(sikmaSonucu(0.37)).toBe('gevsek'));
  test('alt sınır dahil doğru', () => expect(sikmaSonucu(0.38)).toBe('dogru'));
  test('üst sınır dahil doğru', () => expect(sikmaSonucu(0.64)).toBe('dogru'));
  test('yeşilin üstü fazla', () => expect(sikmaSonucu(0.65)).toBe('fazla'));
});

describe('kolCekilebilirMi', () => {
  test('açı güvensizse önce kusurlar', () => {
    expect(kolCekilebilirMi({ guvenli: false, pedler: false, sikildi: false }))
      .toEqual({ olur: false, neden: 'Önce kusurları çenelerden uzaklaştır' });
  });
  test('güvenli ama pedsiz', () => {
    expect(kolCekilebilirMi({ guvenli: true, pedler: false, sikildi: false }))
      .toEqual({ olur: false, neden: 'Önce yumuşak pedleri tak' });
  });
  test('zaten sıkılmış', () => {
    expect(kolCekilebilirMi({ guvenli: true, pedler: true, sikildi: true }))
      .toEqual({ olur: false, neden: 'Küre zaten sıkıldı' });
  });
  test('güvenli ve pedli', () => {
    expect(kolCekilebilirMi({ guvenli: true, pedler: true, sikildi: false })).toEqual({ olur: true, neden: null });
  });
});

describe('bittiMi', () => {
  test('üçü de tamamsa bitti', () => expect(bittiMi({ guvenli: true, pedler: true, sikildi: true })).toBe(true));
  test('biri eksikse bitmedi', () => {
    expect(bittiMi({ guvenli: false, pedler: true, sikildi: true })).toBe(false);
    expect(bittiMi({ guvenli: true, pedler: false, sikildi: true })).toBe(false);
    expect(bittiMi({ guvenli: true, pedler: true, sikildi: false })).toBe(false);
  });
});

describe('buyumusKusurlar: fazla sıkınca büyük çatlak kalıcı büyür (Sueda: "kalıcı büyüme kalsın")', () => {
  const kusurlar = [{ id: 'buyuk-catlak', r: 40, sikincaBuyur: true }, { id: 'dal-catlak', r: 35 }];
  test('hasar yoksa boyutlar aynı', () => {
    expect(buyumusKusurlar(kusurlar, []).map((k) => k.r)).toEqual([40, 35]);
  });
  test('her "catlak-buyudu" büyük çatlağı %25 uzatır, diğerlerine dokunmaz', () => {
    expect(buyumusKusurlar(kusurlar, ['catlak-buyudu']).map((k) => k.r)).toEqual([50, 35]);
    expect(buyumusKusurlar(kusurlar, ['catlak-buyudu', 'catlak-buyudu']).map((k) => k.r)).toEqual([60, 35]);
  });
  test('en fazla iki katına çıkar (küreden taşmasın)', () => {
    expect(buyumusKusurlar(kusurlar, Array(10).fill('catlak-buyudu'))[0].r).toBe(80);
  });
  test('veriyi değiştirmez', () => {
    buyumusKusurlar(kusurlar, ['catlak-buyudu']);
    expect(kusurlar[0].r).toBe(40);
  });
});

test("Parlat'taki çizik hasarı büyük çatlağı büyütmez", () => {
  const kusurlar = KRISTAL_KURE.kusurlar.slice(0, 2);
  const r = buyumusKusurlar(kusurlar, [{ tur: 'cizik', boylam: 0, enlem: 0 }]).map((k) => k.r);
  expect(r).toEqual([40, 35]);
});
