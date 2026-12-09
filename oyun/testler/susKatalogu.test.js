// Süsleri Katalog ve Düzenle'ye bağlama (2026-12-08): 7 kategorinin taslakları tek listede, fiyatlı;
// satın alınan süs ilk boş uygun yere kendiliğinden konur, yer yoksa alınmaz (ceza yok, ileti yönlendirir).
import { test, expect } from 'vitest';
import { SUSLER, susBul, KATEGORILER, BOY_FIYATI, satilirMi } from '../src/veri/susler.js';
import { SUS_YERLERI } from '../src/tezgah/susCiz.js';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu } from '../src/tezgah/dukkan.js';
import { bosYerBul, yerlesebilirMi } from '../src/dekor/yerlesimKurallari.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';

const zengin = (susler = [], yerlesim = {}) => baslangicDurumu({ ...yeniDukkan(), sikke: 99999, susler, yerlesim });
const sayilar = (k) => SUSLER.filter((s) => s.kategori === k).length;

test('7 kategorinin bütün süsleri listede: A 8, B 11, C 19 (13 + 6 gitar), D 11 (7 + 4 Cadılar koltuğu), E 14, F 24, G 23 (21 + evcil hayvan yatağı ve kabı)', () => {
  expect(KATEGORILER.map((k) => k.id)).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G']);
  expect(KATEGORILER.map((k) => sayilar(k.id))).toEqual([8, 11, 19, 11, 14, 24, 23]);
  for (const k of KATEGORILER) expect(k.ad.length).toBeGreaterThan(0);
});

test('yer tutucu 3 süs (saksı, şamdan, bayrak) kalktı; kimlikler tek', () => {
  const idler = SUSLER.map((s) => s.id);
  for (const eski of ['saksi', 'samdan', 'flama']) expect(idler).not.toContain(eski);
  expect(new Set(idler).size).toBe(idler.length);
});

test('her süsün fiyatı boya göre, ikinin kuvveti (Sueda 2026-12-08): küçük 16, orta 32, büyük 64, mobilya 128', () => {
  expect(BOY_FIYATI).toEqual({ kucuk: 16, orta: 32, buyuk: 64, mobilya: 128 });
  for (const s of SUSLER) {
    expect(Number.isInteger(s.fiyat) && s.fiyat > 0, s.id).toBe(true);
    expect(s.fiyat, s.id).toBe(BOY_FIYATI[s.boy]); // ışıklar da (taslak fiyatları geçersiz)
  }
  expect(susBul('avize').fiyat).toBe(64);
  expect(susBul('kaktus').fiyat).toBe(16);
});

test('her süsün çizimi var, renkler sayı (bitkilerin "#rrggbb" yazısı çevrilir), kutudan taşmaz', () => {
  for (const s of SUSLER) {
    const c = SUS_YERLERI[s.id];
    expect(c, s.id).toBeTruthy();
    expect([s.w, s.h]).toEqual([c.w, c.h]);
    c.ciz((renk, x, y, w = 1, h = 1) => {
      expect(typeof renk, s.id).toBe('number');
      expect(x >= 0 && y >= 0 && x + w <= c.w && y + h <= c.h, `${s.id} ${x},${y}`).toBe(true);
    });
  }
});

test('yalnız yere konan süsler (koltuk, dolap, sandık, büyük bitki) arka oda kapalıyken "yakında": alınamaz, ileti odaya yönlendirir', () => {
  const yakinda = SUSLER.filter((s) => !satilirMi(s)).map((s) => s.id).sort();
  expect(yakinda).toEqual(['buyuk_saksi', 'frankenstein-koltuk', 'goz-koltuk', 'hayalet-koltuk', 'hazine-sandigi', 'hediye-koltuk', 'iksir-dolabi', 'kabak-koltuk', 'kedi-koltuk', 'mama-kabi', 'pet-yatagi', 'seytan-koltuk', 'tasinma-kutusu']);
  const d = zengin();
  expect(susDurumu(d, 'kedi-koltuk')).toBe('yakinda');
  const { durum, ileti } = satinAl(d, 'kedi-koltuk');
  expect(durum).toBe(d);
  expect(ileti).toBe('Kara kedi koltuk yere konur; önce arka odayı aç');
});

test('satılan her süs boş dükkânda bir yere sığar', () => {
  for (const s of SUSLER.filter(satilirMi)) expect(bosYerBul(s), s.id).not.toBe(null);
});

test('satın alınan süs ilk boş uygun yere konur; ikinci süs ilkinin üstüne binmez', () => {
  let { durum, ileti } = satinAl(zengin(), 'kaktus');
  expect(ileti).toBe(null);
  const k1 = durum.dukkan.yerlesim.kaktus;
  expect(yerlesebilirMi(susBul('kaktus'), k1).tamam).toBe(true);
  ({ durum } = satinAl(durum, 'kafe_fincan'));
  const k2 = durum.dukkan.yerlesim.kafe_fincan;
  const f = susBul('kafe_fincan');
  expect(yerlesebilirMi(f, k2, { digerleri: [{ ...k1, w: susBul('kaktus').w, h: susBul('kaktus').h }] }).tamam).toBe(true);
  expect(durum.dukkan.susler).toEqual(['kaktus', 'kafe_fincan']);
});

test('engeller (hatıra, rozet) boş yer ararken atlanır', () => {
  const kaktus = susBul('kaktus');
  const ilk = bosYerBul(kaktus);
  const engel = { x: ilk.x, y: ilk.y, w: kaktus.w, h: kaktus.h, ad: 'hatıra' };
  const ikinci = bosYerBul(kaktus, { engeller: [engel] });
  expect(ikinci).not.toEqual(ilk);
  expect(yerlesebilirMi(kaktus, ikinci, { engeller: [engel] }).tamam).toBe(true);
});

test('yer kalmayınca süs alınır ama kutuya girer (2026-12-08 kutu); ileti Düzenle\'ye yönlendirir', () => {
  let d = zengin();
  let red = null;
  for (const s of SUSLER.filter((x) => satilirMi(x) && x.yer.length === 1 && x.yer[0] === 'yuzey')) {
    const r = satinAl(d, s.id);
    d = r.durum;
    if (r.ileti) { red = { id: s.id, ...r }; break; }
  }
  expect(red).not.toBe(null);
  expect(red.durum.dukkan.susler).toContain(red.id);
  expect(red.durum.dukkan.yerlesim[red.id]).toBeUndefined();
  expect(red.ileti).toBe(`${susBul(red.id).ad} kutuya kondu: dükkânda yer yok, Düzenle'de yer aç`);
});

test('Dükkânı düzenle kısayolu: birkaç süs alınmış, hepsi geçerli yerde ve üst üste binmeden', () => {
  const { dukkan } = hazirDurum('duzenle');
  expect(dukkan.susler.length).toBeGreaterThanOrEqual(5);
  const kutular = dukkan.susler.map((id) => ({ id, ...dukkan.yerlesim[id], w: susBul(id).w, h: susBul(id).h }));
  for (const k of kutular) {
    const digerleri = kutular.filter((o) => o.id !== k.id);
    expect(yerlesebilirMi(susBul(k.id), k, { digerleri }).tamam, k.id).toBe(true);
  }
});
