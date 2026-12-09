// Evcil hayvan (Sueda 2026-12-09): arka odada yaşar; yatak alınınca gelir.
// Tasarım: docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md · Plan: docs/superpowers/plans/2026-12-09-evcil-hayvan.md
import { test, expect } from 'vitest';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt } from '../src/tezgah/dukkan.js';
import { yeniPet, sahiplen, TURLER, HAZIR_TURLER, RENK_ADI } from '../src/pet/petKurallari.js';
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

test('yatak alınınca sahiplenme beklenir (kart açılır); sahiplenince hayvan gelir; kap hayvanı değiştirmez', () => {
  expect(yeniPet()).toEqual({ tur: 'kedi', renk: 'tekir', oyalama: 0, teslimSayaci: 0, buluntu: 0 });
  const { durum, ileti } = satinAl(acik({ sikke: 32 }), 'pet-yatagi');
  expect(durum.dukkan.pet).toBeUndefined();
  expect(durum.dukkan.petBekliyor).toBe(true);
  expect(durum.dukkan.sikke).toBe(0);
  expect(ileti).toBe('Yatağa kim gelsin? Arka odadaki karttan seç');
  const s = sahiplen(durum, 'kedi', 'ucrenkli');
  expect(s.durum.dukkan.pet).toEqual(yeniPet('kedi', 'ucrenkli'));
  expect(s.durum.dukkan.petBekliyor).toBeUndefined();
  expect(s.ileti).toBe('Üç renkli kedi yatağına yerleşti!');
  // kap hayvanı değiştirmez
  const pet = { ...yeniPet(), oyalama: 1 };
  const r = satinAl({ ...s.durum, dukkan: { ...s.durum.dukkan, pet, sikke: 16 } }, 'mama-kabi');
  expect(r.durum.dukkan.pet).toBe(pet);
});

test('sahiplen: geçersiz tür/renk ya da henüz hazır olmayan tür reddedilir, durum aynı; bekleyen yoksa da aynı', () => {
  const { durum } = satinAl(acik({ sikke: 32 }), 'pet-yatagi');
  for (const [t, r] of [['ejderha', 'kirmizi'], ['kedi', 'mor'], ['kedi', 'sari']]) expect(sahiplen(durum, t, r).durum, `${t}/${r}`).toBe(durum);
  for (const t of Object.keys(TURLER).filter((x) => !HAZIR_TURLER.includes(x))) {
    const r = sahiplen(durum, t, TURLER[t][0]);
    expect(r.durum).toBe(durum);
    expect(r.ileti).toContain('yakında');
  }
  const bos = acik();
  expect(sahiplen(bos, 'kedi', 'tekir').durum).toBe(bos);
});

test('TURLER ve renk adları tasarımdaki gibi', () => {
  expect(TURLER).toEqual({ kedi: ['tekir', 'sarman', 'kara', 'beyaz', 'ucrenkli', 'smokin'], kopek: ['sari', 'kahvebeyaz', 'benekli', 'gri'], kurbaga: ['yesil', 'mavi', 'kristal', 'ates'] });
  for (const renkler of Object.values(TURLER)) for (const r of renkler) expect(RENK_ADI[r], r).toBeTruthy();
});

