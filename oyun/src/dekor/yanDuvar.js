// Yan duvar süsleri (2026-12-10): yan duvar kurallarda düz bir sanal dikdörtgen (oda.js YAN_DUVARLAR); burada o
// dikdörtgen ile ekrandaki perspektifli duvar arasında gidip gelinir. Saf (Phaser yok); koordinatlar sanat pikseli.
// Her ekran sanat pikseli tersine izdüşümle süsün en yakın pikselinden boyanır: piksel sanat bozulmaz.
import { YAN_DUVARLAR, ODA, CATI, acikYanDuvarlar } from './oda.js';

/** Sanal noktadaki derinlik oranı d (arka köşede 1, bize doğru küçülür; ekranda ölçek 1/d). */
function oran(duvar, u) {
  const du = u - duvar.sanal.x;
  const z = duvar.taraf === 'sol' ? duvar.sanal.w - du : du; // arka köşeden bize doğru uzaklık
  return 1 - z / duvar.odak;
}

/** Sanal (u, v) → dünya (sanat pikseli). */
export function sanaldanDunyaya(duvar, u, v) {
  const d = oran(duvar, u);
  const { V, kose } = duvar;
  return { x: V.x + (kose - V.x) / d, y: V.y + (v - V.y) / d };
}

/** Dünya (x, y) → sanal (u, v): x'in duvar düzlemindeki derinliği ve arka köşeye izdüşen yüksekliği. */
export function dunyadanSanala(duvar, x, y) {
  const { V, kose } = duvar;
  const d = (kose - V.x) / (x - V.x);
  const z = duvar.odak * (1 - d);
  const du = duvar.taraf === 'sol' ? duvar.sanal.w - z : z;
  return { x: duvar.sanal.x + du, y: V.y + (y - V.y) * d };
}

/** Dünya noktası açık bir yan duvarın şeridinde mi? Öyleyse sanal nokta ({ x, y, duvar: ad }), değilse null. */
export function yanDuvarNoktasi(dukkan, x, y) {
  for (const d of acikYanDuvarlar(dukkan)) {
    const b = d.bolge === 'oda' ? ODA : CATI;
    if (y < b.y || y >= b.y + b.h) continue;
    const ic = d.taraf === 'sol' ? x >= d.kenar && x < d.kose : x > d.kose && x <= d.kenar;
    if (ic) return { ...dunyadanSanala(d, x, y), duvar: d.ad };
  }
  return null;
}

/** Kutunun (sol üstünün) bulunduğu yan duvar ya da null. */
export const yanDuvarinda = (k) => YAN_DUVARLAR.find((d) => k.x >= d.sanal.x && k.x <= d.sanal.x + d.sanal.w
  && k.y >= d.sanal.y && k.y <= d.sanal.y + d.sanal.h) ?? null;

/** Kutunun ekrandaki dört köşesi (sol üst, sağ üst, sağ alt, sol alt; dünya sanat pikseli). */
export function ekranKoseleri(k) {
  const d = yanDuvarinda(k);
  const p = (x, y) => (d ? sanaldanDunyaya(d, x, y) : { x, y });
  return [p(k.x, k.y), p(k.x + k.w, k.y), p(k.x + k.w, k.y + k.h), p(k.x, k.y + k.h)];
}

/** Kutunun ekranda kapladığı dikdörtgen (yan duvarda yamuğun çevresi; düzse kendisi). */
export function ekranCercevesi(k) {
  const ks = ekranKoseleri(k);
  const x = Math.min(...ks.map((p) => p.x)); const y = Math.min(...ks.map((p) => p.y));
  return { x, y, w: Math.max(...ks.map((p) => p.x)) - x, h: Math.max(...ks.map((p) => p.y)) - y };
}

