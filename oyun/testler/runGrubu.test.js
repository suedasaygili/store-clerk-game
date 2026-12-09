// Rün grubu (listeden kalan 11 eşya): veri, rünler, eşya alanları ve bölge çizimi.
import { describe, it, expect } from 'vitest';
import { ESYALAR } from '../src/veri/yeniEsyalar/run.js';
import { bolgeCizim, KONTUR, MALZEME } from '../src/yeniEsyalar/bolgeCiz.js';
import { RUN_ZEMINLERI } from '../src/yeniEsyalar/runZeminleri.js';
import { esyaRunleri, runParcalari, esyadaMi, RUNLER } from '../src/aletler/run/runKurallari.js';
import { lanetHucreleri } from '../src/aletler/sil/silKurallari.js';
import { LANETLI_KOLYE, KORUYUCU_TILSIM } from '../src/veri/esyalar.js';

const esya = (id) => ESYALAR.find((e) => e.id === id);
const sahneler = (e) => e.akis.map((a) => a.sahne);

describe('bölge çizimi', () => {
  it('dikdörtgen: sol üst açık, sağ alt koyu, ortası ana renk; çevresi kontur', () => {
    const c = bolgeCizim(8, 8, 1);
    c.rect(2, 2, 5, 5, 'altin');
    const r = c.renkler();
    const at = (x, y) => r[y * c.W + x];
    expect(at(2, 3)).toBe(MALZEME.altin[0]);
    expect(at(3, 3)).toBe(MALZEME.altin[1]);
    expect(at(5, 3)).toBe(MALZEME.altin[2]);
    expect(at(1, 3)).toBe(KONTUR);
    expect(at(0, 3)).toBe(null);
  });
  it('ölçek 4: bir tasarım birimi 4 sanat pikseli; ince çizgi küçük ölçekte de en az bir piksel', () => {
    const b = bolgeCizim(8, 8, 4);
    b.rect(0, 0, 0, 0, 'altin');
    expect(b.W).toBe(32);
    expect(b.hucre(3, 3)).not.toBe(null);
    expect(b.hucre(4, 4)).toBe(null);
    const k = bolgeCizim(32, 32, 0.375);
    k.cizgi(2, 16, 30, 16, 'altin', 1);
    expect([...Array(k.W).keys()].some((X) => k.hucre(X, 6))).toBe(true);
  });
});

/** Rün imzası: çizgilerin noktaları (eşyalar arasında aynı rün olmasın). */
const imza = (run) => JSON.stringify(run.cizgiler);

describe('rün grubu eşyaları', () => {
  it('rünler birbirinden ve eski eşyalarınkinden farklı', () => {
    const hepsi = [...RUNLER, ...LANETLI_KOLYE.runler, ...ESYALAR.flatMap((e) => e.runler ?? [])];
    expect(new Set(hepsi.map(imza)).size).toBe(hepsi.length);
  });
  it.each(ESYALAR.map((e) => [e.id, e]))('%s: köşe run, kendi zemin çizimi, rünleri eşyanın üstünde', (_, e) => {
    expect(e.kose).toBe('run');
    expect(RUN_ZEMINLERI[e.cizim]).toBeTruthy();
    if (sahneler(e).includes('Run')) {
      expect(e.runler.length).toBeGreaterThan(0);
      expect(esyaRunleri(e)).toBe(e.runler);
      for (const p of runParcalari(e.runler)) expect(esyadaMi(e, p, 0), `${p.x},${p.y}`).toBe(true);
    }
    if (sahneler(e).includes('Sil')) for (const h of lanetHucreleri(e)) expect(esyadaMi(e, h, 0)).toBe(true);
  });
});

describe('esyadaMi', () => {
  it('alanı olmayan eşya (tılsım, kolye) tılsım diskine bakar', () => {
    expect(esyadaMi(KORUYUCU_TILSIM, { x: 400, y: 288 })).toBe(true);
    expect(esyadaMi(KORUYUCU_TILSIM, { x: 20, y: 20 })).toBe(false);
  });
  it('alanlı eşya kutularına bakar; pay kutuyu genişletir', () => {
    const e = { alanlar: [{ x: 100, y: 100, w: 50, h: 50 }] };
    expect(esyadaMi(e, { x: 120, y: 120 }, 0)).toBe(true);
    expect(esyadaMi(e, { x: 160, y: 120 }, 0)).toBe(false);
    expect(esyadaMi(e, { x: 160, y: 120 }, 20)).toBe(true);
  });
});

describe('Büyü parşömeni', () => {
  const e = esya('buyu-parsomeni');
  it('veri: katalog sözü, Rün akışı, kısayol, üç yazı rünü (Ansuz, Othala, Jera)', () => {
    expect(e.musteriSozu).toBe('"Yırtıldı, yazısı soldu."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ parsomen: 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Söz', 'Miras', 'Hasat']);
  });
});

describe('Büyülü mum', () => {
  const e = esya('buyulu-mum');
  it('veri: katalog sözü, Rün akışı, kısayol, gövdede tek rün (Kenaz); bitince alev çizimi var', () => {
    expect(e.musteriSozu).toBe('"Fitili koptu, alevi yanmıyor."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ mum: 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Meşale']);
    expect(typeof RUN_ZEMINLERI.mum.bitince).toBe('function');
  });
});