test('sahiplenme bekleyen dükkân yeni dalgada da bekler', () => {
  const d = acik({ pencere: [], raf: [], petBekliyor: true });
  expect(teslimEt(d, () => 0, 0).dukkan.petBekliyor).toBe(true);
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

// Görev 2: hâl makinesi (dolaş, otur, uyu) — saf, rastgele dışarıdan
import { PET, PET_BOY, ilkHal, petAdimi, halSec } from '../src/pet/petKurallari.js';

const ZEMIN = { x: 442, w: 246, ust: 84, alt: 124 };
const YATAK = { x: 500, y: 100, w: 22, h: 12 };
const KAP = { x: 600, y: 110, w: 10, h: 6 };
/** Tohumlu rastgele (testler tekrar edilebilir). */
const tohumlu = (t = 1) => () => { t = (t * 16807) % 2147483647; return t / 2147483647; };

test('sabitler tasarımdaki gibi', () => {
  expect(PET).toMatchObject({ HIZ: 10, KARE_MS: 220, HAL_MS: [3000, 7000], SEVIL_MS: 1500, OYALAMA_MS: 3000, OYALAMA_SINIRI: 2, BULUNTU_ARALIGI: 3, BULUNTU: [1, 3] });
  expect(PET_BOY.kedi).toEqual({ w: 20, h: 16 });
});

test('ilk hâl: yatağın önünde oturur, zemin içinde', () => {
  const a = ilkHal(ZEMIN, YATAK, 'kedi');
  expect(a.hal).toBe('otur');
  expect(a.y).toBeGreaterThanOrEqual(ZEMIN.ust);
  expect(a.y).toBeLessThanOrEqual(ZEMIN.alt);
});

test('hâl seçimi: kap yoksa "ye" hiç seçilmez; kap varken seçilebilir; dolaş, otur, uyu hep mümkün', () => {
  const kapsiz = new Set(); const kapli = new Set();
  for (let i = 0; i < 100; i += 1) { kapsiz.add(halSec(() => i / 100, { kap: null })); kapli.add(halSec(() => i / 100, { kap: KAP })); }
  expect([...kapsiz].sort()).toEqual(['dolas', 'otur', 'uyu']);
  expect([...kapli].sort()).toEqual(['dolas', 'otur', 'uyu', 'ye']);
});

test('süre dolunca yeni hâl seçilir', () => {
  let a = { ...ilkHal(ZEMIN, YATAK, 'kedi'), kalan: 100 };
  a = petAdimi(a, 50, { rastgele: () => 0, zemin: ZEMIN, yatak: YATAK, kap: null });
  expect(a.hal).toBe('otur');
  a = petAdimi(a, 60, { rastgele: () => 0, zemin: ZEMIN, yatak: YATAK, kap: null });
  expect(a.hal).toBe('dolas'); // rastgele 0 → ilk seçenek
});

test('dolaşırken zeminden hiç çıkmaz (2000 adım, kap var)', () => {
  const r = tohumlu(7); const yarim = PET_BOY.kedi.w / 2;
  let a = ilkHal(ZEMIN, YATAK, 'kedi');
  const goruldu = new Set();
  for (let i = 0; i < 2000; i += 1) {
    a = petAdimi(a, 100, { rastgele: r, zemin: ZEMIN, yatak: YATAK, kap: KAP });
    goruldu.add(a.hal);
    expect(a.x).toBeGreaterThanOrEqual(ZEMIN.x + yarim);
    expect(a.x).toBeLessThanOrEqual(ZEMIN.x + ZEMIN.w - yarim);
    expect(a.y).toBeGreaterThanOrEqual(ZEMIN.ust);
    expect(a.y).toBeLessThanOrEqual(ZEMIN.alt);
  }
  expect([...goruldu].sort()).toEqual(['dolas', 'otur', 'uyu', 'ye']);
});

test('uyu: önce yatağa yürür, varınca uyur; uyku oturmaktan uzun', () => {
  const uyu = () => 0.99; // son seçenek: uyu
  let a = { ...ilkHal(ZEMIN, YATAK, 'kedi'), x: 650, y: 120, kalan: 0 };
  a = petAdimi(a, 1, { rastgele: uyu, zemin: ZEMIN, yatak: YATAK, kap: null });
  expect(a.hal).toBe('dolas');
  expect(a.sonra).toBe('uyu');
  expect(a.yon).toBe(-1); // sola yürür
  for (let i = 0; i < 400 && a.hal === 'dolas'; i += 1) a = petAdimi(a, 100, { rastgele: uyu, zemin: ZEMIN, yatak: YATAK, kap: null });
  expect(a.hal).toBe('uyu');
  expect(a.x).toBeCloseTo(YATAK.x + YATAK.w / 2, 5);
  expect(a.kalan).toBeGreaterThan(PET.HAL_MS[1]);
});

test('kare KARE_MS\'de bir ilerler, hâl değişince sıfırlanır', () => {
  let a = { ...ilkHal(ZEMIN, YATAK, 'kedi'), kalan: 10000 };
  const o = { rastgele: () => 0.5, zemin: ZEMIN, yatak: YATAK, kap: null };
  a = petAdimi(a, 219, o); expect(a.kare).toBe(0);
  a = petAdimi(a, 1, o); expect(a.kare).toBe(1);
  a = petAdimi(a, 440, o); expect(a.kare).toBe(3);
});

// Görev 3: deneme kısayolu
import { hazirDurum, EKRANLAR } from '../src/durum/hazirDurumlar.js';
import { MUSTERILER } from '../src/veri/esyalar.js';
import { sabirsizMi } from '../src/tezgah/dukkan.js';

test('?ekran=pet: oda açık, yatak ve kap odada, kedi var, bakış oda, pencerede sabırsız müşteri', () => {
  expect(EKRANLAR.pet).toBe('Tezgah');
  const d = hazirDurum('pet', MUSTERILER[0]);
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.genisleme).toBe(1);
  expect(d.dukkan.pet).toEqual(yeniPet());
  expect(d.dukkan.petBekliyor).toBeUndefined();
  expect(d.dukkan.yerlesim['pet-yatagi']).toBeTruthy();
  expect(d.dukkan.yerlesim['mama-kabi']).toBeTruthy();
  expect(sabirsizMi(d, d.dukkan.pencere[0], Date.now())).toBe(true);
});

// Görev 4: sevme
import { sev } from '../src/pet/petKurallari.js';

test('sevilince "sevil" hâli SEVIL_MS sürer, sonra oturur; yürürken sevilirse durur', () => {
  const o = { rastgele: () => 0.5, zemin: ZEMIN, yatak: YATAK, kap: null };
  let a = { ...ilkHal(ZEMIN, YATAK, 'kedi'), hal: 'dolas', hedef: { x: 600, y: 100 }, sonra: 'otur' };
  a = sev(a);
  expect(a).toMatchObject({ hal: 'sevil', kalan: PET.SEVIL_MS, hedef: null, kare: 0 });
  const x = a.x;
  a = petAdimi(a, PET.SEVIL_MS - 1, o);
  expect(a.hal).toBe('sevil');
  expect(a.x).toBe(x); // sevilirken yürümez
  a = petAdimi(a, 2, o);
  expect(a.hal).toBe('otur');
});

test('uyurken sevilen kedi uyanır (sevil, sonra oturur)', () => {
  const a = sev({ ...ilkHal(ZEMIN, YATAK, 'kedi'), hal: 'uyu', kalan: 9000 });
  expect(a.hal).toBe('sevil');
});

// Görev 6: sabırsız müşteriyi oyalama
import { oyalayabilirMi, oyala, oyalamaIletisi } from '../src/pet/petKurallari.js';

const sabirsizDukkan = (pet = yeniPet()) => { const d = acik({ pet }); return { ...d, dukkan: { ...d.dukkan, gelis: { ...d.dukkan.gelis, [d.dukkan.pencere[0]]: 0 } } }; };

test('sabırsız müşteri oyalanınca sabrı baştan başlar, oyalama sayılır', () => {
  const d = sabirsizDukkan();
  const id = d.dukkan.pencere[0];
  const simdi = 10 * 60 * 1000;
  expect(sabirsizMi(d, id, simdi)).toBe(true);
  expect(oyalayabilirMi(d, id, simdi)).toBe(true);
  const y = oyala(d, id, simdi);
  expect(sabirsizMi(y, id, simdi)).toBe(false);
  expect(y.dukkan.gelis[id]).toBe(simdi);
  expect(y.dukkan.pet.oyalama).toBe(1);
  expect(oyalamaIletisi(y.dukkan.pet)).toBe('Kedi müşteriyi oyaladı');
});

test('dalgada en fazla 2 kez; uyurken, hayvan yokken ya da müşteri sabırlıyken oyalamaz', () => {
  const simdi = 10 * 60 * 1000;
  const d = sabirsizDukkan({ ...yeniPet(), oyalama: PET.OYALAMA_SINIRI });
  const id = d.dukkan.pencere[0];
  expect(oyalayabilirMi(d, id, simdi)).toBe(false);
  const d1 = sabirsizDukkan();
  expect(oyalayabilirMi(d1, id, simdi, { uyuyor: true })).toBe(false);
  expect(oyalayabilirMi({ ...d1, dukkan: { ...d1.dukkan, pet: undefined } }, id, simdi)).toBe(false);
  expect(oyalayabilirMi(d1, id, 1000)).toBe(false); // henüz sabırlı
  expect(oyalayabilirMi(d1, null, simdi)).toBe(false); // pencerede kimse yok
});

// Görev 7: yatağa sikke bırakma
import { teslimSonrasi, buluntuAl } from '../src/pet/petKurallari.js';

test('her 3 teslimde bir yatağa 1-3 sikke bırakır (rastgele 0 → 1, 0,99 → 3)', () => {
  let p = yeniPet();
  p = teslimSonrasi(p, () => 0); p = teslimSonrasi(p, () => 0);
  expect(p).toMatchObject({ teslimSayaci: 2, buluntu: 0 });
  expect(teslimSonrasi(p, () => 0)).toMatchObject({ teslimSayaci: 0, buluntu: 1 });
  expect(teslimSonrasi(p, () => 0.99)).toMatchObject({ teslimSayaci: 0, buluntu: 3 });
});

test('alınmamış buluntu varken yenisi gelmez, sayaç birikmez', () => {
  const p = { ...yeniPet(), teslimSayaci: 2, buluntu: 2 };
  expect(teslimSonrasi(p, () => 0.99)).toMatchObject({ teslimSayaci: 2, buluntu: 2 });
});

test('buluntuAl sikkeyi sayaca ekler; buluntu yoksa durum aynı', () => {
  const d = acik({ sikke: 5, pet: { ...yeniPet(), buluntu: 2 } });
  const { durum, ileti } = buluntuAl(d);
  expect(durum.dukkan.sikke).toBe(7);
  expect(durum.dukkan.pet.buluntu).toBe(0);
  expect(ileti).toBe('Kedi yatağına +2 sikke getirmiş');
  const bos = acik({ pet: yeniPet() });
  expect(buluntuAl(bos).durum).toBe(bos);
});

test('teslim hayvanın sayacını ilerletir (aynı dalgada ve yeni dalgada)', () => {
  const ayniDalga = teslimEt(acik({ pet: { ...yeniPet(), teslimSayaci: 2 } }), () => 0, 0);
  expect(ayniDalga.dukkan.pet).toMatchObject({ teslimSayaci: 0, buluntu: 1 });
  const yeniDalga = teslimEt(acik({ pencere: [], raf: [], pet: { ...yeniPet(), teslimSayaci: 1 } }), () => 0, 0);
  expect(yeniDalga.dukkan.pet).toMatchObject({ teslimSayaci: 2, oyalama: 0 });
});

test('?ekran=sahiplen: yatak alınmış, sahiplenme bekliyor, bakış oda', () => {
  expect(EKRANLAR.sahiplen).toBe('Tezgah');
  const d = hazirDurum('sahiplen', MUSTERILER[0]);
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.petBekliyor).toBe(true);
  expect(d.dukkan.pet).toBeUndefined();
});

