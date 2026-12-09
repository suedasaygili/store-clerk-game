// Parlat (kristal tozu + bez) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Küre yüzeyi boylam/enlem ızgarasıyla bölgelere ayrılır; toz, berraklık ve sürtünme bölge başına tutulur.
// Hiçbir fonksiyon girdisini değiştirmez.
import { kusurKonumu, ekrandanKureye } from '../../mekanik/dondurme.js';
import { parcaKusurdanGeciyorMu } from '../incele/inceleKurallari.js';

export const PARLAT = {
  bolgeAdimi: 30, // derece
  baslangic: 0.2, // her bölgenin başlangıç berraklığı
  serpYaricap: 60, // px: bir avuç tozun düştüğü çember
  bezYaricap: 60, // px: bölge merkezleri önde ~82 px aralıklı; 60 px köşegen boşluğu (≈ 58 px) da kapatır
  ovma: 0.004, // her px ovma: berraklık + (toz kadar), mühür +
  surtunmeArtis: 0.0025, // her px ovma (Sueda: 0,003 "bi tık kolay çiziliyor")
  soguma: 0.6, // saniyede sürtünme düşüşü (0,5 idi)
  uyari: 0.6, // bu sürtünmede bölge sarı parlar
  hedef: 0.9, // bitiş için ortalama berraklık
  kalanToz: 0.25, // bölgede bunun altında kalan hafif toz sayılmaz ve çizilmez (Sueda: "bulamıyorum, geçilebilsin")
};

const A = PARLAT.bolgeAdimi;
const kimlik = (boylam, enlem) => `b${boylam}e${enlem}`;

export const BOLGELER = [];
for (let enlem = -90 + A / 2; enlem < 90; enlem += A) {
  for (let boylam = -180 + A / 2; boylam < 180; boylam += A) BOLGELER.push({ id: kimlik(boylam, enlem), boylam, enlem });
}

/** Küre üstündeki bir noktanın (derece) bölge kimliği. */
export function bolgeBul(boylam, enlem) {
  const b = ((((boylam + 180) % 360) + 360) % 360);
  const bi = Math.floor(b / A);
  const ei = Math.min(180 / A - 1, Math.max(0, Math.floor((enlem + 90) / A)));
  return kimlik(-180 + A / 2 + bi * A, -90 + A / 2 + ei * A);
}

const herBolge = (deger) => Object.fromEntries(BOLGELER.map((b) => [b.id, deger]));
const sinirla = (v) => Math.max(0, Math.min(1, v));

export function yeniParlat() {
  return { berraklik: herBolge(PARLAT.baslangic), toz: herBolge(0), muhur: 0 };
}

/** Şu açıda önde (görünür) olan bölgeler, ekran konumlarıyla. */
export function ondeBolgeler(aci, kure) {
  return BOLGELER
    .map((b) => ({ ...b, ...kusurKonumu(b, aci, kure) }))
    .filter((b) => b.gorunur);
}

const ORNEK_ARALIGI = 8; // px: yol ve daire bu sıklıkla örneklenir

/**
 * a→b yolunun çevresindeki (yarıçap içinde) yüzey noktalarının bölgeleri.
 * Bölge merkezine değil gerçek noktaya bakar: kürenin tepesi/dibi gibi merkezi kenarda kalan bölgeler de
 * ekranda göründükleri yerden serpilir/ovulur (Sueda: "kenarlara tıklanmıyor"). Yalnızca ön yüz (ekrandanKureye).
 */
export function degenBolgeler(a, b, yaricap, aci, kure) {
  const ids = new Set();
  const uzunluk = Math.hypot(b.x - a.x, b.y - a.y);
  const adim = Math.max(1, Math.ceil(uzunluk / ORNEK_ARALIGI));
  for (let i = 0; i <= adim; i++) {
    const cx = a.x + ((b.x - a.x) * i) / adim;
    const cy = a.y + ((b.y - a.y) * i) / adim;
    for (let dy = -yaricap; dy <= yaricap; dy += ORNEK_ARALIGI) {
      for (let dx = -yaricap; dx <= yaricap; dx += ORNEK_ARALIGI) {
        if (dx * dx + dy * dy > yaricap * yaricap) continue;
        const yer = ekrandanKureye({ x: cx + dx, y: cy + dy }, aci, kure);
        if (yer) ids.add(bolgeBul(yer.boylam, yer.enlem));
      }
    }
  }
  return ids;
}

/** Kavanozla tıklanan noktanın çevresindeki (ön yüzdeki) bölgeler tozlanır. */
export function tozSerp(parlat, nokta, aci, kure) {
  const toz = { ...parlat.toz };
  for (const id of degenBolgeler(nokta, nokta, PARLAT.serpYaricap, aci, kure)) toz[id] = 1;
  return { ...parlat, toz };
}