describe('Büyülü küpe', () => {
  const e = esya('buyulu-kupe');
  it('veri: katalog sözü, Rün akışı, kısayol; sönük küpede Fehu, parlak küpede aynısı (eşlenir)', () => {
    expect(e.musteriSozu).toBe('"Biri sönük, biri parlak."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ kupe: 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Servet']);
    expect(e.parlakKupe.cizgiler).toBe(undefined); // parlak küpe aynı rünü taşır, yalnız yeri farklı
    expect(e.parlakKupe.orta.x).toBeLessThan(e.runler[0].orta.x);
    expect(typeof RUN_ZEMINLERI.kupe.bitince).toBe('function');
  });
});

describe('Büyülü saç tokası', () => {
  const e = esya('buyulu-sac-tokasi');
  it('veri: katalog sözü, Rün akışı, kısayol, tek rün (Sowilo)', () => {
    expect(e.musteriSozu).toBe('"Tokanın büyüsü saçımı düzleştirmiyor."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ toka: 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Güneş']);
  });
});

describe('Asa', () => {
  const e = esya('asa');
  it('veri: katalog sözü, Sil › Rün akışı, iki kısayol, kurum izi ve uçta iki rün (Tiwaz, Naudiz)', () => {
    expect(e.musteriSozu).toBe('"Ucundan kıvılcım çıkmıyor."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Sil', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ asa: 'Sil', 'asa-run': 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Zafer', 'Kıvılcım']);
    expect(e.silBaslik).toBe('KURUM İZİ');
    expect(lanetHucreleri(e).length).toBeGreaterThan(5);
  });
});

describe('Büyülü ayna', () => {
  const e = esya('buyulu-ayna');
  it('veri: katalog sözü, Sil › Rün akışı, iki kısayol, camda kara çatlak ve Dagaz', () => {
    expect(e.musteriSozu).toBe('"Yansımam çatlak çıkıyor."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Sil', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ ayna: 'Sil', 'ayna-run': 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Şafak']);
    expect(e.silBaslik).toBe('KARA YANSIMA');
    expect(lanetHucreleri(e).length).toBeGreaterThan(5);
  });
});

describe('Dönüşüm maskesi', () => {
  const e = esya('donusum-maskesi');
  it('veri: katalog sözü, Sil › Rün akışı, iki kısayol, alında yarım büyü ve Ehwaz', () => {
    expect(e.musteriSozu).toBe('"Yarım dönüştüm, kulaklarım kaldı!"');
    expect(sahneler(e)).toEqual(['Tezgah', 'Sil', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ maske: 'Sil', 'maske-run': 'Run' });
    expect(e.runler.map((r) => r.ad)).toEqual(['Dönüşüm']);
    expect(e.silBaslik).toBe('YARIM BÜYÜ');
    expect(lanetHucreleri(e).length).toBeGreaterThan(5);
  });
});

describe('Değnek', () => {
  const e = esya('degnek');
  it('veri: katalog sözü, Taş yuvası › Rün akışı, iki kısayol, uçta mor taş, sapta Eihwaz', () => {
    expect(e.musteriSozu).toBe('"Tepedeki taş yerinden oynadı."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Tas', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ degnek: 'Tas', 'degnek-run': 'Run' });
    expect(e.tasYuvasi.yuvalar).toHaveLength(1);
    expect(e.tasYuvasi.tas.malzeme).toBe('camMor');
    expect(e.runler.map((r) => r.ad)).toEqual(['Porsuk']);
  });
});

describe('Büyülü muska', () => {
  const e = esya('buyulu-muska');
  it('veri: katalog sözü, Taş yuvası › Rün akışı, iki kısayol, ortada yeşil taş, altta Berkano', () => {
    expect(e.musteriSozu).toBe('"Taşı düştü."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Tas', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ muska: 'Tas', 'muska-run': 'Run' });
    expect(e.tasYuvasi.yuvalar).toHaveLength(1);
    expect(e.tasYuvasi.tas.malzeme).toBe('camYesil');
    expect(e.runler.map((r) => r.ad)).toEqual(['Şifa']);
  });
});

describe('Ruh bağı yüzüğü', () => {
  const e = esya('ruh-bagi-yuzugu');
  it('veri: katalog sözü, Taş yuvası › Rün akışı, iki kısayol, camgöbeği taş, halkada Gebo', () => {
    expect(e.musteriSozu).toBe('"Bağ koptu, artık hissetmiyorum."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Tas', 'Run', 'Teslim']);
    expect(e.kisayollar).toEqual({ 'ruh-yuzugu': 'Tas', 'ruh-yuzugu-run': 'Run' });
    expect(e.tasYuvasi.tas.malzeme).toBe('camgobegi');
    expect(e.runler.map((r) => r.ad)).toEqual(['Can bağı']);
  });
});

describe('Büyülü bilezik', () => {
  const e = esya('buyulu-bilezik');
  it('veri: katalog sözü, yalnız Taş yuvası, kısayol, dört taştan ikisi düşmüş (iki boş yuva, iki sağlam taş), rün yok', () => {
    expect(e.musteriSozu).toBe('"İki taşı düştü."');
    expect(sahneler(e)).toEqual(['Tezgah', 'Tas', 'Teslim']);
    expect(e.kisayollar).toEqual({ bilezik: 'Tas' });
    expect(e.tasYuvasi.yuvalar).toHaveLength(2);
    expect(e.tasYuvasi.saglam).toHaveLength(2);
    expect(e.tasYuvasi.tas.malzeme).toBe('camMavi');
    expect(e.runler).toBeUndefined();
  });
});