// Görev 10: kurbağa yürümez, zıplar; yatağı nilüfer
test('kurbağa yürümez, zıplar: havada yükselir, arada yerde durur; indiği yer zemin içinde', () => {
  let a = { ...ilkHal(ZEMIN, YATAK, 'kurbaga'), hal: 'dolas', hedef: { x: 640, y: 120 }, sonra: 'otur' };
  let havada = 0; let durdu = 0; let enYuk = 0;
  for (let i = 0; i < 2000 && a.hal === 'dolas'; i += 1) {
    const b = petAdimi(a, 50, { rastgele: () => 0.5, zemin: ZEMIN, yatak: YATAK, kap: null });
    if (b.yuk > 0) havada += 1;
    if (b.hal === 'dolas' && b.x === a.x && b.y === a.y) durdu += 1;
    enYuk = Math.max(enYuk, b.yuk ?? 0);
    a = b;
  }
  expect(a.hal).toBe('otur');
  expect(havada).toBeGreaterThan(0);
  expect(durdu).toBeGreaterThan(0);
  expect(enYuk).toBeLessThanOrEqual(PET.ZIPLA.YUK);
  expect(a.yuk ?? 0).toBe(0);
  expect(a.x).toBe(640); expect(a.y).toBe(120);
});

test('kedi zıplamaz (yükseklik hep 0)', () => {
  let a = { ...ilkHal(ZEMIN, YATAK, 'kedi'), hal: 'dolas', hedef: { x: 640, y: 120 }, sonra: 'otur' };
  for (let i = 0; i < 400 && a.hal === 'dolas'; i += 1) { a = petAdimi(a, 50, { rastgele: () => 0.5, zemin: ZEMIN, yatak: YATAK, kap: null }); expect(a.yuk ?? 0).toBe(0); }
});

