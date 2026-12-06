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

describe('titizlik', async () => {
  const { titizlik, TITIZLIKLER } = await import('../src/veri/musteriTipleri.js');
  test('meslekten taban, tür bir basamak kaydırır, sınırda kalır', () => {
    expect(TITIZLIKLER).toEqual(['rahat', 'normal', 'titiz']);
    expect(titizlik('insan-soylu')).toBe('titiz');
    expect(titizlik('insan-gezgin')).toBe('rahat');
    expect(titizlik('insan-cadi')).toBe('normal');
    expect(titizlik('ork-soylu')).toBe('normal');
    expect(titizlik('ork-cadi')).toBe('rahat');
    expect(titizlik('ork-gezgin')).toBe('rahat');
    expect(titizlik('cuce-cadi')).toBe('titiz');
    expect(titizlik('elf-simyaci')).toBe('titiz');
    expect(titizlik('cuce-gezgin')).toBe('normal');
    expect(titizlik('yok-boyle')).toBe('rahat'); // varsayılan İnsan · Gezgin
  });
  test('130 tipin hepsinde bir değer, her değer en az 20 tipte', () => {
    const say = { rahat: 0, normal: 0, titiz: 0 };
    for (const t of MUSTERI_TIPLERI) say[titizlik(t.id)]++;
    expect(say.rahat + say.normal + say.titiz).toBe(130);
    for (const k of TITIZLIKLER) expect(say[k], k).toBeGreaterThanOrEqual(20);
  });
});

test('titizlik sözü: titiz ve rahat bir cümle ekler, normal eklemez', async () => {
  const { titizlikSozu } = await import('../src/veri/musteriTipleri.js');
  expect(titizlikSozu('titiz')).toBe('İz istemem, lütfen dikkatli ol!');
  expect(titizlikSozu('rahat')).toBe('Ufak bir iz dert değil.');
  expect(titizlikSozu('normal')).toBe(null);
});

describe('konuşma tonu', async () => {
  const { ton, TONLAR, tonSozleri } = await import('../src/veri/musteriTipleri.js');
  test('meslekten gelir, hayalet ve ork türü ezer', () => {
    expect(ton('insan-demirci')).toBe('huysuz');
    expect(ton('ork-bahcivan')).toBe('huysuz');
    expect(ton('hayalet-tuccar')).toBe('gizemli');
    expect(ton('elf-okcu')).toBe('utangac');
    expect(ton('cuce-postaci')).toBe('telasli');
    expect(ton('insan-soylu')).toBe('resmi');
    expect(ton('insan-gezgin')).toBe('neseli');
    expect(ton('yok-boyle')).toBe('neseli');
  });
  test('130 tipin hepsi 6 tondan biri, her ton en az 8 tipte', () => {
    expect(TONLAR).toEqual(['neseli', 'resmi', 'huysuz', 'gizemli', 'utangac', 'telasli']);
    const say = {};
    for (const t of MUSTERI_TIPLERI) say[ton(t.id)] = (say[ton(t.id)] ?? 0) + 1;
    for (const t of TONLAR) expect(say[t]).toBeGreaterThanOrEqual(8);
    expect(Object.keys(say).length).toBe(6);
  });
  test('tonun sözleri', () => {
    expect(tonSozleri('huysuz')).toEqual({ fisBasi: 'Hıh.', mutluBasi: 'Hıh, iyi iş.', memnun: 'İdare eder. Ama…', uzgun: 'Bu mu yani? Hiç beğenmedim.' });
    for (const t of TONLAR) expect(Object.keys(tonSozleri(t))).toEqual(['fisBasi', 'mutluBasi', 'memnun', 'uzgun']);
  });
});

describe('sabır', async () => {
  const { sabir, SABIRLAR, SABIR_SURESI } = await import('../src/veri/musteriTipleri.js');
  test('meslekten taban, tür kaydırır', () => {
    expect(sabir('insan-postaci')).toBe('kisa');
    expect(sabir('insan-gezgin')).toBe('uzun');
    expect(sabir('insan-cadi')).toBe('orta');
    expect(sabir('elf-cadi')).toBe('uzun');
    expect(sabir('ork-cadi')).toBe('kisa');
    expect(sabir('hayalet-tuccar')).toBe('orta');
    expect(sabir('goblin-postaci')).toBe('kisa');
    expect(sabir('yok-boyle')).toBe('uzun');
  });
  test('üç değer de en az 15 tipte; süreler', () => {
    expect(SABIRLAR).toEqual(['kisa', 'orta', 'uzun']);
    const say = {};
    for (const t of MUSTERI_TIPLERI) say[sabir(t.id)] = (say[sabir(t.id)] ?? 0) + 1;
    for (const s of SABIRLAR) expect(say[s]).toBeGreaterThanOrEqual(15);
    expect(SABIR_SURESI).toEqual({ kisa: 120000, orta: 240000, uzun: 360000 });
  });
});
