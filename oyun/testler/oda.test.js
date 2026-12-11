// Arka oda (dükkân genişletme 1, Oturum 24): sikkeyle açılır, duvar/tavan/zemin alanı ekler.
// Tasarım: docs/superpowers/specs/2026-12-09-arka-oda-design.md
import { test, expect } from 'vitest';
import { ODA, ODA_ALANLARI, ODA_FIYATI, ZEMIN_ARKA, ZEMIN_ON, DERINLIK_ARASI, ARKA_DUVAR, KACIS_NOKTASI, odaAcikMi, odaAlanlari, odayiAc, cizimSirasi } from '../src/dekor/oda.js';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt, kutudanCikar, kutuyaKaldir } from '../src/tezgah/dukkan.js';
import { konumOner, yerlesebilirMi } from '../src/dekor/yerlesimKurallari.js';
import { susBul, SUSLER, satilirMi } from '../src/veri/susler.js';

const dukkanli = (ek = {}) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 0, ...ek });
const acik = (ek = {}) => dukkanli({ genisleme: 1, ...ek });

test('oda alanları yalnız oda açıkken; sabitler tasarımdaki gibi', () => {
  expect(ODA_FIYATI).toBe(60);
  expect(ODA).toEqual({ x: 400, y: 0, w: 330, h: 130 });
  expect([ZEMIN_ARKA, ZEMIN_ON, DERINLIK_ARASI]).toEqual([84, 124, 8]);
  expect(ODA_ALANLARI.zemin).toEqual([{ x: 472, y: 1, w: 186, h: 123, taban: 84 }]); // Sueda 2026-12-11: yan duvarlar uzun, arka duvar dar
  expect(odaAcikMi(dukkanli().dukkan)).toBe(false);
  expect(odaAlanlari(dukkanli().dukkan)).toEqual({});
  expect(odaAcikMi(acik().dukkan)).toBe(true);
  expect(Object.keys(odaAlanlari(acik().dukkan)).sort()).toEqual(['duvar', 'tavan', 'zemin']);
});

test('tek kaçış noktalı oda (Sueda: "perspektif kayık, yanlara duvar"): arka duvar ortada, kaçış noktası onun içinde göz hizasında; süs alanları arka duvarın genişliğinde', () => {
  expect(ARKA_DUVAR).toEqual({ x: 70, y: 5, w: 190, h: 75 });
  expect(KACIS_NOKTASI.x).toBe(ARKA_DUVAR.x + ARKA_DUVAR.w / 2); // ortada: iki yan duvar eş
  expect(KACIS_NOKTASI.y).toBeGreaterThan(ARKA_DUVAR.y);
  expect(KACIS_NOKTASI.y).toBeLessThan(ARKA_DUVAR.y + ARKA_DUVAR.h);
  for (const alan of ['tavan', 'duvar', 'zemin']) {
    for (const r of ODA_ALANLARI[alan]) {
      expect(r.x, alan).toBeGreaterThanOrEqual(ODA.x + ARKA_DUVAR.x);
      expect(r.x + r.w, alan).toBeLessThanOrEqual(ODA.x + ARKA_DUVAR.x + ARKA_DUVAR.w);
    }
  }
});

test('odayı aç: 60 sikke düşer; yetmezse durum aynı, ileti ne kadar lazım olduğunu söyler; açıksa zaten açık', () => {
  const az = dukkanli({ sikke: 59 });
  const r1 = odayiAc(az);
  expect(r1.durum).toBe(az);
  expect(r1.ileti).toContain('1 sikke daha lazım');
  const r2 = odayiAc(dukkanli({ sikke: 60 }));
  expect(r2.durum.dukkan.sikke).toBe(0);
  expect(r2.durum.dukkan.genisleme).toBe(1);
  expect(r2.ileti).toContain('açıldı');
  const r3 = odayiAc(r2.durum);
  expect(r3.durum).toBe(r2.durum);
  expect(r3.ileti).toContain('zaten açık');
});

