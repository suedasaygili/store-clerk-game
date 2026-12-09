// Dikiş grubu (listeden kalan 8 kâğıt/kumaş eşyası): her eşyanın yırtığı kendi yerinde, kendi delik sayısıyla.
import { describe, it, expect } from 'vitest';
import { ESYALAR } from '../src/veri/yeniEsyalar/dikis.js';
import { CIZIMLER } from '../src/yeniEsyalar/dikisCiz.js';
import { dik, dikisBittiMi, esyaDikisi } from '../src/aletler/dikis/dikisKurallari.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';
import { runParcalari, esyaRunleri, TILSIM_MERKEZ, TILSIM_YARICAP } from '../src/aletler/run/runKurallari.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

const bul = (id) => ESYALAR.find((e) => e.id === id);
const SOZLER = {
  'buyu-kitabi': '"Sayfaları koptu, büyüler karıştı."',
  'kara-kitap': '"Kilidi kırıldı, kendi kendine açılıyor!"',
  yay: '"Kirişi koptu."',
  'malzeme-kesesi': '"Dibi delindi, malzemeler döküldü."',
  'buyulu-cizme': '"Kanadı koptu, uçamıyorum."',
  'gorunmezlik-pecesi': '"Delik var, delikten görünüyorum."',
  'el-cantasi': '"Sapı koptu."',
  'konusan-bebek': '"Artık konuşmuyor, kolu da sökük."',
};
const RUNLU = { 'kara-kitap': ['kara-kitap', 'kara-kitap-run'], 'konusan-bebek': ['bebek', 'bebek-run'] };

describe('dikiş grubu verisi', () => {
  it('hepsi kâğıt köşesinde, sözleri katalogdan', () => {
    for (const e of ESYALAR) {
      expect(e.kose).toBe('kagit');
      expect(e.musteriSozu).toBe(SOZLER[e.id]);
      expect(e.gozlemler.gevsek).toBeTruthy();
    }
  });

  it.each(ESYALAR.map((e) => [e.id, e]))('%s: akış Gelen › Dikiş (› Rün) › Hazır, kısayolları', (id, e) => {
    const runlu = Boolean(RUNLU[id]);
    expect(e.akis.map((a) => a.sahne)).toEqual(runlu ? ['Tezgah', 'Dikis', 'Run', 'Teslim'] : ['Tezgah', 'Dikis', 'Teslim']);
    expect(Object.values(e.kisayollar)).toEqual(runlu ? ['Dikis', 'Run'] : ['Dikis']);
    if (runlu) expect(Object.keys(e.kisayollar)).toEqual(RUNLU[id]);
  });

  it('her eşyanın delikleri kendi yerinde: sayılar ve yerleşimler birbirinin kopyası değil, pelerinin 10 deliği değil', () => {
    const imzalar = ESYALAR.map((e) => JSON.stringify(esyaDikisi(e).delikler));
    expect(new Set(imzalar).size).toBe(ESYALAR.length);
    for (const e of ESYALAR) {
      const { delikler } = esyaDikisi(e);
      expect(delikler.length % 2).toBe(0);
      expect(delikler.length).toBeGreaterThanOrEqual(6);
      for (const d of delikler) { // çalışma alanında (200 × 140 sanat pikseli), iğne/makaranın üstünde değil
        expect(d.x).toBeGreaterThan(40); expect(d.x).toBeLessThan(160);
        expect(d.y).toBeGreaterThan(6); expect(d.y).toBeLessThan(120);
      }
      const yerler = new Set(delikler.map((d) => `${d.x},${d.y}`));
      expect(yerler.size).toBe(delikler.length);
      // tıklama kutuları (40 × 44 px = 10 × 11 sanat pikseli) çakışmasın
      for (let i = 0; i < delikler.length; i++) for (let j = i + 1; j < delikler.length; j++) {
        const a = delikler[i]; const b = delikler[j];
        expect(Math.abs(a.x - b.x) >= 10 || Math.abs(a.y - b.y) >= 11, `${e.id} ${i}-${j}`).toBe(true);
      }
    }
  });

  it('her eşyanın Tezgâh küçük resmi, Teslim çizimi ve Dikiş zemini var', () => {
    for (const e of ESYALAR) {
      expect(typeof CIZIMLER[e.cizim].kucuk).toBe('function');
      expect(typeof CIZIMLER[e.cizim].teslim).toBe('function');
      expect(typeof CIZIMLER[e.cizim].dikisZemini).toBe('function');
    }
    for (const id of Object.keys(RUNLU)) if (bul(id)) expect(typeof CIZIMLER[bul(id).cizim].run?.zemin).toBe('function');
  });
});

