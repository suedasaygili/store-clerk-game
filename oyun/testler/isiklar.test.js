// Kategori B · Işıklar (dekorasyon; Sueda 2026-12-07). Ortak kurallar: boy sınıfı en büyük ölçü, yer etiketi.
import { test, expect } from 'vitest';
import { ISIK_SUSLERI, ISIK_CIZIMLERI, isikBul } from '../src/veri/susler/isiklar.js';

const BOYLAR = { kucuk: { w: 12, h: 12 }, orta: { w: 16, h: 24 }, buyuk: { w: 24, h: 32 }, mobilya: { w: 40, h: 48 } };
const YERLER = ['duvar', 'tavan', 'yuzey', 'zemin'];

/** Çizimi bir ızgaraya boyar: { 'x,y': renk }; kutu dışına taşan boyamayı da yakalar. */
function boya(cizim, kare = 0) {
  const izgara = {};
  const tasan = [];
  cizim.ciz((renk, x, y, w, h) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) {
      if (i < 0 || j < 0 || i >= cizim.w || j >= cizim.h) tasan.push([i, j]);
      izgara[`${i},${j}`] = renk;
    }
  }, kare);
  return { izgara, tasan };
}

test('her ışık süsü sözleşmedeki satır biçiminde: id, ad, fiyat, yer (+ boy, kategori)', () => {
  for (const s of ISIK_SUSLERI) {
    expect(typeof s.id).toBe('string');
    expect(typeof s.ad).toBe('string');
    expect(s.fiyat).toBeGreaterThan(0);
    expect(s.kategori).toBe('isiklar');
    expect(Object.keys(BOYLAR)).toContain(s.boy);
    expect(s.yer.length).toBeGreaterThan(0);
    for (const y of s.yer) expect(YERLER).toContain(y);
  }
  expect(isikBul('avize').ad).toBe('Mumlu avize');
});

test('idler benzersiz ve bugünkü katalogdaki "samdan" ile çakışmaz', () => {
  const idler = ISIK_SUSLERI.map((s) => s.id);
  expect(new Set(idler).size).toBe(idler.length);
  expect(idler).not.toContain('samdan');
});

test('her süsün çizimi var; ölçü boy sınıfını aşmaz', () => {
  for (const s of ISIK_SUSLERI) {
    const c = ISIK_CIZIMLERI[s.id];
    expect(c, s.id).toBeDefined();
    expect(c.w, s.id).toBeLessThanOrEqual(BOYLAR[s.boy].w);
    expect(c.h, s.id).toBeLessThanOrEqual(BOYLAR[s.boy].h);
  }
});

test('çizim kutusunun dışına taşmaz, test pikseli boyalı ve iki karede aynı', () => {
  for (const s of ISIK_SUSLERI) {
    const c = ISIK_CIZIMLERI[s.id];
    const a = boya(c, 0), b = boya(c, 1);
    expect(a.tasan, s.id).toEqual([]);
    expect(b.tasan, s.id).toEqual([]);
    const t = `${c.test[0]},${c.test[1]}`;
    expect(a.izgara[t], s.id).toBeDefined();
    expect(b.izgara[t], s.id).toBe(a.izgara[t]);
  }
});

test('alev titrer: iki kare farklı, alev çekirdekleri boyalı ve kutunun içinde', () => {
  for (const s of ISIK_SUSLERI) {
    const c = ISIK_CIZIMLERI[s.id];
    const a = boya(c, 0).izgara, b = boya(c, 1).izgara;
    expect(c.alevler.length, s.id).toBeGreaterThan(0);
    for (const [x, y] of c.alevler) expect(a[`${x},${y}`], s.id).toBeDefined();
    expect(JSON.stringify(a), s.id).not.toBe(JSON.stringify(b));
  }
});

test('ışıklar zemine konmaz; tavan, duvar ve yüzey için en az birer ışık var', () => {
  for (const s of ISIK_SUSLERI) expect(s.yer).not.toContain('zemin');
  for (const yer of ['tavan', 'duvar', 'yuzey']) expect(ISIK_SUSLERI.some((s) => s.yer.includes(yer))).toBe(true);
});

test('varsayılan yer: pencereye ve yan raflara binmez; yüzey süsü tezgâhın üstüne oturur; ışıklar birbirine binmez', () => {
  const kutular = [];
  for (const s of ISIK_SUSLERI) {
    const c = ISIK_CIZIMLERI[s.id];
    expect(c.x, s.id).toBeGreaterThanOrEqual(66);            // sol raf x < 66
    expect(c.x + c.w, s.id).toBeLessThanOrEqual(264);        // sağ raf x > 264
    expect(c.x + c.w <= 121 || c.x >= 209, s.id).toBe(true); // pencere x 121–209
    if (s.yer[0] === 'yuzey') expect(c.y + c.h, s.id).toBe(118);
    for (const k of kutular) {
      const biner = c.x < k.x + k.w && k.x < c.x + c.w && c.y < k.y + k.h && k.y < c.y + c.h;
      expect(biner, `${s.id} / ${k.id}`).toBe(false);
    }
    kutular.push({ id: s.id, ...c });
  }
});

test('ek fikirler (Sueda 2026-12-08): fenerin renk çeşitleri ve tema etiketli süsler', () => {
  const idler = ISIK_SUSLERI.map((s) => s.id);
  for (const id of ['asma-fener-mavi', 'asma-fener-yesil', 'kabak-fener', 'kar-mumu']) expect(idler).toContain(id);
  expect(isikBul('kabak-fener').tema).toBe('cadilar-bayrami');
  expect(isikBul('kar-mumu').tema).toBe('kis');
  for (const s of ISIK_SUSLERI) if (s.tema) expect(['cadilar-bayrami', 'kis']).toContain(s.tema);
  // Renk çeşidi aynı biçimde, farklı renkte
  const [a, m] = [ISIK_CIZIMLERI['asma-fener'], ISIK_CIZIMLERI['asma-fener-mavi']];
  expect([m.w, m.h]).toEqual([a.w, a.h]);
});