test('kurbağanın yatağı nilüfer: yatakla aynı boy, test pikseli yeşil, her yandan aynı; kedi ve köpekte minder', () => {
  const minder = SUS_YERLERI['pet-yatagi'];
  const n = susGorunumu('pet-yatagi', 0, { petTur: 'kurbaga' });
  expect(n).not.toBe(minder);
  expect([n.w, n.h]).toEqual([minder.w, minder.h]);
  const r = boyama(n).get(`${n.test[0]},${n.test[1]}`);
  expect(r).toBeDefined();
  const [kr, ky, km] = [(r >> 16) & 255, (r >> 8) & 255, r & 255];
  expect(ky).toBeGreaterThan(kr); expect(ky).toBeGreaterThan(km);
  expect([...boyama(n).keys()].some((k) => k.endsWith(`,${n.h - 1}`))).toBe(true);
  for (const yon of [1, 2, 3]) expect(susGorunumu('pet-yatagi', yon, { petTur: 'kurbaga' }), String(yon)).toBe(n);
  expect(susGorunumu('pet-yatagi', 0, { petTur: 'kedi' })).toBe(minder);
  expect(susGorunumu('pet-yatagi', 2, { petTur: 'kopek' })).toBe(susGorunumu('pet-yatagi', 2));
});

