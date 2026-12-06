// Ana ekranın iki bakışı (Sueda): üstte pencere (müşteri + yarım raflar), altta tezgâh (köşeler + tepsiler).
// Tek uzun dünya; kamera aşağı-yukarı kayar ("kafayı aşağı çevirme"). Phaser kullanmaz.

/** Ekranda dünyanın göründüğü yer (adım çubuğunun altı, ileti şeridinin üstü). */
export const GORUS = { x: 0, y: 72, w: 1320, h: 520 };
/** Bütün dünya: üst yarı pencere, alt yarı tezgâh. İleride fareyle bakma için genişleyebilir. */
export const DUNYA = { w: 1320, h: 1040 };
export const BAKIS_Y = { pencere: 0, tezgah: 520 };
export const GECIS_MS = 400;

export function tusBakisi(tus) {
  if (['ArrowUp', 'w', 'W'].includes(tus)) return 'pencere';
  if (['ArrowDown', 's', 'S'].includes(tus)) return 'tezgah';
  return null;
}

/** Dünyadaki kutunun ekrandaki yeri (kamera scrollY kadar kaymışken). */
export const ekranda = (k, scrollY) => ({ x: k.x, y: GORUS.y + k.y - scrollY, w: k.w, h: k.h });
