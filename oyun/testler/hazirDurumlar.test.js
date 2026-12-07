import { test, expect } from 'vitest';
import { EKRANLAR, hazirDurum, adrestenEkran, ekranEsyasi } from '../src/durum/hazirDurumlar.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { guvenliMi } from '../src/aletler/sabitle/sabitleKurallari.js';
import { onarBittiMi } from '../src/aletler/onar/onarKurallari.js';
import { parlatBittiMi } from '../src/aletler/parlat/parlatKurallari.js';
import { ayakParcalari, ayakBittiMi } from '../src/aletler/ayak/ayakKurallari.js';

const TUM = KRISTAL_KURE.kusurlar.map((k) => k.id);

test('on dört ekran kısayolu (müşteri galerisi dahil), sahne anahtarlarıyla', () => {
  expect(EKRANLAR).toEqual({ incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Run', doldur: 'Doldur', tas: 'Tas', dikis: 'Dikis', cekic: 'Cekic', migfer: 'Cekic', kolye: 'Sil', musteriler: 'Galeri' });
});

test('İncele: yeni oyun gibi, yalnızca eşya tezgâhta alınmış', () => {
  expect(hazirDurum('incele', KRISTAL_KURE)).toEqual({
    ...yeniOyunDurumu(KRISTAL_KURE, { pencere: ['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'], raf: [], musteriler: { 'kristal-kure': { tip: 'insan-cadi', varyant: 0 }, 'koruyucu-tilsim': { tip: 'insan-cadi', varyant: 0 }, 'iksir-sisesi': { tip: 'insan-cadi', varyant: 0 }, 'buyulu-yuzuk': { tip: 'insan-cadi', varyant: 0 }, 'buyulu-pelerin': { tip: 'insan-cadi', varyant: 0 }, 'buyulu-kalkan': { tip: 'insan-cadi', varyant: 0 } } }), gelen: { alindi: true, basladi: false, hazir: false, sonSahne: null },
  });
});

test('Sabitle: dört kusur bulunmuş, kıskaç açık', () => {
  const d = hazirDurum('sabitle', KRISTAL_KURE);
  expect(d.bulunanlar).toEqual(TUM);
  expect(d.sabitle.sikildi).toBe(false);
  expect(d.hasarlar).toEqual([]);
});

test('Onar: Sabitle bitmiş (güvenli açı, pedler, sıkılı), onarım başlamamış', () => {
  const d = hazirDurum('onar', KRISTAL_KURE);
  expect(d.bulunanlar).toEqual(TUM);
  expect(d.sabitle.pedler).toBe(true);
  expect(d.sabitle.sikildi).toBe(true);
  expect(guvenliMi(KRISTAL_KURE.kusurlar, d.sabitle.aci)).toBe(true);
  expect(d.onar.eriyenler).toEqual({});
});

test('Parlat: Onar bitmiş (çatlaklar kapalı, parça takılı), parlatma başlamamış', () => {
  const d = hazirDurum('parlat', KRISTAL_KURE);
  expect(onarBittiMi({ kusurlar: KRISTAL_KURE.kusurlar, eriyenler: d.onar.eriyenler, kure: KRISTAL_KURE.kure })).toBe(true);
  expect(d.onar.parcaTakili).toBe(true);
  expect(d.parlat).toEqual(yeniOyunDurumu(KRISTAL_KURE).parlat);
  expect(d.hasarlar).toEqual([]);
});

test('Ayak: Parlat bitmiş (pırıl pırıl, mühürlü, toz yok), ayak onarımı başlamamış, hasar yok', () => {
  const d = hazirDurum('ayak', KRISTAL_KURE);
  expect(parlatBittiMi(d.parlat)).toBe(true);
  expect(onarBittiMi({ kusurlar: KRISTAL_KURE.kusurlar, eriyenler: d.onar.eriyenler, kure: KRISTAL_KURE.kure })).toBe(true);
  expect(d.ayak).toEqual({ dolanlar: [] });
  expect(d.hasarlar).toEqual([]);
});

test('Teslim: Ayak da bitmiş (bütün parçalar dolu), hasar yok', () => {
  const d = hazirDurum('teslim', KRISTAL_KURE);
  const kilcal = KRISTAL_KURE.kusurlar.find((k) => k.id === 'kilcal-catlak');
  expect(ayakBittiMi(d.ayak.dolanlar, ayakParcalari(kilcal, KRISTAL_KURE.kure))).toBe(true);
  expect(parlatBittiMi(d.parlat)).toBe(true);
  expect(d.hasarlar).toEqual([]);
});

test('adresten ekran: ?ekran= ya da #ekran=, büyük/küçük harf fark etmez; bilinmeyen → null', () => {
  expect(adrestenEkran('?ekran=parlat', '')).toBe('parlat');
  expect(adrestenEkran('', '#ekran=Onar')).toBe('onar');
  expect(adrestenEkran('?x=1&ekran=SABITLE', '')).toBe('sabitle');
  expect(adrestenEkran('?ekran=ayak', '')).toBe('ayak');
  expect(adrestenEkran('#ekran=teslim', '')).toBe('teslim');
  expect(adrestenEkran('?ekran=yok', '')).toBe(null);
  expect(adrestenEkran('', '')).toBe(null);
});

test('Rün kısayolu: koruyucu tılsım alınmış, hiçbir rün yanmamış; diğer kısayollar kristal küreyle', async () => {
  const { KORUYUCU_TILSIM } = await import('../src/veri/esyalar.js');
  const { ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  expect(EKRANLAR.run).toBe('Run');
  expect(ekranEsyasi('run')).toBe(KORUYUCU_TILSIM);
  expect(ekranEsyasi('teslim')).toBe(KRISTAL_KURE);
  const d = hazirDurum('run', ekranEsyasi('run'));
  expect(d.esya).toBe(KORUYUCU_TILSIM);
  expect(d.gelen.alindi).toBe(true);
  expect(d.run).toEqual({ dolanlar: [] });
  expect(adrestenEkran('?ekran=run', '')).toBe('run');
});

test('yeni oyun durumunda run alanı; runGuncelle yeni nesne döner', async () => {
  const { runGuncelle } = await import('../src/durum/oyunDurumu.js');
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(d.run).toEqual({ dolanlar: [] });
  const d2 = runGuncelle(d, { dolanlar: [0, 1] });
  expect(d2.run.dolanlar).toEqual([0, 1]);
  expect(d.run.dolanlar).toEqual([]);
});

test('Doldur kısayolu iksir şişesiyle: İncele, Sabitle, Onar bitmiş; doldurma başlamamış', async () => {
  const { IKSIR_SISESI } = await import('../src/veri/esyalar.js');
  const { onarBittiMi } = await import('../src/aletler/onar/onarKurallari.js');
  expect(ekranEsyasi('doldur')).toBe(IKSIR_SISESI);
  const d = hazirDurum('doldur', IKSIR_SISESI);
  expect(d.bulunanlar).toEqual(['boyun-catlak', 'arka-catlak']);
  expect(d.sabitle.sikildi).toBe(true);
  expect(onarBittiMi({ kusurlar: IKSIR_SISESI.kusurlar, eriyenler: d.onar.eriyenler, kure: IKSIR_SISESI.kure })).toBe(true);
  expect(d.doldur).toEqual({ seviye: 0.5, huni: false });
  expect(d.dukkan.pencere).toEqual(['kristal-kure', 'koruyucu-tilsim', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan']);
});

test('Teslim kısayolu kristal küreyle hâlâ her adımı bitmiş sayar', () => {
  const d = hazirDurum('teslim', KRISTAL_KURE);
  expect(d.ayak.dolanlar.length).toBeGreaterThan(0);
  expect(d.parlat.muhur).toBe(1);
});

test('kısayol dükkânında müşteriler İnsan · Cadı', async () => {
  const { hazirDurum, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  const d = hazirDurum('teslim', ekranEsyasi('teslim'));
  expect(d.dukkan.musteriler['kristal-kure']).toEqual({ tip: 'insan-cadi', varyant: 0 });
});
