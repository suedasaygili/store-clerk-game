// Taş yuvası: taşı yuvaya oturt, 4 tırnağı karşılıklı sırayla kapat (Sueda kartta seçti).
import { describe, it, expect } from 'vitest';
import { TIRNAKLAR, karsisi, tirnakKapat, tasBittiMi, tasAlinabilirMi, tasDuzeni, siradakiTas, hepsiYerindeMi } from '../src/aletler/tas/tasKurallari.js';
import { yeniOyunDurumu, tasGuncelle } from '../src/durum/oyunDurumu.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const yuvada = (kapali = []) => ({ yuvada: true, kapali });

describe('tırnaklar', () => {
  it('dört tırnak, saat yönünde; karşısı iki ileride', () => {
    expect(TIRNAKLAR).toEqual(['Sol üst', 'Sağ üst', 'Sağ alt', 'Sol alt']);
    expect([0, 1, 2, 3].map(karsisi)).toEqual([2, 3, 0, 1]);
  });
});

describe('tirnakKapat', () => {
  it('taş yuvada değilken kapanmaz, ileti yönlendirir (ceza yok)', () => {
    const r = tirnakKapat({ yuvada: false, kapali: [] }, 0);
    expect(r).toEqual({ tas: { yuvada: false, kapali: [] }, hasar: null, ileti: 'Önce taşı yuvaya oturt' });
  });
  it('ilk tırnak serbest', () => {
    expect(tirnakKapat(yuvada(), 1)).toEqual({ tas: yuvada([1]), hasar: null, ileti: null });
  });
  it('ikinci tırnak karşıdaysa iz yok', () => {
    expect(tirnakKapat(yuvada([0]), 2)).toEqual({ tas: yuvada([0, 2]), hasar: null, ileti: null });
    expect(tirnakKapat(yuvada([3]), 1).hasar).toBe(null);
  });
  it('ikinci tırnak komşuysa taş eğri oturur (kalıcı iz), tırnak yine kapanır', () => {
    expect(tirnakKapat(yuvada([0]), 1)).toEqual({
      tas: yuvada([0, 1]), hasar: { tur: 'egri' }, ileti: 'Taş eğri oturdu, tırnakları karşılıklı kapatmak lazımdı',
    });
    expect(tirnakKapat(yuvada([0]), 3).hasar).toEqual({ tur: 'egri' });
  });
  it('karar yalnız ikinci tırnakta: üçüncü ve dördüncü iz yazmaz', () => {
    expect(tirnakKapat(yuvada([0, 1]), 2).hasar).toBe(null);
    expect(tirnakKapat(yuvada([0, 2]), 1).hasar).toBe(null);
    expect(tirnakKapat(yuvada([0, 2, 1]), 3)).toEqual({ tas: yuvada([0, 2, 1, 3]), hasar: null, ileti: null });
  });
  it('kapalı tırnağa yeniden tıklamak hiçbir şeyi değiştirmez', () => {
    const t = yuvada([0]);
    expect(tirnakKapat(t, 0)).toEqual({ tas: t, hasar: null, ileti: null });
  });
});

describe('bitiş ve taşı geri alma', () => {
  it('taş yuvada ve 4 tırnak kapalıysa biter', () => {
    expect(tasBittiMi(yuvada([0, 2, 1, 3]))).toBe(true);
    expect(tasBittiMi(yuvada([0, 2, 1]))).toBe(false);
    expect(tasBittiMi({ yuvada: false, kapali: [] })).toBe(false);
  });
  it('hiç tırnak kapanmadıysa taş geri alınır, kapandıysa kilitli', () => {
    expect(tasAlinabilirMi(yuvada())).toBe(true);
    expect(tasAlinabilirMi(yuvada([0]))).toBe(false);
  });
});

describe('durum ve teslim', () => {
  it('yeni durumda taş yuvada değil, tırnaklar açık; tasGuncelle eskisini değiştirmez', () => {
    const d = yeniOyunDurumu(null);
    expect(d.tas).toEqual({ yuvada: false, kapali: [] });
    const y = tasGuncelle(d, { yuvada: true });
    expect(y.tas).toEqual({ yuvada: true, kapali: [] });
    expect(d.tas.yuvada).toBe(false);
  });
  it('eğri taşı müşteri fark eder', () => {
    const t = musteriTepkisi([{ tur: 'egri' }], { mutluSoz: 'x' });
    expect(t.sozler).toContain('Taş biraz eğri oturmuş.');
  });
});

describe('eşyaya göre düzen (rün grubu: değnek, muska, bilezik…)', () => {
  it('verisi olmayan eşya (yüzük) eski yuvayı ve tırnak yerlerini kullanır', () => {
    const d = tasDuzeni({ id: 'buyulu-yuzuk' });
    expect(d.yuvalar).toEqual([{ cx: 100, cy: 50 }]);
    expect(d.tas).toMatchObject({ w: 20, h: 14 });
    expect(d.tirnaklar).toEqual([[-11, -7], [10, -7], [10, 6], [-11, 6]]);
  });
  it('eşyanın tasYuvasi verisi yuvaları, taş boyunu ve tırnak yerlerini verir', () => {
    const d = tasDuzeni({ tasYuvasi: { yuvalar: [{ cx: 50, cy: 60 }, { cx: 90, cy: 60 }], tas: { w: 16, h: 12, malzeme: 'camMavi' } } });
    expect(d.yuvalar).toHaveLength(2);
    expect(d.tirnaklar).toEqual([[-9, -6], [8, -6], [8, 5], [-9, 5]]);
  });
  it('birden çok taş: biri yerine oturunca sıradaki masaya gelir; sonuncuda durum değişmez', () => {
    const ilk = { yuvada: true, kapali: [0, 2, 1, 3] };
    const ikinci = siradakiTas(ilk, 2);
    expect(ikinci).toEqual({ yuvada: false, kapali: [], biten: [0] });
    expect(hepsiYerindeMi(ikinci, 2)).toBe(false);
    const son = { ...ikinci, yuvada: true, kapali: [1, 3, 0, 2] };
    expect(siradakiTas(son, 2)).toBe(son);
    expect(hepsiYerindeMi(son, 2)).toBe(true);
    expect(siradakiTas({ yuvada: true, kapali: [0] }, 2)).toEqual({ yuvada: true, kapali: [0] }); // bitmeden ilerlemez
    expect(hepsiYerindeMi(ilk, 1)).toBe(true); // tek taş: eski bitiş
  });
});
