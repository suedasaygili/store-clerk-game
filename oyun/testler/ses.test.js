// Ses ve müzik (Oturum 34): saf kurallar. Sesin kendisi Web Audio ile kodla üretilir; burada tarifler ve ayar sınanır.
import { describe, it, expect } from 'vitest';
import {
  SES_ANAHTARI, sesAyariniOku, sesAyariniYaz, sesiCevir, SESLER, sesTarifi, calinsinMi,
  notaFrekansi, MUZIK, muzikNotalari, sikkeArttiMi, SUREKLI_SESLER, hasarSesi, yeniHasarSesleri,
} from '../src/ses/sesKurallari.js';

const sahteDepo = (ilk = {}) => {
  const v = { ...ilk };
  return { getItem: (k) => (k in v ? v[k] : null), setItem: (k, d) => { v[k] = String(d); }, v };
};

describe('ses ayarı (aç/kapa)', () => {
  it('ilk açılışta ses açıktır', () => {
    expect(sesAyariniOku(sahteDepo())).toEqual({ acik: true });
  });
  it('kapatılan ses yeniden açılışta kapalı kalır', () => {
    const depo = sahteDepo();
    sesAyariniYaz(depo, sesiCevir(sesAyariniOku(depo)));
    expect(sesAyariniOku(depo)).toEqual({ acik: false });
    expect(depo.v[SES_ANAHTARI]).toBeTruthy();
  });
  it('bozuk kayıt ya da depo yoksa varsayılan (açık)', () => {
    expect(sesAyariniOku(sahteDepo({ [SES_ANAHTARI]: '{bozuk' }))).toEqual({ acik: true });
    expect(sesAyariniOku(null)).toEqual({ acik: true });
    expect(() => sesAyariniYaz(null, { acik: false })).not.toThrow();
  });
  it('sesiCevir yeni nesne döner, eskisini değiştirmez', () => {
    const a = { acik: true };
    expect(sesiCevir(a)).toEqual({ acik: false });
    expect(a.acik).toBe(true);
  });
});

describe('ses tarifleri', () => {
  const adlar = ['tik', 'tamam', 'cekic', 'sikke', 'catlama', 'cizik', 'damla', 'tok'];
  it('istenen sesler tanımlı', () => {
    for (const ad of adlar) expect(SESLER[ad], ad).toBeTruthy();
    for (const ad of ['ovma', 'bileme']) expect(SESLER[ad], ad).toBeUndefined(); // bunlar SUREKLI_SESLER'de
  });
  it.each(adlar)('%s: kısa, kulak tırmalamayan parçalar', (ad) => {
    const parcalar = sesTarifi(ad);
    expect(parcalar.length).toBeGreaterThan(0);
    for (const p of parcalar) {
      expect(['sine', 'triangle', 'square', 'sawtooth', 'gurultu']).toContain(p.tur);
      expect(p.baslangic).toBeGreaterThanOrEqual(0);
      expect(p.baslangic + p.sure).toBeLessThanOrEqual(0.8); // alet sesi kısa
      expect(p.ses).toBeGreaterThan(0);
      expect(p.ses).toBeLessThanOrEqual(0.5);
      if (p.tur !== 'gurultu') {
        expect(p.frekans).toBeGreaterThanOrEqual(40);
        expect(p.frekans).toBeLessThanOrEqual(5000);
      }
    }
  });
  it('bilinmeyen ses boş tarif döner', () => {
    expect(sesTarifi('yok')).toEqual([]);
  });
  it('güçlü çekiç vuruşu hafif vuruştan daha yüksek sesli', () => {
    const top = (g) => sesTarifi('cekic', { guc: g }).reduce((t, p) => t + p.ses, 0);
    expect(top(1)).toBeGreaterThan(top(0.1));
  });
});

describe('sürekli sesler (ovma, bileme)', () => {
  // Sueda 2026-12-15: "beze basılı tutunca taramalı gibi" — kısa patlamalar art arda dizilince makineli tüfek gibi
  // titriyordu. Ovma ve bileme tek, kesintisiz bir hışırtıdır: hareket sürdükçe uzar, durunca yumuşakça söner.
  it.each(['ovma', 'bileme'])('%s sürekli çalar: tutma süresi patlama aralığından uzun', (ad) => {
    const s = SUREKLI_SESLER[ad];
    expect(s).toBeTruthy();
    expect(s.tutma).toBeGreaterThan(0.11); // hareketler arası boşlukta susmaz
    expect(s.sonme).toBeGreaterThanOrEqual(0.08); // kesik değil, yumuşak söner
    expect(s.ses).toBeLessThanOrEqual(0.12);
    expect(s.suzgec).toBeGreaterThan(200);
  });
  it('tek seferlik sesler sürekli değil', () => {
    for (const ad of ['tik', 'tamam', 'cekic', 'sikke']) expect(SUREKLI_SESLER[ad]).toBeUndefined();
  });
});

