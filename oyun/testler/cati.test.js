// Çatı katı (dükkân genişletme 2, gece modu; Claude'un kararları): arka oda açıkken sikkeyle açılır, odanın üstünde.
// Tasarım: docs/superpowers/specs/2026-12-09-cati-kati-design.md
import { test, expect } from 'vitest';
import {
  CATI, CATI_FIYATI, CATI_ALANLARI, CATI_ARKA, CATI_KACIS, TUM_ODA_ALANLARI, ODA_ALANLARI,
  catiAcikMi, catiyiAc, catiIletisi, odaAlanlari, cizimSirasi,
} from '../src/dekor/oda.js';
import { baslangicDurumu, yeniDukkan, satinAl, teslimEt } from '../src/tezgah/dukkan.js';
import { konumOner, yerlesebilirMi } from '../src/dekor/yerlesimKurallari.js';
import { susBul } from '../src/veri/susler.js';

const dukkanli = (ek = {}) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 0, ...ek });

test('sabitler: çatı odanın tam üstünde, aynı boyda; fiyat 120', () => {
  expect(CATI).toEqual({ x: 400, y: -130, w: 330, h: 130 });
  expect(CATI_FIYATI).toBe(120);
  expect(CATI_KACIS.x).toBe(CATI_ARKA.x + CATI_ARKA.w / 2);
});

test('çatı alanları yalnız genisleme 2 iken; hepsi çatının içinde ve arka duvarın genişliğinde', () => {
  expect(catiAcikMi(dukkanli({ genisleme: 1 }).dukkan)).toBe(false);
  expect(catiAcikMi(dukkanli({ genisleme: 2 }).dukkan)).toBe(true);
  // yan duvarlar (2026-12-10) sanal dikdörtgenler (x ≥ 1000): ayrıca yanDuvar.test.js'te
  const yansiz = (a) => Object.fromEntries(Object.entries(a).map(([k, r]) => [k, r.filter((q) => q.x < 1000)]));
  expect(yansiz(odaAlanlari(dukkanli({ genisleme: 1 }).dukkan))).toEqual(ODA_ALANLARI);
  const iki = yansiz(odaAlanlari(dukkanli({ genisleme: 2 }).dukkan));
  for (const alan of ['tavan', 'duvar', 'zemin']) {
    expect(iki[alan]).toEqual([...ODA_ALANLARI[alan], ...CATI_ALANLARI[alan]]);
    for (const r of CATI_ALANLARI[alan]) {
      expect(r.x, alan).toBeGreaterThanOrEqual(CATI.x + CATI_ARKA.x);
      expect(r.x + r.w, alan).toBeLessThanOrEqual(CATI.x + CATI_ARKA.x + CATI_ARKA.w);
      expect(r.y, alan).toBeGreaterThanOrEqual(CATI.y);
      expect(r.y + r.h, alan).toBeLessThanOrEqual(CATI.y + CATI.h);
    }
  }
  expect(CATI_ALANLARI.zemin[0].taban).toBe(CATI.y + 84);
  expect(TUM_ODA_ALANLARI.zemin).toEqual([...ODA_ALANLARI.zemin, ...CATI_ALANLARI.zemin]);
});

test('çatıyı aç: önce arka oda; 120 sikke düşer; yetmezse durum aynı ve ileti; açıksa zaten açık', () => {
  const odasiz = dukkanli({ sikke: 500 });
  expect(catiyiAc(odasiz).durum).toBe(odasiz);
  expect(catiyiAc(odasiz).ileti).toContain('Önce arka odayı aç');
  const az = dukkanli({ genisleme: 1, sikke: 100 });
  expect(catiyiAc(az).durum).toBe(az);
  expect(catiyiAc(az).ileti).toContain('20 sikke daha lazım');
  const r = catiyiAc(dukkanli({ genisleme: 1, sikke: 130 }));
  expect(r.durum.dukkan.sikke).toBe(10);
  expect(r.durum.dukkan.genisleme).toBe(2);
  expect(r.ileti).toContain('Çatı katı açıldı');
  const r2 = catiyiAc(r.durum);
  expect(r2.durum).toBe(r.durum);
  expect(r2.ileti).toContain('zaten açık');
});

