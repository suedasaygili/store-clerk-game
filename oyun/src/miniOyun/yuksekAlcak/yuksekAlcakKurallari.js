// Mini oyun 6: Yüksek mi alçak mı — saf kurallar (2026-12-09). 0-21 fal kartı; sıradaki kart yüksek mi alçak mı? 6 tahmin.
export const YA = { tahmin: 6, kazan: 5, berabere: 4, deste: 22 };

export function yeniOyun(rastgele = Math.random) {
  const d = Array.from({ length: YA.deste }, (_, i) => i);
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rastgele() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return { deste: d, sira: 0, tahminler: [] };
}

export const acikKart = (o) => o.deste[o.sira];
export const dogruSayisi = (o) => o.tahminler.filter((t) => t.dogru).length;
export const oyunBittiMi = (o) => o.tahminler.length >= YA.tahmin;

/** secim: 'yuksek' | 'alcak'. Sıradaki kart açılır. */
export function tahminEt(o, secim) {
  if (oyunBittiMi(o) || !['yuksek', 'alcak'].includes(secim)) return o;
  const onceki = acikKart(o); const gelen = o.deste[o.sira + 1];
  const dogru = secim === 'yuksek' ? gelen > onceki : gelen < onceki;
  return { ...o, sira: o.sira + 1, tahminler: [...o.tahminler, { secim, dogru, onceki, gelen }] };
}

export function oyunSonucu(o) {
  if (!oyunBittiMi(o)) return null;
  const d = dogruSayisi(o);
  return d >= YA.kazan ? 'kazandi' : d >= YA.berabere ? 'berabere' : 'kaybetti';
}
