// Evcil hayvan kuralları (Sueda 2026-12-09): saf JS, Phaser içe aktarmaz (Vitest).
// Tasarım: docs/superpowers/specs/2026-12-09-evcil-hayvan-design.md · Plan: docs/superpowers/plans/2026-12-09-evcil-hayvan.md
import { kazancEkle } from '../tezgah/gunSonu.js';
import { sabirsizMi } from '../tezgah/dukkan.js'; // döngüsel içe aktarma: yalnız çağrı anında kullanılır

/** Sahiplenilebilecek türler ve renkleri (tasarım, Claude'un önerisi). */
export const TURLER = {
  kedi: ['tekir', 'sarman', 'kara', 'beyaz', 'ucrenkli', 'smokin'],
  kopek: ['sari', 'kahvebeyaz', 'benekli', 'gri'],
  kurbaga: ['yesil', 'mavi', 'kristal', 'ates'],
};

/** Dükkânın kalıcı hayvan kaydı (anlık konum ve hâl sahnede tutulur). */
export const yeniPet = (tur = 'kedi', renk = 'tekir') => ({ tur, renk, oyalama: 0, teslimSayaci: 0, buluntu: 0 });

/** Yeni dalgaya taşınırken: oyalama hakkı yenilenir, buluntu ve teslim sayacı korunur. */
export const yeniDalgaPeti = (pet) => (pet ? { ...pet, oyalama: 0 } : undefined);

/** Zamanlama ve yardım sabitleri (tasarım; hızlar Claude'un önerisi). HIZ sanat pikseli/sn. */
export const PET = { HIZ: 10, KARE_MS: 220, HAL_MS: [3000, 7000], SEVIL_MS: 1500, OYALAMA_MS: 3000, OYALAMA_SINIRI: 2, BULUNTU_ARALIGI: 3, BULUNTU: [1, 3],
  // Kurbağa zıplar (Görev 10, Claude'un önerisi): HAVA_MS havada (HIZ_KAT kat hızlı), DUR_MS yerde; en çok YUK sanat pikseli yükselir
  ZIPLA: { HAVA_MS: 440, DUR_MS: 260, YUK: 4, HIZ_KAT: 1.6 } };

/** Türün çizim boyu (sanat pikseli). */
export const PET_BOY = { kedi: { w: 20, h: 16 }, kopek: { w: 20, h: 16 }, kurbaga: { w: 18, h: 13 } }; // kurbağa önden, 18×13 (Sueda: 14×10 yandan kurbağaya benzemedi)

const sure = (rastgele, kat = 1) => kat * (PET.HAL_MS[0] + rastgele() * (PET.HAL_MS[1] - PET.HAL_MS[0]));
const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));

/** Hayvanın durabileceği sınırlar: x ortası, y ayak hizası (zemin süsü tabanı gibi 84…124). */
function sinirlar(zemin, tur) {
  const yarim = PET_BOY[tur].w / 2;
  return { x0: zemin.x + yarim, x1: zemin.x + zemin.w - yarim, y0: zemin.ust, y1: zemin.alt };
}
const iceri = (s, x, y) => ({ x: sinirla(x, s.x0, s.x1), y: sinirla(y, s.y0, s.y1) });

/** Yatağın ortası (minderin üstü) ve kabın solu: hayvanın gideceği noktalar. */
const yatakNoktasi = (yatak) => ({ x: yatak.x + yatak.w / 2, y: yatak.y + yatak.h - 2 });
const kapNoktasi = (kap, tur) => ({ x: kap.x - PET_BOY[tur].w / 2 + 3, y: kap.y + kap.h });

/** Rastgele sıradaki hâl (ağırlıklı); kap yoksa "ye" listede yok (ceza yok, yalnız eksik hâl). */
export function halSec(rastgele, { kap }) {
  const secenek = [['dolas', 0.4], ['otur', 0.25], ...(kap ? [['ye', 0.15]] : []), ['uyu', 0.2]];
  const toplam = secenek.reduce((t, [, w]) => t + w, 0);
  let r = rastgele() * toplam;
  for (const [h, w] of secenek) { if (r < w) return h; r -= w; }
  return secenek[secenek.length - 1][0];
}

/** Hayvanın sahnedeki ilk anlık hâli: yatağın önünde oturur. */
export function ilkHal(zemin, yatak, tur = 'kedi') {
  const s = sinirlar(zemin, tur);
  // yatağın yanında, biraz önde
  const p = yatak ? iceri(s, yatak.x + yatak.w + 14, yatak.y + yatak.h + 6) : iceri(s, zemin.x + zemin.w / 2, zemin.alt - 8);
  return { tur, hal: 'otur', x: p.x, y: p.y, yon: 1, kalan: PET.HAL_MS[0], kare: 0, kareSure: 0, hedef: null, sonra: null };
}

