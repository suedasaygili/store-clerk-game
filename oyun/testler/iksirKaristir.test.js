// Mini oyun 7: İksir karıştır (2026-12-09).
import { test, expect } from 'vitest';
import { IKSIR, yeniOyun, yeniTarif, gizle, dok, sonrakiTur, oyunBittiMi, oyunSonucu } from '../src/miniOyun/iksirKaristir/iksirKaristirKurallari.js';

const tohum = (n) => { let x = n; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };
const oyun = (tarif) => ({ tur: 0, tarif, dokulen: [], hal: 'dok', basarili: 0 });

test('ayarlar ve yeni oyun: 3 damlalık tarif gösteriliyor', () => {
  expect(IKSIR).toMatchObject({ tur: 3, uzunluk: [3, 4, 5], gosterim: [2500, 3000, 3500], renkler: ['kirmizi', 'mavi', 'yesil', 'sari', 'mor'], kazan: 2 });
  const o = yeniOyun(tohum(2));
  expect(o).toMatchObject({ tur: 0, dokulen: [], hal: 'goster', basarili: 0 });
  expect(o.tarif.length).toBe(3);
  for (const r of yeniTarif(50, tohum(5))) expect(IKSIR.renkler).toContain(r);
  expect(new Set(yeniTarif(50, tohum(5))).size).toBe(5); // hepsi çıkabilir
  expect(gizle(o).hal).toBe('dok');
  expect(gizle(gizle(o))).toEqual(gizle(o));
});

test('dökmek: doğru sırayla tamamlanınca başarılı; yanlışta tur bozulur; yalnız dok hâlinde', () => {
  const o0 = oyun(['mavi', 'mavi', 'sari']);
  let o = dok(o0, 'mavi');
  expect(o.dokulen).toEqual(['mavi']);
  expect(o.hal).toBe('dok');
  o = dok(dok(o, 'mavi'), 'sari');
  expect(o).toMatchObject({ hal: 'sonuc', basarili: 1, dokulen: ['mavi', 'mavi', 'sari'] });
  expect(dok(o, 'mor')).toBe(o);
  const y = dok(dok(o0, 'mavi'), 'mor');
  expect(y).toMatchObject({ hal: 'sonuc', basarili: 0, dokulen: ['mavi', 'mor'] });
  expect(o0.dokulen).toEqual([]);
  expect(dok({ ...o0, hal: 'goster' }, 'mavi').dokulen).toEqual([]);
});

test('turlar: tarif uzar; 2+ kazandı, 1 berabere, 0 kaybetti; bitince sonraki tur yok', () => {
  const oyna = (basarilar) => {
    let o = yeniOyun(tohum(9));
    basarilar.forEach((b, i) => {
      if (i > 0) { o = sonrakiTur(o, tohum(20 + i)); expect(o).toMatchObject({ tur: i, hal: 'goster', dokulen: [] }); expect(o.tarif.length).toBe(IKSIR.uzunluk[i]); }
      o = gizle(o);
      if (b) for (const r of o.tarif) o = dok(o, r);
      else o = dok(o, IKSIR.renkler.find((r) => r !== o.tarif[0]));
    });
    return o;
  };
  expect(oyunSonucu(oyna([true, true]))).toBeNull();
  expect(oyunSonucu(oyna([true, false, true]))).toBe('kazandi');
  expect(oyunSonucu(oyna([false, false, true]))).toBe('berabere');
  expect(oyunSonucu(oyna([false, false, false]))).toBe('kaybetti');
  const son = oyna([true, true, true]);
  expect(oyunBittiMi(son)).toBe(true);
  expect(sonrakiTur(son, tohum(1))).toBe(son);
  expect(sonrakiTur(gizle(yeniOyun(tohum(1))), tohum(1)).tur).toBe(0); // sonuç gelmeden geçilmez
});
