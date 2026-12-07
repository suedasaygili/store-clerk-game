// Dikiş (Büyülü pelerin): iğneye iplik geçir, yırtığın iki yanındaki deliklere zikzak sırayla dik.
import { describe, it, expect } from 'vitest';
import { DELIKLER, SON_DELIK, dik, dikisBittiMi, dikisSayisi } from '../src/aletler/dikis/dikisKurallari.js';
import { yeniOyunDurumu, dikisGuncelle } from '../src/durum/oyunDurumu.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const iplikli = (dikilenler = []) => ({ iplik: true, dikilenler });
const YON = 'Dikiş karşı tarafa, bir aşağıya geçmeli';

describe('delikler', () => {
  it('10 delik zikzak sırasıyla: Sol 1, Sağ 1, Sol 2 … Sağ 5', () => {
    expect(DELIKLER).toHaveLength(10);
    expect(DELIKLER.slice(0, 3)).toEqual([{ yan: 'sol', sira: 0 }, { yan: 'sag', sira: 0 }, { yan: 'sol', sira: 1 }]);
    expect(DELIKLER[9]).toEqual({ yan: 'sag', sira: 4 });
    expect(SON_DELIK).toBe(9);
  });
});

describe('dik', () => {
  it('ipliksiz iğne dikmez, ileti yönlendirir (ceza yok)', () => {
    const d = { iplik: false, dikilenler: [] };
    expect(dik(d, 0)).toEqual({ dikis: d, hasar: null, ileti: 'Önce iğneye iplik geçir' });
  });
  it('ilk dikiş sol üstteki delikten başlar', () => {
    expect(dik(iplikli(), 0)).toEqual({ dikis: iplikli([0]), hasar: null, ileti: null });
    expect(dik(iplikli(), 1)).toEqual({ dikis: iplikli(), hasar: null, ileti: 'Dikişe sol üstteki ilk delikten başla' });
  });
  it('karşı taraftaki bir sonraki delik: iz yok', () => {
    expect(dik(iplikli([0]), 1)).toEqual({ dikis: iplikli([0, 1]), hasar: null, ileti: null });
    expect(dik(iplikli([0, 1]), 2).dikis.dikilenler).toEqual([0, 1, 2]);
  });
  it('aynı taraf, yukarısı ya da dikilmiş delik dikmez (yön iletisi, ceza yok)', () => {
    expect(dik(iplikli([0]), 2)).toEqual({ dikis: iplikli([0]), hasar: null, ileti: YON }); // aynı taraf
    expect(dik(iplikli([0, 1]), 1)).toEqual({ dikis: iplikli([0, 1]), hasar: null, ileti: YON }); // dikilmiş
    expect(dik(iplikli([0, 1, 2]), 1).ileti).toBe(YON); // yukarı
  });
  it('karşı tarafta delik atlamak: gevşek dikiş (kalıcı iz), sıra oradan sürer', () => {
    expect(dik(iplikli([0]), 3)).toEqual({
      dikis: iplikli([0, 3]), hasar: { tur: 'gevsek' }, ileti: 'Bir delik atlandı: dikiş gevşek kaldı',
    });
    expect(dik(iplikli([0, 3]), 4)).toEqual({ dikis: iplikli([0, 3, 4]), hasar: null, ileti: null });
  });
});

describe('bitiş', () => {
  it('son deliğe ulaşınca biter; dikiş sayısı = delik sayısı - 1', () => {
    expect(dikisBittiMi(iplikli([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]))).toBe(true);
    expect(dikisBittiMi(iplikli([0, 1, 2]))).toBe(false);
    expect(dikisBittiMi(iplikli([0, 9]))).toBe(true);
    expect(dikisSayisi(iplikli())).toBe(0);
    expect(dikisSayisi(iplikli([0]))).toBe(0);
    expect(dikisSayisi(iplikli([0, 1, 2]))).toBe(2);
  });
});

describe('durum ve teslim', () => {
  it('yeni durumda iplik yok, dikiş yok', () => {
    const d = yeniOyunDurumu(null);
    expect(d.dikis).toEqual({ iplik: false, dikilenler: [] });
    expect(dikisGuncelle(d, { iplik: true }).dikis).toEqual({ iplik: true, dikilenler: [] });
    expect(d.dikis.iplik).toBe(false);
  });
  it('gevşek dikişi müşteri fark eder', () => {
    expect(musteriTepkisi([{ tur: 'gevsek' }], { mutluSoz: 'x' }).sozler).toContain('Dikişlerden biri gevşek duruyor.');
  });
});
