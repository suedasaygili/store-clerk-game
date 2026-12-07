import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM } from '../src/veri/esyalar.js';
import { musteriTepkisi, teslimSatirlari } from '../src/aletler/teslim/teslimKurallari.js';

test('hasar yoksa müşteri mutlu, tek cümle', () => {
  expect(musteriTepkisi([], KRISTAL_KURE)).toEqual({ ruh: 'mutlu', sozler: ['Vay! Gelecek yine berrak görünüyor. Ellerine sağlık!'] });
});

test('1–2 iz: memnun, her iz türü için bir gözlem', () => {
  const t = musteriTepkisi([{ tur: 'cizik', boylam: 0, enlem: 0 }, { tur: 'cizik', boylam: 30, enlem: 0 }]);
  expect(t).toEqual({ ruh: 'memnun', sozler: ['Güzel olmuş, teşekkürler. Ama…', 'Yüzeyde ince çizikler görüyorum.'] });
});

test('3+ iz: üzgün, gözlemler sabit sırada (çatlak, yanık, çizik)', () => {
  const t = musteriTepkisi([{ tur: 'cizik', boylam: 0, enlem: 0 }, { tur: 'asiri-isi', boylam: 0, enlem: 0 }, 'catlak-buyudu']);
  expect(t.ruh).toBe('uzgun');
  expect(t.sozler).toEqual([
    'Hmm… Berrak ama pek iç açıcı değil.',
    'Çatlak sıkılırken biraz büyümüş.',
    'Camda küçük bir yanık izi var.',
    'Yüzeyde ince çizikler görüyorum.',
  ]);
});

test('teslim satırları: beş adım ✓ ve kalıcı iz sayısı', () => {
  expect(teslimSatirlari(['catlak-buyudu'], KRISTAL_KURE)).toEqual({
    adimlar: ['✓ Kusurlar bulundu', '✓ Çatlaklar kapandı', '✓ Sızıntı mühürlendi', '✓ Küre pırıl pırıl', '✓ Ayak sağlam'],
    izSayisi: 1,
  });
});

test('tılsım: mutlu söz ve teslim satırları eşyanın kendisinden', () => {
  expect(musteriTepkisi([], KORUYUCU_TILSIM)).toEqual({ ruh: 'mutlu', sozler: ['Rünler yine parlıyor! Kendimi şimdiden güvende hissediyorum.'] });
  expect(teslimSatirlari([], KORUYUCU_TILSIM)).toEqual({ adimlar: ['✓ Koruma rünü yandı', '✓ Işık rünü yandı', '✓ Bağ rünü yandı'], izSayisi: 0 });
});

// Müşteri titizliği (2. adım): eşikler müşteriye göre
const iz = (n) => Array.from({ length: n }, (_, i) => ({ tur: 'cizik', boylam: i * 20, enlem: 0 }));
test('titiz müşteri: 1 iz memnun, 2 iz üzgün', () => {
  expect(musteriTepkisi(iz(1), KRISTAL_KURE, 'titiz').ruh).toBe('memnun');
  expect(musteriTepkisi(iz(2), KRISTAL_KURE, 'titiz').ruh).toBe('uzgun');
  expect(musteriTepkisi([], KRISTAL_KURE, 'titiz').ruh).toBe('mutlu');
});
test('rahat müşteri: 2 ize kadar mutlu ve gözlemsiz, 3-4 memnun, 5 üzgün', () => {
  expect(musteriTepkisi(iz(2), KRISTAL_KURE, 'rahat')).toEqual({ ruh: 'mutlu', sozler: [KRISTAL_KURE.mutluSoz] });
  expect(musteriTepkisi(iz(3), KRISTAL_KURE, 'rahat').ruh).toBe('memnun');
  expect(musteriTepkisi(iz(4), KRISTAL_KURE, 'rahat').ruh).toBe('memnun');
  expect(musteriTepkisi(iz(5), KRISTAL_KURE, 'rahat').ruh).toBe('uzgun');
});
test('normal müşteri eski kural: 2 iz memnun, 3 üzgün', () => {
  expect(musteriTepkisi(iz(2), KRISTAL_KURE, 'normal').ruh).toBe('memnun');
  expect(musteriTepkisi(iz(3), KRISTAL_KURE, 'normal').ruh).toBe('uzgun');
});

// Konuşma tonu (3. adım): ana cümleler tondan, gözlemler aynı
test('ton: huysuz memnun, gizemli üzgün, telaşlı mutlu', () => {
  const m = musteriTepkisi([{ tur: 'cizik', boylam: 0, enlem: 0 }], KRISTAL_KURE, 'normal', 'huysuz');
  expect(m).toEqual({ ruh: 'memnun', sozler: ['İdare eder. Ama…', 'Yüzeyde ince çizikler görüyorum.'] });
  expect(musteriTepkisi(iz(3), KRISTAL_KURE, 'normal', 'gizemli').sozler[0]).toBe('Gölgeler bundan hoşlanmadı.');
  expect(musteriTepkisi([], KRISTAL_KURE, 'normal', 'telasli').sozler).toEqual([`Harika, hemen gidiyorum! ${KRISTAL_KURE.mutluSoz}`]);
});

test('ton verilmezse eski cümleler', () => {
  expect(musteriTepkisi(iz(1), KRISTAL_KURE).sozler[0]).toBe('Güzel olmuş, teşekkürler. Ama…');
});

test('sabırsız müşteri: ilk cümle "Nihayet… " ile başlar, ruh değişmez', () => {
  const t = musteriTepkisi(iz(1), KRISTAL_KURE, 'normal', 'huysuz', true);
  expect(t.ruh).toBe('memnun');
  expect(t.sozler).toEqual(['Nihayet… İdare eder. Ama…', 'Yüzeyde ince çizikler görüyorum.']);
  expect(musteriTepkisi([], KRISTAL_KURE, 'normal', 'neseli', false).sozler[0].startsWith('Oleey!')).toBe(true);
});

// Altın sikke (Sueda, 2026-12-07): ödeme teslim kalitesine (müşterinin ruh hâline) göre; hep bir şey kazandırır
test('ödeme ruh hâline göre: mutlu 10, memnun 6, üzgün 3', async () => {
  const { odeme, ODEME } = await import('../src/aletler/teslim/teslimKurallari.js');
  expect(ODEME).toEqual({ mutlu: 10, memnun: 6, uzgun: 3 });
  expect(odeme('mutlu')).toBe(10);
  expect(odeme('memnun')).toBe(6);
  expect(odeme('uzgun')).toBe(3);
  expect(odeme('bilinmez')).toBe(0);
});
