import { describe, test, expect } from 'vitest';
import {
  catlakParcalari, PARCA_ARALIGI, onarilacaklar, ISI, ALEV_YARICAP,
  isiGuncelle, isiBolgesi, alevUygula, parcaHedefteMi, kapandiMi, onarBittiMi, ilerlemeSatirlari,
} from '../src/aletler/onar/onarKurallari.js';
import { catlakCizgileri } from '../src/aletler/incele/catlakSekli.js';
import { buyumusKusurlar } from '../src/aletler/sabitle/sabitleKurallari.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const KURE = KRISTAL_KURE.kure;
const kusur = (id) => KRISTAL_KURE.kusurlar.find((k) => k.id === id);
const BUYUK = kusur('buyuk-catlak');
const uzaklik = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

describe('catlakParcalari', () => {
  test('onarılacaklar büyük çatlak ve dal çatlak', () => {
    expect(onarilacaklar(KRISTAL_KURE.kusurlar).map((k) => k.id)).toEqual(['buyuk-catlak', 'dal-catlak']);
  });

  test('büyük çatlak en az 7 parçaya bölünür, ilki kusurun kendi yeri', () => {
    const p = catlakParcalari(BUYUK, KURE);
    expect(p.length).toBeGreaterThanOrEqual(7);
    expect(p[0]).toEqual({ boylam: BUYUK.boylam, enlem: BUYUK.enlem });
  });

  test('her parça, kendinden önceki bir parçaya en çok PARCA_ARALIGI + 1 px uzakta (tam öndeyken)', () => {
    const aci = -BUYUK.boylam;
    const ekran = catlakParcalari(BUYUK, KURE).map((p) => kusurKonumu(p, aci, KURE));
    for (let i = 1; i < ekran.length; i++) {
      const enYakin = Math.min(...ekran.slice(0, i).map((q) => uzaklik(q, ekran[i])));
      expect(enYakin).toBeLessThanOrEqual(PARCA_ARALIGI + 1);
    }
  });

  test('çatlağın her kolunun ucu bir parçadır', () => {
    const aci = 30;
    const ekran = catlakParcalari(BUYUK, KURE).map((p) => kusurKonumu(p, aci, KURE));
    for (const [, uc] of catlakCizgileri(BUYUK, aci, KURE)) {
      expect(Math.min(...ekran.map((q) => uzaklik(q, uc)))).toBeLessThan(0.5);
    }
  });

  test('büyümüş çatlak daha çok parça verir', () => {
    const buyumus = buyumusKusurlar(KRISTAL_KURE.kusurlar, ['catlak-buyudu', 'catlak-buyudu']).find((k) => k.id === 'buyuk-catlak');
    expect(catlakParcalari(buyumus, KURE).length).toBeGreaterThan(catlakParcalari(BUYUK, KURE).length);
  });

  test('ayaktaki (boylamsız) kusurun parçası yok', () => {
    expect(catlakParcalari(kusur('kilcal-catlak'), KURE)).toEqual([]);
  });
});

describe('ısı', () => {
  test('sabitler', () => {
    expect(ISI).toEqual({ erime: 0.4, asiri: 0.7, isinma: 0.35, soguma: 0.25 });
    expect(ALEV_YARICAP).toBe(20);
  });

  test('isiGuncelle: camdayken ısınır, değilken soğur, 0–1 arasında kalır', () => {
    expect(isiGuncelle(0, true, 1)).toBeCloseTo(0.35);
    expect(isiGuncelle(0.5, false, 1)).toBeCloseTo(0.25);
    expect(isiGuncelle(0.9, true, 1)).toBe(1);
    expect(isiGuncelle(0.1, false, 1)).toBe(0);
  });

  test('isiBolgesi sınırları (0,40 ve 0,70 erimeye dahil)', () => {
    expect(isiBolgesi(0.39)).toBe('soguk');
    expect(isiBolgesi(0.4)).toBe('erime');
    expect(isiBolgesi(0.7)).toBe('erime');
    expect(isiBolgesi(0.71)).toBe('asiri');
  });
});

