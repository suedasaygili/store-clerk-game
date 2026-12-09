// Rün (rün kalemi) kuralları: koruyucu tılsımın sönük rünleri sırayla yeniden çizilir. Phaser kullanmaz.
// Çizgiler sırayla; her çizgi istenen ucundan başlanıp öbür uca izlenir (Sueda: istediğim yönde).
// Yanlış yer hiçbir şeyi bozmaz, ileti yönlendirir.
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
export const cizgiNoktalari = (run, cizgi) => cizgi.map(([x, y]) => ({ x: run.orta.x + x * (run.olcek ?? RUN.olcek), y: run.orta.y + y * (run.olcek ?? RUN.olcek) }));

/** a (çalışma alanı koordinatı) eşyanın üstünde mi: eşyanın `alanlar` kutuları (px) varsa onlar, yoksa tılsım diski. pay: kenar payı (px). */
export const esyadaMi = (esya, a, pay = 20) => (esya?.alanlar
  ? esya.alanlar.some((k) => a.x >= k.x - pay && a.x <= k.x + k.w + pay && a.y >= k.y - pay && a.y <= k.y + k.h + pay)
  : Math.hypot(a.x - TILSIM_MERKEZ.x, a.y - TILSIM_MERKEZ.y) <= TILSIM_YARICAP + pay);

/** Eşyanın rünleri: eşya kendi rünlerini taşıyorsa onlar (lanetli kolye), yoksa tılsımın üç rünü. */
export const esyaRunleri = (esya) => esya?.runler ?? RUNLER;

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

// ayar: kalemin sabiti (altın rün kalemi ucu genişletir, veri/yukseltmeler.js); varsayılan RUN
const yakinMi = (a, b, p, ayar = RUN) => parcaKusurdanGeciyorMu(a, b, { x: p.x, y: p.y, r: ayar.kalemYaricap });

/** Çizgilerin parça aralıkları [ilk, son] (dahil), sırayla. */
function cizgiAraliklari(parcalar) {
  const baslar = parcalar.map((p, i) => (p.bas ? i : -1)).filter((i) => i >= 0);
  return baslar.map((b, k) => [b, (baslar[k + 1] ?? parcalar.length) - 1]);
}

/**
 * Sıradaki (ilk bitmemiş) çizginin durumu: başlanmadıysa iki ucu; başlandıysa yanan uçtan devam eden
 * parça(lar). Sueda: çizgi istenen yönden çizilir; hangi uçtan başlanırsa oradan öbür uca ilerlenir.
 * @returns {{ baslandi: boolean, adaylar: number[] } | null}
 */
function siradaki(yanan, parcalar) {
  const aralik = cizgiAraliklari(parcalar).find(([a, b]) => {
    for (let i = a; i <= b; i++) if (!yanan.has(i)) return true;
    return false;
  });
  if (!aralik) return null;
  const [a, b] = aralik;
  let bas = a;
  while (bas <= b && yanan.has(bas)) bas++;
  let son = b;
  while (son >= a && yanan.has(son)) son--;
  const onYanik = bas > a;
  const arkaYanik = son < b;
  if (!onYanik && !arkaYanik) return { baslandi: false, adaylar: [a, b] };
  const adaylar = [];
  if (onYanik) adaylar.push(bas);
  if (arkaYanik && son !== bas) adaylar.push(son);
  else if (arkaYanik && !onYanik) adaylar.push(son);
  return { baslandi: true, adaylar };
}

/**
 * Kalem onceki'den simdiki'ye sürdü (basılıyken). Sıradaki çizgi, başlandığı uçtan yola değdikçe yanar.
 * Çizgiye yalnızca bir ucundan başlanır (kalemin önceki ya da şimdiki yeri o uca yakınsa); yol bir uca
 * değip geçse de oradan başlanmış sayılmaz. Bir çizgi bu sürüşte bittiyse yenisi aynı sürüşte başlamaz.
 * baslatabilir: false → bu basışta bir çizgi bitti; yeni çizgi ancak kalem kaldırılıp yeniden basınca başlar.
 * Sıralı dizi döner; girdiyi değiştirmez.
 */
export function runSur(dolanlar, parcalar, onceki, simdiki, { baslatabilir = true, ayar = RUN } = {}) {
  const a = onceki ?? simdiki;
  const yanan = new Set(dolanlar);
  let yaktim = false;
  for (;;) {
    const s = siradaki(yanan, parcalar);
    if (!s) break;
    let ilerledi = false;
    if (!s.baslandi) {
      if (!baslatabilir || yaktim) break; // çizgi bitti: yenisi yeni bir sürüşle başlar
      for (const i of s.adaylar) {
        if (yakinMi(a, a, parcalar[i], ayar) || yakinMi(simdiki, simdiki, parcalar[i], ayar)) { yanan.add(i); ilerledi = true; }
      }
    } else {
      for (const i of s.adaylar) {
        if (!yanan.has(i) && yakinMi(a, simdiki, parcalar[i], ayar)) { yanan.add(i); ilerledi = true; }
      }
    }
    if (!ilerledi) break;
    yaktim = true;
  }
  return [...yanan].sort((x, y) => x - y);
}

/** Sıradaki çizgide yanabilecek parçalar (ipucu: başlanmadıysa iki uç). */
export const siradakiUclar = (dolanlar, parcalar) => (siradaki(new Set(dolanlar), parcalar)?.adaylar ?? []).map((i) => parcalar[i]);
export const siradakiParca = (dolanlar, parcalar) => siradakiUclar(dolanlar, parcalar)[0] ?? null;
/** Sıradaki çizgiye henüz başlanmadı mı (bitince kalemi kaldırma iletisi için). */
export const yeniCizgiMi = (dolanlar, parcalar) => siradaki(new Set(dolanlar), parcalar)?.baslandi === false;
export const runIlerleme = (dolanlar, parcalar) => dolanlar.length / parcalar.length;
export const runBittiMi = (dolanlar, parcalar) => dolanlar.length >= parcalar.length;

/** Kalem sıradaki parçanın yakınında değil ama henüz yanmamış başka bir parçanın üstünde mi (ileti için). */
export function yanlisYerdeMi(dolanlar, parcalar, nokta, ayar = RUN) {
  const yanan = new Set(dolanlar);
  const adaylar = siradaki(yanan, parcalar)?.adaylar ?? [];
  if (!adaylar.length || adaylar.some((i) => yakinMi(nokta, nokta, parcalar[i], ayar))) return false;
  return parcalar.some((p, j) => !yanan.has(j) && !adaylar.includes(j) && yakinMi(nokta, nokta, p, ayar));
}

/** Rün başına { ad, bitti }. */
export function runSatirlari(dolanlar, parcalar, runler = RUNLER) {
  const yanan = new Set(dolanlar);
  return runler.map((run, ri) => ({ ad: run.ad, bitti: parcalar.every((p, i) => p.run !== ri || yanan.has(i)) }));
}
