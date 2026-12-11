// Listeden kalan 39 eşyanın 12 dalgalık hikâyeye dağıtımı: her eşya bir kez, kendi dalgasında pencereye gelir.
import { it, expect } from 'vitest';
import { YENI_ESYALAR, DALGA_ESYALARI, dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';
import { MUSTERILER, esyaBul } from '../src/veri/esyalar.js';
import { yeniDukkan, yeniHikaye } from '../src/tezgah/dukkan.js';
import { dalganinOzelleri } from '../src/veri/ozelMusteriler.js';
import { SON_DALGA } from '../src/durum/hazirDurumlar.js';

const isAdimi = (e) => e.akis.length - 2; // Gelen ve Hazır dışındaki istasyonlar

it('39 eşyanın her biri tam bir dalgada, dalgalar 1..12', () => {
  const hepsi = Object.values(DALGA_ESYALARI).flat();
  expect(hepsi.length).toBe(39);
  expect(new Set(hepsi)).toEqual(new Set(YENI_ESYALAR.map((e) => e.id)));
  expect(Object.keys(DALGA_ESYALARI).map(Number)).toEqual(Array.from({ length: SON_DALGA }, (_, i) => i + 1));
  for (const ids of Object.values(DALGA_ESYALARI)) expect(ids.length).toBeGreaterThanOrEqual(2), expect(ids.length).toBeLessThanOrEqual(4);
});

it('ilk iki dalgada yalnız tek istasyonlu eşyalar (zorluk yavaş artar)', () => {
  for (const n of [1, 2]) for (const id of dalganinYeniEsyalari(n)) expect(isAdimi(esyaBul(id)), id).toBe(1);
});

it.each(Array.from({ length: 12 }, (_, i) => i + 1))('%i. dalga: sıradakiler, sonra dalganın yeni eşyaları, sonra özel müşterilerinki', (n) => {
  const d = yeniDukkan(() => 0, 1000, { ...yeniHikaye(), dalga: n });
  const yeni = dalganinYeniEsyalari(n);
  expect(d.pencere.slice(0, MUSTERILER.length)).toEqual(MUSTERILER.map((e) => e.id));
  expect(d.pencere.slice(MUSTERILER.length, MUSTERILER.length + yeni.length)).toEqual(yeni);
  for (const o of dalganinOzelleri(n)) expect(d.pencere).toContain(o.esya);
  for (const id of yeni) { expect(d.musteriler[id]).toBeTruthy(); expect(d.gelis[id]).toBe(1000); }
});

it('hikâyesiz dükkân (kısayollar) eskisi gibi yalnız sıradakiler', () => {
  expect(yeniDukkan(() => 0).pencere).toEqual(MUSTERILER.map((e) => e.id));
});

it('raf dolunca (12 yuva) pencereden eşya alınmaz, ileti raftan seçmeye yönlendirir; yer açılınca alınır', async () => {
  const { baslangicDurumu, penceredenAl, raftanSec, tezgahIletisi, RAF_YUVA_SAYISI } = await import('../src/tezgah/dukkan.js');
  expect(RAF_YUVA_SAYISI).toBe(12);
  let d = baslangicDurumu(yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: 4 })); // 14 eşya
  for (let i = 0; i < 20; i++) d = penceredenAl(d);
  expect(d.dukkan.raf.length).toBe(12);
  expect(d.dukkan.pencere.length).toBe(2);
  expect(penceredenAl(d)).toBe(d);
  expect(tezgahIletisi(d)).toBe('Raf dolu. Önce raftan bir eşya seç, sonra pencereden yenisini al.');
  d = raftanSec(d, d.dukkan.raf[0]).durum;
  expect(penceredenAl(d).dukkan.raf.length).toBe(12);
});
