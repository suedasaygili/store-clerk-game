// Mini oyun 12: Yıldız falı (2026-12-09).
import { test, expect } from 'vitest';
import { TAKIMYILDIZLAR, yeniOyun, takimyildiz, gokYildizlari, yildizSec, geriAl, tamam, sayim, oyunSonucu } from '../src/miniOyun/yildizFali/yildizFaliKurallari.js';

const oyun = (tak = 'kedi') => ({ tak, cizilen: [], secili: null, hal: 'ciz' });
const ciz = (o, yol) => yol.reduce((x, i) => yildizSec(x, i), o);

test('3 takımyıldız; her biri gökte 10 yıldız, çizgiler geçerli; yıldızlar alanda', () => {
  expect(TAKIMYILDIZLAR.map((t) => t.id)).toEqual(['kedi', 'kazan', 'anahtar']);
  for (const t of TAKIMYILDIZLAR) {
    const gok = gokYildizlari(t.id);
    expect(gok.length).toBe(10);
    for (const y of gok) { expect(y.x).toBeGreaterThan(40); expect(y.x).toBeLessThan(760); expect(y.y).toBeGreaterThan(40); expect(y.y).toBeLessThan(520); }
    for (const [a, b] of t.cizgiler) { expect(a).toBeLessThan(b); expect(b).toBeLessThan(t.yildizlar.length); }
  }
  expect(yeniOyun(() => 0)).toEqual(oyun('kedi'));
  expect(yeniOyun(() => 0.99).tak).toBe('anahtar');
  expect(takimyildiz('kazan').ad).toBe('Kazan');
});

test('çizmek: iki yıldız bir çizgi, çizim son yıldızdan sürer; aynı yıldız bırakır; tekrar çizgi eklenmez', () => {
  let o = ciz(oyun(), [0, 2]);
  expect(o.cizilen).toEqual([[0, 2]]);
  expect(o.secili).toBe(2);
  o = ciz(o, [3]);
  expect(o.cizilen).toEqual([[0, 2], [2, 3]]);
  o = ciz(o, [3]);
  expect(o.secili).toBeNull();
  o = ciz(o, [2, 0]);
  expect(o.cizilen).toEqual([[0, 2], [2, 3]]); // [2,0] zaten var
  expect(geriAl(o).cizilen).toEqual([[0, 2]]);
  expect(geriAl(oyun())).toEqual(oyun());
});

test('sonuç: tam doğru kazandı; yarısı berabere; az ya da fazlalı; bitince çizilmez', () => {
  const kedi = takimyildiz('kedi');
  let tam = oyun();
  for (const [a, b] of kedi.cizgiler) tam = yildizSec(yildizSec(yildizSec(tam, a), b), b);
  expect(sayim(tam)).toEqual({ dogru: kedi.cizgiler.length, yanlis: 0, toplam: kedi.cizgiler.length });
  expect(oyunSonucu(tam)).toBeNull();
  const bitti = tamam(tam);
  expect(oyunSonucu(bitti)).toBe('kazandi');
  expect(yildizSec(bitti, 0)).toBe(bitti);
  expect(tamam(bitti)).toBe(bitti);
  const fazlali = tamam(ciz(tam, [6, 7]));
  expect(oyunSonucu(fazlali)).toBe('berabere');
  let yarim = oyun();
  for (const [a, b] of kedi.cizgiler.slice(0, Math.ceil(kedi.cizgiler.length / 2))) yarim = yildizSec(yildizSec(yildizSec(yarim, a), b), b);
  expect(oyunSonucu(tamam(yarim))).toBe('berabere');
  expect(oyunSonucu(tamam(ciz(oyun(), [6, 7, 8])))).toBe('kaybetti');
});
