// Dekorasyon yerleştirme kuralları (saf; Vitest). Süs = { w, h, yer: ['duvar' | 'tavan' | 'yuzey' | 'zemin', ...] }.
// Konum sanat pikseli, süsün sol üstü. Ceza yok: konamayan bırakış eski yerine döner, ileti nedenini söyler.
import { IZGARA, ALANLAR, PENCERE_ICI, ALAN_SOZU } from './alanlar.js';

const sinirla = (v, a, b) => Math.min(b, Math.max(a, v));
const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const icinde = (k, r) => k.x >= r.x && k.y >= r.y && k.x + k.w <= r.x + r.w && k.y + k.h <= r.y + r.h;

/** Bir eksende ızgaraya oturt (alanın kenarından sayılır), alanın içinde kalsın. */
function oturt(v, bas, uzunluk, boy) {
  const son = bas + uzunluk - boy;
  const o = bas + Math.round((sinirla(v, bas, son) - bas) / IZGARA) * IZGARA;
  return o > son ? o - IZGARA : o;
}

/** Raf yüzeyinin boyu (Sueda 2026-12-08: rafa küçük süs konsun): 16 pikselden uzun süs rafa sığmaz. */
export const RAF_YUKSEKLIK = 16;

/** Dükkândaki rafların açtığı yüzeyler: tahtanın hemen üstünde. kutular: { id, x, y, yuzeyAcar? }. */
export const rafYuzeyleri = (kutular) => kutular.filter((k) => k.yuzeyAcar)
  .map((k) => ({ x: k.x + k.yuzeyAcar.x, y: k.y - RAF_YUKSEKLIK, w: k.yuzeyAcar.w, h: RAF_YUKSEKLIK, raf: k.id }));

/** Rafın üstündeki süslerin kimlikleri: altı tahtaya değen ve tahtanın içinde kalanlar. */
export const raftakiler = (kutular, raf) => {
  const [y] = rafYuzeyleri([raf]);
  return kutular.filter((k) => k.id !== raf.id && k.y + k.h === raf.y && k.x >= y.x && k.x + k.w <= y.x + y.w).map((k) => k.id);
};

/** Alanın dikdörtgenleri: sabit alanlar + ek alanlar (ör. raf yüzeyleri). */
const alanKutulari = (alan, ekAlanlar = {}) => [...(ALANLAR[alan] ?? []), ...(ekAlanlar[alan] ?? [])];

/** Yüzey ve zemin süsünün altı alanın altına oturur (havada durmaz). */
const altaOturur = (alan) => alan === 'yuzey' || alan === 'zemin';

/** İstenen yere (x, y) en yakın geçerli alan konumu; süsün hiçbir alanı yoksa null. Çakışmaya bakmaz. */
export function konumOner(sus, x, y, ekAlanlar = {}) {
  let en = null;
  for (const alan of sus.yer ?? []) {
    for (const r of alanKutulari(alan, ekAlanlar)) {
      if (sus.w > r.w || sus.h > r.h) continue;
      const kx = oturt(x, r.x, r.w, sus.w);
      const ky = alan === 'tavan' ? r.y : altaOturur(alan) ? r.y + r.h - sus.h : oturt(y, r.y, r.h, sus.h);
      const uzaklik = (kx - x) ** 2 + (ky - y) ** 2;
      if (!en || uzaklik < en.uzaklik) en = { x: kx, y: ky, uzaklik };
    }
  }
  return en && { x: en.x, y: en.y };
}

const ENGEL_SOZU = { pencere: 'Pencerenin önünü kapatır', hatıra: 'Hatıranın üstüne gelir', rozet: 'Sıra rozetinin üstüne gelir' };

/**
 * Süs bu konuma konabilir mi? digerleri: öteki süslerin kutuları; engeller: { x, y, w, h, ad } (hatıra, rozet).
 * -> { tamam, neden } (neden oyuncuya ileti).
 */
