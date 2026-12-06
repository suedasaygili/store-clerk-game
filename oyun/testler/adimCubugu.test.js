import { test, expect } from 'vitest';
import { ADIMLAR, adimDurumlari } from '../src/kalip/adimCubugu.js';

test('yedi adım: Parlat ile Hazır arasında Ayak (Sueda 1B)', () => {
  expect(ADIMLAR).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Parlat', 'Ayak', 'Hazır']);
});

test('İncele (2) etkinken önceki bitti, sonrakiler bekliyor', () => {
  expect(adimDurumlari(2)).toEqual(['bitti', 'etkin', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor', 'bekliyor']);
});

test('ilk adımda önceki yok', () => {
  expect(adimDurumlari(1)[0]).toBe('etkin');
  expect(adimDurumlari(1).filter((d) => d === 'bekliyor')).toHaveLength(6);
});

test('son adımda hepsi bitti, sonuncu etkin', () => {
  expect(adimDurumlari(7)).toEqual(['bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'etkin']);
});
