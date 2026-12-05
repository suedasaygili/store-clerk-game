import { test, expect } from 'vitest';
import { ADIMLAR, adimDurumlari } from '../src/kalip/adimCubugu.js';

test('altı adım tasarımdaki sırada', () => {
  expect(ADIMLAR).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Parlat', 'Hazır']);
});

test('İncele (2) etkinken önceki bitti, sonrakiler bekliyor', () => {
  expect(adimDurumlari(2)).toEqual(['bitti', 'etkin', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor']);
});

test('ilk adımda önceki yok', () => {
  expect(adimDurumlari(1)[0]).toBe('etkin');
  expect(adimDurumlari(1).filter((d) => d === 'bekliyor')).toHaveLength(5);
});

test('son adımda hepsi bitti, sonuncu etkin', () => {
  expect(adimDurumlari(6)).toEqual(['bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'etkin']);
});
