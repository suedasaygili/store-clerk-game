import { test, expect } from 'vitest';
import { EKRANLAR, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { guvenliMi } from '../src/aletler/sabitle/sabitleKurallari.js';
import { onarBittiMi } from '../src/aletler/onar/onarKurallari.js';
import { parlatBittiMi } from '../src/aletler/parlat/parlatKurallari.js';
import { ayakParcalari, ayakBittiMi } from '../src/aletler/ayak/ayakKurallari.js';

const TUM = KRISTAL_KURE.kusurlar.map((k) => k.id);

test('altı ekran kısayolu, sahne anahtarlarıyla', () => {
  expect(EKRANLAR).toEqual({ incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim' });
});

test('İncele: yeni oyun gibi, yalnızca eşya tezgâhta alınmış', () => {
  expect(hazirDurum('incele', KRISTAL_KURE)).toEqual({ ...yeniOyunDurumu(KRISTAL_KURE), gelen: { alindi: true } });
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