test('zemin süsü derinlikte durur: altı arka (84) ile ön (124) arasında, yatayda ve derinlikte serbest', () => {
  const koltuk = susBul('kabak-koltuk');
  const ek = odaAlanlari(acik().dukkan);
  const arka = konumOner(koltuk, 500, 0, ek); // çok yukarı: en arkaya
  expect(arka.y + koltuk.h).toBe(ZEMIN_ARKA);
  const on = konumOner(koltuk, 500, 200, ek); // çok aşağı: en öne
  expect(on.y + koltuk.h).toBe(ZEMIN_ON);
  const orta = konumOner(koltuk, 500, 100 - koltuk.h, ek); // altı 100'e en yakın ızgara
  expect(orta.y + koltuk.h).toBe(100);
  expect(Math.abs(orta.x - 500)).toBeLessThanOrEqual(4);
  for (const k of [arka, orta, on]) expect(yerlesebilirMi(koltuk, k, { ekAlanlar: ek }).tamam).toBe(true);
  // duvarda havada (altı arka çizginin üstünde) konmaz
  expect(yerlesebilirMi(koltuk, { x: 500, y: ZEMIN_ARKA - 8 - koltuk.h }, { ekAlanlar: ek }).tamam).toBe(false);
});

test('zeminde önde/arkada: altları en az 8 piksel farklıysa üst üste binebilir, yoksa binmez', () => {
  const koltuk = susBul('kabak-koltuk');
  const sandik = susBul('hazine-sandigi');
  const ek = odaAlanlari(acik().dukkan);
  const arkadaki = { id: 'kabak-koltuk', x: 500, y: ZEMIN_ARKA - koltuk.h, w: koltuk.w, h: koltuk.h };
  const dene = (alt) => yerlesebilirMi(sandik, { x: 508, y: alt - sandik.h }, { ekAlanlar: ek, digerleri: [arkadaki] });
  expect(dene(ZEMIN_ARKA + 8).tamam).toBe(true); // önünde
  expect(dene(ZEMIN_ARKA + 4).tamam).toBe(false); // çok yakın: iç içe girer
  expect(dene(ZEMIN_ARKA + 4).neden).toBe('Başka bir süsün üstüne gelir');
  // duvardaki süsle derinlik yok: duvar süsüne binmez
  const tablo = { id: 't', x: 500, y: 50, w: 20, h: 20 };
  expect(yerlesebilirMi(susBul('iksir-dolabi'), { x: 500, y: ZEMIN_ARKA - 46 }, { ekAlanlar: ek, digerleri: [tablo] }).tamam).toBe(false);
});

test('çizim sırası: önce zemin dışı süsler, sonra zemindekiler arkadan öne', () => {
  const kutular = [
    { id: 'on', x: 500, y: 124 - 20, w: 20, h: 20 },
    { id: 'duvar', x: 450, y: 30, w: 20, h: 20 },
    { id: 'arka', x: 505, y: 84 - 28, w: 29, h: 28 },
    { id: 'pencere', x: 80, y: 40, w: 12, h: 12 },
  ];
  expect(cizimSirasi(kutular, odaAlanlari(acik().dukkan))).toEqual(['duvar', 'pencere', 'arka', 'on']);
});

test('oda kapalıyken zemin süsü "Yakında", ileti odayı açmaya yönlendirir; açıkken alınır ve odaya konur', () => {
  const kapali = dukkanli({ sikke: 500 });
  expect(susDurumu(kapali, 'kabak-koltuk')).toBe('yakinda');
  const r = satinAl(kapali, 'kabak-koltuk');
  expect(r.durum).toBe(kapali);
  expect(r.ileti).toContain('arka odayı aç');
  const a = acik({ sikke: 500 });
  expect(susDurumu(a, 'kabak-koltuk')).toBe('alinabilir');
  const { durum } = satinAl(a, 'kabak-koltuk');
  const yer = durum.dukkan.yerlesim['kabak-koltuk'];
  expect(yer.x).toBeGreaterThanOrEqual(ODA.x);
  expect(yer.y + susBul('kabak-koltuk').h).toBe(ZEMIN_ARKA); // ilk boş yer: en arka
});

test('her zemin süsü açık odaya sığar (iksir dolabı en uzunu)', () => {
  for (const s of SUSLER.filter((x) => x.yer.includes('zemin'))) {
    expect(satilirMi(s, odaAlanlari(acik().dukkan)), s.id).toBe(true);
    const { durum } = satinAl(acik({ sikke: 999 }), s.id);
    expect(durum.dukkan.yerlesim[s.id], s.id).toBeTruthy();
  }
});