/** Süre dolunca yeni hâle geç: hedefli hâller (uyu, ye) önce oraya yürür. */
function yeniHal(a, { rastgele, zemin, yatak, kap }) {
  const s = sinirlar(zemin, a.tur);
  const h = halSec(rastgele, { kap });
  const taze = { ...a, kare: 0, kareSure: 0, hedef: null, sonra: null, yuk: 0, faz: 0 };
  const yuru = (p, sonra) => ({ ...taze, hal: 'dolas', hedef: iceri(s, p.x, p.y), sonra, yon: p.x < a.x ? -1 : 1 });
  if (h === 'dolas') return yuru({ x: s.x0 + rastgele() * (s.x1 - s.x0), y: s.y0 + rastgele() * (s.y1 - s.y0) }, 'otur');
  if (h === 'uyu' && yatak) return yuru(yatakNoktasi(yatak), 'uyu');
  if (h === 'ye' && kap) return yuru(kapNoktasi(kap, a.tur), 'ye');
  return { ...taze, hal: h, kalan: sure(rastgele, h === 'uyu' ? 2 : 1) };
}

/**
 * Bir zaman adımı (dt ms) sonra hayvanın anlık hâli. Saf: yeni nesne döner.
 * o: { rastgele, zemin {x, w, ust, alt}, yatak kutu|null, kap kutu|null } (sanat pikseli, dünya koordinatı)
 */
export function petAdimi(a, dt, o) {
  let kareSure = a.kareSure + dt;
  let { kare } = a;
  while (kareSure >= PET.KARE_MS) { kareSure -= PET.KARE_MS; kare += 1; }
  const b = { ...a, kare, kareSure };
  if (b.hal === 'dolas' && b.hedef) {
    let hiz = PET.HIZ;
    if (b.tur === 'kurbaga') { // yürümez, zıplar: sıçrayış (havada ilerler) + yerde kısa duruş
      const { HAVA_MS, DUR_MS, YUK, HIZ_KAT } = PET.ZIPLA;
      b.faz = ((a.faz ?? 0) + dt) % (HAVA_MS + DUR_MS);
      if (b.faz >= HAVA_MS) return { ...b, yuk: 0 };
      b.yuk = Math.round(YUK * Math.sin((Math.PI * b.faz) / HAVA_MS));
      hiz *= HIZ_KAT;
    }
    const adim = (hiz * dt) / 1000;
    const dx = b.hedef.x - b.x; const dy = b.hedef.y - b.y;
    const uzak = Math.hypot(dx, dy);
    if (uzak <= adim) {
      const sonra = b.sonra ?? 'otur';
      return { ...b, x: b.hedef.x, y: b.hedef.y, hal: sonra, hedef: null, sonra: null, yuk: 0, faz: 0, kare: 0, kareSure: 0, kalan: sure(o.rastgele, sonra === 'uyu' ? 2 : 1) };
    }
    return { ...b, x: b.x + (dx / uzak) * adim, y: b.y + (dy / uzak) * adim, yon: dx < 0 ? -1 : dx > 0 ? 1 : b.yon };
  }
  const kalan = b.kalan - dt;
  if (kalan > 0) return { ...b, kalan };
  if (b.hal === 'sevil') return { ...b, hal: 'otur', kare: 0, kareSure: 0, kalan: sure(o.rastgele) }; // sevildikten sonra keyifle oturur
  return yeniHal(b, o);
}

/** Oyuncu hayvana tıkladı: olduğu yerde durur, SEVIL_MS boyunca mutlu (uyuyorsa uyanır). */
export const sev = (a) => ({ ...a, hal: 'sevil', kalan: PET.SEVIL_MS, hedef: null, sonra: null, yuk: 0, faz: 0, kare: 0, kareSure: 0 });

/** Türün oyundaki adı (iletilerde). */
export const TUR_ADI = { kedi: 'Kedi', kopek: 'Köpek', kurbaga: 'Kurbağa' };

/**
 * Hayvan penceredeki sabırsız müşteriyi oyalayabilir mi? (Görev 6) Hayvan var, uyumuyor, bu dalgada OYALAMA_SINIRI'na
 * varmamış ve müşteri gerçekten sabırsız.
 */
export function oyalayabilirMi(durum, esyaId, simdi = Date.now(), { uyuyor = false } = {}) {
  const pet = durum.dukkan?.pet;
  if (!pet || !esyaId || uyuyor || pet.oyalama >= PET.OYALAMA_SINIRI) return false;
  return sabirsizMi(durum, esyaId, simdi);
}

/** Oyala: müşterinin sabrı baştan başlar (geliş anı şimdi), hayvanın bu dalgadaki oyalama sayısı artar. -> yeni durum */
export function oyala(durum, esyaId, simdi = Date.now()) {
  const { dukkan } = durum;
  return { ...durum, dukkan: { ...dukkan, gelis: { ...dukkan.gelis, [esyaId]: simdi }, pet: { ...dukkan.pet, oyalama: dukkan.pet.oyalama + 1 } } };
}

