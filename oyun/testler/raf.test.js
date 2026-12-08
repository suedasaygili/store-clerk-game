// Duvar rafı (Sueda 2026-12-08: "rafın üstüne hiçbir şey konmuyor"): raf duvarda yeni bir yüzey açar,
// küçük süsler (en çok 16 piksel boyunda) rafın üstüne konur; raf taşınınca üstündekiler de birlikte taşınır.
import { test, expect } from 'vitest';
import { RAF_YUKSEKLIK, rafYuzeyleri, raftakiler, yerlesebilirMi, konumOner, bosYerBul } from '../src/dekor/yerlesimKurallari.js';
import { susBul } from '../src/veri/susler.js';
import { baslangicDurumu, yeniDukkan, satinAl } from '../src/tezgah/dukkan.js';

const raf = { id: 'duvar-rafi', ...susBul('duvar-rafi'), x: 70, y: 60 }; // tahtanın üstü y 60, x 71..97
const kaktus = susBul('kaktus'); // 11 × 12, yalnız yüzey

test('rafın verisi: yüzey açar (x 1, genişlik 26); raf yüzeyi tahtanın hemen üstünde, 16 piksel boyunda', () => {
  expect(susBul('duvar-rafi').yuzeyAcar).toEqual({ x: 1, w: 26 });
  expect(RAF_YUKSEKLIK).toBe(16);
  expect(rafYuzeyleri([raf])).toEqual([{ x: 71, y: 44, w: 26, h: 16, raf: 'duvar-rafi' }]);
  expect(rafYuzeyleri([{ id: 'kaktus', ...kaktus, x: 0, y: 0 }])).toEqual([]);
});

test('küçük süs rafın üstüne konur: altı tahtada; rafsız aynı yer duvar sayılır, konmaz', () => {
  const ekAlanlar = { yuzey: rafYuzeyleri([raf]) };
  const k = konumOner(kaktus, 74, 50, ekAlanlar);
  expect(k).toEqual({ x: 75, y: 60 - 12 });
  expect(yerlesebilirMi(kaktus, k, { digerleri: [raf], ekAlanlar }).tamam).toBe(true);
  expect(yerlesebilirMi(kaktus, k).tamam).toBe(false);
});

test('raf yüzeyine sığmayan uzun süs konmaz', () => {
  const ekAlanlar = { yuzey: rafYuzeyleri([raf]) };
  const uzun = susBul('saksi_cicek'); // 22 boyunda
  expect(uzun.h).toBeGreaterThan(RAF_YUKSEKLIK);
  expect(yerlesebilirMi(uzun, { x: 75, y: 60 - uzun.h }, { digerleri: [raf], ekAlanlar }).tamam).toBe(false);
});

test('raf duvarın en üstüne konmaz (üstünde yer kalmaz); ileti nedenini söyler', () => {
  const r = susBul('duvar-rafi');
  expect(yerlesebilirMi(r, { x: 70, y: 10 })).toEqual({ tamam: false, neden: 'Rafın üstünde yer kalmaz' });
  expect(yerlesebilirMi(r, { x: 70, y: 10 + RAF_YUKSEKLIK }).tamam).toBe(true);
});

test('raftakiler: altı tahtaya değen ve tahtanın içinde kalan süsler', () => {
  const ust = { id: 'kaktus', ...kaktus, x: 75, y: 48 };
  const yan = { id: 'kafe_fincan', ...susBul('kafe_fincan'), x: 100, y: 48 };
  const asagi = { id: 'tek-mum', ...susBul('tek-mum'), x: 75, y: 80 };
  expect(raftakiler([raf, ust, yan, asagi], raf)).toEqual(['kaktus']);
});

test('boş yer ararken raf yüzeyi de kullanılır; satın alınan süs rafa konabilir', () => {
  const ekAlanlar = { yuzey: rafYuzeyleri([raf]) };
  // tezgâhı dolu sayalım: bütün tezgâh üstünü kaplayan bir engel
  const engeller = [{ x: 68, y: 70, w: 194, h: 48, ad: 'rozet' }];
  const k = bosYerBul(kaktus, { digerleri: [raf], engeller, ekAlanlar });
  expect(k).toEqual({ x: 71, y: 48 });
  let d = baslangicDurumu({ ...yeniDukkan(), sikke: 999, susler: ['duvar-rafi'], yerlesim: { 'duvar-rafi': { x: 70, y: 60 } } });
  ({ durum: d } = satinAl(d, 'kaktus', { engeller }));
  expect(d.dukkan.yerlesim.kaktus).toEqual({ x: 71, y: 48 });
});