test('pencere duvarı dolunca duvar süsü odaya; kapalı odaya hiç süs konmaz', () => {
  const doldur = (d) => {
    for (let i = 0; i < 40; i += 1) { // aynı süsü kutuya kaldırmadan çok kez koyamayız: duvar süslerini sırayla al
      const s = SUSLER.find((x) => x.yer.includes('duvar') && !d.dukkan.susler?.includes(x.id) && !x.yuzeyAcar);
      if (!s) break;
      d = satinAl(d, s.id).durum;
    }
    return d;
  };
  const kapali = doldur(dukkanli({ sikke: 99999 }));
  expect(Object.values(kapali.dukkan.yerlesim).every((k) => k.x < ODA.x)).toBe(true);
  const a = doldur(acik({ sikke: 99999 }));
  expect(Object.values(a.dukkan.yerlesim).some((k) => k.x >= ODA.x)).toBe(true);
});

test('duvar rafı oda duvarına konabilir ve üstüne süs alır', () => {
  const raf = susBul('duvar-rafi');
  const ek = odaAlanlari(acik().dukkan);
  expect(yerlesebilirMi(raf, { x: 480, y: 50 }, { ekAlanlar: ek }).tamam).toBe(true);
});

test('kutudan çıkan zemin süsü, oda açıksa odaya konur', () => {
  let d = satinAl(acik({ sikke: 999 }), 'hazine-sandigi').durum;
  d = kutuyaKaldir(d, 'hazine-sandigi');
  const r = kutudanCikar(d, 'hazine-sandigi');
  expect(r.ileti).toBe(null);
  expect(r.durum.dukkan.yerlesim['hazine-sandigi'].x).toBeGreaterThanOrEqual(ODA.x);
});

test('yeni dalgaya geçince oda açık kalır, odadaki süs yerinde durur', () => {
  let d = satinAl(acik({ sikke: 999 }), 'kabak-koltuk').durum;
  d = { ...d, dukkan: { ...d.dukkan, pencere: [], raf: [] } }; // dalganın son eşyası teslim edildi
  const yeni = teslimEt(d, () => 0, 0);
  expect(yeni.dukkan.genisleme).toBe(1);
  expect(yeni.dukkan.yerlesim['kabak-koltuk']).toEqual(d.dukkan.yerlesim['kabak-koltuk']);
});

import { odaIletisi } from '../src/dekor/oda.js';
import { hazirDurum, EKRANLAR } from '../src/durum/hazirDurumlar.js';

test('odadaki ileti: kapalıyken tabelaya yönlendirir, açıkken Katalog ve Düzenle\'ye', () => {
  expect(odaIletisi(dukkanli().dukkan)).toContain('Tabelaya tıkla');
  expect(odaIletisi(acik().dukkan)).toContain('Düzenle');
});

test('?ekran=oda: Tezgâh sahnesi, oda kapalı, 300 sikke, bakış odada', () => {
  expect(EKRANLAR.oda).toBe('Tezgah');
  const d = hazirDurum('oda');
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.sikke).toBe(300);
  expect(odaAcikMi(d.dukkan)).toBe(false);
  expect(d.esya).toBe(null);
});

// Süsü 90° döndürme (Sueda 2026-12-09: "çevirmekten kastım tam 90 derece çevirmekti"): ön › sağ yan › arka › sol yan
import { yerlestir, sonrakiYon } from '../src/dekor/yerlesimKurallari.js';
import { aynala, susGorunumu, donerMi, SUS_YERLERI } from '../src/tezgah/susCiz.js';
import { DONUS_CIZIM } from '../src/veri/dekorasyon/donusCiz.js';

test('dönen süsler: zemin mobilyası ve büyük bitki döner; duvar ve tezgâh süsü dönmez', () => {
  for (const id of ['kabak-koltuk', 'kedi-koltuk', 'hediye-koltuk', 'iksir-dolabi', 'hazine-sandigi', 'tasinma-kutusu', 'buyuk_saksi']) expect(donerMi(id), id).toBe(true);
  for (const id of ['duvar-rafi', 'kaktus']) expect(donerMi(id), id).toBe(false);
});

