import { test, expect } from 'vitest';
import { belirtme } from '../src/tezgah/dukkan.js';

test('belirtme hâli ünlü uyumuna göre', () => {
  expect(belirtme('Koruyucu tılsım')).toBe('Koruyucu tılsım’ı');
  expect(belirtme('Kristal küre')).toBe('Kristal küre’yi');
});
