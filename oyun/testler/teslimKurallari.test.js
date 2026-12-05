import { test, expect } from 'vitest';
import { musteriTepkisi, teslimSatirlari } from '../src/aletler/teslim/teslimKurallari.js';

test('hasar yoksa müşteri mutlu, tek cümle', () => {
  expect(musteriTepkisi([])).toEqual({ ruh: 'mutlu', sozler: ['Vay! Gelecek yine berrak görünüyor. Ellerine sağlık!'] });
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
  expect(teslimSatirlari(['catlak-buyudu'])).toEqual({
    adimlar: ['✓ Kusurlar bulundu', '✓ Çatlaklar kapandı', '✓ Sızıntı mühürlendi', '✓ Küre pırıl pırıl', '✓ Ayak sağlam'],
    izSayisi: 1,
  });
});