/** Hayvanın iletilerdeki adı: oyuncunun koyduğu isim, yoksa tür adı. */
export const petAdi = (pet) => pet?.ad || TUR_ADI[pet?.tur] || '';

export const oyalamaIletisi = (pet) => `${petAdi(pet)} müşteriyi oyaladı`;

/**
 * Bir teslim oldu (Görev 7): her BULUNTU_ARALIGI teslimde bir yatağa 1-3 sikke bırakır. Alınmamış buluntu varken
 * sayaç ilerlemez ve yenisi gelmez (birikmez). -> yeni pet
 */
export function teslimSonrasi(pet, rastgele = Math.random) {
  if (!pet || pet.buluntu > 0) return pet;
  const sayac = pet.teslimSayaci + 1;
  if (sayac < PET.BULUNTU_ARALIGI) return { ...pet, teslimSayaci: sayac };
  const [en, fazla] = PET.BULUNTU;
  return { ...pet, teslimSayaci: 0, buluntu: Math.min(fazla, en + Math.floor(rastgele() * (fazla - en + 1))) };
}

/** Yataktaki buluntuyu al: sikke sayaca eklenir. Buluntu yoksa durum aynı. -> { durum, ileti } */
export function buluntuAl(durum) {
  const { dukkan } = durum;
  const n = dukkan.pet?.buluntu ?? 0;
  if (!n) return { durum, ileti: null };
  return {
    durum: { ...durum, dukkan: kazancEkle({ ...dukkan, sikke: (dukkan.sikke ?? 0) + n, pet: { ...dukkan.pet, buluntu: 0 } }, n) }, // gün sonu da sayar
    ileti: `${petAdi(dukkan.pet)} yatağına +${n} sikke getirmiş`,
  };
}

/** Renklerin oyundaki adları (sahiplenme kartı, iletiler). */
export const RENK_ADI = {
  tekir: 'Tekir', sarman: 'Sarman', kara: 'Kara', beyaz: 'Beyaz', ucrenkli: 'Üç renkli', smokin: 'Smokin',
  sari: 'Sarı', kahvebeyaz: 'Kahve-beyaz', benekli: 'Benekli', gri: 'Gri',
  yesil: 'Yeşil', mavi: 'Mavi', kristal: 'Kristal', ates: 'Ateş',
};

/** Çizimi hazır, sahiplenilebilen türler (köpek Görev 9, kurbağa Görev 10'da eklenir). */
export const HAZIR_TURLER = ['kedi', 'kopek', 'kurbaga'];

/**
 * Sahiplenme kartında seçilen türü ve rengi yatağa yerleştir (Görev 8). Yalnız yatak alınmış ve hayvan bekleniyorken;
 * geçersiz seçim ya da hazır olmayan tür durumu değiştirmez (ceza yok, ileti söyler). -> { durum, ileti }
 */
/** İsim koyma (Sueda 2026-12-09): en çok AD_SINIRI harf; harf (Türkçe dahil), rakam, boşluk, - ve ' olur. */
export const AD_SINIRI = 12;
const AD_HARFI = /^[\p{L}\p{N} '-]$/u;
export const adTemizle = (ad) => [...String(ad ?? '')].filter((h) => AD_HARFI.test(h)).join('').trim().replace(/\s+/g, ' ')
  .slice(0, AD_SINIRI).trim();

/** İsim kutusuna bir tuş: harf eklenir (sınırda durur), Backspace siler, başta boşluk ve izinsiz tuş yok sayılır. */
export function adHarfiEkle(ad, tus) {
  if (tus === 'Backspace') return ad.slice(0, -1);
  if ([...tus].length !== 1 || !AD_HARFI.test(tus) || ad.length >= AD_SINIRI || (tus === ' ' && (!ad || ad.endsWith(' ')))) return ad;
  return ad + tus;
}

export function sahiplen(durum, tur, renk, ad = '') {
  const { dukkan } = durum;
  if (!dukkan.petBekliyor || dukkan.pet) return { durum, ileti: null };
  if (!TURLER[tur]?.includes(renk)) return { durum, ileti: 'Bu seçim yok' };
  if (!HAZIR_TURLER.includes(tur)) return { durum, ileti: `${TUR_ADI[tur]} yakında` };
  const { petBekliyor, ...kalan } = dukkan;
  const isim = adTemizle(ad);
  const pet = { ...yeniPet(tur, renk), ...(isim ? { ad: isim } : {}) };
  return { durum: { ...durum, dukkan: { ...kalan, pet } }, ileti: `${isim || `${RENK_ADI[renk]} ${TUR_ADI[tur].toLocaleLowerCase('tr')}`} yatağına yerleşti!` };
}