describe('eşyaların kendi yırtığı', () => {
  it('malzeme kesesi: dibin ortasındaki deliğin iki yanında kavisli 3’er delik', () => {
    const { delikler } = esyaDikisi(bul('malzeme-kesesi'));
    expect(delikler).toHaveLength(6);
    const sol = delikler.filter((_, i) => i % 2 === 0);
    const sag = delikler.filter((_, i) => i % 2 === 1);
    expect(sol.every((d) => d.x < 100) && sag.every((d) => d.x > 100)).toBe(true);
    expect(sol[1].x).toBeLessThan(sol[0].x); // kavis: ortadaki delik dışa doğru
    expect(sag[1].x).toBeGreaterThan(sag[0].x);
    expect(Math.min(...delikler.map((d) => d.y))).toBeGreaterThan(80); // dipte
  });
});

it('el çantası: kopan sap sağda; sap ucu (üst sıra) ile çanta kulağı (alt sıra) kaydırmalı, yatay 3’er delik', () => {
  const { delikler, sira } = esyaDikisi(bul('el-cantasi'));
  expect(delikler).toHaveLength(6);
  const ust = delikler.filter((_, i) => i % 2 === 0);
  const alt = delikler.filter((_, i) => i % 2 === 1);
  expect(new Set(ust.map((d) => d.y)).size).toBe(1); // yatay sıra
  expect(alt[0].y).toBeGreaterThan(ust[0].y);
  expect(ust.every((d) => d.x > 100)).toBe(true); // sağ bağlantı
  expect(sira).toBe('sap, kulak, sap…');
});

it('büyülü çizme: kopan kanat topuğun solunda; kanat yanı çapraz açılır, topuk yanı dik, 4’er delik', () => {
  const { delikler, sira } = esyaDikisi(bul('buyulu-cizme'));
  expect(delikler).toHaveLength(8);
  const kanat = delikler.filter((_, i) => i % 2 === 0);
  const topuk = delikler.filter((_, i) => i % 2 === 1);
  expect(new Set(topuk.map((d) => d.x)).size).toBe(1);
  expect(kanat.every((d, i) => i === 0 || d.x < kanat[i - 1].x)).toBe(true); // aşağı indikçe sola açılır
  expect(Math.max(...topuk.map((d) => d.x))).toBeLessThan(100); // topuk sol yanda (çizme sağa bakar)
  expect(sira).toBe('kanat, topuk, kanat…');
});

it('görünmezlik peçesi: deliğin üstü ve altı sırayla (yatay 4’er delik), soluk iplik', () => {
  const { delikler, sira } = esyaDikisi(bul('gorunmezlik-pecesi'));
  expect(delikler).toHaveLength(8);
  const ust = delikler.filter((_, i) => i % 2 === 0);
  const alt = delikler.filter((_, i) => i % 2 === 1);
  ust.forEach((d, i) => { expect(alt[i].x).toBe(d.x); expect(alt[i].y - d.y).toBeGreaterThanOrEqual(11); });
  expect(sira).toBe('üst, alt, üst…');
  expect(CIZIMLER['gorunmezlik-pecesi'].dikisRenk.iplik).toBe('#f0f8ff'); // görünmez iplik: neredeyse beyaz, soluk
});

it('yay: kopan kirişin iki ucu üst üste; delikler iki uç boyunca (üst uç solda, alt uç sağda), 4’er', () => {
  const { delikler, sira } = esyaDikisi(bul('yay'));
  expect(delikler).toHaveLength(8);
  const ust = delikler.filter((_, i) => i % 2 === 0);
  const alt = delikler.filter((_, i) => i % 2 === 1);
  ust.forEach((d, i) => expect(alt[i].x).toBeGreaterThan(d.x));
  expect(ust.at(-1).x).toBeLessThan(ust[0].x); // uçlar kiriş boyunca hafif eğik
  expect(alt.at(-1).x).toBeLessThan(alt[0].x);
  expect(sira).toBe('üst uç, alt uç, üst uç…');
});

it('kara kitap: kapak köşeden çapraz yırtık (iki yan çapraz sırada, 5’er); kilit mührü Thurisaz rünü', () => {
  const e = bul('kara-kitap');
  const { delikler } = esyaDikisi(e);
  expect(delikler).toHaveLength(10);
  for (let i = 2; i < delikler.length; i++) { // her iki yan da sağa-aşağı ilerler
    expect(delikler[i].x).toBeGreaterThan(delikler[i - 2].x);
    expect(delikler[i].y).toBeGreaterThan(delikler[i - 2].y);
  }
  // Thurisaz (Elder Futhark 3, diken/kapı: koruma): dik çizgi + ortadan sağa üçgen çıkıntı, tek çizgide
  expect(e.runler).toEqual([expect.objectContaining({
    ad: 'Mühür', cizgiler: [[[0, -1], [0, 1]], [[0, -0.5], [0.55, 0], [0, 0.5]]],
  })]);
  for (const p of runParcalari(esyaRunleri(e))) expect(Math.hypot(p.x - TILSIM_MERKEZ.x, p.y - TILSIM_MERKEZ.y)).toBeLessThan(TILSIM_YARICAP);
});

