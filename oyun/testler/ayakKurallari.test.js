import { describe, test, expect } from 'vitest';
import {
  AYAK, AYAK_MERKEZ, ayakOdagi, buyut, ayakParcalari, tutkalSur, ayakIlerleme, ayakBittiMi,
} from '../src/aletler/ayak/ayakKurallari.js';
import { catlakCizgileri } from '../src/aletler/incele/catlakSekli.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const KURE = KRISTAL_KURE.kure;
const KILCAL = KRISTAL_KURE.kusurlar.find((k) => k.id === 'kilcal-catlak');
const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const odak = ayakOdagi(KURE);
const parcalar = ayakParcalari(KILCAL, KURE);
const hepsi = parcalar.map((_, i) => i);

describe('büyütme', () => {
  test('ayak 3 kat büyür (Sueda: ince işçilik olmasın)', () => {
    expect(AYAK.buyutme).toBe(3);
  });
  test('ayağın odağı ayak gövdesinin ortası: kürenin altında, kılcal çatlağın hizasında', () => {
    expect(odak).toEqual({ x: KURE.x, y: 440 });
  });
  test('odak ekranın ortasına gelir, uzaklıklar 3 katına çıkar', () => {
    expect(buyut(odak, odak)).toEqual(AYAK_MERKEZ);
    const p = buyut({ x: odak.x + 10, y: odak.y - 5 }, odak);
    expect(p).toEqual({ x: AYAK_MERKEZ.x + 30, y: AYAK_MERKEZ.y - 15 });
  });
});

describe('ayakParcalari', () => {
  test('ilk parça çatlağın büyütülmüş merkezi', () => {
    expect(parcalar[0]).toEqual(buyut({ x: KILCAL.x, y: KILCAL.y }, odak));
  });
  test('her kolun ucu, İncele çizimindeki ucun büyütülmüşü; araları en çok parcaAraligi', () => {
    const uclar = catlakCizgileri(KILCAL, 0, KURE).map(([, b]) => buyut(b, odak));
    for (const u of uclar) expect(parcalar.some((p) => uzaklik(p, u) < 1e-9)).toBe(true);
    for (let i = 1; i < parcalar.length; i++) {
      const enYakin = Math.min(...parcalar.slice(0, i).map((q) => uzaklik(q, parcalar[i])));
      expect(enYakin).toBeLessThanOrEqual(AYAK.parcaAraligi + 1e-9);
    }
  });
  test('en az 12 parça (kol boyu 60 px)', () => {
    expect(parcalar.length).toBeGreaterThanOrEqual(12);
  });
});

describe('tutkalSur', () => {
  test('kalem yarıçapı cömert: 24 px', () => {
    expect(AYAK.kalemYaricap).toBe(24);
  });
  test('kalemin yolu bir parçaya 24 px yaklaşınca o parça dolar, uzaktakiler dolmaz', () => {
    const p = parcalar[0];
    const yol = [{ x: p.x - 30, y: p.y + 20 }, { x: p.x + 30, y: p.y + 20 }];
    const dolan = tutkalSur([], parcalar, yol[0], yol[1]);
    expect(dolan).toContain(0);
    for (const i of dolan) {
      const q = parcalar[i];
      const enYakin = Math.abs(q.y - (p.y + 20)) <= 24 || uzaklik(q, yol[0]) <= 24 || uzaklik(q, yol[1]) <= 24;
      expect(enYakin).toBe(true);
    }
    expect(dolan.length).toBeLessThan(parcalar.length);
  });
  test('yalnızca tıklamak (önceki = şimdiki) da o noktayı doldurur', () => {
    expect(tutkalSur([], parcalar, parcalar[0], parcalar[0])).toContain(0);
  });
  test('dolan parça kalıcı; sonuç sıralı, tekrarsız ve girdiyi değiştirmez', () => {
    const once = [3, 0];
    const sonra = tutkalSur(once, parcalar, parcalar[0], parcalar[0]);
    expect(once).toEqual([3, 0]);
    expect(sonra).toEqual([...new Set(sonra)].sort((a, b) => a - b));
    expect(sonra).toContain(3);
  });
  test('çatlaktan uzakta sürmek hiçbir şey yapmaz (iz yok, ceza yok)', () => {
    const uzak = { x: AYAK_MERKEZ.x - 300, y: AYAK_MERKEZ.y + 200 };
    expect(tutkalSur([], parcalar, uzak, { x: uzak.x + 50, y: uzak.y })).toEqual([]);
  });
  test('onceki yoksa (yeni basıldı) yalnızca şimdiki nokta sayılır', () => {
    expect(tutkalSur([], parcalar, null, parcalar[0])).toContain(0);
  });
});

describe('ilerleme ve bitiş', () => {
  test('ilerleme dolan / toplam', () => {
    expect(ayakIlerleme([], parcalar)).toBe(0);
    expect(ayakIlerleme(hepsi, parcalar)).toBe(1);
    expect(ayakIlerleme([0, 1], parcalar)).toBeCloseTo(2 / parcalar.length);
  });
  test('hepsi dolunca biter, bir eksikse bitmez', () => {
    expect(ayakBittiMi(hepsi, parcalar)).toBe(true);
    expect(ayakBittiMi(hepsi.slice(1), parcalar)).toBe(false);
  });
  test('her kol boyunca tek bir sürüşle bütün çatlak dolar (zorlamasın)', () => {
    let d = [];
    for (const [a, b] of catlakCizgileri(KILCAL, 0, KURE)) d = tutkalSur(d, parcalar, buyut(a, odak), buyut(b, odak));
    expect(ayakBittiMi(d, parcalar)).toBe(true);
  });
});
