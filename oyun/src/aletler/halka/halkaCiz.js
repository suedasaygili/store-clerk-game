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

// ---- Yeni eşyalar: halkalar veriden ({ cx, cy, ic, dis, hedef, renk: { acik, orta, koyu }, disli }), gövde eşyanın çizicisinden.
const RGB_HEX = (h) => [...hex(h), 255];
const OZEL_RGB = { kontur: RGB_HEX(R.kontur), centik: RGB_HEX(R.centik), isaret: RGB_HEX(R.isaret), isaretKoyu: RGB_HEX(R.isaretKoyu), oturdu: RGB_HEX(R.oturdu), oturduKoyu: RGB_HEX(R.oturduKoyu), cizik: RGB_HEX(R.cizik) };

/** Halkaları saydam bir ImageData'ya boyar (gövde altta ayrı katmanda). Açı: halkanın çentiğine (hedef) göre. */
function halkalariBoya(veri, w, h, halkalar, { acilar, kilitli, cizikler }, asagi) {
  veri.fill(0);
  halkalar.forEach((hk, i) => {
    const renk = { acik: RGB_HEX(hk.renk.acik), orta: RGB_HEX(hk.renk.orta), koyu: RGB_HEX(hk.renk.koyu) };
    const cy = hk.cy + asagi;
    const isaretAci = (hk.hedef ?? 0) + acilar[i];
    const oturdu = kilitli.includes(i);
    const dis = hk.dis + (hk.disli ? 2 : 0);
    const orta = (hk.ic + hk.dis) / 2;
    for (let y = Math.max(0, Math.floor(cy - dis - 7)); y <= Math.min(h - 1, cy + dis + 7); y++) {
      for (let x = Math.max(0, Math.floor(hk.cx - dis - 7)); x <= Math.min(w - 1, hk.cx + dis + 7); x++) {
        const dx = x + 0.5 - hk.cx;
        const dy = y + 0.5 - cy;
        const u = Math.hypot(dx, dy);
        const a = pikselAcisi(dx, dy);
        const yerel = farkAci(a, isaretAci);
        let r = null;
        if (u >= hk.ic - 1 && u <= hk.dis + 1) { // halka bandı
          if (u < hk.ic || u > hk.dis) r = OZEL_RGB.kontur;
          else {
            // İşaret: bandın enince, dışa doğru daralan üçgen (genişliği piksel cinsinden: küçük halkada da görünür)
            const yan = Math.abs(u * Math.sin((yerel * Math.PI) / 180));
            if (Math.abs(yerel) < 90 && yan <= 0.9 + 2.4 * ((hk.dis - u) / (hk.dis - hk.ic))) r = oturdu ? (yan < 1 ? OZEL_RGB.oturdu : OZEL_RGB.oturduKoyu) : (yan < 1 ? OZEL_RGB.isaret : OZEL_RGB.isaretKoyu);
            else if (u < orta && Math.abs(u * Math.sin((farkAci(yerel, Math.round(yerel / 30) * 30) * Math.PI) / 180)) < 0.5) r = renk.koyu;
            else r = u > hk.dis - 1.5 ? renk.acik : u < hk.ic + 1.2 ? renk.koyu : renk.orta;
          }
        } else if (hk.disli && u > hk.dis + 1 && u <= dis + 1) { // dişler halkayla döner
          const dis1 = (((yerel % (360 / hk.disli)) + 360) % (360 / hk.disli)) < 180 / hk.disli;
          if (dis1) r = u > dis ? OZEL_RGB.kontur : renk.orta;
        } else if (u > dis + 1 && u <= dis + 6) { // çentik: halkanın dışında, hedef yönünde altın üçgen
          const ca = Math.abs(farkAci(a, hk.hedef ?? 0));
          const en = 9 * (1 - (u - dis - 1) / 5);
          if (ca <= en + 2.5 && u <= dis + 5.5) r = ca <= en ? OZEL_RGB.centik : OZEL_RGB.kontur;
          if (cizikler.includes(i) && Math.abs(farkAci(a, (hk.hedef ?? 0) + 120)) < 16 && Math.abs(u - (dis + 3 + farkAci(a, (hk.hedef ?? 0) + 120) / 8)) < 0.9) r = OZEL_RGB.cizik;
        }
        if (!r) continue;
        const k = (y * w + x) * 4;
        veri[k] = r[0]; veri[k + 1] = r[1]; veri[k + 2] = r[2]; veri[k + 3] = 255;
      }
    }
  });
}

