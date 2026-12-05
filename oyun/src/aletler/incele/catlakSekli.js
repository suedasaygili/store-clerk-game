// Çatlakların şekli. Küredeki çatlak kürenin yüzeyine "yapışık" çizilir:
// kollarının uçları da küre üzerinde nokta olarak yansıtılır, böylece kenara yaklaşınca daralır
// ve kürenin dışına taşmaz. Phaser kullanmaz.
import { kusurKonumu } from '../../mekanik/dondurme.js';

// Üç kol: ekranda (dx, dy) yönleri, kusurun yarıçapına göre. y aşağı doğru artar.
export const KOLLAR = [
  { dx: -1, dy: -0.3 },
  { dx: 0.6, dy: 0.5 },
  { dx: 0.2, dy: -0.7 },
];
export const BOY = 0.8; // kol boyu = kusur yarıçapının 0,8'i

/** Çatlağın çizgileri: [[baş, son], ...]; baş her zaman kusurun ekrandaki merkezi. */
export function catlakCizgileri(kusur, aci, kure) {
  const merkez = kusurKonumu(kusur, aci, kure);
  const bas = { x: merkez.x, y: merkez.y };
  const boy = kusur.r * BOY;

  if (kusur.boylam === undefined) {
    // Sabit yerdeki (ayak) çatlak: düz, dönmez.
    return KOLLAR.map((k) => [bas, { x: bas.x + k.dx * boy, y: bas.y + k.dy * boy }]);
  }

  // Ekrandaki piksel boyunu küre üzerinde açıya çevir (yay uzunluğu = r · açı).
  const derecePiksel = 180 / (Math.PI * kure.r);
  return KOLLAR.map((k) => {
    const uc = {
      boylam: kusur.boylam + k.dx * boy * derecePiksel,
      enlem: kusur.enlem - k.dy * boy * derecePiksel,
    };
    const p = kusurKonumu(uc, aci, kure);
    return [bas, { x: p.x, y: p.y }];
  });
}