it('konuşan bebek: sökük kol sağ omuzda, kavisli 4’er delik; ses rünü Ansuz', () => {
  const e = bul('konusan-bebek');
  const { delikler, sira } = esyaDikisi(e);
  expect(delikler).toHaveLength(8);
  const govde = delikler.filter((_, i) => i % 2 === 0);
  const kol = delikler.filter((_, i) => i % 2 === 1);
  expect(govde[1].x).toBeGreaterThan(govde[0].x); // omuz kavisi dışa doğru
  expect(govde[3].x).toBe(govde[0].x);
  kol.forEach((d, i) => expect(d.x).toBeGreaterThan(govde[i].x));
  expect(sira).toBe('gövde, kol, gövde…');
  // Ansuz (Elder Futhark 4: ağız, söz, ilahi mesaj): dik çizgi + tepeden ve ortadan sağa aşağı iki paralel kol
  expect(e.runler).toHaveLength(1);
  const [run] = e.runler;
  expect(run.ad).toBe('Ses');
  const [govdeC, kol1, kol2] = run.cizgiler;
  expect(govdeC[0][0]).toBe(govdeC[1][0]); // dik
  const egim = (c) => (c[1][1] - c[0][1]) / (c[1][0] - c[0][0]);
  expect(egim(kol1)).toBeCloseTo(egim(kol2)); // paralel
  expect(egim(kol1)).toBeGreaterThan(0); // sağa aşağı
  for (const p of runParcalari(esyaRunleri(e))) expect(Math.hypot(p.x - TILSIM_MERKEZ.x, p.y - TILSIM_MERKEZ.y)).toBeLessThan(TILSIM_YARICAP);
});

describe('eşyaya göre dikiş kuralı', () => {
  it('delik sayısı eşyadan: son deliğe varınca biter (pelerinin 10’u değil)', () => {
    const kese = esyaDikisi(bul('buyu-kitabi'));
    const n = kese.delikler.length;
    expect(n).not.toBe(10);
    let d = { iplik: true, dikilenler: [] };
    for (let i = 0; i < n; i++) d = dik(d, i, kese).dikis;
    expect(d.dikilenler).toHaveLength(n);
    expect(dikisBittiMi(d, kese)).toBe(true);
    expect(dikisBittiMi({ iplik: true, dikilenler: [0, 1] }, kese)).toBe(false);
  });
  it('yeni eşyada iletiler "sol üst" / "aşağı" demez (yırtık her yönde)', () => {
    const yay = esyaDikisi(bul('buyu-kitabi'));
    expect(dik({ iplik: true, dikilenler: [] }, 1, yay).ileti).toBe('Dikişe parlayan ilk delikten başla');
    expect(dik({ iplik: true, dikilenler: [0] }, 2, yay).ileti).toBe('Dikiş karşı tarafa, sıradaki deliğe geçmeli');
  });
  it('pelerinde (eşya dikişi yok) eski kural aynen', () => {
    expect(esyaDikisi({ id: 'buyulu-pelerin' }).delikler).toHaveLength(10);
    expect(dik({ iplik: true, dikilenler: [] }, 1).ileti).toBe('Dikişe sol üstteki ilk delikten başla');
  });
  it('gevşek dikiş her eşyada kendi cümlesiyle söylenir', () => {
    const sozler = ESYALAR.map((e) => musteriTepkisi([{ tur: 'gevsek' }], e).sozler.at(-1));
    expect(new Set(sozler).size).toBe(ESYALAR.length);
  });
});

describe('kısayollar ve rünler', () => {
  it('Dikiş kısayolu: iplik yok, dikiş yok', () => {
    for (const e of ESYALAR) {
      const [anahtar] = Object.keys(e.kisayollar);
      expect(hazirDurum(anahtar, e).dikis).toEqual({ iplik: false, dikilenler: [] });
    }
  });
  it('Rün kısayolu: eşyanın bütün delikleri dikilmiş (kendi sayısıyla), rün sönük', () => {
    for (const [id, [, runAnahtari]] of Object.entries(RUNLU)) {
      const e = bul(id);
      if (!e) continue;
      const d = hazirDurum(runAnahtari, e);
      expect(d.dikis.dikilenler).toEqual(esyaDikisi(e).delikler.map((_, i) => i));
      expect(d.run.dolanlar).toEqual([]);
    }
  });
});
