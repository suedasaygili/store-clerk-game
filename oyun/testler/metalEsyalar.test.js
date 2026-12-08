// Metal grubu (kalan eşyalar listesinden 10 eşya): veri, kısayol ve çizim sözleşmeleri. Her eşya kendi kusurlarıyla.
import { describe, it, expect } from 'vitest';
import { ESYALAR } from '../src/veri/yeniEsyalar/metal.js';
import { CIZIMLER } from '../src/yeniEsyalar/metalCiz.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';
import { HANCER } from '../src/aletler/bile/bileCiz.js';
import { cekicNoktalari, noktaYeri } from '../src/aletler/cekic/cekicCiz.js';
import { cekicNoktaSayisi, cekicBittiMi } from '../src/aletler/cekic/cekicKurallari.js';
import { BUYULU_KALKAN } from '../src/veri/esyalar.js';

const esya = (id) => ESYALAR.find((e) => e.id === id);
const akis = (e) => e.akis.map((a) => a.sahne);

/** fillRect'i piksel piksel kaydeden sahte 2B bağlam: piksel(x, y) → renk ya da undefined. */
export function sahteTuval() {
  const p = new Map();
  return {
    fillStyle: '#000000',
    fillRect(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.set(`${x + i},${y + j}`, this.fillStyle); },
    clearRect(x, y, w, h) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.delete(`${x + i},${y + j}`); },
    piksel: (x, y) => p.get(`${x},${y}`),
    renkler: () => new Set(p.values()),
    sayi: () => p.size,
  };
}

describe('Büyülü oklar (Bile)', () => {
  const e = esya('buyulu-oklar');
  it('veri: metal köşesi, Gelen › Bile › Hazır, katalog sözü, kendi kısayolu', () => {
    expect(e).toMatchObject({ ad: 'Büyülü oklar', adDe: 'Büyülü oklarda', kose: 'mekanik', cizim: 'oklar', musteriSozu: '"Uçları köreldi."' });
    expect(akis(e)).toEqual(['Tezgah', 'Bile', 'Teslim']);
    expect(e.kisayollar).toEqual({ oklar: 'Bile' });
    expect(hazirDurum('oklar', e).bile).toEqual({ yol: 0, bilenen: 0, cizildi: false });
  });
  it('çizim: oklar hançerden farklı boyda; çentik yerleri veriden, hançerinkilerden farklı', () => {
    const b = CIZIMLER.oklar.bile;
    expect([b.w, b.h]).not.toEqual([HANCER.w, HANCER.h]);
    expect(e.bile.centikler.length).toBeGreaterThanOrEqual(2);
    const c = sahteTuval();
    b.boya(c, 6, 2);
    for (const x of e.bile.centikler.slice(0, 2)) expect(c.piksel(x, b.kenar - 1)).toBe('#3a3a4a');
  });
  it('bilenen uçlar parlar: 0 bölümde kenarda parlak yok, 6 bölümde var', () => {
    const b = CIZIMLER.oklar.bile;
    const kor = sahteTuval();
    b.boya(kor, 0, 0);
    const keskin = sahteTuval();
    b.boya(keskin, 6, 0);
    expect(kor.renkler().has('#ffffff')).toBe(false);
    expect(keskin.renkler().has('#ffffff')).toBe(true);
  });
  it('küçük resim 12×14 içinde, en az 3 renk', () => {
    const c = sahteTuval();
    CIZIMLER.oklar.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
    for (const k of [...Array(20).keys()]) expect(c.piksel(12 + (k % 2), k)).toBeUndefined();
  });
});

describe('Çağırma çanı (Çekiç)', () => {
  const e = esya('cagirma-cani');
  it('veri: Gelen › Çekiç › Hazır, katalog sözü, kısayol; göçük ve çatlak noktaları veriden', () => {
    expect(e).toMatchObject({ ad: 'Çağırma çanı', kose: 'mekanik', cizim: 'can', musteriSozu: '"Sesi çatlak, kimse gelmiyor."' });
    expect(akis(e)).toEqual(['Tezgah', 'Cekic', 'Teslim']);
    expect(e.kisayollar).toEqual({ can: 'Cekic' });
    expect(e.cekic.gocukler.map((g) => g.tur)).toEqual(['gocuk', 'catlak']);
  });
  it('noktalar: göçüğün çevresinde + çatlak parçalarının ortasında; kalkanınkilerden farklı', () => {
    const n = cekicNoktalari(e.cekic.gocukler);
    const g = e.cekic.gocukler[0];
    expect(n).toHaveLength(g.nokta + e.cekic.gocukler[1].yol.length - 1);
    expect(n).not.toEqual(cekicNoktalari());
    for (const p of n.slice(0, g.nokta)) expect(Math.abs(Math.hypot(p.x - g.cx, p.y - g.cy) - (g.r + 3))).toBeLessThan(1);
    expect(cekicNoktaSayisi(e)).toBe(n.length);
  });
  it('kalkanın noktaları değişmedi; Teslim kısayolunda bütün noktalar düzelmiş', () => {
    expect(cekicNoktalari().map(({ x, y }) => ({ x, y }))).toEqual([0, 1, 2, 3, 4, 5].map(noktaYeri));
    expect(cekicNoktaSayisi(BUYULU_KALKAN)).toBe(6);
    expect(hazirDurum('teslim', e).cekic.duzelenler).toEqual([...Array(cekicNoktaSayisi(e)).keys()]);
    expect(cekicBittiMi({ duzelenler: [0, 1, 2, 3, 4, 5] }, cekicNoktaSayisi(e))).toBe(false);
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.can.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});
