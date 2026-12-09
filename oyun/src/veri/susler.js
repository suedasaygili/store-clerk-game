// Dükkân süsleri (sikke harcama, 2. adım; Sueda 2026-12-07): sikkeyle Katalog'dan alınır.
// Sözleşme (dekorasyon konusuyla, ortak-kurallar.md): her süs { id, ad, fiyat, yer: [...] }; yer = konabileceği alanlar (YERLER).
// 2026-12-08: 7 kategorinin taslakları (docs/dekorasyon/) tek listede birleşti; 3 yer tutucu süs kalktı.
// Her satır: { id, ad, fiyat, yer, boy, kategori ('A'…'G'), w, h, tema? }. Çizimler SUS_CIZIMLERI'nde (susCiz.js SUS_YERLERI).
import { SUSLER_A, SUS_CIZIM_A } from './susler/bitkiler.js';
import { ISIK_SUSLERI, ISIK_CIZIMLERI } from './susler/isiklar.js';
import { SUSLER_C, SUS_YERLERI_C } from './susler/duvar.js';
import { MOBILYA } from './dekorasyon/mobilya.js';
import { MOBILYA_CIZIM } from './dekorasyon/mobilyaCiz.js';
import { KAFE_SUSLER, KAFE_CIZIMLER } from './susler/kafe.js';
import { SUSLER_F, CIZIM_F } from './susler/buyucu.js';
import { G_SUSLER, G_SUS_CIZIMLERI } from './susler/sevimli.js';
import { PET_SUSLERI, PET_CIZIMLERI } from './susler/pet.js';
import { GITAR_SUSLERI, GITAR_CIZIMLERI } from './susler/gitarlar.js';
import { ALANLAR } from '../dekor/alanlar.js';

export const YERLER = ['duvar', 'tavan', 'yuzey', 'zemin'];

/** Katalog sekmeleri (kategori sırasıyla). */
export const KATEGORILER = [
  { id: 'A', ad: 'Bitki' }, { id: 'B', ad: 'Işık' }, { id: 'C', ad: 'Duvar' }, { id: 'D', ad: 'Mobilya' },
  { id: 'E', ad: 'Kafe' }, { id: 'F', ad: 'Büyücü' }, { id: 'G', ad: 'Sevimli' },
];

/** Fiyat boya göre, ikinin kuvveti (Sueda 2026-12-08: "yazılımcı tadı, piksel temasına uygun"); taslak fiyatları kullanılmaz. */
export const BOY_FIYATI = { kucuk: 16, orta: 32, buyuk: 64, mobilya: 128 };

const KAYNAKLAR = [
  ['A', SUSLER_A, SUS_CIZIM_A], ['B', ISIK_SUSLERI, ISIK_CIZIMLERI], ['C', SUSLER_C, SUS_YERLERI_C], ['D', MOBILYA, MOBILYA_CIZIM],
  ['C', GITAR_SUSLERI, GITAR_CIZIMLERI], // gitarlar duvara asılır (2026-12-09)
  ['E', KAFE_SUSLER, KAFE_CIZIMLER], ['F', SUSLER_F, CIZIM_F], ['G', G_SUSLER, G_SUS_CIZIMLERI],
  ['G', PET_SUSLERI, PET_CIZIMLERI], // evcil hayvan eşyaları (2026-12-09)
];

// Bitki taslağı renkleri "#rrggbb" yazıyla verir; oyun sayı bekler.
const sayiRengi = (r) => (typeof r === 'string' ? parseInt(r.replace('#', ''), 16) : r);
const sar = (c) => ({ ...c, ciz: (px, ...ek) => c.ciz((r, ...b) => px(sayiRengi(r), ...b), ...ek) });

/** id → çizim { x?, y?, w, h, test, ciz(px) } (x, y taslağın önerdiği yer; oyunda yerleşim dukkan.yerlesim'den). */
export const SUS_CIZIMLERI = Object.fromEntries(KAYNAKLAR.flatMap(([, liste, cizim]) => liste.map((s) => [s.id, sar(cizim[s.id])])));

export const SUSLER = KAYNAKLAR.flatMap(([kategori, liste]) => liste.map((s) => ({
  id: s.id, ad: s.ad, fiyat: BOY_FIYATI[s.boy], yer: s.yer, boy: s.boy, kategori,
  w: SUS_CIZIMLERI[s.id].w, h: SUS_CIZIMLERI[s.id].h, ...(s.tema ? { tema: s.tema } : {}), ...(s.yuzeyAcar ? { yuzeyAcar: s.yuzeyAcar } : {}),
})));

export const susBul = (id) => SUSLER.find((s) => s.id === id);

/** Bugünkü dükkânda konabileceği bir alan var mı? (Zemin dükkân büyüyünce açılır: yalnız zemine konan süs "yakında".) */
// ekAlanlar: dükkânın açtığı alanlar (ör. arka oda, dekor/oda.js). filter(satilirMi) sırayı da verir: nesne değilse yok say.
export const satilirMi = (sus, ekAlanlar = {}) => {
  const ek = ekAlanlar && typeof ekAlanlar === 'object' ? ekAlanlar : {};
  return sus.yer.some((a) => (ALANLAR[a] ?? []).length + (ek[a] ?? []).length > 0);
};

export const KATALOG_SAYFA = 4;

/** Katalog sayfası: listeden `sayfa`. sayfanın öğeleri (sayfa sınırlara çekilir). */
export function katalogSayfasi(liste, sayfa, boyut = KATALOG_SAYFA) {
  const sayfaSayisi = Math.max(1, Math.ceil(liste.length / boyut));
  const s = Math.min(sayfaSayisi - 1, Math.max(0, sayfa));
  return { ogeler: liste.slice(s * boyut, (s + 1) * boyut), sayfa: s, sayfaSayisi };
}
