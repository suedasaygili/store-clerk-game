import { test, expect } from 'vitest';
import { yeniOyunDurumu, adimaGec, sabitleGuncelle, hasarEkle, onarGuncelle, parlatGuncelle, ayakGuncelle, gelenGuncelle } from '../src/durum/oyunDurumu.js';
import { yeniParlat, PARLAT } from '../src/aletler/parlat/parlatKurallari.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';

test('yeni oyun İncele adımında, bulgu ve hasar olmadan, kıskaç açık başlar', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(d).toEqual({
    esya: KRISTAL_KURE, dukkan: { pencere: [], raf: [] }, bakis: 'pencere', adim: 2, gelen: { alindi: false, basladi: false, hazir: false, sonSahne: null }, bulunanlar: [],
    sabitle: { aci: 95, pedler: false, sikildi: false },
    onar: { eriyenler: {}, parcaTakili: false },
    parlat: yeniParlat(),
    ayak: { dolanlar: [] },
    run: { dolanlar: [] },
    doldur: { seviye: 1, huni: false },
    tas: { yuvada: false, kapali: [] },
    dikis: { iplik: false, dikilenler: [] },
    cekic: { duzelenler: [] },
    sil: { asinma: [] },
    isik: { fenerde: [], agda: null },
    halka: { acilar: [130, -100], kilitli: [] },
    bile: { yol: 0, bilenen: 0, cizildi: false },
    hasarlar: [],
  });
});

test('sabitleGuncelle yalnız verilen alanı değiştirir, diğerlerini korur', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  const sonra = sabitleGuncelle(d, { pedler: true });
  expect(sonra.sabitle).toEqual({ aci: 95, pedler: true, sikildi: false });
  expect(sonra.bulunanlar).toBe(d.bulunanlar);
});

test('sabitleGuncelle eski durumu değiştirmez', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  sabitleGuncelle(d, { aci: 180, sikildi: true });
  expect(d.sabitle).toEqual({ aci: 95, pedler: false, sikildi: false });
});

test('hasarEkle aynı hasarı tekrar ekleyebilir ve eski durumu değiştirmez', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  const sonra = hasarEkle(hasarEkle(d, 'catlak-buyudu'), 'catlak-buyudu');
  expect(sonra.hasarlar).toEqual(['catlak-buyudu', 'catlak-buyudu']);
  expect(d.hasarlar).toEqual([]);
});

test('adım değişince sabitle bilgisi ve hasarlar korunur', () => {
  const d = hasarEkle(sabitleGuncelle(yeniOyunDurumu(KRISTAL_KURE), { aci: 180, pedler: true }), 'catlak-buyudu');
  const sonra = adimaGec(d, 4);
  expect(sonra.sabitle).toEqual({ aci: 180, pedler: true, sikildi: false });
  expect(sonra.hasarlar).toEqual(['catlak-buyudu']);
});

test('adım değişince bulunanlar korunur', () => {
  const d = { ...yeniOyunDurumu(KRISTAL_KURE), bulunanlar: ['buyuk-catlak'] };
  const sonra = adimaGec(d, 3);
  expect(sonra.adim).toBe(3);
  expect(sonra.bulunanlar).toEqual(['buyuk-catlak']);
});

test('adimaGec eski durumu değiştirmez', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  adimaGec(d, 3);
  expect(d.adim).toBe(2);
});

test('kristal kürenin tasarımdaki 4 kusuru var, sırası ve kimlikleri doğru', () => {
  expect(KRISTAL_KURE.ad).toBe('Kristal küre');
  expect(KRISTAL_KURE.kusurlar.map((k) => k.id)).toEqual(['buyuk-catlak', 'dal-catlak', 'buyu-sizintisi', 'kilcal-catlak']);
});

test('küre çalışma alanının (800×560) içinde', () => {
  const { x, y, r } = KRISTAL_KURE.kure;
  expect(x - r).toBeGreaterThanOrEqual(0);
  expect(y - r).toBeGreaterThanOrEqual(0);
  expect(x + r).toBeLessThanOrEqual(800);
  expect(y + r).toBeLessThanOrEqual(560);
});

test('sabit kusurlar çalışma alanının içinde', () => {
  for (const k of KRISTAL_KURE.kusurlar.filter((k) => k.boylam === undefined)) {
    expect(k.x - k.r).toBeGreaterThanOrEqual(0);
    expect(k.y - k.r).toBeGreaterThanOrEqual(0);
    expect(k.x + k.r).toBeLessThanOrEqual(800);
    expect(k.y + k.r).toBeLessThanOrEqual(560);
  }
});

test('en az bir kusur kürenin arkasında: çevirmeden görünmez', () => {
  const arkadakiler = KRISTAL_KURE.kusurlar.filter((k) => !kusurKonumu(k, 0, KRISTAL_KURE.kure).gorunur);
  expect(arkadakiler.map((k) => k.id)).toEqual(['dal-catlak']);
});

test('her kusur bir açıda görünür olur (bulunamayan kusur yok)', () => {
  for (const k of KRISTAL_KURE.kusurlar) {
    const birAcidaGorunur = Array.from({ length: 36 }, (_, i) => i * 10)
      .some((aci) => kusurKonumu(k, aci, KRISTAL_KURE.kure).gorunur);
    expect(birAcidaGorunur, k.id).toBe(true);
  }
});

test('onarGuncelle yalnız verilen alanı değiştirir, eski durumu değiştirmez', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  const sonra = onarGuncelle(d, { parcaTakili: true });
  expect(sonra.onar).toEqual({ eriyenler: {}, parcaTakili: true });
  expect(d.onar.parcaTakili).toBe(false);
  expect(sonra.sabitle).toBe(d.sabitle);
});

test('yeni oyunda parlat: 72 bölge berraklık 0,20, mühür 0', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(d.parlat.muhur).toBe(0);
  expect(Object.keys(d.parlat.berraklik).length).toBe(72);
  expect(Object.values(d.parlat.berraklik).every((v) => v === PARLAT.baslangic)).toBe(true);
});

test('parlatGuncelle yalnız verilen alanı değiştirir, eski durumu bozmaz', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  const yeni = parlatGuncelle(d, { muhur: 0.5 });
  expect(yeni.parlat.muhur).toBe(0.5);
  expect(yeni.parlat.berraklik).toEqual(d.parlat.berraklik);
  expect(yeni.parlat.toz).toEqual(d.parlat.toz);
  expect(d.parlat.muhur).toBe(0);
  expect(yeni.onar).toBe(d.onar);
});

test('adım değişince parlat ilerlemesi korunur', () => {
  const d = parlatGuncelle(yeniOyunDurumu(KRISTAL_KURE), { muhur: 0.7 });
  expect(adimaGec(adimaGec(d, 4), 5).parlat.muhur).toBe(0.7);
});

test('ayakGuncelle yalnız verilen alanı değiştirir, eski durumu bozmaz; adım değişince korunur', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  const yeni = ayakGuncelle(d, { dolanlar: [0, 2] });
  expect(yeni.ayak.dolanlar).toEqual([0, 2]);
  expect(d.ayak.dolanlar).toEqual([]);
  expect(adimaGec(yeni, 6).ayak.dolanlar).toEqual([0, 2]);
});

test('gelenGuncelle: eşya alındı, eski durum bozulmaz', () => {
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(gelenGuncelle(d, { alindi: true }).gelen.alindi).toBe(true);
  expect(d.gelen.alindi).toBe(false);
});
