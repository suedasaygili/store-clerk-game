// Rün 21 (mini oyun 1, 2026-12-09): blackjack, kartların yerinde 1-11 değerli rün taşları. Phaser kullanmaz.
// Oyuncu taş çeker ya da durur; 21'i geçen taşar. Ziyaretçi 17 olana dek çeker. Ödül ziyaretciKurallari.ODUL'de.

export const RUN21 = { hedef: 21, ziyaretciDurur: 17 };

export const toplam = (taslar) => taslar.reduce((t, v) => t + v, 0);

/** 1'den 11'e her değerden iki taş, karıştırılmış (Fisher–Yates). */
export function yeniTorba(rastgele = Math.random) {
  const t = [];
  for (let v = 1; v <= 11; v++) t.push(v, v);
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(rastgele() * (i + 1)));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

/** Yeni el: sırayla oyuncu, ziyaretçi, oyuncu, ziyaretçi (ziyaretçinin ikincisi kapalı). torba verilirse o kullanılır (test). */
export function yeniEl(rastgele = Math.random, { torba = yeniTorba(rastgele) } = {}) {
  const [a, b, c, d, ...kalan] = torba;
  const el = { torba: kalan, oyuncu: [a, c], ziyaretci: [b, d], kapaliAcik: false, sonuc: null, ileti: null };
  if (toplam(el.oyuncu) === RUN21.hedef) return { ...el, kapaliAcik: true, sonuc: 'kazandi', ileti: 'Rün 21!' };
  return el;
}

export const elBittiMi = (el) => el.sonuc !== null;

/** Oyuncu taş çeker; 21'i geçerse taşar (kaybetti). Bitmiş elde ya da torba boşken değişmez (ileti). */
export function tasCek(el) {
  if (elBittiMi(el)) return el;
  if (!el.torba.length) return { ...el, ileti: 'Torbada taş kalmadı: dur' };
  const [tas, ...kalan] = el.torba;
  const oyuncu = [...el.oyuncu, tas];
  const t = toplam(oyuncu);
  if (t > RUN21.hedef) return { ...el, torba: kalan, oyuncu, kapaliAcik: true, sonuc: 'kaybetti', ileti: `Taş taştı: ${t}` };
  return { ...el, torba: kalan, oyuncu, ileti: t === RUN21.hedef ? 'Tam 21: dur' : null };
}

/** Oyuncu durur: ziyaretçi kapalı taşını açar, 17 olana dek (torba yetene dek) çeker; sonuç belirlenir. */
export function dur(el) {
  if (elBittiMi(el)) return el;
  let { torba, ziyaretci } = el;
  while (toplam(ziyaretci) < RUN21.ziyaretciDurur && torba.length) {
    ziyaretci = [...ziyaretci, torba[0]];
    torba = torba.slice(1);
  }
  const o = toplam(el.oyuncu);
  const z = toplam(ziyaretci);
  const sonuc = z > RUN21.hedef || o > z ? 'kazandi' : o === z ? 'berabere' : 'kaybetti';
  const ileti = z > RUN21.hedef ? `Ziyaretçinin taşı taştı: ${z}` : `Sen ${o}, ziyaretçi ${z}`;
  return { ...el, torba, ziyaretci, kapaliAcik: true, sonuc, ileti };
}
