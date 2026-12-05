import { test, expect } from 'vitest';
import { GENISLIK, YUKSEKLIK, ALAN, PANEL, RENK, YAZI, SAYI } from '../src/ayarlar.js';

test('oyun alanı 1320×640', () => {
  expect(GENISLIK).toBe(1320);
  expect(YUKSEKLIK).toBe(640);
});

test('çalışma alanı tasarımdaki 800×560 ölçüsünde', () => {
  expect(ALAN).toEqual({ x: 0, y: 72, w: 800, h: 560 });
});

test('sağ panel çalışma alanının 8 px sağında başlar ve ekranın sağ kenarında biter', () => {
  expect(PANEL.x).toBe(ALAN.x + ALAN.w + 8);
  expect(PANEL.x + PANEL.w).toBe(GENISLIK);
  expect(PANEL.y).toBe(ALAN.y);
  expect(PANEL.h).toBe(ALAN.h);
});

test('renkler tasarımdaki değerler', () => {
  expect(RENK).toEqual({
    zemin: '#120f1c', panel: '#1a1528', cizgi: '#3a3450', vurgu: '#f0b35a',
    bittiZemin: '#3a5a48', bittiYazi: '#cfe8d8', bekleyenYazi: '#8a8299',
    yazi: '#ece3d0', fisZemin: '#efe3c4', fisYazi: '#3b2516', fisBaslik: '#7a5a3a',
    sizinti: '#c9a6ff', bulunmamis: '#6e6684',
  });
});

test('yazılar Pixelify Sans, sayılar Press Start 2P', () => {
  expect(YAZI).toBe('"Pixelify Sans"');
  expect(SAYI).toBe('"Press Start 2P"');
});
