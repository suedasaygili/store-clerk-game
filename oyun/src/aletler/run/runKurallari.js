// Rün (rün kalemi) kuralları: koruyucu tılsımın sönük rünleri sırayla yeniden çizilir. Phaser kullanmaz.
// Yalnızca sıradaki parça yanar: çizgi sırası ve yönü önemli; yanlış yer hiçbir şeyi bozmaz, ileti yönlendirir.
// Sueda: aşırı zorlama yok, ince işçilik olmasın → kalem ucu cömert, kalıcı iz yok.
import { parcaKusurdanGeciyorMu } from '../incele/inceleKurallari.js';

export const RUN = { kalemYaricap: 22, parcaAraligi: 12, olcek: 55 };
/** Tılsımın ortası ve yarıçapı (çalışma alanına göre, 4'e bölünebilir: piksel sanatıyla hizalı). */
export const TILSIM_MERKEZ = { x: 400, y: 288 };
export const TILSIM_YARICAP = 200;

// Her rün: ortası (çalışma alanı) ve çizgileri (yerel, −1..1; RUN.olcek ile büyür). Çizgi ilk noktasından başlar.
export const RUNLER = [
  {
    ad: 'Koruma', orta: { x: 400, y: 184 },
    cizgiler: [
      [[0, 1], [0, -1]],
      [[0, -0.1], [-0.7, -0.8]],
      [[0, -0.1], [0.7, -0.8]],
    ],
  },
  {
    ad: 'Işık', orta: { x: 304, y: 348 },
    cizgiler: [
      [[0, -1], [0.6, 0], [0, 1], [-0.6, 0], [0, -1]],
      [[-0.6, 0], [0.6, 0]],
    ],
  },
  {
    ad: 'Bağ', orta: { x: 496, y: 348 },
    cizgiler: [
      [[-0.7, -0.8], [0.7, -0.8], [-0.7, 0.8], [0.7, 0.8]],
    ],
  },
];

/** Bir rün çizgisinin köşe noktaları (çalışma alanı koordinatı). */
export const cizgiNoktalari = (run, cizgi) => cizgi.map(([x, y]) => ({ x: run.orta.x + x * RUN.olcek, y: run.orta.y + y * RUN.olcek }));

/** Bütün çizgiler sırayla, baştan sona parçalara bölünür: { x, y, run, cizgi, bas }. */
export function runParcalari(runler) {
  const parcalar = [];
  runler.forEach((run, ri) => run.cizgiler.forEach((cizgi, ci) => {
    const n = cizgiNoktalari(run, cizgi);
    parcalar.push({ ...n[0], run: ri, cizgi: ci, bas: true });
    for (let k = 1; k < n.length; k++) {
      const a = n[k - 1];
      const b = n[k];
      const adim = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / RUN.parcaAraligi);
      for (let i = 1; i <= adim; i++) {
        const t = i / adim;
        parcalar.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, run: ri, cizgi: ci, bas: false });
      }
    }
  }));
  return parcalar;
}

const yakinMi = (a, b, p) => parcaKusurdanGeciyorMu(a, b, { x: p.x, y: p.y, r: RUN.kalemYaricap });

/**
 * Kalem onceki'den simdiki'ye sürdü (basılıyken). Sıradaki parça yola değdikçe yanar. Yeni dizi döner.
 * Bir çizginin başlangıcı yalnızca kalemin önceki ya da şimdiki yeri ona yakınsa yanar: bir çizgi bitince
 * yol yeni çizginin üstünden geçmiş olsa da ona kendiliğinden atlanmaz (parlayan noktadan başlanır).
 * baslatabilir: false → bu basışta bir çizgi bitti; yeni çizgi ancak kalem kaldırılıp yeniden basınca başlar.
 */
export function runSur(dolanlar, parcalar, onceki, simdiki, { baslatabilir = true } = {}) {
  const a = onceki ?? simdiki;
  const yeni = [...dolanlar];
  while (yeni.length < parcalar.length) {
    const p = parcalar[yeni.length];
    if (p.bas && (!baslatabilir || yeni.length > dolanlar.length)) break; // çizgi bitti: yenisi yeni bir sürüşle başlar
    const basta = yakinMi(a, a, p) || yakinMi(simdiki, simdiki, p);
    if (!(p.bas ? basta : yakinMi(a, simdiki, p))) break;
    yeni.push(yeni.length);
  }
  return yeni;
}

export const siradakiParca = (dolanlar, parcalar) => parcalar[dolanlar.length] ?? null;
export const runIlerleme = (dolanlar, parcalar) => dolanlar.length / parcalar.length;
export const runBittiMi = (dolanlar, parcalar) => dolanlar.length >= parcalar.length;

/** Kalem sıradaki parçanın yakınında değil ama henüz yanmamış başka bir parçanın üstünde mi (ileti için). */
export function yanlisYerdeMi(dolanlar, parcalar, nokta) {
  const sira = dolanlar.length;
  if (sira >= parcalar.length || yakinMi(nokta, nokta, parcalar[sira])) return false;
  return parcalar.some((p, j) => j > sira && yakinMi(nokta, nokta, p));
}

/** Rün başına { ad, bitti }. */
export function runSatirlari(dolanlar, parcalar) {
  return RUNLER.map((run, ri) => ({ ad: run.ad, bitti: parcalar.every((p, i) => p.run !== ri || i < dolanlar.length) }));
}