/** Yeni eşyanın halka ekranı: altta gövde (ozel.zemin, durum değişince yeniden), üstte halkalar. */
function ozelHalkaCiz(sahne, alan, anahtar, asagi, ozel) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const { halkalar } = ozel;
  for (const k of [`${anahtar}-zemin`, anahtar]) if (sahne.textures.exists(k)) sahne.textures.remove(k);
  const z = sahne.textures.createCanvas(`${anahtar}-zemin`, w, h + asagi);
  sahne.add.image(alan.x, alan.y, `${anahtar}-zemin`).setOrigin(0).setScale(PIKSEL).setCrop(0, 0, w, h);
  const t = sahne.textures.createCanvas(anahtar, w, h);
  sahne.add.image(alan.x, alan.y, anahtar).setOrigin(0).setScale(PIKSEL);
  const resim = t.context.createImageData(w, h);
  let sonZemin = null;
  return {
    sayi: halkalar.length,
    merkez: { x: alan.x + halkalar[0].cx * PIKSEL, y: alan.y + (halkalar[0].cy + asagi) * PIKSEL },
    merkezi: (i) => ({ x: alan.x + halkalar[i].cx * PIKSEL, y: alan.y + (halkalar[i].cy + asagi) * PIKSEL }),
    yaricap: (i) => [halkalar[i].ic, halkalar[i].dis].map((r) => r * PIKSEL),
    ciz({ acilar, kilitli, cizikler = [], bitti = false }) {
      const anahtarZ = `${bitti}|${kilitli.join(',')}`;
      if (anahtarZ !== sonZemin) { // gövde yalnız durum değişince yeniden boyanır
        sonZemin = anahtarZ;
        const c = z.context;
        c.clearRect(0, 0, w, h + asagi);
        c.save(); c.translate(0, asagi);
        ozel.zemin(c, w, h, { bitti, kilitli });
        c.restore();
        c.fillStyle = R.kece; c.fillRect(0, 0, w, asagi); // gövde aşağı kayınca üstte kalan şerit: keçe
        z.refresh();
      }
      halkalariBoya(resim.data, w, h, halkalar, { acilar, kilitli, cizikler }, asagi);
      t.context.putImageData(resim, 0, 0);
      t.refresh();
    },
  };
}

/** Çalışma alanını kurar; asagi: pusulayı kaç sanat pikseli aşağı kaydır (Teslim'de balonun altı).
 *  ozel: yeni eşyanın { halkalar, zemin(c, w, h, { bitti, kilitli }) } şekli (yoksa pusula).
 *  Dönüş: { sayi, merkez (ekran px), merkezi(i), yaricap(i) → [iç, dış] ekran px, ciz(durum) }. */
export function halkaCiz(sahne, alan, anahtar = 'halka', asagi = 0, ozel = null) {
  if (ozel) return ozelHalkaCiz(sahne, alan, anahtar, asagi, ozel);
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  const t = sahne.textures.createCanvas(anahtar, w, h);
  sahne.add.image(alan.x, alan.y, anahtar).setOrigin(0).setScale(PIKSEL);
  const resim = t.context.createImageData(w, h);
  const merkez = { x: alan.x + PUSULA.cx * PIKSEL, y: alan.y + (PUSULA.cy + asagi) * PIKSEL };
  return {
    sayi: 2,
    merkez,
    merkezi: () => merkez,
    yaricap: (i) => (i === 0 ? PUSULA.dis : PUSULA.ic).map((r) => r * PIKSEL),
    /** acilar, kilitli: halka durumu; cizikler: çizilen halkalar; bitti: iğne kuzeyi gösterir. */
    ciz({ acilar, kilitli, cizikler = [], bitti = false }) {
      pusulayiBoya(resim.data, w, h, { acilar, kilitli, cizikler, bitti }, asagi);
      t.context.putImageData(resim, 0, 0);
      t.refresh();
    },
  };
}
