import { test, expect } from 'vitest';
import {
  RUN, RUNLER, TILSIM_MERKEZ, TILSIM_YARICAP, runParcalari, runSur, siradakiParca, siradakiUclar, runIlerleme, runBittiMi, runSatirlari, yanlisYerdeMi,
} from '../src/aletler/run/runKurallari.js';

const P = runParcalari(RUNLER);
const hepsi = (n) => Array.from({ length: n }, (_, i) => i);

test('üç rün, toplam altı çizgi; hepsi tılsımın içinde', () => {
  expect(RUNLER.map((r) => r.ad)).toEqual(['Koruma', 'Işık', 'Bağ']);
  expect(RUNLER.reduce((t, r) => t + r.cizgiler.length, 0)).toBe(6);
  for (const p of P) expect(Math.hypot(p.x - TILSIM_MERKEZ.x, p.y - TILSIM_MERKEZ.y)).toBeLessThan(TILSIM_YARICAP - 20);
});

test('parçalar çizgi sırasıyla; ardışık parçalar en çok parça aralığı kadar uzak; her çizginin ilki "bas"', () => {
  expect(P.filter((p) => p.bas)).toHaveLength(6);
  expect(P[0].bas).toBe(true);
  for (let i = 1; i < P.length; i++) {
    if (P[i].bas) continue;
    expect(Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y)).toBeLessThanOrEqual(RUN.parcaAraligi + 1e-9);
  }
  expect(P.map((p) => p.run)).toEqual([...P.map((p) => p.run)].sort((a, b) => a - b));
});

test('ilk çizgiyi baştan sona izlemek yalnızca o çizgiyi yakar', () => {
  const ilk = P.filter((p) => p.run === 0 && p.cizgi === 0);
  const son = ilk[ilk.length - 1];
  const d = runSur([], P, ilk[0], son);
  expect(d).toEqual(hepsi(ilk.length));
});

test('çizgi her iki yönden çizilebilir: sondan başa izlemek de onu yakar (Sueda: istediğim yönde)', () => {
  const ilk = P.filter((p) => p.run === 0 && p.cizgi === 0);
  const son = ilk[ilk.length - 1];
  // Sondan ilk parçanın hemen yanına kadar (başa 22 px'ten uzak): sondan geriye doğru yanar
  const d = runSur([], P, son, ilk[3]);
  expect(d).toContain(ilk.length - 1);
  expect(d).toContain(3);
  expect(d).not.toContain(0);
  expect(runSur(d, P, ilk[3], ilk[0])).toEqual(hepsi(ilk.length));
});

test('ortadan başlamak yakmaz: çizgi bir ucundan başlar', () => {
  const ilk = P.filter((p) => p.run === 0 && p.cizgi === 0);
  const orta = ilk[Math.floor(ilk.length / 2)];
  expect(runSur([], P, orta, orta)).toEqual([]);
});

test('sıradaki çizginin iki ucu da ipucu olarak gösterilir', () => {
  const ilk = P.filter((p) => p.run === 0 && p.cizgi === 0);
  expect(siradakiUclar([], P)).toEqual([P[0], P[ilk.length - 1]]);
  const d = runSur([], P, P[ilk.length - 1], P[ilk.length - 2]);
  expect(siradakiUclar(d, P)).toEqual([P[ilk.length - 1 - d.length]]);
});

test('sıradaki çizgiyi atlayıp başka bir rünü çizmek yakmaz ve "yanlış yer" sayılır', () => {
  const bag = P.filter((p) => p.run === 2);
  expect(runSur([], P, bag[0], bag[3])).toEqual([]);
  expect(yanlisYerdeMi([], P, bag[2])).toBe(true);
  expect(yanlisYerdeMi([], P, P[0])).toBe(false);
  expect(yanlisYerdeMi([], P, { x: 10, y: 10 })).toBe(false);
});

test('kalem kaldırılıp yeniden konunca kalan yerden devam edilir (önceki yok = tek nokta)', () => {
  const d1 = runSur([], P, null, P[0]);
  expect(d1.length).toBeGreaterThanOrEqual(1);
  const k = d1.length;
  const d2 = runSur(d1, P, null, P[k]);
  expect(d2.length).toBeGreaterThan(k);
  expect(d2.slice(0, k)).toEqual(d1);
});

test('girdi dizisi değişmez', () => {
  const d = [];
  runSur(d, P, P[0], P[3]);
  expect(d).toEqual([]);
});

test('sıradaki parça, ilerleme, bitti, satırlar', () => {
  expect(siradakiParca([], P)).toBe(P[0]);
  expect(runIlerleme([], P)).toBe(0);
  expect(runBittiMi(hepsi(P.length), P)).toBe(true);
  expect(siradakiParca(hepsi(P.length), P)).toBe(null);
  expect(runBittiMi(hepsi(P.length - 1), P)).toBe(false);
  const korumaSayisi = P.filter((p) => p.run === 0).length;
  expect(runSatirlari(hepsi(korumaSayisi), P)).toEqual([
    { ad: 'Koruma', bitti: true }, { ad: 'Işık', bitti: false }, { ad: 'Bağ', bitti: false },
  ]);
});

test('bütün çizgileri sırayla, kalem kaldırarak izlemek tılsımı bitirir', () => {
  let d = [];
  for (let c = 0; c < 6; c++) {
    const cz = P.filter((p, i) => i >= d.length).filter((p, i, a) => a[0].run === p.run && a[0].cizgi === p.cizgi);
    let onceki = null;
    for (const p of cz) { d = runSur(d, P, onceki, p); onceki = p; }
  }
  expect(runBittiMi(d, P)).toBe(true);
});

test('bir çizgi bitince aynı basışta yeni çizgiye kendiliğinden geçilmez (baslatabilir: false)', () => {
  const ilk = P.filter((p) => p.run === 0 && p.cizgi === 0);
  const d = ilk.map((_, i) => i);
  const ikinciBas = P[d.length];
  expect(runSur(d, P, ikinciBas, ikinciBas, { baslatabilir: false })).toEqual(d);
  expect(runSur(d, P, ikinciBas, ikinciBas).length).toBeGreaterThan(d.length);
});
