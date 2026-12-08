// Halka hizala ekranının çizimi, piksel sanat (4×): keçe üstünde pirinç kasalı pusula, tepede altın kuzey çentiği,
// içeride iki dönen halka (dış çelik, iç lacivert), her birinde camgöbeği işaret; ortada kâğıt kadran ve iğne.
// Halkalar her açı için piksel piksel yeniden boyanır (döndürülmüş resim değil, pikseller keskin kalır).
import { PIKSEL } from '../incele/kureCiz.js';
import { bayer } from '../incele/pikselSanat.js';
import { farkAci } from './halkaKurallari.js';

const R = {
  kece: '#2e5238', keceKoyu: '#294a32', kontur: '#1b1020', golge: '#1f3826',
  pirincAcik: '#ffe08a', pirinc: '#e0a83a', pirincKoyu: '#9a6a1c', centik: '#ffe066',
  celikAcik: '#9aa4b8', celik: '#6e6684', celikKoyu: '#4a4460',
  lacAcik: '#4a5ab0', lac: '#2e3a80', lacKoyu: '#20285a',
  isaret: '#7fe8ff', isaretKoyu: '#2a8aa8', oturdu: '#7fe8a0', oturduKoyu: '#2e8a50',
  kadran: '#efe3c4', kadranKoyu: '#c8b890', igneKuzey: '#d04040', igneGuney: '#9aa4b8', cizik: '#5a4a2a',
};

// Sanat pikseli ölçüleri: merkez ve halka yarıçapları
export const PUSULA = { cx: 100, cy: 74, kasa: 52, dis: [31, 43], ic: [19, 30], kadran: 18 };
const YANLIS_IGNE = 200; // halkalar oturana kadar iğne yanlış yönü gösterir

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const RGB = Object.fromEntries(Object.entries(R).map(([k, v]) => [k, hex(v)]));

/** Pikselin merkeze göre açısı: 0 = kuzey, saat yönünde (derece). */
export const pikselAcisi = (dx, dy) => (Math.atan2(dx, -dy) * 180) / Math.PI;

function halkaRengi(u, aci, [ic, dis], halkaAci, oturdu, ton) {
  const yerel = farkAci(aci, halkaAci);
  const orta = (ic + dis) / 2;
  // İşaret: halkanın dışa bakan yarısında küçük bir üçgen (genişliği dışa doğru daralır)
  const genislik = 7 * (1 - (u - orta) / (dis - orta + 0.5));
  if (u >= orta - 1 && Math.abs(yerel) <= Math.max(1.5, genislik)) return oturdu ? (Math.abs(yerel) < 2 ? 'oturdu' : 'oturduKoyu') : (Math.abs(yerel) < 2 ? 'isaret' : 'isaretKoyu');
  // Çentikler: her 30°'de koyu çizgi (yalnız iç yarıda)
  if (u < orta && Math.abs(farkAci(yerel, Math.round(yerel / 30) * 30)) < 1.6) return `${ton}Koyu`;
  const isik = u > dis - 1.5 ? 'Acik' : u < ic + 1.2 ? 'Koyu' : '';
  return `${ton}${isik}`;
}

/** Bütün pusulayı ImageData'ya boyar. */
function pusulayiBoya(veri, w, h, { acilar, kilitli, cizikler, bitti }, asagi) {
  const { cx, kasa, dis, ic, kadran } = PUSULA;
  const cy = PUSULA.cy + asagi;
  const igne = bitti ? 0 : YANLIS_IGNE;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = x + 0.5 - cx;
      const dy = y + 0.5 - cy;
      const u = Math.hypot(dx, dy);
      const a = pikselAcisi(dx, dy);
      let ad;
      if (u > kasa + 1) ad = Math.hypot(dx - 2, dy - 3) <= kasa + 1 ? 'golge' : bayer(x, y) < 0.18 ? 'keceKoyu' : 'kece';
      else if (u > kasa) ad = 'kontur';
      else if (u > dis[1] + 1) { // pirinç kasa; tepede kuzey çentiği
        const isik = (-dx - dy) / (kasa * 1.4);
        ad = isik > 0.3 ? 'pirincAcik' : isik < -0.3 ? 'pirincKoyu' : 'pirinc';
        if (Math.abs(a) < 7 * (u - dis[1]) / (kasa - dis[1]) && u < kasa - 1) ad = Math.abs(a) < 2.5 ? 'centik' : 'kontur';
        for (const i of cizikler) { // çizik: kasada kısa, eğri koyu çizgi (halkaya göre yeri)
          const merkez = i === 0 ? 120 : -120;
          if (Math.abs(farkAci(a, merkez)) < 14 && Math.abs(u - (dis[1] + 4 + farkAci(a, merkez) / 7)) < 0.9) ad = 'cizik';
        }
      } else if (u > dis[1]) ad = 'kontur';
      else if (u >= dis[0]) ad = halkaRengi(u, a, dis, acilar[0], kilitli.includes(0), 'celik');
      else if (u > ic[1]) ad = 'kontur';
      else if (u >= ic[0]) ad = halkaRengi(u, a, ic, acilar[1], kilitli.includes(1), 'lac');
      else if (u > kadran) ad = 'kontur';
      else { // kâğıt kadran ve iğne
        ad = u > kadran - 1.5 ? 'kadranKoyu' : 'kadran';
        const yerel = farkAci(a, igne);
        const yan = Math.abs(u * Math.sin((yerel * Math.PI) / 180));
        const ileri = u * Math.cos((yerel * Math.PI) / 180);
        if (yan < 1.6 * (1 - Math.abs(ileri) / (kadran - 2)) + 0.5 && Math.abs(ileri) < kadran - 2) ad = ileri > 0 ? 'igneKuzey' : 'igneGuney';
        if (u < 1.6) ad = 'pirincKoyu';
      }
      const [r, g, b] = RGB[ad];
      const k = (y * w + x) * 4;
      veri[k] = r; veri[k + 1] = g; veri[k + 2] = b; veri[k + 3] = 255;
    }
  }
}

/** Çalışma alanını kurar; asagi: pusulayı kaç sanat pikseli aşağı kaydır (Teslim'de balonun altı).
 *  Dönüş: { merkez (ekran px), yaricap(i) → [iç, dış] ekran px, ciz(durum) }. */
export function halkaCiz(sahne, alan, anahtar = 'halka', asagi = 0) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  const t = sahne.textures.createCanvas(anahtar, w, h);
  sahne.add.image(alan.x, alan.y, anahtar).setOrigin(0).setScale(PIKSEL);
  const resim = t.context.createImageData(w, h);
  return {
    merkez: { x: alan.x + PUSULA.cx * PIKSEL, y: alan.y + (PUSULA.cy + asagi) * PIKSEL },
    yaricap: (i) => (i === 0 ? PUSULA.dis : PUSULA.ic).map((r) => r * PIKSEL),
    /** acilar, kilitli: halka durumu; cizikler: çizilen halkalar; bitti: iğne kuzeyi gösterir. */
    ciz({ acilar, kilitli, cizikler = [], bitti = false }) {
      pusulayiBoya(resim.data, w, h, { acilar, kilitli, cizikler, bitti }, asagi);
      t.context.putImageData(resim, 0, 0);
      t.refresh();
    },
  };
}
