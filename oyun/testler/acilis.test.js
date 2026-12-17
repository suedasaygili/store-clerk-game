// Açılış ekranı (2026-12-17): imza zaman çizelgesi, logodaki çatlak, menü gezinme, küre üstü.
import { describe, it, expect } from 'vitest';
import { IMZA, imzaEvresi, catlakYolu, logoyuBol, MENU, menudeGez, acilisGosterilsinMi, kureUstundeMi, surumYazisi } from '../src/acilis/acilisKurallari.js';

describe('imza zaman çizelgesi', () => {
  it('sırayla: belirir, çatlar, dikilir, biter', () => {
    expect(imzaEvresi(0)).toBe('belir');
    expect(imzaEvresi(IMZA.catla - 1)).toBe('butun');
    expect(imzaEvresi(IMZA.catla)).toBe('catlak');
    expect(imzaEvresi(IMZA.dik)).toBe('dikili');
    expect(imzaEvresi(IMZA.bitis)).toBe('bitti');
    expect(IMZA.bitis).toBeLessThanOrEqual(4000); // kısa kalsın
  });
});

describe('logodaki çatlak', () => {
  it('yol soldan sağa her sütunda tek satır, ortadan en çok 3 piksel sapar', () => {
    const y = catlakYolu(10, 50, 20);
    expect(y(9)).toBeNull();
    expect(y(51)).toBeNull();
    for (let x = 10; x <= 50; x++) expect(Math.abs(y(x) - 20)).toBeLessThanOrEqual(3);
    const farkli = new Set(Array.from({ length: 41 }, (_, i) => y(10 + i)));
    expect(farkli.size).toBeGreaterThan(3); // düz çizgi değil, zikzak
  });

  // 60×20 dolu dikdörtgen: x 0-19 "Mostly" (çatlamaz), x 20-59 "Unbroken"
  const maske = { w: 60, h: 20, dolu: (x, y) => x >= 0 && y >= 0 && x < 60 && y < 20 };
  const yol = catlakYolu(20, 59, 10);

  it('bütün evrede çatlak yok, harfler yerinde', () => {
    const { harf, catlak } = logoyuBol(maske, yol, 'butun');
    expect(catlak).toEqual([]);
    expect(harf.length).toBe(60 * 20);
  });
  it('çatlak evresinde yalnız harflerin içinde, "Mostly" kısmında değil', () => {
    const { catlak } = logoyuBol(maske, yol, 'catlak');
    expect(catlak.length).toBeGreaterThan(0);
    expect(catlak.every((p) => p.x >= 20 && maske.dolu(p.x, p.y))).toBe(true);
    expect(catlak.every((p) => p.renk === 'catlak')).toBe(true);
  });
  it('dikili evrede çatlağın üstü kalkar, aradaki boşluk amberle dolar', () => {
    const { harf, catlak } = logoyuBol(maske, yol, 'dikili');
    expect(catlak.some((p) => p.renk === 'dikis')).toBe(true);
    // x=30 sütununda çatlağın üstündeki en üst piksel bir satır yukarı kalkmış
    expect(Math.min(...harf.filter((p) => p.x === 30).map((p) => p.y))).toBeLessThan(0);
    // "Mostly" kısmı kıpırdamaz
    expect(Math.min(...harf.filter((p) => p.x === 5).map((p) => p.y))).toBe(0);
  });
});

describe('menü', () => {
  it('sıra: Yeni oyun, Devam et, Ayarlar, Emeği geçenler', () => {
    expect(MENU.map((m) => m.ad)).toEqual(['Yeni oyun', 'Devam et', 'Ayarlar', 'Emeği geçenler']);
  });
  it('ok tuşları sarar ve kilitli "Devam et"i atlamaz (seçilir, tıklanınca neden kilitli söylenir)', () => {
    expect(menudeGez(0, 'asagi')).toBe(1);
    expect(menudeGez(3, 'asagi')).toBe(0);
    expect(menudeGez(0, 'yukari')).toBe(3);
  });
  it('Devam et kayıt olmadığı için kilitli ve nedenini söyler', () => {
    const devam = MENU.find((m) => m.id === 'devam');
    expect(devam.kilitli).toBe(true);
    expect(devam.ileti).toMatch(/kayıt/i);
  });
});

describe('açılış ne zaman görünür', () => {
  it('düz adreste görünür, kısayolda ve testlerde görünmez', () => {
    expect(acilisGosterilsinMi({ ekran: null, dalga: null, atla: false })).toBe(true);
    expect(acilisGosterilsinMi({ ekran: 'incele', dalga: null, atla: false })).toBe(false);
    expect(acilisGosterilsinMi({ ekran: null, dalga: 3, atla: false })).toBe(false);
    expect(acilisGosterilsinMi({ ekran: null, dalga: null, atla: true })).toBe(false);
  });
});

it('küre üstü: dairenin içi evet, dışı hayır', () => {
  const k = { x: 100, y: 100, r: 40 };
  expect(kureUstundeMi({ x: 100, y: 100 }, k)).toBe(true);
  expect(kureUstundeMi({ x: 139, y: 100 }, k)).toBe(true);
  expect(kureUstundeMi({ x: 141, y: 100 }, k)).toBe(false);
});

it('sürüm yazısı: yayında commit kısaltması, yerelde "deneme"', () => {
  expect(surumYazisi('abc1234')).toBe('abc1234');
  expect(surumYazisi('SURUM_YOK')).toBe('deneme');
});
