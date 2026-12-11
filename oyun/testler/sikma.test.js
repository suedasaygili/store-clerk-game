import { test, expect } from 'vitest';
import { sikmayiUygula, KAYMA, SIKMA_ILETILERI } from '../src/aletler/sabitle/sikma.js';
import { yeniOyunDurumu, sabitleGuncelle, hasarEkle } from '../src/durum/oyunDurumu.js';
import { buyumusKusurlar } from '../src/aletler/sabitle/sabitleKurallari.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const durum = (aci = 95) => sabitleGuncelle(yeniOyunDurumu(KRISTAL_KURE), { aci, pedler: true });

test('sabitler ve iletiler', () => {
  expect(KAYMA).toBe(40);
  expect(SIKMA_ILETILERI).toEqual({
    dogru: 'Sağlam tutuyor', gevsek: 'Gevşek kaldı, küre kaydı', fazla: 'Fazla sıktın, çatlak büyüdü',
  });
});

test('güç 0: hiçbir şey olmaz', () => {
  const d = durum();
  const s = sikmayiUygula(d, 0);
  expect(s.sonuc).toBeNull();
  expect(s.durum).toBe(d);
});

test('doğru: küre sıkılır', () => {
  const s = sikmayiUygula(durum(), 0.5);
  expect(s.sonuc).toBe('dogru');
  expect(s.durum.sabitle.sikildi).toBe(true);
});

test('gevşek: küre 40° kayar, 350 + 40 = 30', () => {
  const s = sikmayiUygula(durum(350), 0.2);
  expect(s.sonuc).toBe('gevsek');
  expect(s.durum.sabitle.aci).toBe(30);
  expect(s.durum.sabitle.sikildi).toBe(false);
});

test('fazla: çatlak büyüdü hasarı eklenir, eski durum değişmez', () => {
  const d = durum();
  const s = sikmayiUygula(d, 0.9);
  expect(s.sonuc).toBe('fazla');
  expect(s.durum.hasarlar).toEqual(['catlak-buyudu']);
  expect(d.hasarlar).toEqual([]);
});

test('aşırı ısı izi (nesne) çatlağın büyümesini değiştirmez', () => {
  const d = hasarEkle(hasarEkle(durum(), 'catlak-buyudu'), { tur: 'asiri-isi', boylam: 10, enlem: 5 });
  const buyuk = buyumusKusurlar(KRISTAL_KURE.kusurlar, d.hasarlar).find((k) => k.id === 'buyuk-catlak');
  expect(buyuk.r).toBe(50);
});
