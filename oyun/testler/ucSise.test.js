// Mini oyun 4: Üç şişe (2026-12-09).
import { test, expect } from 'vitest';
import { UC_SISE, yeniOyun, takasUret, takasUygula, karistir, karistirmaBitti, sec, sonrakiTur, oyunBittiMi, oyunSonucu, siseYeri } from '../src/miniOyun/ucSise/ucSiseKurallari.js';

const tohum = (n) => { let x = n; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; };

test('ayarlar: 3 tur; takas sayısı artar, süresi kısalır; şişe yerleri alanda', () => {
  expect(UC_SISE.takas).toEqual([4, 6, 8]);
  expect(UC_SISE.sure).toEqual([420, 340, 260]);
  const y = [0, 1, 2].map(siseYeri);
  expect(y[0].x).toBeGreaterThan(0);
  expect(y[2].x).toBeLessThan(800);
  expect(y[1].x - y[0].x).toBe(y[2].x - y[1].x);
});

test('takaslar: iki farklı yer; iksirin yeri takaslarla izlenir', () => {
  const t = takasUret(8, tohum(4));
  expect(t.length).toBe(8);
  for (const [a, b] of t) { expect(a).not.toBe(b); expect([0, 1, 2]).toContain(a); expect([0, 1, 2]).toContain(b); }
  expect(takasUygula(0, [[0, 1]])).toBe(1);
  expect(takasUygula(1, [[0, 1]])).toBe(0);
  expect(takasUygula(0, [[1, 2]])).toBe(0);
  expect(takasUygula(2, [[0, 2], [0, 1], [1, 2]])).toBe(2);
});

test('akış: göster → karıştır → seç → sonuç; yalnız seç hâlinde seçilir', () => {
  const o = yeniOyun(tohum(2));
  expect(o).toMatchObject({ tur: 0, dogru: 0, hal: 'goster', secim: null });
  expect(o.takaslar.length).toBe(4);
  expect(sec(o, 0)).toBe(o);
  const k = karistir(o);
  expect(k.hal).toBe('karistir');
  expect(sec(k, 0)).toBe(k);
  const s = karistirmaBitti(k);
  expect(s).toMatchObject({ hal: 'sec', yer: takasUygula(o.yer, o.takaslar) });
  const dogru = sec(s, s.yer);
  expect(dogru).toMatchObject({ hal: 'sonuc', secim: s.yer, dogru: 1 });
  expect(sec(dogru, 0)).toBe(dogru);
  const yanlis = sec(s, (s.yer + 1) % 3);
  expect(yanlis.dogru).toBe(0);
});

test('sonraki tur: iksir yerinde kalır, takas artar; 3 turda 2+ kazandı, 1 berabere, 0 kaybetti', () => {
  const oyna = (dogrular) => {
    let o = yeniOyun(tohum(7));
    dogrular.forEach((d, i) => {
      if (i > 0) { expect(oyunBittiMi(o)).toBe(false); const once = o.yer; o = sonrakiTur(o, tohum(9 + i)); expect(o.yer).toBe(once); expect(o.takaslar.length).toBe(UC_SISE.takas[i]); expect(o.hal).toBe('goster'); }
      o = karistirmaBitti(karistir(o));
      o = sec(o, d ? o.yer : (o.yer + 1) % 3);
    });
    return o;
  };
  expect(oyunSonucu(oyna([true, false]))).toBeNull();
  expect(oyunBittiMi(oyna([true, true, false]))).toBe(true);
  expect(oyunSonucu(oyna([true, true, false]))).toBe('kazandi');
  expect(oyunSonucu(oyna([false, true, false]))).toBe('berabere');
  expect(oyunSonucu(oyna([false, false, false]))).toBe('kaybetti');
  const son = oyna([true, true, true]);
  expect(sonrakiTur(son, tohum(1))).toBe(son);
});
