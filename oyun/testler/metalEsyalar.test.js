// Metal grubu (kalan eşyalar listesinden 10 eşya): veri, kısayol ve çizim sözleşmeleri. Her eşya kendi kusurlarıyla.
import { describe, it, expect } from 'vitest';
import { ESYALAR } from '../src/veri/yeniEsyalar/metal.js';
import { CIZIMLER } from '../src/yeniEsyalar/metalCiz.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';
import { HANCER } from '../src/aletler/bile/bileCiz.js';
import { cekicNoktalari, noktaYeri, cekicBoya } from '../src/aletler/cekic/cekicCiz.js';
import { cekicNoktaSayisi, cekicBittiMi } from '../src/aletler/cekic/cekicKurallari.js';
import { BUYULU_KALKAN, BUYULU_PUSULA } from '../src/veri/esyalar.js';
import { halkaSayisi, halkaBittiMi } from '../src/aletler/halka/halkaKurallari.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { lanetHucreleri } from '../src/aletler/sil/silKurallari.js';
import { runParcalari, esyaRunleri } from '../src/aletler/run/runKurallari.js';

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

describe('İksir kazanı (Çekiç)', () => {
  const e = esya('iksir-kazani');
  it('veri: Gelen › Çekiç › Hazır, katalog sözü, kısayol; dipte göçük ve delik', () => {
    expect(e).toMatchObject({ ad: 'İksir kazanı', kose: 'mekanik', cizim: 'kazan', musteriSozu: '"Dibi delindi."' });
    expect(akis(e)).toEqual(['Tezgah', 'Cekic', 'Teslim']);
    expect(e.kisayollar).toEqual({ kazan: 'Cekic' });
    expect(e.cekic.gocukler.map((g) => g.tur)).toEqual(['gocuk', 'delik']);
    expect(cekicNoktaSayisi(e)).toBe(8);
    expect(cekicNoktalari(e.cekic.gocukler)).not.toEqual(cekicNoktalari(esya('cagirma-cani').cekic.gocukler));
  });
  it('delik: bütün noktaları düzelene kadar ortası delik, sonra perçinli yama', () => {
    const ozel = { ...CIZIMLER.kazan.cekic, gocukler: e.cekic.gocukler };
    const d = e.cekic.gocukler[1];
    const delikli = sahteTuval();
    cekicBoya(delikli, [0, 1, 2, 3, 4, 5, 6], 0, 'kalkan', ozel);
    expect(delikli.piksel(d.cx, d.cy)).toBe('#0c0a12');
    const yamali = sahteTuval();
    cekicBoya(yamali, [0, 1, 2, 3, 4, 5, 6, 7], 0, 'kalkan', ozel);
    expect(yamali.piksel(d.cx, d.cy)).toBe('#c08040');
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.kazan.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Büyü eldiveni (Halka)', () => {
  const e = esya('buyu-eldiveni');
  it('veri: Gelen › Halka › Hazır, katalog sözü, kısayol; 3 eklem halkası yan yana, açıları veriden', () => {
    expect(e).toMatchObject({ ad: 'Büyü eldiveni', kose: 'mekanik', cizim: 'eldiven', musteriSozu: '"Parmak eklemi tutukluk yapıyor."' });
    expect(akis(e)).toEqual(['Tezgah', 'Halka', 'Teslim']);
    expect(e.kisayollar).toEqual({ eldiven: 'Halka' });
    expect(halkaSayisi(e)).toBe(3);
    expect(new Set(e.halka.halkalar.map((h) => h.cx)).size).toBe(3);
  });
  it('durum: başlangıç açıları eşyadan; pusula yine 130 / -100; Teslim kısayolunda üçü de oturmuş', () => {
    expect(yeniOyunDurumu(e).halka).toEqual({ acilar: e.halka.halkalar.map((h) => h.baslangic), kilitli: [] });
    expect(yeniOyunDurumu(BUYULU_PUSULA).halka.acilar).toEqual([130, -100]);
    expect(halkaSayisi(BUYULU_PUSULA)).toBe(2);
    expect(hazirDurum('teslim', e).halka).toEqual({ acilar: [0, 0, 0], kilitli: [0, 1, 2] });
    expect(halkaBittiMi({ kilitli: [0, 1] }, 3)).toBe(false);
    expect(halkaBittiMi({ kilitli: [0, 1, 2] }, 3)).toBe(true);
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.eldiven.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Minyatür büyülü şato (Halka)', () => {
  const e = esya('minyatur-sato');
  it('veri: Gelen › Halka › Hazır, katalog sözü, kısayol; iki dişli, çentikleri ve dişleri eldivenden farklı', () => {
    expect(e).toMatchObject({ ad: 'Minyatür büyülü şato', kose: 'mekanik', cizim: 'sato', musteriSozu: '"Kapısı açılmıyor, kulesi düştü."' });
    expect(akis(e)).toEqual(['Tezgah', 'Halka', 'Teslim']);
    expect(e.kisayollar).toEqual({ sato: 'Halka' });
    expect(halkaSayisi(e)).toBe(2);
    expect(e.halka.halkalar.every((h) => h.disli > 0)).toBe(true);
    expect(e.halka.halkalar.map((h) => h.hedef)).not.toEqual([0, 0]);
    expect(hazirDurum('teslim', e).halka.kilitli).toEqual([0, 1]);
  });
  it('kapı dişlisi oturunca kapı açılır, kule dişlisi oturunca kule dikilir (gövde durumu çizer)', () => {
    const kapali = sahteTuval();
    CIZIMLER.sato.halka.zemin(kapali, 200, 140, { bitti: false, kilitli: [] });
    const acik = sahteTuval();
    CIZIMLER.sato.halka.zemin(acik, 200, 140, { bitti: true, kilitli: [0, 1] });
    expect(kapali.piksel(100, 120)).not.toBe(acik.piksel(100, 120));
    expect(kapali.piksel(159, 30)).not.toBe(acik.piksel(159, 30));
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.sato.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Büyülü müzik kutusu (Halka)', () => {
  const e = esya('muzik-kutusu');
  it('veri: Gelen › Halka › Hazır, katalog sözü, kısayol; üç dişli, çentik yönleri farklı', () => {
    expect(e).toMatchObject({ ad: 'Büyülü müzik kutusu', kose: 'mekanik', cizim: 'muzik', musteriSozu: '"Melodisi yanlış çalıyor."' });
    expect(akis(e)).toEqual(['Tezgah', 'Halka', 'Teslim']);
    expect(e.kisayollar).toEqual({ muzik: 'Halka' });
    expect(halkaSayisi(e)).toBe(3);
    expect(new Set(e.halka.halkalar.map((h) => h.hedef)).size).toBe(3);
    expect(e.halka.halkalar.every((h) => h.disli > 0)).toBe(true);
    expect(hazirDurum('teslim', e).halka.kilitli).toEqual([0, 1, 2]);
  });
  it('dişliler oturmadan silindirin pimleri dağınık, oturunca nota sırası düzgün ve notalar uçar', () => {
    const bozuk = sahteTuval();
    CIZIMLER.muzik.halka.zemin(bozuk, 200, 140, { bitti: false, kilitli: [] });
    const duzgun = sahteTuval();
    CIZIMLER.muzik.halka.zemin(duzgun, 200, 140, { bitti: true, kilitli: [0, 1, 2] });
    expect(bozuk.renkler().has('#ffe08a')).toBe(true);
    let fark = 0;
    for (let x = 80; x < 170; x++) for (let y = 40; y < 80; y++) if (bozuk.piksel(x, y) !== duzgun.piksel(x, y)) fark++;
    expect(fark).toBeGreaterThan(20);
    expect(duzgun.piksel(...CIZIMLER.muzik.nota)).not.toBe(bozuk.piksel(...CIZIMLER.muzik.nota));
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.muzik.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Büyülü zırh (Çekiç › Sil)', () => {
  const e = esya('buyulu-zirh');
  it('veri: Gelen › Çekiç › Sil › Hazır, katalog sözü, iki kısayol; göğüste ve omuzda göçük', () => {
    expect(e).toMatchObject({ ad: 'Büyülü zırh', kose: 'mekanik', cizim: 'zirh', musteriSozu: '"Göğsünde göçük var."' });
    expect(akis(e)).toEqual(['Tezgah', 'Cekic', 'Sil', 'Teslim']);
    expect(e.kisayollar).toEqual({ zirh: 'Cekic', 'zirh-pas': 'Sil' });
    expect(e.cekic.gocukler.map((g) => g.tur)).toEqual(['gocuk', 'gocuk']);
    expect(cekicNoktalari(e.cekic.gocukler)).not.toEqual(cekicNoktalari(esya('iksir-kazani').cekic.gocukler));
  });
  it('Sil kısayolunda göçükler düzelmiş, pas parçaları silinmemiş; pas zırhın üstünde', () => {
    const d = hazirDurum('zirh-pas', e);
    expect(d.cekic.duzelenler).toEqual([...Array(cekicNoktaSayisi(e)).keys()]);
    const hucreler = lanetHucreleri(e);
    expect(hucreler.length).toBeGreaterThan(5);
    expect(d.sil.asinma.every((a) => !a)).toBe(true);
    for (const h of hucreler) expect(CIZIMLER.zirh.sil.esyada(h)).toBe(true);
    expect(CIZIMLER.zirh.sil.esyada({ x: 20, y: 20 })).toBe(false);
    expect(hazirDurum('teslim', e).sil.asinma).toEqual(hucreler.map(() => 1));
  });
  it('Sil zemini zırhı çizer (göçüksüz: göçük rengi yok)', () => {
    const c = sahteTuval();
    CIZIMLER.zirh.sil.zemin(c, 200, 140);
    expect(c.renkler().has(CIZIMLER.zirh.cekic.renk.gocuk)).toBe(false);
    expect(c.renkler().size).toBeGreaterThanOrEqual(6);
  });
  it('küçük resim çizer', () => {
    const c = sahteTuval();
    CIZIMLER.zirh.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Büyülü kılıç (Bile › Rün)', () => {
  const e = esya('buyulu-kilic');
  it('veri: Gelen › Bile › Rün › Hazır, katalog sözü, iki kısayol; gerçek rünler (Tiwaz, Kenaz)', () => {
    expect(e).toMatchObject({ ad: 'Büyülü kılıç', kose: 'mekanik', cizim: 'kilic', musteriSozu: '"Ağzı köreldi, büyüsü söndü."' });
    expect(akis(e)).toEqual(['Tezgah', 'Bile', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ kilic: 'Bile', 'kilic-run': 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Tiwaz', 'Kenaz']);
  });
  it('bile: kılıç hançerden ve oklardan uzun; çentikler veriden', () => {
    const b = CIZIMLER.kilic.bile;
    expect(b.w).toBeGreaterThan(Math.max(HANCER.w, CIZIMLER.oklar.bile.w));
    const c = sahteTuval();
    b.boya(c, 6, 2);
    for (const x of e.bile.centikler.slice(0, 2)) expect(c.piksel(x, b.kenar - 1)).toBe('#3a3a4a');
    const kor = sahteTuval();
    b.boya(kor, 0, 0);
    expect(kor.renkler().has('#ffffff')).toBe(false);
  });
  it('rün: bütün parçalar kılıcın ağzında; Rün kısayolunda bilenmiş, rünler sönük; Teslim’de hepsi yanık', () => {
    const p = runParcalari(esyaRunleri(e));
    for (const n of p) expect(CIZIMLER.kilic.run.esyada(n)).toBe(true);
    expect(CIZIMLER.kilic.run.esyada({ x: 400, y: 40 })).toBe(false);
    const d = hazirDurum('kilic-run', e);
    expect(d.bile.bilenen).toBe(6);
    expect(d.run.dolanlar).toEqual([]);
    expect(hazirDurum('teslim', e).run.dolanlar).toHaveLength(p.length);
  });
  it('rün zemini ve küçük resim çizer', () => {
    const z = sahteTuval();
    CIZIMLER.kilic.run.zemin(z, 200, 140);
    expect(z.renkler().size).toBeGreaterThanOrEqual(8);
    const c = sahteTuval();
    CIZIMLER.kilic.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

/** Halka listesi iç içe mi: aynı merkez, her halkanın çentiği (dis + 6) bir dıştakinin iç kenarına değmez. */
function icIce(halkalar) {
  const s = [...halkalar].sort((a, b) => a.dis - b.dis);
  return s.every((h, i) => h.cx === s[0].cx && h.cy === s[0].cy && (i === s.length - 1 || h.dis + (h.disli ? 2 : 0) + 6 < s[i + 1].ic - 1));
}

describe('Işınlanma kolyesi (Halka › Rün)', () => {
  const e = esya('isinlanma-kolyesi');
  it('veri: Gelen › Halka › Rün › Hazır, katalog sözü, iki kısayol; iç içe iki halka, rün Raidho', () => {
    expect(e).toMatchObject({ ad: 'Işınlanma kolyesi', kose: 'mekanik', cizim: 'isinlanma', musteriSozu: '"Yarı yolda kaldım!"' });
    expect(akis(e)).toEqual(['Tezgah', 'Halka', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ isinlanma: 'Halka', 'isinlanma-run': 'Run' });
    expect(halkaSayisi(e)).toBe(2);
    expect(icIce(e.halka.halkalar)).toBe(true);
    expect(e.runler.map((r) => r.ad)).toEqual(['Raidho']);
  });
  it('halkalar oturunca taş parlar; rün taşın üstünde; Rün kısayolunda halkalar oturmuş', () => {
    const [x, y] = [e.halka.halkalar[0].cx, e.halka.halkalar[0].cy];
    const sonuk = sahteTuval();
    CIZIMLER.isinlanma.halka.zemin(sonuk, 200, 140, { bitti: false, kilitli: [] });
    const parlak = sahteTuval();
    CIZIMLER.isinlanma.halka.zemin(parlak, 200, 140, { bitti: true, kilitli: [0, 1] });
    expect(sonuk.piksel(x + 3, y + 3)).not.toBe(parlak.piksel(x + 3, y + 3));
    for (const n of runParcalari(e.runler)) expect(Math.hypot(n.x / 4 - x, n.y / 4 - y)).toBeLessThan(e.halka.halkalar[1].ic);
    for (const n of runParcalari(e.runler)) expect(CIZIMLER.isinlanma.run.esyada(n)).toBe(true);
    expect(hazirDurum('isinlanma-run', e).halka.kilitli).toEqual([0, 1]);
  });
  it('rün zemini ve küçük resim çizer', () => {
    const z = sahteTuval();
    CIZIMLER.isinlanma.run.zemin(z, 200, 140);
    expect(z.renkler().size).toBeGreaterThanOrEqual(8);
    const c = sahteTuval();
    CIZIMLER.isinlanma.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});

describe('Cep boyutu (Halka › Rün)', () => {
  const e = esya('cep-boyutu');
  it('veri: Gelen › Halka › Rün › Hazır, katalog sözü, iki kısayol; iç içe üç girdap halkası, rün Perthro', () => {
    expect(e).toMatchObject({ ad: 'Cep boyutu', kose: 'mekanik', cizim: 'cep', musteriSozu: '"Kese yutuyor ama geri vermiyor."' });
    expect(akis(e)).toEqual(['Tezgah', 'Halka', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ cep: 'Halka', 'cep-run': 'Run' });
    expect(halkaSayisi(e)).toBe(3);
    expect(icIce(e.halka.halkalar)).toBe(true);
    expect(e.halka.halkalar.map((h) => h.dis)).toEqual([...e.halka.halkalar.map((h) => h.dis)].sort((a, b) => b - a)); // dıştan içe
    expect(new Set(e.halka.halkalar.map((h) => h.hedef)).size).toBe(3);
    expect(e.runler.map((r) => r.ad)).toEqual(['Perthro']);
  });
  it('girdap: halkalar oturmadan keseden kıvılcım saçılır, oturunca sakin; rün kesenin üstünde', () => {
    const bozuk = sahteTuval();
    CIZIMLER.cep.halka.zemin(bozuk, 200, 140, { bitti: false, kilitli: [] });
    const sakin = sahteTuval();
    CIZIMLER.cep.halka.zemin(sakin, 200, 140, { bitti: true, kilitli: [0, 1, 2] });
    let fark = 0;
    for (let x = 0; x < 200; x++) for (let y = 0; y < 140; y++) if (bozuk.piksel(x, y) !== sakin.piksel(x, y)) fark++;
    expect(fark).toBeGreaterThan(20);
    for (const n of runParcalari(e.runler)) expect(CIZIMLER.cep.run.esyada(n)).toBe(true);
    expect(CIZIMLER.cep.run.esyada({ x: 20, y: 20 })).toBe(false);
    expect(hazirDurum('teslim', e).run.dolanlar).toHaveLength(runParcalari(e.runler).length);
  });
  it('rün zemini ve küçük resim çizer', () => {
    const z = sahteTuval();
    CIZIMLER.cep.run.zemin(z, 200, 140);
    expect(z.renkler().size).toBeGreaterThanOrEqual(6);
    const c = sahteTuval();
    CIZIMLER.cep.kucuk(c);
    expect(c.renkler().size).toBeGreaterThanOrEqual(3);
  });
});