describe('alevUygula', () => {
  const DAL = kusur('dal-catlak');
  const ekranda = (k, aci) => kusurKonumu(k, aci, KURE);
  const temel = (degisiklik) => ({
    eriyenler: {}, kusurlar: KRISTAL_KURE.kusurlar, aci: 0, kure: KURE,
    onceki: null, simdiki: ekranda(BUYUK, 0), isi: 0.5, sikildi: true, parcaTakili: false, ...degisiklik,
  });

  test('ısı turuncuda, kıskaç sıkılı: alevin altındaki büyük çatlak parçası erir', () => {
    const { eriyenler, ileti } = alevUygula(temel());
    expect(eriyenler['buyuk-catlak']).toContain(0);
    expect(ileti).toBeNull();
  });

  test('ısı soğuktayken hiçbir şey erimez, ileti "Biraz daha ısıt"', () => {
    const { eriyenler, ileti } = alevUygula(temel({ isi: 0.3 }));
    expect(eriyenler['buyuk-catlak'] ?? []).toEqual([]);
    expect(ileti).toBe('Biraz daha ısıt');
  });

  test('aşırı ısıda da erimez (sahne aşırı ısıyı ayrıca işler)', () => {
    const { eriyenler } = alevUygula(temel({ isi: 0.8 }));
    expect(eriyenler['buyuk-catlak'] ?? []).toEqual([]);
  });

  test('kıskaç gevşekken hiçbir şey erimez, ileti "Önce kıskacı sık"', () => {
    const { eriyenler, ileti } = alevUygula(temel({ sikildi: false }));
    expect(eriyenler['buyuk-catlak'] ?? []).toEqual([]);
    expect(ileti).toBe('Önce kıskacı sık');
  });

  test('alev kürenin dışındaysa ileti yok', () => {
    const { ileti } = alevUygula(temel({ isi: 0.1, simdiki: { x: 5, y: 5 } }));
    expect(ileti).toBeNull();
  });

  test('hızlı hareket: alev çatlağın iki yanına atlasa da aradaki merkez parçası erir', () => {
    const m = ekranda(BUYUK, 0);
    const { eriyenler } = alevUygula(temel({ onceki: { x: m.x - 60, y: m.y }, simdiki: { x: m.x + 60, y: m.y } }));
    expect(eriyenler['buyuk-catlak']).toContain(0);
  });

  test('arkadaki parça, alev izdüşümünde olsa da erimez', () => {
    // açı 0'da dal çatlak (160°) arkada
    const { eriyenler, ileti } = alevUygula(temel({ simdiki: ekranda(DAL, 0), parcaTakili: true }));
    expect(eriyenler['dal-catlak'] ?? []).toEqual([]);
    expect(ileti).toBeNull();
  });

  test('dal çatlak önde ama parça takılı değil: erimez, ileti parçayı söyler', () => {
    const { eriyenler, ileti } = alevUygula(temel({ aci: 200, simdiki: ekranda(DAL, 200) }));
    expect(eriyenler['dal-catlak'] ?? []).toEqual([]);
    expect(ileti).toBe('Önce eksik parçayı maşayla tak');
  });

  test('dal çatlak önde ve parça takılı: erir', () => {
    const { eriyenler } = alevUygula(temel({ aci: 200, simdiki: ekranda(DAL, 200), parcaTakili: true }));
    expect(eriyenler['dal-catlak']).toContain(0);
  });

  test('aynı parça iki kez eklenmez, liste sıralı; girdi değişmez', () => {
    const girdi = temel({ eriyenler: { 'buyuk-catlak': [0] } });
    const kopya = JSON.parse(JSON.stringify(girdi.eriyenler));
    const { eriyenler } = alevUygula(girdi);
    expect(eriyenler['buyuk-catlak'].filter((i) => i === 0)).toHaveLength(1);
    expect([...eriyenler['buyuk-catlak']].sort((a, b) => a - b)).toEqual(eriyenler['buyuk-catlak']);
    expect(girdi.eriyenler).toEqual(kopya);
  });

  test('büyü sızıntısı ve ayaktaki çatlak eritilmez', () => {
    const sizinti = kusur('buyu-sizintisi');
    const { eriyenler } = alevUygula(temel({ simdiki: ekranda(sizinti, 0) }));
    expect(eriyenler['buyu-sizintisi']).toBeUndefined();
    expect(eriyenler['kilcal-catlak']).toBeUndefined();
  });
});

