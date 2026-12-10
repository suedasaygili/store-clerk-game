// Mini oyun 10: Kedi kupası — saf kurallar (2026-12-09). 7 kupa, hayvan birinin altında; 3 kaldırma hakkı.
// Boş kupada kuyruk yön gösterir: alt..ust aralığı daralır. Hâller: sec → bulundu | bitti.
export const KUPA = { kupa: 7, hak: 3, kazanKaldiris: 2 };

export const yeniOyun = (rastgele = Math.random) => ({ yer: Math.min(KUPA.kupa - 1, Math.floor(rastgele() * KUPA.kupa)), alt: 0, ust: KUPA.kupa - 1, kaldirilan: [], hal: 'sec' });

/** Kupa i hâlâ ipucunun içinde ve kaldırılmamış mı? */
export const aciktaMi = (o, i) => i >= o.alt && i <= o.ust && !o.kaldirilan.includes(i);

export function kaldir(o, i) {
  if (o.hal !== 'sec' || !aciktaMi(o, i)) return o;
  const kaldirilan = [...o.kaldirilan, i];
  if (i === o.yer) return { ...o, kaldirilan, hal: 'bulundu' };
  const sinir = o.yer < i ? { ust: i - 1 } : { alt: i + 1 };
  return { ...o, ...sinir, kaldirilan, hal: kaldirilan.length >= KUPA.hak ? 'bitti' : 'sec' };
}

/** Son boş kupadan sonra kuyruğun yönü: 'sol' | 'sag' | null. */
export function ipucu(o) {
  const son = o.kaldirilan[o.kaldirilan.length - 1];
  if (son === undefined || son === o.yer) return null;
  return o.yer < son ? 'sol' : 'sag';
}

export const oyunBittiMi = (o) => o.hal !== 'sec';
export function oyunSonucu(o) {
  if (!oyunBittiMi(o)) return null;
  if (o.hal === 'bitti') return 'kaybetti';
  return o.kaldirilan.length <= KUPA.kazanKaldiris ? 'kazandi' : 'berabere';
}