test('süsün görünümü yöne göre: 0 ön, 1 yan, 2 arka, 3 yanın aynası (aynı boy)', () => {
  expect(susGorunumu('iksir-dolabi', 0)).toBe(SUS_YERLERI['iksir-dolabi']);
  expect(susGorunumu('iksir-dolabi', 1)).toBe(DONUS_CIZIM['iksir-dolabi'].yan);
  expect(susGorunumu('iksir-dolabi', 2)).toBe(DONUS_CIZIM['iksir-dolabi'].arka);
  const sol = susGorunumu('iksir-dolabi', 3);
  const yan = DONUS_CIZIM['iksir-dolabi'].yan;
  expect([sol.w, sol.h]).toEqual([yan.w, yan.h]);
  expect(sol.test).toEqual([yan.w - 1 - yan.test[0], yan.test[1]]);
  expect(susGorunumu('buyuk_saksi', 2)).toBe(SUS_YERLERI.buyuk_saksi); // her yandan aynı
  expect(susGorunumu('kaktus', 1)).toBe(SUS_YERLERI.kaktus); // dönmeyen süs hep önden
  // yandan dolap daha dar (derinliği), boyu aynı
  expect(yan.w).toBeLessThan(SUS_YERLERI['iksir-dolabi'].w);
  for (const [id, d] of Object.entries(DONUS_CIZIM)) for (const v of [d.yan, d.arka]) expect(v.h, id).toBeLessThanOrEqual(48);
});

test('sonrakiYon: dört yönde döner; döndürünce ortası ve altı yerinde kalır', () => {
  const dolap = { x: 450, y: 38 }; const on = SUS_YERLERI['iksir-dolabi'];
  const r = sonrakiYon(dolap, (yon) => susGorunumu('iksir-dolabi', yon));
  const yan = DONUS_CIZIM['iksir-dolabi'].yan;
  expect(r.yon).toBe(1);
  expect(r.y + yan.h).toBe(38 + on.h);
  expect(Math.abs(r.x + yan.w / 2 - (450 + on.w / 2))).toBeLessThanOrEqual(0.5); // tek genişlikte yarım piksel yuvarlanır
  let y = { ...dolap };
  for (let i = 0; i < 4; i += 1) y = sonrakiYon(y, (yon) => susGorunumu('iksir-dolabi', yon));
  expect(y.yon ?? 0).toBe(0);
  expect(y.y).toBe(38);
  expect(y.x).toBe(450); // kaymadan aynı yere döner
});

test('taşıyınca yön korunur', () => {
  const d = { yerlesim: { koltuk: { x: 450, y: 56, yon: 2 } } };
  expect(yerlestir(d, 'koltuk', { x: 500, y: 60 }).yerlesim.koltuk).toEqual({ x: 500, y: 60, yon: 2 });
  expect(yerlestir({ yerlesim: {} }, 'koltuk', { x: 1, y: 2 }).yerlesim.koltuk).toEqual({ x: 1, y: 2 });
});

test('aynala: çizimi kutunun içinde yatayda çevirir (x → w - x - genişlik)', () => {
  const cagri = [];
  const px = (renk, x, y, w, h) => cagri.push([renk, x, y, w, h]);
  aynala(px, 10, true)(1, 0, 2, 3, 1);
  aynala(px, 10, false)(1, 0, 2, 3, 1);
  aynala(px, 10, true)(1, 9, 0);
  expect(cagri).toEqual([[1, 7, 2, 3, 1], [1, 0, 2, 3, 1], [1, 0, 0, 1, 1]]);
});

import { susOlcusu } from '../src/tezgah/dukkan.js';
import { yerlesikKutular } from '../src/dekor/yerlesimKurallari.js';

test('dönmüş süsün kutusu yandan/arkadan ölçüsüyle (çakışma ve raf kuralları bunu kullanır)', () => {
  const yan = DONUS_CIZIM['iksir-dolabi'].yan;
  expect(susOlcusu('iksir-dolabi', 1)).toMatchObject({ w: yan.w, h: yan.h });
  expect(susOlcusu('iksir-dolabi')).toMatchObject({ w: SUS_YERLERI['iksir-dolabi'].w });
  const d = { susler: ['iksir-dolabi'], yerlesim: { 'iksir-dolabi': { x: 460, y: 38, yon: 3 } } };
  expect(yerlesikKutular(d, susOlcusu)[0]).toMatchObject({ id: 'iksir-dolabi', x: 460, y: 38, w: yan.w, h: yan.h, yon: 3 });
});
