// Işık topla kuralları (Büyülü fener): ateşböcekleri alanda belirli yollarda uçuşur; ağla yakala, fenere bırak.
// Sueda kartta "Ateşböceği yakala" seçti. Ceza yok, kalıcı iz yok. Phaser kullanmaz.

/** bocekSayisi: fenere girecek böcek; yaricap: ağın böceği tuttuğu uzaklık (px); hizSiniri: en hızlı böcek (px/sn). */
export const FENER = { bocekSayisi: 5, yaricap: 36, hizSiniri: 110 };

// Her böcek fenerin çevresinde kendi Lissajous yolunda uçar (çalışma alanı koordinatı, t saniye).
const ORTA = { x: 400, y: 230 };
const YOLLAR = [
  { ax: 320, wx: 0.22, px: 0.0, ay: 170, wy: 0.31, py: 1.2 },
  { ax: 280, wx: 0.27, px: 2.1, ay: 190, wy: 0.19, py: 0.3 },
  { ax: 340, wx: 0.17, px: 4.0, ay: 150, wy: 0.37, py: 2.6 },
  { ax: 260, wx: 0.31, px: 1.0, ay: 180, wy: 0.23, py: 4.4 },
  { ax: 300, wx: 0.24, px: 5.3, ay: 200, wy: 0.28, py: 3.5 },
];

export function bocekKonumu(i, t) {
  const y = YOLLAR[i];
  return { x: ORTA.x + y.ax * Math.sin(y.wx * t + y.px), y: ORTA.y + y.ay * Math.sin(y.wy * t + y.py) };
}

/** Ne ağda ne fenerde olan böcekler. */
export const serbestBocekler = (isik) =>
  [...Array(FENER.bocekSayisi).keys()].filter((i) => i !== isik.agda && !isik.fenerde.includes(i));

/** Ağ boşsa, n noktasına (alan koordinatı) en yakın ve yarıçap içindeki serbest böcek; yoksa null. */
export function yakalanacakBocek(isik, n, t) {
  if (isik.agda !== null) return null;
  let en = null;
  let enUzak = FENER.yaricap;
  for (const i of serbestBocekler(isik)) {
    const p = bocekKonumu(i, t);
    const u = Math.hypot(p.x - n.x, p.y - n.y);
    if (u <= enUzak) { en = i; enUzak = u; }
  }
  return en;
}

export const bocekYakala = (isik, i) => (isik.agda !== null ? isik : { ...isik, agda: i });
export const feneriBirak = (isik) => (isik.agda === null ? isik : { fenerde: [...isik.fenerde, isik.agda], agda: null });
export const isikBittiMi = (isik) => isik.fenerde.length >= FENER.bocekSayisi;