describe('art arda çalma sınırı', () => {
  it('ovma sürekli sürtünmede her harekette değil, aralıklı çalar', () => {
    expect(calinsinMi('ovma', 1000, undefined)).toBe(true);
    expect(calinsinMi('ovma', 1050, 1000)).toBe(false);
    expect(calinsinMi('ovma', 1200, 1000)).toBe(true);
  });
  it('tek seferlik sesler hızlı art arda da çalar', () => {
    expect(calinsinMi('cekic', 1050, 1000)).toBe(true);
  });
});

describe('sikke sesi ne zaman', () => {
  it('yalnız sikke artınca', () => {
    expect(sikkeArttiMi({ dukkan: { sikke: 5 } }, { dukkan: { sikke: 15 } })).toBe(true);
    expect(sikkeArttiMi({ dukkan: { sikke: 15 } }, { dukkan: { sikke: 15 } })).toBe(false);
    expect(sikkeArttiMi({ dukkan: { sikke: 15 } }, { dukkan: { sikke: 3 } })).toBe(false); // harcama sessiz
    expect(sikkeArttiMi(undefined, { dukkan: { sikke: 3 } })).toBe(false); // oyun açılışı
  });
});

describe('arka plan müziği', () => {
  it('nota frekansları', () => {
    expect(notaFrekansi('A4')).toBeCloseTo(440, 5);
    expect(notaFrekansi('A3')).toBeCloseTo(220, 5);
    expect(notaFrekansi('C4')).toBeCloseTo(261.63, 1);
  });
  it('sakin: yavaş tempo, döngü 4 ölçü', () => {
    expect(MUZIK.tempo).toBeLessThanOrEqual(80);
    expect(MUZIK.olcu * MUZIK.olcuSayisi).toBe(MUZIK.dongu);
  });
  it('döngü notaları döngü içinde biter, sessizce çalar', () => {
    const notalar = muzikNotalari();
    expect(notalar.length).toBeGreaterThan(16);
    for (const n of notalar) {
      expect(n.zaman).toBeGreaterThanOrEqual(0);
      expect(n.zaman + n.sure).toBeLessThanOrEqual(MUZIK.dongu + 0.001);
      expect(n.ses).toBeLessThanOrEqual(0.2);
      expect(n.frekans).toBeGreaterThan(60);
    }
  });
  it('melodi yalnız La minör pentatonik notalardan (yanlış nota çıkmaz)', () => {
    const pentatonik = ['A', 'C', 'D', 'E', 'G'];
    const melodi = muzikNotalari().filter((n) => n.parca === 'melodi');
    expect(melodi.length).toBeGreaterThan(4);
    for (const n of melodi) expect(pentatonik).toContain(n.nota.replace(/\d/, ''));
  });
  it('her seferinde aynı döngü (kayıt gibi, rastgele değil)', () => {
    expect(muzikNotalari()).toEqual(muzikNotalari());
  });
});

describe('kalıcı iz sesleri (Sueda 2026-12-15: "küre çatladığında hafif bir çatlama sesi")', () => {
  it('her hasar türü kendine uyan sesi çalar', () => {
    expect(hasarSesi('catlak-buyudu')).toBe('catlama'); // Sabitle: fazla sıkınca çatlak büyür
    expect(hasarSesi({ tur: 'asiri-isi' })).toBe('catlama'); // Onar: cam fazla ısınıp çatlar
    expect(hasarSesi({ tur: 'cizik' })).toBe('cizik');
    expect(hasarSesi({ tur: 'kasa-cizik' })).toBe('cizik');
    expect(hasarSesi({ tur: 'centik' })).toBe('cizik');
    expect(hasarSesi({ tur: 'tasma' })).toBe('damla');
    for (const tur of ['cekic-izi', 'gocuk', 'egri', 'gevsek', 'bos', 'bilinmeyen']) expect(hasarSesi({ tur })).toBe('tok');
  });
  it('yalnız yeni eklenen hasar ses çıkarır', () => {
    const d = (hasarlar) => ({ hasarlar });
    expect(yeniHasarSesleri(d([]), d(['catlak-buyudu']))).toEqual(['catlama']);
    expect(yeniHasarSesleri(d(['catlak-buyudu']), d(['catlak-buyudu', { tur: 'tasma' }]))).toEqual(['damla']);
    expect(yeniHasarSesleri(d(['catlak-buyudu']), d(['catlak-buyudu']))).toEqual([]);
    expect(yeniHasarSesleri(d(['catlak-buyudu']), d([]))).toEqual([]); // yeni eşya: liste sıfırlanır, ses yok
    expect(yeniHasarSesleri(undefined, d(['catlak-buyudu']))).toEqual([]); // oyun açılışı / kısayol
    expect(yeniHasarSesleri(d(undefined), d(undefined))).toEqual([]);
  });
});
