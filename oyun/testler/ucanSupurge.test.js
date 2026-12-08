// Uçan süpürge: Morla Teyze'nin eşyası (yalnız sahibiyle gelir). Dökülen çalılar Dikiş'le zikzak bağlanır.
import { it, expect } from 'vitest';
import { UCAN_SUPURGE, BUYULU_PELERIN, MUSTERILER, OZEL_ESYALAR, esyaBul } from '../src/veri/esyalar.js';
import { MORLA_TEYZE } from '../src/veri/ozelMusteriler.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { yeniDukkan, yeniHikaye, koseHedefi, aletHedefi } from '../src/tezgah/dukkan.js';
import { musteriTepkisi } from '../src/aletler/teslim/teslimKurallari.js';

it('süpürge: kâğıt ve kumaş köşesi, Gelen › Dikiş › Hazır; yalnız sahibiyle', () => {
  expect(UCAN_SUPURGE).toMatchObject({ id: 'ucan-supurge', ad: 'Uçan süpürge', adDe: 'Uçan süpürgede', kose: 'kagit', cizim: 'supurge', kusurlar: [] });
  expect(UCAN_SUPURGE.akis.map((a) => [a.sahne, a.ad])).toEqual([['Tezgah', 'Gelen'], ['Dikis', 'Dikiş'], ['Teslim', 'Hazır']]);
  expect(OZEL_ESYALAR).toContain(UCAN_SUPURGE);
  expect(MUSTERILER).not.toContain(UCAN_SUPURGE);
  expect(esyaBul('ucan-supurge')).toBe(UCAN_SUPURGE);
});

it('Morla Teyze süpürgesini kendi dalgalarında getirir; fişte süpürgeden söz eder', () => {
  expect(MORLA_TEYZE.esya).toBe('ucan-supurge');
  for (const d of MORLA_TEYZE.dalgalar) {
    const dk = yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: d });
    expect(dk.pencere).toContain('ucan-supurge');
    expect(dk.musteriler['ucan-supurge'].ozel).toBe('morla-teyze');
  }
  expect(MORLA_TEYZE.fisSozleri.every((s) => s.includes('üpürge'))).toBe(true);
  expect(MORLA_TEYZE.fisSozleri.some((s) => s.includes('iksir') || s.includes('şişe'))).toBe(false);
});

it('kısayol ?ekran=supurge Dikiş’i süpürgeyle açar; kâğıt köşesi Dikiş’i açar', () => {
  expect(EKRANLAR.supurge).toBe('Dikis');
  expect(adrestenEkran('?ekran=supurge', '')).toBe('supurge');
  expect(ekranEsyasi('supurge')).toBe(UCAN_SUPURGE);
  const d = hazirDurum('supurge', UCAN_SUPURGE);
  expect(d.dikis).toEqual({ iplik: false, dikilenler: [] });
  expect(koseHedefi(d, 'kagit')).toEqual({ sahne: 'Dikis' });
  expect(aletHedefi(d, 'kagit', 'Cekic').ileti).toBe('Uçan süpürgede çekiç kullanılmaz');
});

it('Teslim: gevşek bağ süpürgeye göre söylenir; pelerin eski cümlesini korur', () => {
  expect(musteriTepkisi([{ tur: 'gevsek' }], UCAN_SUPURGE).sozler).toContain('Bağlardan biri gevşek, bir çalı sallanıyor.');
  expect(musteriTepkisi([{ tur: 'gevsek' }], BUYULU_PELERIN).sozler).toContain('Dikişlerden biri gevşek duruyor.');
});
