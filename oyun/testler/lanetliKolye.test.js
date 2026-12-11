// Lanetli kolye: Soluk Hanım'ın eşyası. Sil (yeni) › Rün. Sueda kartta "Sil, sonra çiz" seçti.
import { it, expect, describe } from 'vitest';
import { LANETLI_KOLYE, KORUYUCU_TILSIM, MUSTERILER, OZEL_ESYALAR, esyaBul } from '../src/veri/esyalar.js';
import { SOLUK_HANIM } from '../src/veri/ozelMusteriler.js';
import { RUNLER, esyaRunleri, runParcalari, runSatirlari } from '../src/aletler/run/runKurallari.js';
import { SIL, lanetHucreleri, silSur, silIlerleme, silBittiMi } from '../src/aletler/sil/silKurallari.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { koseHedefi, aletHedefi, yeniDukkan, yeniHikaye } from '../src/tezgah/dukkan.js';

describe('veri', () => {
  it('kolye: rün köşesi, Gelen › Sil › Rün › Hazır; yalnız sahibiyle gelir', () => {
    expect(LANETLI_KOLYE).toMatchObject({ id: 'lanetli-kolye', ad: 'Lanetli kolye', adDe: 'Lanetli kolyede', kose: 'run', cizim: 'kolye', kusurlar: [] });
    expect(LANETLI_KOLYE.akis.map((a) => [a.sahne, a.ad])).toEqual([['Tezgah', 'Gelen'], ['Sil', 'Sil'], ['Run', 'Rün'], ['Teslim', 'Hazır']]);
    expect(OZEL_ESYALAR).toContain(LANETLI_KOLYE);
    expect(MUSTERILER).not.toContain(LANETLI_KOLYE);
    expect(esyaBul('lanetli-kolye')).toBe(LANETLI_KOLYE);
    expect(SOLUK_HANIM.esya).toBe('lanetli-kolye');
    const dk = yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: SOLUK_HANIM.dalgalar[0] });
    expect(dk.pencere.at(-1)).toBe('lanetli-kolye');
    expect(dk.musteriler['lanetli-kolye'].ozel).toBe('soluk-hanim');
  });
  it('Huzur rünü Wunjo (Sueda: A harfi gibi olmasın, gerçek rün); lanet onun 180° ters çevrilmişi', () => {
    const [huzur] = LANETLI_KOLYE.runler;
    expect(huzur.cizgiler).toEqual([[[0, 1], [0, -1]], [[0, -1], [0.6, -0.45], [0, 0.1]]]);
    const ters = (c) => c.map((cz) => cz.map(([x, y]) => [-x || 0, -y || 0]));
    expect(LANETLI_KOLYE.lanet.cizgiler).toEqual(ters(huzur.cizgiler));
  });
  it('kolyenin tek rünü Huzur; tılsım eski rünlerini kullanır', () => {
    expect(esyaRunleri(KORUYUCU_TILSIM)).toBe(RUNLER);
    expect(esyaRunleri(LANETLI_KOLYE).map((r) => r.ad)).toEqual(['Huzur']);
    const p = runParcalari(esyaRunleri(LANETLI_KOLYE));
    expect(runSatirlari([], p, esyaRunleri(LANETLI_KOLYE))).toEqual([{ ad: 'Huzur', bitti: false }]);
    expect(runSatirlari(p.map((_, i) => i), p, esyaRunleri(LANETLI_KOLYE))).toEqual([{ ad: 'Huzur', bitti: true }]);
  });
});

describe('Sil kuralları', () => {
  const h = lanetHucreleri(LANETLI_KOLYE);
  it('lanet rünü parçalara bölünür; başta hiç silinmemiş', () => {
    expect(h.length).toBeGreaterThan(10);
    expect(yeniOyunDurumu(LANETLI_KOLYE).sil).toEqual({ asinma: [] });
    expect(silIlerleme([], h)).toBe(0);
    expect(silBittiMi([], h)).toBe(false);
  });
  it('ovma yalnız süngerin değdiği parçaları, yol uzunluğu kadar aşındırır; girdiyi değiştirmez', () => {
    const a = { x: h[0].x - 20, y: h[0].y };
    const b = { x: h[0].x + 20, y: h[0].y };
    const once = [];
    const sonra = silSur(once, h, a, b);
    expect(once).toEqual([]);
    expect(sonra[0]).toBeCloseTo(40 / SIL.ovma);
    const uzak = h.findIndex((p) => Math.hypot(p.x - h[0].x, p.y - h[0].y) > SIL.yaricap * 3);
    expect(sonra[uzak] ?? 0).toBe(0);
  });
  it('tek uzun, hızlı çizgi bir parçayı ancak süngerin içinden geçtiği kadar aşındırır (atlama hilesi yok)', () => {
    const s = silSur([], h, { x: h[0].x - 400, y: h[0].y }, { x: h[0].x + 400, y: h[0].y });
    expect(s[0]).toBeCloseTo((2 * SIL.yaricap) / SIL.ovma, 5);
  });
  it('lanetin dışında ovmak bir şey yapmaz; aşınma 1’de durur', () => {
    expect(silSur([], h, { x: 5, y: 5 }, { x: 60, y: 5 }).every((v) => !v)).toBe(true);
    let s = [];
    for (let i = 0; i < 20; i++) s = silSur(s, h, { x: h[0].x - 50, y: h[0].y }, { x: h[0].x + 50, y: h[0].y });
    expect(s[0]).toBe(1);
  });
  it('her parça aşınınca bitti; ilerleme ortalama', () => {
    const hepsi = h.map(() => 1);
    expect(silBittiMi(hepsi, h)).toBe(true);
    expect(silIlerleme(hepsi, h)).toBe(1);
    expect(silBittiMi(hepsi.slice(1), h)).toBe(false);
    expect(silIlerleme(h.map((_, i) => (i % 2 ? 1 : 0)), h)).toBeCloseTo(Math.floor(h.length / 2) / h.length);
  });
});

describe('akış ve kısayol', () => {
  it('?ekran=kolye Sil’i açar; Rün sırası Sil bitmeden gelmez; köşe Sil’i açar', () => {
    expect(EKRANLAR.kolye).toBe('Sil');
    expect(adrestenEkran('?ekran=kolye', '')).toBe('kolye');
    expect(ekranEsyasi('kolye')).toBe(LANETLI_KOLYE);
    const d = hazirDurum('kolye', LANETLI_KOLYE);
    expect(d.sil).toEqual({ asinma: [] });
    expect(koseHedefi(d, 'run')).toEqual({ sahne: 'Sil' });
    expect(aletHedefi(d, 'run', 'Run').ileti).toBe('Daha sırası gelmedi, önce Sil');
    expect(aletHedefi(d, 'run', 'Tas').ileti).toBe('Lanetli kolyede kuyumcu pensesi kullanılmaz');
  });
  it('Teslim kısayolu kolyeyi silinmiş ve rünü çizilmiş getirir', () => {
    const d = hazirDurum('teslim', LANETLI_KOLYE);
    expect(silBittiMi(d.sil.asinma, lanetHucreleri(LANETLI_KOLYE))).toBe(true);
    expect(d.run.dolanlar).toHaveLength(runParcalari(esyaRunleri(LANETLI_KOLYE)).length);
  });
});
