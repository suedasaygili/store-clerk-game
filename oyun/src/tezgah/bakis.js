// Ana ekranın iki bakışı (Sueda): üstte pencere (müşteri + yarım raflar), altta tezgâh (köşeler + tepsiler).
// Tek uzun dünya; kamera aşağı-yukarı kayar ("kafayı aşağı çevirme"). Phaser kullanmaz.

/** Ekranda dünyanın göründüğü yer (adım çubuğunun altı, ileti şeridinin üstü). */
export const GORUS = { x: 0, y: 72, w: 1320, h: 520 };
/** Bütün dünya: üst yarı pencere, alt yarı tezgâh. Fareyle bakınca iki yanda BAKMA.en px daha görünür (x < 0, x > w). */
export const DUNYA = { w: 1320, h: 1040 };
export const BAKIS_Y = { pencere: 0, tezgah: 520 };
export const GECIS_MS = 400;
/** Kameranın her bakıştaki yeri (Oturum 24: arka oda yana dönülerek görülür, dünyada pencere görünümünün sağında). */
export const BAKIS = { pencere: { x: 0, y: 0 }, tezgah: { x: 0, y: 520 }, oda: { x: 1600, y: 0 }, cati: { x: 1600, y: -520 } };

/** Üst çubuktaki oda düğmesi: odadayken pencereye, değilse odaya döner. */
const odaTarafi = (bakis) => bakis === 'oda' || bakis === 'cati';
export const odaDugmesiHedefi = (bakis) => (odaTarafi(bakis) ? 'pencere' : 'oda');
export const odaDugmesiYazisi = (bakis) => (odaTarafi(bakis) ? 'Pencere ↻' : 'Arka oda ↻');
/** Çatı katı düğmesi (yalnız çatı açıkken, odada ya da çatıda görünür): odadan yukarı çıkar, çatıdan iner. */
export const catiDugmesiHedefi = (bakis) => (bakis === 'cati' ? 'oda' : 'cati');
export const catiDugmesiYazisi = (bakis) => (bakis === 'cati' ? 'Arka oda ▼' : 'Çatı katı ▲');
/** Alt şeritteki bakış düğmesi: tezgâhtan pencereye, başka her yerden tezgâha. */
export const bakisDugmesiHedefi = (bakis) => (bakis === 'tezgah' ? 'pencere' : 'tezgah');
export const bakisDugmesiYazisi = (bakis) => (bakis === 'tezgah' ? 'Pencereye bak ▲' : 'Tezgâha bak ▼');

/** Yukarı/aşağı bakışın hedefi, bağlama göre (çatı katı: odadan yukarı çıkılır, çatıdan odaya inilir). */
function yonBakisi(yukari, bakis, catiAcik) {
  if (bakis === 'cati') return yukari ? null : 'oda';
  if (yukari) return bakis === 'oda' && catiAcik ? 'cati' : 'pencere';
  return 'tezgah';
}

export function tusBakisi(tus, bakis = 'pencere', catiAcik = false) {
  if (['ArrowUp', 'w', 'W'].includes(tus)) return yonBakisi(true, bakis, catiAcik);
  if (['ArrowDown', 's', 'S'].includes(tus)) return yonBakisi(false, bakis, catiAcik);
  return null;
}

/** Fare tekerleği (Sueda): aşağı çevirmek tezgâha, yukarı çevirmek pencereye bakar. */
export function tekerBakisi(deltaY, bakis = 'pencere', catiAcik = false) {
  if (deltaY === 0) return null;
  return yonBakisi(deltaY < 0, bakis, catiAcik);
}

/** Dünyadaki kutunun ekrandaki yeri (kamera scrollY, fareyle bakınca scrollX kadar kaymışken). */
export const ekranda = (k, scrollY, scrollX = 0) => ({ x: k.x - scrollX, y: GORUS.y + k.y - scrollY, w: k.w, h: k.h });

/**
 * Fareyle etrafa bakma (Sueda; tasarım A): fare ekranın orta yarısındayken kamera durur, dış çeyreklerde kenara doğru
 * yumuşakça (smoothstep) en fazla `en` px o yana kayar; en kenardaki `kenar` px'de tam bakış. Yalnız yatay; dünya iki yanda `en` px geniştir.
 */
export const BAKMA = { en: 64, olu: 0.5, kenar: 20, sure: 120 };

/** Fare x'ine göre kameranın gitmek istediği scrollX (sol kenar → eksi). Fare yoksa (null) 0. */
export function bakmaHedefi(fareX, genislik) {
  if (fareX == null) return 0;
  const yari = genislik / 2;
  const n = Math.max(-1, Math.min(1, (fareX - yari) / (yari - BAKMA.kenar))); // -1 sol kenar, 1 sağ kenar
  const u = Math.max(0, (Math.abs(n) - BAKMA.olu) / (1 - BAKMA.olu));
  if (u === 0) return 0;
  return Math.sign(n) * BAKMA.en * u * u * (3 - 2 * u);
}

/** Kamerayı hedefe yumuşakça yaklaştırır (zaman sabiti BAKMA.sure); 0,5 px kalınca hedefe oturur. */
export function yaklas(simdiki, hedef, dtMs) {
  const yeni = hedef + (simdiki - hedef) * Math.exp(-dtMs / BAKMA.sure);
  return Math.abs(hedef - yeni) <= 0.5 ? hedef : yeni;
}