/** Yamuğun kapladığı ekran sanat pikselleri aralığı. */
function cerceve(d, k) {
  const ks = [[k.x, k.y], [k.x + k.w, k.y], [k.x + k.w, k.y + k.h], [k.x, k.y + k.h]].map(([u, v]) => sanaldanDunyaya(d, u, v));
  return { x0: Math.floor(Math.min(...ks.map((p) => p.x))), x1: Math.ceil(Math.max(...ks.map((p) => p.x))),
    y0: Math.floor(Math.min(...ks.map((p) => p.y))), y1: Math.ceil(Math.max(...ks.map((p) => p.y))) };
}

/** Kutu yan duvardaysa her ekran sanat pikselini (X, Y) süsün pikseline (i, j) çevirip boyar. renkAl(i, j) → renk | null. */
export function egikBoya(d, k, renkAl, px) {
  const { x0, x1, y0, y1 } = cerceve(d, k);
  for (let X = x0; X < x1; X++) {
    for (let Y = y0; Y < y1; Y++) {
      const s = dunyadanSanala(d, X + 0.5, Y + 0.5);
      const i = Math.floor(s.x - k.x); const j = Math.floor(s.y - k.y);
      if (i < 0 || j < 0 || i >= k.w || j >= k.h) continue;
      const renk = renkAl(i, j);
      if (renk != null) px(renk, X, Y);
    }
  }
}

/** Süs çiziminin (c: { w, h, ciz }) piksel tablosu: tablo[j][i] = renk (boşsa null). Önbellekte tutulmaz (yön, tür değişir). */
export function piksellerineAyir(c) {
  const t = Array.from({ length: c.h }, () => Array(c.w).fill(null));
  c.ciz((renk, x, y, w = 1, h = 1) => {
    for (let j = Math.max(0, y); j < Math.min(c.h, y + h); j++) for (let i = Math.max(0, x); i < Math.min(c.w, x + w); i++) t[j][i] = renk;
  });
  return t;
}

/**
 * Süsü dükkândaki yerinde boyar: px(renk, x, y, w, h) dünya sanat pikseli. Arka duvarda / zeminde düz (kaydırılmış),
 * yan duvarda perspektifle (1×1 pikseller).
 */
export function susuYerindeBoya(c, yer, px) {
  const k = { x: yer.x, y: yer.y, w: c.w, h: c.h };
  const d = yanDuvarinda(k);
  if (!d) { c.ciz((renk, x, y, w = 1, h = 1) => px(renk, yer.x + x, yer.y + y, w, h)); return; }
  const t = piksellerineAyir(c);
  egikBoya(d, k, (i, j) => t[j][i], (renk, X, Y) => px(renk, X, Y, 1, 1));
}

/**
 * Testler için: yan duvardaki süsün test pikselini gösteren ekran noktası (dünya sanat pikseli, pikselin ortası); düzse
 * kaydırılmış test. Test pikseli sıkışıp hiç çizilmediyse aynı renkte çizilen ilk piksel.
 */
export function egikTestNoktasi(c, yer) {
  const k = { x: yer.x, y: yer.y, w: c.w, h: c.h };
  const d = yanDuvarinda(k);
  if (!d) return { x: yer.x + c.test[0] + 0.5, y: yer.y + c.test[1] + 0.5 };
  const t = piksellerineAyir(c);
  const renk = t[c.test[1]][c.test[0]];
  let tam = null; let ayni = null;
  egikBoya(d, k, (i, j) => (t[j][i] === renk ? (i === c.test[0] && j === c.test[1] ? 'tam' : 'ayni') : null), (r, X, Y) => {
    if (r === 'tam' && !tam) tam = { x: X + 0.5, y: Y + 0.5 };
    if (r === 'ayni' && !ayni) ayni = { x: X + 0.5, y: Y + 0.5 };
  });
  return tam ?? ayni ?? (() => { const p = sanaldanDunyaya(d, yer.x + c.test[0] + 0.5, yer.y + c.test[1] + 0.5); return { x: Math.floor(p.x) + 0.5, y: Math.floor(p.y) + 0.5 }; })();
}
