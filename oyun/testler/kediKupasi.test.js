// Mini oyun 10: Kedi kupası (2026-12-09).
import { test, expect } from 'vitest';
import { KUPA, yeniOyun, kaldir, aciktaMi, ipucu, oyunBittiMi, oyunSonucu } from '../src/miniOyun/kediKupasi/kediKupasiKurallari.js';

const oyun = (yer) => ({ yer, alt: 0, ust: 6, kaldirilan: [], hal: 'sec' });

test('ayarlar ve yeni oyun', () => {
  expect(KUPA).toMatchObject({ kupa: 7, hak: 3 });
  const o = yeniOyun(() => 0.99);
  expect(o).toEqual({ yer: 6, alt: 0, ust: 6, kaldirilan: [], hal: 'sec' });
  expect(yeniOyun(() => 0).yer).toBe(0);
});

test('boş kupa: ipucu yönü, aralık daralır, dışarıdakiler tıklanmaz; girdi değişmez', () => {
  const o0 = oyun(5);
  const o = kaldir(o0, 3);
  expect(o).toMatchObject({ alt: 4, ust: 6, kaldirilan: [3], hal: 'sec' });
  expect(ipucu(o)).toBe('sag');
  expect(aciktaMi(o, 2)).toBe(false);
  expect(aciktaMi(o, 4)).toBe(true);
  expect(kaldir(o, 1)).toBe(o); // ipucunun dışında
  expect(kaldir(o, 3)).toBe(o); // zaten kaldırıldı
  expect(o0.kaldirilan).toEqual([]);
  expect(ipucu(kaldir(oyun(1), 3))).toBe('sol');
  expect(ipucu(o0)).toBeNull();
});

test('sonuç: 1-2. kaldırışta kazandı, 3.de berabere, bulamazsan kaybetti; ortadan başlayan hep bulur', () => {
  expect(oyunSonucu(oyun(3))).toBeNull();
  expect(oyunSonucu(kaldir(oyun(3), 3))).toBe('kazandi');
  expect(oyunSonucu(kaldir(kaldir(oyun(5), 3), 5))).toBe('kazandi');
  const uc = kaldir(kaldir(kaldir(oyun(4), 3), 5), 4);
  expect(uc.hal).toBe('bulundu');
  expect(oyunSonucu(uc)).toBe('berabere');
  const yok = kaldir(kaldir(kaldir(oyun(6), 0), 1), 2);
  expect(oyunBittiMi(yok)).toBe(true);
  expect(oyunSonucu(yok)).toBe('kaybetti');
  expect(kaldir(yok, 6)).toBe(yok);
  for (let yer = 0; yer < 7; yer++) {
    let o = oyun(yer);
    while (!oyunBittiMi(o)) o = kaldir(o, Math.floor((o.alt + o.ust) / 2));
    expect(o.hal).toBe('bulundu');
  }
});
