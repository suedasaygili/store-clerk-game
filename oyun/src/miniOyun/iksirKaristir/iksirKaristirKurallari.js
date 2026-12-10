// Mini oyun 7: İksir karıştır — saf kurallar (2026-12-09). Tarifi ezberle, renkleri sırayla dök. 3 tur (3, 4, 5 damla).
// Hâller: goster (tarif açık) → dok → sonuc (→ sonraki turda goster).
export const IKSIR = { tur: 3, uzunluk: [3, 4, 5], gosterim: [2500, 3000, 3500], renkler: ['kirmizi', 'mavi', 'yesil', 'sari', 'mor'], kazan: 2 };

export const yeniTarif = (n, rastgele = Math.random) => Array.from({ length: n }, () => IKSIR.renkler[Math.min(4, Math.floor(rastgele() * 5))]);

export const yeniOyun = (rastgele = Math.random) => ({ tur: 0, tarif: yeniTarif(IKSIR.uzunluk[0], rastgele), dokulen: [], hal: 'goster', basarili: 0 });

export const gizle = (o) => (o.hal === 'goster' ? { ...o, hal: 'dok' } : o);

/** Bir renk dök: yanlışsa tur bozulur; tarif tamamlanınca başarılı. */
export function dok(o, renk) {
  if (o.hal !== 'dok') return o;
  const dokulen = [...o.dokulen, renk];
  if (o.tarif[dokulen.length - 1] !== renk) return { ...o, dokulen, hal: 'sonuc' };
  if (dokulen.length === o.tarif.length) return { ...o, dokulen, hal: 'sonuc', basarili: o.basarili + 1 };
  return { ...o, dokulen };
}

export const turBasariliMi = (o) => o.hal === 'sonuc' && o.dokulen.length === o.tarif.length && o.dokulen.every((r, i) => r === o.tarif[i]);
export const oyunBittiMi = (o) => o.hal === 'sonuc' && o.tur === IKSIR.tur - 1;

export function sonrakiTur(o, rastgele = Math.random) {
  if (o.hal !== 'sonuc' || oyunBittiMi(o)) return o;
  const tur = o.tur + 1;
  return { ...o, tur, tarif: yeniTarif(IKSIR.uzunluk[tur], rastgele), dokulen: [], hal: 'goster' };
}

export function oyunSonucu(o) {
  if (!oyunBittiMi(o)) return null;
  return o.basarili >= IKSIR.kazan ? 'kazandi' : o.basarili === 1 ? 'berabere' : 'kaybetti';
}