// İsim koyma (Sueda 2026-12-09: "Evcil hayvanına isim koyma ekler misin?")
import { adTemizle, petAdi, AD_SINIRI, oyalamaIletisi, buluntuAl, adHarfiEkle } from '../src/pet/petKurallari.js';

const sahiplenmeyeHazir = () => satinAl(acik({ sikke: 99 }), 'pet-yatagi').durum;

test('isim: boşluklar kırpılır, en çok 12 harf, Türkçe harf olur; izinsiz işaret atılır', () => {
  expect(AD_SINIRI).toBe(12);
  expect(adTemizle('  Pamuk  ')).toBe('Pamuk');
  expect(adTemizle('Çağlayan Şükrü Öz')).toBe('Çağlayan Şük');
  expect(adTemizle('Mı<r>nav!')).toBe('Mırnav');
  expect(adTemizle('')).toBe('');
  expect(adTemizle(undefined)).toBe('');
});

test('isim kutusuna yazma: harf eklenir, sınırda durur, Backspace siler, izinsiz tuş yok sayılır', () => {
  expect(adHarfiEkle('Pam', 'u')).toBe('Pamu');
  expect(adHarfiEkle('Pamu', 'Backspace')).toBe('Pam');
  expect(adHarfiEkle('', 'Backspace')).toBe('');
  expect(adHarfiEkle('Pam', 'Shift')).toBe('Pam');
  expect(adHarfiEkle('Pam', '!')).toBe('Pam');
  expect(adHarfiEkle('Pam', ' ')).toBe('Pam ');
  expect(adHarfiEkle('', ' ')).toBe(''); // başta boşluk yok
  expect(adHarfiEkle('abcdefghijkl', 'm')).toBe('abcdefghijkl');
});

test('isimle sahiplenince hayvanın adı olur; iletiler adı söyler', () => {
  const r = sahiplen(sahiplenmeyeHazir(), 'kurbaga', 'kristal', '  Zıpzıp ');
  expect(r.durum.dukkan.pet.ad).toBe('Zıpzıp');
  expect(r.ileti).toBe('Zıpzıp yatağına yerleşti!');
  expect(petAdi(r.durum.dukkan.pet)).toBe('Zıpzıp');
  expect(oyalamaIletisi(r.durum.dukkan.pet)).toBe('Zıpzıp müşteriyi oyaladı');
  const b = { ...r.durum, dukkan: { ...r.durum.dukkan, pet: { ...r.durum.dukkan.pet, buluntu: 2 } } };
  expect(buluntuAl(b).ileti).toBe('Zıpzıp yatağına +2 sikke getirmiş');
});

test('isimsiz sahiplenince eskisi gibi tür adı kullanılır', () => {
  const r = sahiplen(sahiplenmeyeHazir(), 'kedi', 'tekir', '   ');
  expect(r.durum.dukkan.pet.ad).toBeUndefined();
  expect(r.ileti).toBe('Tekir kedi yatağına yerleşti!');
  expect(petAdi(r.durum.dukkan.pet)).toBe('Kedi');
});
