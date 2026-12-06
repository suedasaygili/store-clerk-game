import { describe, test, expect } from 'vitest';
import { TURLER, MESLEKLER, MUSTERI_TIPLERI, tipBul, musteriSec, VARSAYILAN_MUSTERI } from '../src/veri/musteriTipleri.js';

describe('müşteri tipleri', () => {
  test('9 tür, 16 meslek', () => {
    expect(TURLER).toHaveLength(9);
    expect(MESLEKLER).toHaveLength(16);
  });

  test('130 tip, kimlikler benzersiz, çıkarılan birleşimler yok', () => {
    expect(MUSTERI_TIPLERI).toHaveLength(130);
    expect(new Set(MUSTERI_TIPLERI.map((t) => t.id)).size).toBe(130);
    for (const id of ['hayalet-demirci', 'hayalet-bahcivan', 'hayalet-okcu', 'hayalet-sovalye', 'hayalet-muhafiz', 'hayalet-postaci',
      'hayalet-yabanci', 'iskelet-bahcivan', 'iskelet-yabanci', 'kedi-demirci', 'kedi-veba', 'goblin-soylu', 'goblin-yabanci',
      'kertenkele-yabanci']) expect(tipBul(id)).toBe(null);
    expect(tipBul('insan-cadi')).toMatchObject({ tur: 'insan', meslek: 'cadi', ad: 'İnsan · Cadı' });
    expect(MUSTERI_TIPLERI[129]).toMatchObject({ id: 'kedi-yabanci', ad: 'Kedi · Yabancı' });
  });

  test('her meslekte 3 renk varyantı, renkler #rrggbb', () => {
    for (const m of MESLEKLER) {
      expect(m.varyantlar).toHaveLength(3);
      for (const v of m.varyantlar) {
        for (const a of ['giysi', 'koyu', 'sac', 'baslik', 'bant']) expect(v[a]).toMatch(/^#[0-9a-f]{6}$/);
        expect(typeof v.ad).toBe('string');
      }
    }
    expect(MESLEKLER.find((m) => m.id === 'cadi').varyantlar.map((v) => v.ad)).toEqual(['Mor', 'Yosun', 'Kabak']);
  });

  test('musteriSec rastgeleye göre tip ve varyant seçer', () => {
    expect(musteriSec(() => 0)).toEqual({ tip: 'insan-cadi', varyant: 0 });
    expect(musteriSec(() => 0.9999)).toEqual({ tip: 'kedi-yabanci', varyant: 2 });
    const sayilar = [0.5, 0.4];
    expect(musteriSec(() => sayilar.shift())).toEqual({ tip: MUSTERI_TIPLERI[65].id, varyant: 1 });
  });

  test('varsayılan müşteri İnsan · Gezgin', () => {
    expect(VARSAYILAN_MUSTERI).toEqual({ tip: 'insan-gezgin', varyant: 0 });
    expect(tipBul(VARSAYILAN_MUSTERI.tip)).not.toBe(null);
  });
});
