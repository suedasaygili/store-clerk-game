// Telefonda oynama (Sueda 2026-12-10: "deneme işlerini telefonda da yapabilmem için"): ilk dokunuşta tam ekran + yatay kilit.
import { describe, it, expect } from 'vitest';
import { tamEkranIste } from '../src/telefon/telefon.js';

function sahte({ tamEkranda = false, webkit = false, kilitHatasi = false } = {}) {
  const kayit = [];
  const kok = {};
  if (webkit) kok.webkitRequestFullscreen = () => { kayit.push('webkit'); };
  else kok.requestFullscreen = () => { kayit.push('tam'); return Promise.resolve(); };
  const belge = { documentElement: kok, fullscreenElement: tamEkranda ? kok : null };
  const ekran = { orientation: { lock: (y) => { kayit.push(`kilit:${y}`); return kilitHatasi ? Promise.reject(new Error('yok')) : Promise.resolve(); } } };
  return { belge, ekran, kayit };
}

describe('tamEkranIste', () => {
  it('tam ekran ister, sonra yatay kilitler', async () => {
    const { belge, ekran, kayit } = sahte();
    expect(await tamEkranIste(belge, ekran)).toBe(true);
    expect(kayit).toEqual(['tam', 'kilit:landscape']);
  });
  it('zaten tam ekransa bir şey yapmaz', async () => {
    const { belge, ekran, kayit } = sahte({ tamEkranda: true });
    expect(await tamEkranIste(belge, ekran)).toBe(false);
    expect(kayit).toEqual([]);
  });
  it('eski Safari (webkit) önekini kullanır', async () => {
    const { belge, ekran, kayit } = sahte({ webkit: true });
    expect(await tamEkranIste(belge, ekran)).toBe(true);
    expect(kayit[0]).toBe('webkit');
  });
  it('tam ekran yoksa (iPhone) hata vermeden false döner', async () => {
    expect(await tamEkranIste({ documentElement: {}, fullscreenElement: null }, {})).toBe(false);
  });
  it('yön kilidi reddedilirse hata fırlatmaz', async () => {
    const { belge, ekran } = sahte({ kilitHatasi: true });
    await expect(tamEkranIste(belge, ekran)).resolves.toBe(true);
  });
});