describe('parcaHedefteMi', () => {
  const DAL = kusur('dal-catlak');
  test('önde ve yarıçap içinde → true; arkada → false; 1 px dışı → false', () => {
    const on = kusurKonumu(DAL, 200, KURE);
    expect(parcaHedefteMi(on, DAL, 200, KURE)).toBe(true);
    expect(parcaHedefteMi(kusurKonumu(DAL, 0, KURE), DAL, 0, KURE)).toBe(false);
    expect(parcaHedefteMi({ x: on.x + DAL.r + 1, y: on.y }, DAL, 200, KURE)).toBe(false);
  });
});

describe('kapandiMi / onarBittiMi', () => {
  const hepsi = (k) => catlakParcalari(k, KURE).map((_, i) => i);
  const DAL = kusur('dal-catlak');

  test('tüm parçaları eriyen çatlak kapanır, biri eksikse kapanmaz', () => {
    expect(kapandiMi(BUYUK, { 'buyuk-catlak': hepsi(BUYUK) }, KURE)).toBe(true);
    expect(kapandiMi(BUYUK, { 'buyuk-catlak': hepsi(BUYUK).slice(1) }, KURE)).toBe(false);
  });

  test('iki çatlak da kapanınca biter', () => {
    const kusurlar = KRISTAL_KURE.kusurlar;
    expect(onarBittiMi({ kusurlar, kure: KURE, eriyenler: { 'buyuk-catlak': hepsi(BUYUK), 'dal-catlak': hepsi(DAL) } })).toBe(true);
    expect(onarBittiMi({ kusurlar, kure: KURE, eriyenler: { 'buyuk-catlak': hepsi(BUYUK) } })).toBe(false);
  });

  test('büyümüş çatlakta eski parça sayısı kadar eritmek bitirmez', () => {
    const kusurlar = buyumusKusurlar(KRISTAL_KURE.kusurlar, ['catlak-buyudu']);
    expect(onarBittiMi({ kusurlar, kure: KURE, eriyenler: { 'buyuk-catlak': hepsi(BUYUK), 'dal-catlak': hepsi(DAL) } })).toBe(false);
  });
});

describe('ilerlemeSatirlari', () => {
  const DAL = kusur('dal-catlak');
  const hepsi = (k) => catlakParcalari(k, KURE).map((_, i) => i);
  const satirlar = (eriyenler, parcaTakili = false) =>
    ilerlemeSatirlari({ kusurlar: KRISTAL_KURE.kusurlar, eriyenler, parcaTakili, kure: KURE });

  test('başlangıç', () => {
    expect(satirlar({})).toEqual(['○ Büyük çatlak', '○ Dal çatlak: eksik parça', '○ Büyü sızıntısı (Parlat adımında)']);
  });
  test('eriyor / parça takıldı', () => {
    expect(satirlar({ 'buyuk-catlak': [0] }, true).slice(0, 2)).toEqual(['… Büyük çatlak eriyor', '… Dal çatlak: parça takıldı']);
    expect(satirlar({ 'dal-catlak': [0] }, true)[1]).toBe('… Dal çatlak eriyor');
  });
  test('kapandı', () => {
    expect(satirlar({ 'buyuk-catlak': hepsi(BUYUK), 'dal-catlak': hepsi(DAL) }, true).slice(0, 2))
      .toEqual(['✓ Büyük çatlak kapandı', '✓ Dal çatlak kapandı']);
  });
});
