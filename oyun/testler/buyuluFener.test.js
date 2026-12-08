// Büyülü fener: Mırnav'ın eşyası (yalnız sahibiyle gelir). Işık topla: uçuşan ateşböceklerini ağla yakala, fenere bırak.
// Sueda kartta "Ateşböceği yakala" seçti.
import { it, expect } from 'vitest';
import { BUYULU_FENER, MUSTERILER, OZEL_ESYALAR, esyaBul } from '../src/veri/esyalar.js';
import { MIRNAV } from '../src/veri/ozelMusteriler.js';
import { EKRANLAR, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { yeniDukkan, yeniHikaye, koseHedefi } from '../src/tezgah/dukkan.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { FENER, bocekKonumu, serbestBocekler, bocekYakala, feneriBirak, isikBittiMi, yakalanacakBocek } from '../src/aletler/isik/isikKurallari.js';
import { ALAN } from '../src/ayarlar.js';

const bos = { fenerde: [], agda: null };

it('fener: cam köşesi, Gelen › Işık › Hazır; yalnız sahibiyle', () => {
  expect(BUYULU_FENER).toMatchObject({ id: 'buyulu-fener', ad: 'Büyülü fener', kose: 'cam', cizim: 'fener', kusurlar: [] });
  expect(BUYULU_FENER.akis.map((a) => [a.sahne, a.ad])).toEqual([['Tezgah', 'Gelen'], ['Isik', 'Işık'], ['Teslim', 'Hazır']]);
  expect(OZEL_ESYALAR).toContain(BUYULU_FENER);
  expect(MUSTERILER).not.toContain(BUYULU_FENER);
  expect(esyaBul('buyulu-fener')).toBe(BUYULU_FENER);
});

it('Mırnav fenerini kendi dalgalarında getirir; fişte fenerden söz eder', () => {
  expect(MIRNAV.esya).toBe('buyulu-fener');
  for (const d of MIRNAV.dalgalar) {
    const dk = yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: d });
    expect(dk.pencere).toContain('buyulu-fener');
    expect(dk.musteriler['buyulu-fener'].ozel).toBe('mirnav');
  }
  expect(MIRNAV.fisSozleri.every((s) => s.toLowerCase().includes('fener'))).toBe(true);
  expect(MIRNAV.fisSozleri.some((s) => s.includes('elerin'))).toBe(false);
});

it('kısayol ?ekran=fener Işık ekranını açar; cam köşesi fenerde Işık’a gider', () => {
  expect(EKRANLAR.fener).toBe('Isik');
  expect(adrestenEkran('?ekran=fener', '')).toBe('fener');
  const d = hazirDurum('fener', BUYULU_FENER);
  expect(d.esya).toBe(BUYULU_FENER);
  expect(d.isik).toEqual(bos);
  expect(koseHedefi({ ...d, gelen: { ...d.gelen, alindi: true } }, 'cam').sahne).toBe('Isik');
});

it('yeni oyun durumunda Işık boş: fenerde böcek yok, ağ boş', () => {
  expect(yeniOyunDurumu(BUYULU_FENER).isik).toEqual(bos);
});

it('böcekler çalışma alanında kalır, zamanla yer değiştirir ve yavaş uçar', () => {
  expect(FENER.bocekSayisi).toBe(5);
  for (let i = 0; i < FENER.bocekSayisi; i++) {
    for (let t = 0; t < 120; t += 0.37) {
      const p = bocekKonumu(i, t);
      expect(p.x).toBeGreaterThanOrEqual(24);
      expect(p.x).toBeLessThanOrEqual(ALAN.w - 24);
      expect(p.y).toBeGreaterThanOrEqual(24);
      expect(p.y).toBeLessThanOrEqual(ALAN.h - 70); // alttaki ipucu yazısının üstünde
      const q = bocekKonumu(i, t + 0.1);
      expect(Math.hypot(q.x - p.x, q.y - p.y) / 0.1).toBeLessThanOrEqual(FENER.hizSiniri);
    }
    const a = bocekKonumu(i, 0);
    const b = bocekKonumu(i, 3);
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(20);
  }
});

it('ağ boşken yakına tıklanan serbest böcek yakalanır; uzak tıklama, dolu ağ, fenerdeki böcek yakalanmaz', () => {
  const p = bocekKonumu(2, 5);
  expect(yakalanacakBocek(bos, { x: p.x + 10, y: p.y - 10 }, 5)).toBe(2);
  expect(yakalanacakBocek(bos, { x: p.x + FENER.yaricap + 30, y: p.y }, 5)).not.toBe(2);
  expect(bocekYakala(bos, 2)).toEqual({ fenerde: [], agda: 2 });
  expect(yakalanacakBocek({ fenerde: [], agda: 1 }, p, 5)).toBe(null); // ağda yer yok
  expect(yakalanacakBocek({ fenerde: [2], agda: null }, p, 5)).not.toBe(2);
  expect(bocekYakala({ fenerde: [], agda: 1 }, 2)).toEqual({ fenerde: [], agda: 1 });
});

it('fenere bırakınca böcek fenere geçer; 5 böcek fenerde olunca biter', () => {
  expect(feneriBirak({ fenerde: [0], agda: 3 })).toEqual({ fenerde: [0, 3], agda: null });
  expect(feneriBirak(bos)).toEqual(bos);
  expect(serbestBocekler({ fenerde: [0, 3], agda: 1 })).toEqual([2, 4]);
  expect(isikBittiMi({ fenerde: [0, 1, 2, 3], agda: 4 })).toBe(false);
  expect(isikBittiMi({ fenerde: [0, 1, 2, 3, 4], agda: null })).toBe(true);
});
