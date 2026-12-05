import { test, expect } from 'vitest';
import { EKRANLAR, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';
import { guvenliMi } from '../src/aletler/sabitle/sabitleKurallari.js';
import { onarBittiMi } from '../src/aletler/onar/onarKurallari.js';

const TUM = KRISTAL_KURE.kusurlar.map((k) => k.id);

test('dört ekran kısayolu, sahne anahtarlarıyla', () => {
  expect(EKRANLAR).toEqual({ incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat' });
});

test('İncele: yeni oyun gibi', () => {
  expect(hazirDurum('incele', KRISTAL_KURE)).toEqual(yeniOyunDurumu(KRISTAL_KURE));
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

test('adresten ekran: ?ekran= ya da #ekran=, büyük/küçük harf fark etmez; bilinmeyen → null', () => {
  expect(adrestenEkran('?ekran=parlat', '')).toBe('parlat');
  expect(adrestenEkran('', '#ekran=Onar')).toBe('onar');
  expect(adrestenEkran('?x=1&ekran=SABITLE', '')).toBe('sabitle');
  expect(adrestenEkran('?ekran=teslim', '')).toBe(null);
  expect(adrestenEkran('', '')).toBe(null);
});
