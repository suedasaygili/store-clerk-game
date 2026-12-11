// Taş yuvası kuralları (Büyülü yüzük): taşı yuvaya oturt, 4 tırnağı karşılıklı sırayla kapat (Sueda kartta seçti).
// Hazırlık eksikse (taş yuvada değil) tırnak kapanmaz, ileti yönlendirir; ikinci tırnak ilkine komşuysa taş eğri oturur
// (beceri hatası, kalıcı iz). Phaser kullanmaz; doğrudan test edilir.

/** Saat yönünde; karşılıklı olanlar iki ileride. */
export const TIRNAKLAR = ['Sol üst', 'Sağ üst', 'Sağ alt', 'Sol alt'];
export const karsisi = (i) => (i + 2) % 4;

/** tas: { yuvada, kapali: kapanma sırasıyla tırnak indeksleri } → { tas, hasar, ileti } */
export function tirnakKapat(tas, i) {
  if (!tas.yuvada) return { tas, hasar: null, ileti: 'Önce taşı yuvaya oturt' };
  if (tas.kapali.includes(i)) return { tas, hasar: null, ileti: null };
  const yeni = { ...tas, kapali: [...tas.kapali, i] };
  const egri = tas.kapali.length === 1 && i !== karsisi(tas.kapali[0]);
  if (egri) return { tas: yeni, hasar: { tur: 'egri' }, ileti: 'Taş eğri oturdu, tırnakları karşılıklı kapatmak lazımdı' };
  return { tas: yeni, hasar: null, ileti: null };
}

export const tasBittiMi = ({ yuvada, kapali }) => yuvada && kapali.length === TIRNAKLAR.length;
export const tasAlinabilirMi = ({ kapali }) => kapali.length === 0;

// --- Eşyaya göre düzen (rün grubu: değnek, muska, ruh bağı yüzüğü, bilezik) ---
// Eşya `tasYuvasi: { yuvalar: [{ cx, cy }], tas: { w, h, malzeme }, ne }` verirse onu kullanır (sanat pikseli, w ve h çift);
// vermezse Büyülü yüzüğün tek yuvası. Birden çok yuva sırayla doldurulur: biri bitince sıradaki taş masaya gelir.
export const YUZUK_YUVASI = { yuvalar: [{ cx: 100, cy: 50 }], tas: { w: 20, h: 14 } };

/** { yuvalar, tas, tirnaklar: taşın köşelerinde 4 tırnağın yuvaya göre yeri (TIRNAKLAR sırasıyla), ne, … } */
export function tasDuzeni(esya) {
  const t = esya?.tasYuvasi ?? YUZUK_YUVASI;
  const { w, h } = t.tas;
  return { ...t, tirnaklar: [[-(w / 2 + 1), -h / 2], [w / 2, -h / 2], [w / 2, h / 2 - 1], [-(w / 2 + 1), h / 2 - 1]] };
}

/** n yuvalı eşyada: o anki taş yerine oturduysa ve sırada yuva varsa sıradaki taşa geçer (yeni durum); yoksa aynısı. */
export function siradakiTas(tas, n) {
  const biten = tas.biten ?? [];
  if (!tasBittiMi(tas) || biten.length + 1 >= n) return tas;
  return { ...tas, yuvada: false, kapali: [], biten: [...biten, biten.length] }; // eğriler (egriler) korunur
}

/** Bütün yuvalar dolu mu: önceki taşlar bitti ve o anki taş da yerinde. */
export const hepsiYerindeMi = (tas, n) => tasBittiMi(tas) && (tas.biten?.length ?? 0) >= n - 1;
