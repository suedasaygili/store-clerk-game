// Küreyi yatayda döndürme. Phaser kullanmaz; İncele ve ileride Sabitle ekranı kullanır.
// Küredeki bir kusur { boylam, enlem } (derece) ile tanımlanır; sabit yerdeki (ör. ayak) kusur { x, y } ile.

export const DERECE_PIKSEL = 0.8; // farenin her 1 px'lik sürüklemesi küreyi 0,8 derece çevirir
const GORUNUR_ESIK = 0.2; // kürenin tam kenarındaki ince şerit görünmez sayılır

const rad = (d) => (d * Math.PI) / 180;

/**
 * Kusurun ekrandaki yeri ve önde (görünür) olup olmadığı.
 * @param kusur  { boylam, enlem } ya da { x, y }
 * @param aci    kürenin dönme açısı (derece)
 * @param kure   { x, y, r } kürenin merkezi ve yarıçapı (çalışma alanına göre)
 */
export function kusurKonumu(kusur, aci, kure) {
  if (kusur.boylam === undefined) return { x: kusur.x, y: kusur.y, gorunur: true };
  const boylam = rad(kusur.boylam + aci);
  const enlem = rad(kusur.enlem);
  const derinlik = Math.cos(enlem) * Math.cos(boylam); // 1 = tam önde, -1 = tam arkada
  return {
    x: kure.x + kure.r * Math.cos(enlem) * Math.sin(boylam),
    y: kure.y - kure.r * Math.sin(enlem),
    gorunur: derinlik > GORUNUR_ESIK,
  };
}

/** Şu açıda önde olan kusurlar, ekrandaki x, y'leriyle (yeni nesneler). */
export function gorunenKusurlar(kusurlar, aci, kure) {
  return kusurlar
    .map((k) => ({ k, konum: kusurKonumu(k, aci, kure) }))
    .filter(({ konum }) => konum.gorunur)
    .map(({ k, konum }) => ({ ...k, x: konum.x, y: konum.y }));
}

/** dx piksel sürüklemeden sonraki açı (0–360). */
export function surukle(aci, dx) {
  return (((aci + dx * DERECE_PIKSEL) % 360) + 360) % 360;
}

/** Nokta kürenin dairesinin üstünde mi? (kenar dahil; nokta ve küre aynı koordinatta) */
export function kureUstundeMi(nokta, kure) {
  return Math.hypot(nokta.x - kure.x, nokta.y - kure.y) <= kure.r;
}

const derece = (r) => (r * 180) / Math.PI;

/**
 * kusurKonumu'nun tersi: ekrandaki nokta kürenin ön yüzünde hangi { boylam, enlem }'e denk gelir.
 * Boylam −180..180 arasında. Kürenin dışındaki nokta için null.
 */
export function ekrandanKureye(nokta, aci, kure) {
  const ux = (nokta.x - kure.x) / kure.r;
  const uy = (kure.y - nokta.y) / kure.r;
  const kalan = 1 - ux * ux - uy * uy;
  if (kalan < 0) return null;
  const enlem = derece(Math.asin(uy));
  const boylam = ((((derece(Math.atan2(ux, Math.sqrt(kalan))) - aci) % 360) + 540) % 360) - 180;
  return { boylam, enlem };
}
