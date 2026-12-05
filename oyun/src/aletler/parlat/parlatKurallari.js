// Parlat (kristal tozu + bez) kuralları. Phaser kullanmaz; doğrudan test edilir.
// Küre yüzeyi boylam/enlem ızgarasıyla bölgelere ayrılır; toz, berraklık ve sürtünme bölge başına tutulur.
// Hiçbir fonksiyon girdisini değiştirmez.
import { kusurKonumu } from '../../mekanik/dondurme.js';
import { parcaKusurdanGeciyorMu } from '../incele/inceleKurallari.js';

export const PARLAT = {
  bolgeAdimi: 30, // derece
  baslangic: 0.2, // her bölgenin başlangıç berraklığı
  serpYaricap: 60, // px: bir avuç tozun düştüğü çember
  bezYaricap: 60, // px: bölge merkezleri önde ~82 px aralıklı; 60 px köşegen boşluğu (≈ 58 px) da kapatır
  ovma: 0.004, // her px ovma: berraklık + (toz kadar), mühür +
  surtunmeArtis: 0.003, // her px ovma
  soguma: 0.5, // saniyede sürtünme düşüşü
  uyari: 0.6, // bu sürtünmede bölge sarı parlar
  hedef: 0.9, // bitiş için ortalama berraklık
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

/** Kavanozla tıklanan noktanın çevresindeki önde bölgeler tozlanır. */
export function tozSerp(parlat, nokta, aci, kure) {
  const toz = { ...parlat.toz };
  for (const b of ondeBolgeler(aci, kure)) {
    if (Math.hypot(b.x - nokta.x, b.y - nokta.y) <= PARLAT.serpYaricap) toz[b.id] = 1;
  }
  return { ...parlat, toz };
}

/**
 * Bez önceki konumdan şimdikine ovdu (fare basılıyken). Yola değen önde ve tozlu bölgeler parlar.
 * tozsuzDokundu: yol önde bölgelere değdi ama hiçbiri tozlu değildi (ileti için).
 */
export function ov({ parlat, surtunme, kusurlar, aci, kure, onceki, simdiki }) {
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
    if (yer.gorunur && tozVar && parcaKusurdanGeciyorMu(onceki, simdiki, { x: yer.x, y: yer.y, r: k.r + PARLAT.bezYaricap })) {
      muhur = sinirla(muhur + u * PARLAT.ovma);
    }
  }

  let degdi = false;
  let tozluDegdi = false;
  for (const b of ondeBolgeler(aci, kure)) {
    if (!parcaKusurdanGeciyorMu(onceki, simdiki, { x: b.x, y: b.y, r: PARLAT.bezYaricap })) continue;
    degdi = true;
    if (!(toz[b.id] > 0)) continue;
    tozluDegdi = true;
    // Toz yalnızca kazanılan berraklık kadar harcanır: temiz yeri ovmak tozu bitirmez, sürtünmeyi artırır (fazla ovma çizer).
    const kazanc = Math.min(u * PARLAT.ovma, 1 - berraklik[b.id], toz[b.id]);
    berraklik[b.id] = sinirla(berraklik[b.id] + kazanc);
    toz[b.id] = sinirla(toz[b.id] - kazanc);
    yeniSurtunme[b.id] = (yeniSurtunme[b.id] ?? 0) + u * PARLAT.surtunmeArtis;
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

export function parlatBittiMi(parlat) {
  return parlat.muhur >= 1 && ortalamaBerraklik(parlat) >= PARLAT.hedef - 1e-9;
}

export function sonKontrolSatirlari(parlat) {
  return [
    '✓ Çatlaklar kapandı (Onar)',
    parlat.muhur >= 1 ? '✓ Büyü sızıntısı mühürlendi' : '… Büyü sızıntısı mühürleniyor',
    ortalamaBerraklik(parlat) >= PARLAT.hedef - 1e-9 ? '✓ Berraklık %90' : '○ Berraklık %90 olunca biter',
  ];
}