/**
 * Bez önceki konumdan şimdikine ovdu (fare basılıyken). Yola değen önde ve tozlu bölgeler parlar.
 * tozsuzDokundu: yol önde bölgelere değdi ama hiçbiri tozlu değildi (ileti için).
 */
export function ov({ parlat, surtunme, kusurlar, aci, kure, onceki, simdiki, ayar = PARLAT }) { // ayar: ipek bez (veri/yukseltmeler.js)
  if (!onceki || !simdiki) return { parlat, surtunme, tozsuzDokundu: false };
  const u = Math.hypot(simdiki.x - onceki.x, simdiki.y - onceki.y);
  const berraklik = { ...parlat.berraklik };
  const toz = { ...parlat.toz };
  const yeniSurtunme = { ...surtunme };
  let muhur = parlat.muhur;

  // Mühür: tozun azalmasından önce bakılır.
  for (const k of kusurlar) {
    if (k.renk !== 'sizinti') continue;
    const yer = kusurKonumu(k, aci, kure);
    const tozVar = parlat.toz[bolgeBul(k.boylam, k.enlem)] > 0;
    if (yer.gorunur && tozVar && parcaKusurdanGeciyorMu(onceki, simdiki, { x: yer.x, y: yer.y, r: k.r + ayar.bezYaricap })) {
      muhur = sinirla(muhur + u * ayar.ovma);
    }
  }

  let degdi = false;
  let tozluDegdi = false;
  for (const id of degenBolgeler(onceki, simdiki, ayar.bezYaricap, aci, kure)) {
    degdi = true;
    const tozVar = toz[id] > 0;
    const temiz = berraklik[id] >= 1;
    if (!tozVar && !temiz) continue; // bulanık ve tozsuz: hiçbir şey olmaz, ileti yönlendirir (ceza yok)
    tozluDegdi = true;
    if (tozVar) {
      // Toz berraklığa dönüşür; temiz camda kalan toz da bezle silinir (Sueda: tozlu teslim edilmez).
      const kazanc = Math.min(u * ayar.ovma, 1 - berraklik[id], toz[id]);
      berraklik[id] = sinirla(berraklik[id] + kazanc);
      toz[id] = sinirla(toz[id] - u * ayar.ovma);
    }
    // Tozlu ya da temiz camı ovmak sürtünme biriktirir: fazla ovarsan çizilir.
    yeniSurtunme[id] = (yeniSurtunme[id] ?? 0) + u * ayar.surtunmeArtis;
  }

  return { parlat: { ...parlat, berraklik, toz, muhur }, surtunme: yeniSurtunme, tozsuzDokundu: degdi && !tozluDegdi };
}

export function surtunmeSogut(surtunme, dtSaniye) {
  return Object.fromEntries(Object.entries(surtunme).map(([id, v]) => [id, Math.max(0, v - PARLAT.soguma * dtSaniye)]));
}

export const uyarilar = (surtunme) => Object.keys(surtunme).filter((id) => surtunme[id] >= PARLAT.uyari);
export const cizilenler = (surtunme) => Object.keys(surtunme).filter((id) => surtunme[id] > 1);

export function ortalamaBerraklik(parlat) {
  const degerler = Object.values(parlat.berraklik);
  return degerler.reduce((t, v) => t + v, 0) / degerler.length;
}

/** Kürede silinmemiş toz var mı? (Sueda: silmeden teslim edilemesin; eşiğin altındaki hafif toz sayılmaz) */
export const gorunurToz = (v) => v >= PARLAT.kalanToz;
export const tozKaldiMi = (parlat) => Object.values(parlat.toz).some(gorunurToz);

export function parlatBittiMi(parlat) {
  return parlat.muhur >= 1 && ortalamaBerraklik(parlat) >= PARLAT.hedef - 1e-9 && !tozKaldiMi(parlat);
}

/** metin: eşyanın kendi satırları (esya.parlatMetni: onceki, muhurlu, muhurleniyor); onceki null ise atlanır. */
export function sonKontrolSatirlari(parlat, metin = {}) {
  const m = { onceki: '✓ Çatlaklar kapandı (Onar)', muhurlu: '✓ Büyü sızıntısı mühürlendi', muhurleniyor: '… Büyü sızıntısı mühürleniyor', ...metin };
  return [
    ...(m.onceki ? [m.onceki] : []),
    parlat.muhur >= 1 ? m.muhurlu : m.muhurleniyor,
    ortalamaBerraklik(parlat) >= PARLAT.hedef - 1e-9 ? '✓ Berraklık %90' : '○ Berraklık %90 olunca biter',
    tozKaldiMi(parlat) ? '… Kalan tozu sil' : '✓ Kürede toz yok',
  ];
}
