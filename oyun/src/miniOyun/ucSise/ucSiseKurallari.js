// Mini oyun 4: Üç şişe — saf kurallar (2026-12-09). Bardak oyunu: iksir hangi şişede? 3 tur, takaslar artar.
// yer: iksirli şişenin bulunduğu yuva (0-2). Hâller: goster → karistir → sec → sonuc (→ sonraki turda goster).
export const UC_SISE = { tur: 3, takas: [4, 6, 8], sure: [420, 340, 260], aralik: 200, kazanDogru: 2 };

/** i. yuvanın çalışma alanındaki yeri (şişenin alt ortası). */
export const siseYeri = (i) => ({ x: 400 + (i - 1) * UC_SISE.aralik, y: 400 });

/** n takas: her biri iki farklı yuva [a, b] (a < b). */
export function takasUret(n, rastgele = Math.random) {
  const ciftler = [[0, 1], [0, 2], [1, 2]];
  return Array.from({ length: n }, () => ciftler[Math.min(2, Math.floor(rastgele() * 3))]);
}

/** İksirin takaslardan sonraki yuvası. */
export const takasUygula = (yer, takaslar) => takaslar.reduce((y, [a, b]) => (y === a ? b : y === b ? a : y), yer);

export function yeniOyun(rastgele = Math.random) {
  return { tur: 0, dogru: 0, yer: Math.min(2, Math.floor(rastgele() * 3)), takaslar: takasUret(UC_SISE.takas[0], rastgele), hal: 'goster', secim: null };
}

export const karistir = (o) => (o.hal === 'goster' ? { ...o, hal: 'karistir' } : o);
export const karistirmaBitti = (o) => (o.hal === 'karistir' ? { ...o, hal: 'sec', yer: takasUygula(o.yer, o.takaslar) } : o);

export function sec(o, i) {
  if (o.hal !== 'sec') return o;
  return { ...o, hal: 'sonuc', secim: i, dogru: o.dogru + (i === o.yer ? 1 : 0) };
}

export const oyunBittiMi = (o) => o.hal === 'sonuc' && o.tur === UC_SISE.tur - 1;

export function sonrakiTur(o, rastgele = Math.random) {
  if (o.hal !== 'sonuc' || oyunBittiMi(o)) return o;
  const tur = o.tur + 1;
  return { ...o, tur, takaslar: takasUret(UC_SISE.takas[tur], rastgele), hal: 'goster', secim: null };
}

export function oyunSonucu(o) {
  if (!oyunBittiMi(o)) return null;
  return o.dogru >= UC_SISE.kazanDogru ? 'kazandi' : o.dogru === 1 ? 'berabere' : 'kaybetti';
}
