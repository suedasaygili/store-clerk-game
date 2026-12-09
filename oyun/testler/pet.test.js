// Evcil hayvan (Sueda 2026-12-09): arka odada yaşar; yatak alınınca gelir.
// Tasarım: docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md · Plan: docs/superpowers/plans/2026-12-09-evcil-hayvan.md
import { test, expect } from 'vitest';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt } from '../src/tezgah/dukkan.js';
import { yeniPet } from '../src/pet/petKurallari.js';
import { susBul } from '../src/veri/susler.js';
import { susGorunumu, donerMi, SUS_YERLERI } from '../src/tezgah/susCiz.js';

const dukkanli = (ek = {}) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 0, ...ek });
const acik = (ek = {}) => dukkanli({ genisleme: 1, ...ek });

/** Görünümün boyadığı pikseller: 'x,y' → renk. */
function boyama(g) {
  const m = new Map();
  g.ciz((r, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i += 1) for (let j = 0; j < h; j += 1) m.set(`${x + i},${y + j}`, r); });
  return m;
}

test('yatak ve mama kabı: zemin süsü, tasarımdaki fiyatlar (yatak orta 32, kap küçük 16), Sevimli sekmesinde', () => {
  const yatak = susBul('pet-yatagi');
  const kap = susBul('mama-kabi');
  expect(yatak).toMatchObject({ yer: ['zemin'], boy: 'orta', fiyat: 32, kategori: 'G' });
  expect(kap).toMatchObject({ yer: ['zemin'], boy: 'kucuk', fiyat: 16, kategori: 'G' });
});

test('oda kapalıyken yatak "yakında"; açıkken alınabilir', () => {
  expect(susDurumu(dukkanli({ sikke: 99 }), 'pet-yatagi')).toBe('yakinda');
  expect(susDurumu(acik({ sikke: 99 }), 'pet-yatagi')).toBe('alinabilir');
});

test('yatak alınınca hayvan gelir (varsayılan tekir kedi), ileti söyler; ikinci kez gelmez', () => {
  expect(yeniPet()).toEqual({ tur: 'kedi', renk: 'tekir', oyalama: 0, teslimSayaci: 0, buluntu: 0 });
  const { durum, ileti } = satinAl(acik({ sikke: 32 }), 'pet-yatagi');
  expect(durum.dukkan.pet).toEqual(yeniPet());
  expect(durum.dukkan.sikke).toBe(0);
  expect(ileti).toBe('Yatağa biri yerleşti!');
  // kap hayvanı değiştirmez
  const pet = { ...yeniPet(), oyalama: 1 };
  const r = satinAl({ ...durum, dukkan: { ...durum.dukkan, pet, sikke: 16 } }, 'mama-kabi');
  expect(r.durum.dukkan.pet).toBe(pet);
});

test('kap alınınca hayvan gelmez (yatak gerekir)', () => {
  const { durum } = satinAl(acik({ sikke: 16 }), 'mama-kabi');
  expect(durum.dukkan.pet).toBeUndefined();
});

test('yeni dalgada hayvan taşınır, oyalama sıfırlanır, buluntu ve sayaç korunur', () => {
  const pet = { ...yeniPet(), oyalama: 2, teslimSayaci: 1, buluntu: 3 };
  const d = acik({ pencere: [], raf: [], pet });
  const yeni = teslimEt(d, () => 0, 0);
  expect(yeni.dukkan.pet).toEqual({ ...pet, oyalama: 0 });
  // hayvansız dükkânda pet alanı yok
  expect(teslimEt(acik({ pencere: [], raf: [] }), () => 0, 0).dukkan.pet).toBeUndefined();
});

test('yatak ve kap 4 yönde çizilir: yatağın yanı ve arkası önden farklı, aynı tabana oturur; kap her yandan aynı', () => {
  expect(donerMi('pet-yatagi')).toBe(true);
  expect(donerMi('mama-kabi')).toBe(true);
  const on = SUS_YERLERI['pet-yatagi'];
  for (const yon of [1, 2, 3]) {
    const g = susGorunumu('pet-yatagi', yon);
    expect(g, String(yon)).not.toBe(on);
    expect(g.h, String(yon)).toBe(on.h);
    const b = boyama(g);
    expect([...b.keys()].some((k) => k.endsWith(`,${g.h - 1}`)), `yön ${yon} alt satır`).toBe(true);
    expect(b.get(`${g.test[0]},${g.test[1]}`), `yön ${yon} test pikseli`).toBeDefined();
  }
  expect([...boyama(susGorunumu('pet-yatagi', 1))]).not.toEqual([...boyama(susGorunumu('pet-yatagi', 2))]);
  expect(susGorunumu('mama-kabi', 2)).toBe(SUS_YERLERI['mama-kabi']);
});
