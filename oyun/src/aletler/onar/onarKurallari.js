// Onar (büyülü alev) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Her çatlak, kolları boyunca küçük parçalara bölünür; alev bir parçanın üstünden geçince o parça erir.
import { KOLLAR, BOY } from '../incele/catlakSekli.js';
import { kusurKonumu, kureUstundeMi } from '../../mekanik/dondurme.js';
import { parcaKusurdanGeciyorMu } from '../incele/inceleKurallari.js';

export const PARCA_ARALIGI = 12; // iki parça arasındaki yay boyu (px)
export const ISI = { erime: 0.4, asiri: 0.7, isinma: 0.35, soguma: 0.25 }; // erime 0,40–0,70 (dahil), hızlar saniyede
export const ALEV_YARICAP = 20; // alevin eritebildiği çember (px)
/** Onar'da alevle kapanacak kusurlar (bayrak: onarilir). Kürede büyük ve dal çatlak; sızıntı Parlat'ta, ayak Ayak'ta. */
export const onarilacaklar = (kusurlar) => kusurlar.filter((k) => k.onarilir);

/**
 * Çatlağın parçaları ({ boylam, enlem }): önce merkez, sonra her kol boyunca merkezden uca
 * PARCA_ARALIGI px'de bir nokta (uç dahil). Büyük çatlak (r büyük) daha çok parça verir.
 * Kol uçları catlakSekli.js'deki çizimle aynı yerde. Ayaktaki (boylamsız) kusur için [].
 */
export function catlakParcalari(kusur, kure) {
  if (kusur.boylam === undefined) return [];
  const boy = kusur.r * BOY;
  const derecePiksel = 180 / (Math.PI * kure.r);
  const parcalar = [{ boylam: kusur.boylam, enlem: kusur.enlem }];
  for (const k of KOLLAR) {
    const adim = Math.ceil((boy * Math.hypot(k.dx, k.dy)) / PARCA_ARALIGI);
    for (let i = 1; i <= adim; i++) {
      const t = i / adim;
      parcalar.push({
        boylam: kusur.boylam + k.dx * boy * derecePiksel * t,
        enlem: kusur.enlem - k.dy * boy * derecePiksel * t,
      });
    }
  }
  return parcalar;
}

/** dt saniye sonra ısı: alev camdayken ısınır, değilken soğur (0–1). */
export function isiGuncelle(isi, camUstunde, dtSaniye) {
  const yeni = isi + (camUstunde ? ISI.isinma : -ISI.soguma) * dtSaniye;
  return Math.max(0, Math.min(1, yeni));
}

export function isiBolgesi(isi) {
  if (isi < ISI.erime) return 'soguk';
  if (isi > ISI.asiri) return 'asiri';
  return 'erime';
}

/** Alevin onceki→simdiki yolunun değdiği, önde görünen parçaların sıraları. */
function degenParcalar(kusur, aci, kure, onceki, simdiki) {
  return catlakParcalari(kusur, kure)
    .map((p, i) => ({ i, konum: kusurKonumu(p, aci, kure) }))
    .filter(({ konum }) => konum.gorunur)
    .filter(({ konum }) => parcaKusurdanGeciyorMu(onceki, simdiki, { x: konum.x, y: konum.y, r: ALEV_YARICAP }))
    .map(({ i }) => i);
}

/**
 * Alev onceki'den simdiki'ye geçti (çalışma alanı koordinatı). Yalnızca kıskaç sıkılı ve ısı turuncudayken
 * önde görünen parçalar erir; dal çatlak parça takılmadan erimez. Yeni nesne döner, girdiyi değiştirmez.
 * İleti nedeni söyler (yönlendirme ilkesi): gevşek → soğuk → parça yok; yoksa null.
 */
export function alevUygula({ eriyenler, kusurlar, aci, kure, onceki, simdiki, isi, sikildi, parcaTakili }) {
  const yeni = { ...eriyenler };
  if (!kureUstundeMi(simdiki, kure)) return { eriyenler: yeni, ileti: null };
  if (!sikildi) return { eriyenler: yeni, ileti: 'Önce kıskacı sık' };
  const bolge = isiBolgesi(isi);
  if (bolge === 'soguk') return { eriyenler: yeni, ileti: 'Biraz daha ısıt' };

  let ileti = null;
  const bas = onceki ?? simdiki;
  for (const kusur of onarilacaklar(kusurlar)) {
    const degen = degenParcalar(kusur, aci, kure, bas, simdiki);
    if (degen.length === 0) continue;
    if (kusur.eksikParca && !parcaTakili) {
      ileti = 'Önce eksik parçayı maşayla tak';
      continue;
    }
    if (bolge !== 'erime') continue;
    yeni[kusur.id] = [...new Set([...(yeni[kusur.id] ?? []), ...degen])].sort((a, b) => a - b);
  }
  return { eriyenler: yeni, ileti };
}

/** Maşadaki parça bu noktaya bırakılırsa kusura oturur mu? (kusur önde ve nokta yarıçapı içinde) */
export function parcaHedefteMi(nokta, kusur, aci, kure) {
  const k = kusurKonumu(kusur, aci, kure);
  return k.gorunur && Math.hypot(nokta.x - k.x, nokta.y - k.y) <= kusur.r;
}

export function kapandiMi(kusur, eriyenler, kure) {
  return (eriyenler[kusur.id] ?? []).length === catlakParcalari(kusur, kure).length;
}

export function onarBittiMi({ kusurlar, eriyenler, kure }) {
  return onarilacaklar(kusurlar).every((k) => kapandiMi(k, eriyenler, kure));
}

/** Sağ paneldeki İlerleme satırları (✓ kapandı, … sürüyor, ○ başlamadı), sonra başka adımın notları. */
export function ilerlemeSatirlari({ kusurlar, eriyenler, parcaTakili, kure }) {
  const satir = (k) => {
    const eriyen = (eriyenler[k.id] ?? []).length > 0;
    if (kapandiMi(k, eriyenler, kure)) return `✓ ${k.kisaAd} kapandı`;
    if (k.eksikParca && !parcaTakili) return `○ ${k.kisaAd}: eksik parça`;
    if (eriyen) return `… ${k.kisaAd} eriyor`;
    return k.eksikParca ? `… ${k.kisaAd}: parça takıldı` : `○ ${k.kisaAd}`;
  };
  return [...onarilacaklar(kusurlar).map(satir), ...kusurlar.filter((k) => k.onarNotu).map((k) => k.onarNotu)];
}