export function yerlesebilirMi(sus, konum, { digerleri = [], engeller = [], ekAlanlar = {} } = {}) {
  const k = { x: konum.x, y: konum.y, w: sus.w, h: sus.h };
  const yerler = sus.yer ?? [];
  const uygun = (a, r) => icinde(k, r) && (a !== 'zemin' || k.y + k.h === r.y + r.h); // zemin süsü havada durmaz
  if (!yerler.some((a) => alanKutulari(a, ekAlanlar).some((r) => uygun(a, r)))) {
    return { tamam: false, neden: `Buraya konmaz: ${yerler.map((a) => ALAN_SOZU[a]).join(' ya da ')}` };
  }
  // Raf: üstündeki yüzey de duvarın içinde kalmalı (en üste konan rafın üstüne hiçbir şey sığmaz)
  if (sus.yuzeyAcar) {
    const [y] = rafYuzeyleri([{ ...sus, ...konum }]);
    if (!alanKutulari('duvar', ekAlanlar).some((r) => icinde(y, r))) return { tamam: false, neden: 'Rafın üstünde yer kalmaz' };
  }
  for (const e of [PENCERE_ICI, ...engeller]) {
    if (kesisir(k, e)) return { tamam: false, neden: ENGEL_SOZU[e.ad] ?? 'Buraya konmaz' };
  }
  if (digerleri.some((d) => kesisir(k, d))) return { tamam: false, neden: 'Başka bir süsün üstüne gelir' };
  return { tamam: true, neden: null };
}

/** Kutunun tam içinde kaldığı alanlar (yer bilgisi olmayan eski süsler için varsayılan yerinden). */
export const yerleriniBul = (k) => Object.keys(ALANLAR).filter((a) => ALANLAR[a].some((r) => icinde(k, r)));

/** Oyuncunun koyduğu yer dükkânda kalır (yeni nesne). */
export const yerlestir = (dukkan, id, { x, y }) => ({ ...dukkan, yerlesim: { ...(dukkan.yerlesim ?? {}), [id]: { x, y } } });

/** Süsün şimdiki yeri: oyuncu koyduysa oradan, değilse varsayılan. */
export const susKonumu = (dukkan, id, varsayilan) => {
  const k = dukkan.yerlesim?.[id];
  return k ? { x: k.x, y: k.y } : { x: varsayilan.x, y: varsayilan.y };
};

/**
 * Satın alınan süse ilk boş uygun yer (2026-12-08): süsün alanlarını sırayla, ızgarada soldan sağa / yukarıdan aşağı tarar.
 * digerleri: dükkândaki süslerin kutuları; engeller: hatıra, rozet. Yer yoksa null.
 */
export function bosYerBul(sus, { digerleri = [], engeller = [], ekAlanlar = {} } = {}) {
  for (const alan of sus.yer ?? []) {
    for (const r of alanKutulari(alan, ekAlanlar)) {
      if (sus.w > r.w || sus.h > r.h) continue;
      const ys = [];
      if (alan === 'tavan') ys.push(r.y);
      else if (altaOturur(alan)) ys.push(r.y + r.h - sus.h);
      else for (let y = r.y; y + sus.h <= r.y + r.h; y += IZGARA) ys.push(y);
      for (const y of ys) {
        for (let x = r.x; x + sus.w <= r.x + r.w; x += IZGARA) {
          if (yerlesebilirMi(sus, { x, y }, { digerleri, engeller, ekAlanlar }).tamam) return { x, y };
        }
      }
    }
  }
  return null;
}

/** Dükkânda yeri belli süslerin kutuları ({ id, x, y, w, h }); olcu(id) → { w, h }. haric: sürüklenen süs. */
export const yerlesikKutular = (dukkan, olcu, haric = null) => (dukkan.susler ?? [])
  .filter((id) => id !== haric && dukkan.yerlesim?.[id])
  .map((id) => ({ id, ...dukkan.yerlesim[id], ...olcu(id) }));