test('çatı zemininde derinlik: altı çatının arka (−46) ile ön (−6) çizgisi arasında', () => {
  const koltuk = susBul('kabak-koltuk');
  const ek = odaAlanlari(dukkanli({ genisleme: 2 }).dukkan);
  const arka = konumOner(koltuk, 520, -200, ek);
  expect(arka.y + koltuk.h).toBe(-46);
  const on = konumOner(koltuk, 520, -30, ek);
  expect(on.y + koltuk.h).toBe(-6);
  expect(yerlesebilirMi(koltuk, on, { ekAlanlar: ek }).tamam).toBe(true);
  // çatı kapalıyken oraya konmaz
  expect(yerlesebilirMi(koltuk, on, { ekAlanlar: odaAlanlari(dukkanli({ genisleme: 1 }).dukkan) }).tamam).toBe(false);
});

test('çizim sırası çatı zeminini de tanır (arkadan öne)', () => {
  const kutular = [
    { id: 'on', x: 500, y: -6 - 20, w: 20, h: 20 },
    { id: 'arka', x: 505, y: -46 - 28, w: 29, h: 28 },
  ];
  expect(cizimSirasi(kutular, TUM_ODA_ALANLARI)).toEqual(['arka', 'on']);
});

test('oda zemini dolunca yeni zemin süsü çatıya konur; yeni dalgada çatı açık kalır', () => {
  let d = dukkanli({ genisleme: 2, sikke: 99999 });
  const zemin = ['kabak-koltuk', 'kedi-koltuk', 'hediye-koltuk', 'iksir-dolabi', 'hazine-sandigi', 'tasinma-kutusu', 'buyuk_saksi'];
  for (const id of zemin) d = satinAl(d, id).durum;
  const yerler = zemin.map((id) => d.dukkan.yerlesim[id]).filter(Boolean);
  expect(yerler.length).toBe(zemin.length);
  // ilk boş yer araması önce oda: ilk süs odada
  expect(d.dukkan.yerlesim['kabak-koltuk'].y).toBeGreaterThanOrEqual(0);
  d = { ...d, dukkan: { ...d.dukkan, pencere: [], raf: [] } };
  expect(teslimEt(d, () => 0, 0).dukkan.genisleme).toBe(2);
});

test('çatıdaki ileti: Katalog ve Düzenle\'ye yönlendirir', () => {
  expect(catiIletisi()).toContain('Çatı katı');
  expect(catiIletisi()).toContain('Düzenle');
});

// Çizim: sahte tuvalde her pikselin rengi
import { catiyiBoya, merdivenBoya, CATI_RENK, MERDIVEN } from '../src/tezgah/catiCiz.js';
import { ODA_RENK } from '../src/tezgah/odaCiz.js';

const tuval = () => {
  const p = new Map(); let renk = null;
  return { p, ctx: { set fillStyle(v) { renk = v; }, fillRect(x, y, w, h) { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) p.set(`${i},${j}`, renk); } } };
};

test('çatı çizimi: her piksel boyanır; ortada yuvarlak pencere camı, tepede mahya kirişi, arka duvarın altında tahta zemin', () => {
  const { p, ctx } = tuval();
  catiyiBoya(ctx, CATI.w, CATI.h);
  for (let y = 0; y < CATI.h; y += 3) for (let x = 0; x < CATI.w; x += 3) expect(p.has(`${x},${y}`), `${x},${y}`).toBe(true);
  expect([CATI_RENK.cam, CATI_RENK.camAcik]).toContain(p.get(`${CATI_KACIS.x - 3},${30 + 2}`));
  expect(p.get(`${CATI_KACIS.x},2`)).toBe(CATI_RENK.mertek);
  expect([ODA_RENK.tahta, ODA_RENK.tahtaKoyu, ODA_RENK.tahtaAcik]).toContain(p.get(`${CATI_KACIS.x + 3},110`));
});

test('merdiven: kapalıyken tabela var, açıkken tepede ışık var; ikisi de merdiven kutusunun içinde', () => {
  const kapali = tuval(); merdivenBoya(kapali.ctx, false);
  const acik = tuval(); merdivenBoya(acik.ctx, true);
  expect([...kapali.p.values()]).toContain(ODA_RENK.tabela);
  expect([...acik.p.values()]).not.toContain(ODA_RENK.tabela);
  expect([...acik.p.values()]).toContain(CATI_RENK.isik);
  for (const k of [...kapali.p.keys(), ...acik.p.keys()]) {
    const [x, y] = k.split(',').map(Number);
    expect(x >= 0 && x < MERDIVEN.x + MERDIVEN.w + 4 && y >= 0 && y < MERDIVEN.y + MERDIVEN.h + 2, k).toBe(true);
  }
});
