import { describe, test, expect } from 'vitest';
import { kusurKonumu, gorunenKusurlar, surukle, DERECE_PIKSEL } from '../src/mekanik/dondurme.js';

const KURE = { x: 420, y: 250, r: 164 };
const ON = { id: 'on', ad: 'Ön', boylam: 0, enlem: 0, r: 30 };
const ARKA = { id: 'arka', ad: 'Arka', boylam: 180, enlem: 0, r: 30 };
const SAG = { id: 'sag', ad: 'Sağ', boylam: 90, enlem: 0, r: 30 };
const UST = { id: 'ust', ad: 'Üst', boylam: 0, enlem: 90, r: 30 };
const SABIT = { id: 'ayak', ad: 'Ayak', x: 430, y: 440, r: 25 };

describe('kusurKonumu', () => {
  test('öndeki kusur kürenin ortasında ve görünür', () => {
    const k = kusurKonumu(ON, 0, KURE);
    expect(k.x).toBeCloseTo(420);
    expect(k.y).toBeCloseTo(250);
    expect(k.gorunur).toBe(true);
  });

  test('arkadaki kusur 0 derecede görünmez', () => {
    expect(kusurKonumu(ARKA, 0, KURE).gorunur).toBe(false);
  });

  test('küre 180 derece dönünce arkadaki kusur öne gelir', () => {
    const k = kusurKonumu(ARKA, 180, KURE);
    expect(k.gorunur).toBe(true);
    expect(k.x).toBeCloseTo(420);
  });

  test('küre 90 derece dönünce öndeki kusur sağ kenara kayar', () => {
    const k = kusurKonumu(ON, 90, KURE);
    expect(k.x).toBeCloseTo(420 + 164);
  });

  test('tam kenardaki kusur görünmez sayılır (ince şerit)', () => {
    expect(kusurKonumu(SAG, 0, KURE).gorunur).toBe(false);
  });

  test('kutuptaki (üst) kusur dönmekle yer değiştirmez', () => {
    const a = kusurKonumu(UST, 0, KURE);
    const b = kusurKonumu(UST, 120, KURE);
    expect(b.x).toBeCloseTo(a.x);
    expect(b.y).toBeCloseTo(250 - 164);
  });

  test('ayaktaki (sabit) kusur dönmeden etkilenmez, hep görünür', () => {
    expect(kusurKonumu(SABIT, 137, KURE)).toEqual({ x: 430, y: 440, gorunur: true });
  });
});

describe('gorunenKusurlar', () => {
  test('yalnızca öndekileri, ekrandaki konumlarıyla döner', () => {
    const g = gorunenKusurlar([ON, ARKA, SABIT], 0, KURE);
    expect(g.map((k) => k.id)).toEqual(['on', 'ayak']);
    expect(g[0]).toMatchObject({ id: 'on', ad: 'Ön', r: 30 });
    expect(g[0].x).toBeCloseTo(420);
  });

  test('verilen kusurları değiştirmez', () => {
    gorunenKusurlar([ON], 90, KURE);
    expect(ON).toEqual({ id: 'on', ad: 'Ön', boylam: 0, enlem: 0, r: 30 });
  });
});

describe('surukle', () => {
  test('sağa sürükleyince açı artar', () => {
    expect(surukle(0, 100)).toBeCloseTo(100 * DERECE_PIKSEL);
  });

  test('açı 0–360 arasında kalır', () => {
    expect(surukle(350, 100 / DERECE_PIKSEL * 0.2)).toBeCloseTo(10);
    expect(surukle(10, -20 / DERECE_PIKSEL)).toBeCloseTo(350);
  });
});

import { kureUstundeMi } from '../src/mekanik/dondurme.js';

describe('kureUstundeMi', () => {
  test('merkez kürenin üstünde', () => expect(kureUstundeMi({ x: 420, y: 250 }, KURE)).toBe(true));
  test('kenar dahil', () => expect(kureUstundeMi({ x: 420 + 164, y: 250 }, KURE)).toBe(true));
  test('kenarın 1 px dışı değil', () => expect(kureUstundeMi({ x: 420 + 165, y: 250 }, KURE)).toBe(false));
});

import { ekrandanKureye } from '../src/mekanik/dondurme.js';

describe('ekrandanKureye', () => {
  test('kusurKonumu ile gidip gelince aynı boylam/enlem', () => {
    const nokta = kusurKonumu({ boylam: 30, enlem: 10 }, 50, KURE);
    const geri = ekrandanKureye(nokta, 50, KURE);
    expect(geri.boylam).toBeCloseTo(30, 2);
    expect(geri.enlem).toBeCloseTo(10, 2);
  });

  test('açı 0 iken kürenin merkezi = boylam 0, enlem 0', () => {
    const g = ekrandanKureye({ x: KURE.x, y: KURE.y }, 0, KURE);
    expect(g.boylam).toBeCloseTo(0);
    expect(g.enlem).toBeCloseTo(0);
  });

  test('boylam −180..180 arasında döner', () => {
    const g = ekrandanKureye(kusurKonumu({ boylam: -20, enlem: 0 }, 300, KURE), 300, KURE);
    expect(g.boylam).toBeCloseTo(-20, 2);
  });

  test('kürenin dışındaki nokta → null', () => {
    expect(ekrandanKureye({ x: KURE.x + KURE.r + 5, y: KURE.y }, 0, KURE)).toBeNull();
  });
});
