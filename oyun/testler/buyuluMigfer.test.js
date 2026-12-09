// Büyülü miğfer: Kemikçi Bay Tak'ın kendi eşyası (Sueda: "önce eşyaları ekleyelim"; yalnız sahibiyle gelir).
import { it, expect } from 'vitest';
import { BUYULU_MIGFER, BUYULU_KALKAN, MUSTERILER, esyaBul } from '../src/veri/esyalar.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';
import { BAY_TAK, ozelMusterisi } from '../src/veri/ozelMusteriler.js';
import { EKRANLAR, ekranEsyasi, hazirDurum, adrestenEkran } from '../src/durum/hazirDurumlar.js';
import { yeniDukkan, yeniHikaye, koseHedefi, aletHedefi, baslangicDurumu, penceredenAl, raftanSec, teslimEt } from '../src/tezgah/dukkan.js';

const hikaye = (dalga) => ({ ...yeniHikaye(), dalga });

it('miğfer verisi: metal ve mekanik köşesi, Gelen › Çekiç › Hazır; sıradan dalgada yok, ama bulunur', () => {
  expect(BUYULU_MIGFER).toMatchObject({ id: 'buyulu-migfer', ad: 'Büyülü miğfer', adDe: 'Büyülü miğferde', kose: 'mekanik', cizim: 'migfer', kusurlar: [] });
  expect(BUYULU_MIGFER.akis.map((a) => a.sahne)).toEqual(['Tezgah', 'Cekic', 'Teslim']);
  expect(MUSTERILER).not.toContain(BUYULU_MIGFER);
  expect(esyaBul('buyulu-migfer')).toBe(BUYULU_MIGFER);
});

it('Bay Tak miğferini getirir; miğfer yalnız onun dalgalarında, sıradakilerin sonunda gelir', () => {
  expect(BAY_TAK.esya).toBe('buyulu-migfer');
  for (const d of BAY_TAK.dalgalar) {
    const dk = yeniDukkan(() => 0, 5, hikaye(d));
    expect(dk.pencere.slice(0, MUSTERILER.length)).toEqual(MUSTERILER.map((e) => e.id)); // sıradakiler önde
    expect(dk.pencere.slice(MUSTERILER.length)).toContain('buyulu-migfer'); // 8. dalgada Morla'nın süpürgesi de gelir
    expect(dk.musteriler['buyulu-migfer']).toEqual(ozelMusterisi(BAY_TAK));
    expect(dk.gelis['buyulu-migfer']).toBe(5);
    expect(dk.musteriler['buyulu-kalkan'].ozel).not.toBe('bay-tak');
  }
  for (const d of [1, 2, 3, 5]) expect(yeniDukkan(() => 0, 0, hikaye(d)).pencere).not.toContain('buyulu-migfer');
  expect(yeniDukkan(() => 0, 0).pencere).not.toContain('buyulu-migfer'); // hikâyesiz (kısayol) dükkân
});

it('miğfer teslim edilmeden dalga bitmez', () => {
  let d = baslangicDurumu(yeniDukkan(() => 0, 0, hikaye(4)));
  // Raf 12 yuva: önce sığanlar alınır, sıradakiler ve yeni eşyalar teslim edilince fener ve miğfer de rafa gelir
  for (let i = 0; i < 20; i++) d = penceredenAl(d);
  for (const id of [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(4)]) d = teslimEt(raftanSec(d, id).durum, () => 0, 0);
  while (d.dukkan.pencere.length) d = penceredenAl(d);
  expect(d.dukkan.hikaye.dalga).toBe(4);
  expect(d.dukkan.raf).toEqual(['buyulu-fener', 'buyulu-migfer']); // 4. dalgada Mırnav'ın feneri de gelir
  d = teslimEt(raftanSec(d, 'buyulu-fener').durum, () => 0, 0);
  expect(d.dukkan.hikaye.dalga).toBe(4);
  d = teslimEt(raftanSec(d, 'buyulu-migfer').durum, () => 0, 0);
  expect(d.dukkan.hikaye.dalga).toBe(5);
});

it('kısayol ?ekran=migfer Çekiç’i miğferle açar; metal köşesi Çekiç’i açar, başka alet yok', () => {
  expect(EKRANLAR.migfer).toBe('Cekic');
  expect(adrestenEkran('?ekran=migfer', '')).toBe('migfer');
  expect(ekranEsyasi('migfer')).toBe(BUYULU_MIGFER);
  expect(hazirDurum('migfer', BUYULU_MIGFER).cekic).toEqual({ duzelenler: [] });
  expect(koseHedefi(hazirDurum('migfer', BUYULU_MIGFER), 'mekanik')).toEqual({ sahne: 'Cekic' });
  expect(aletHedefi(hazirDurum('migfer', BUYULU_MIGFER), 'mekanik', 'Run').ileti).toBe('Büyülü miğferde rün kalemi kullanılmaz');
  expect(BUYULU_KALKAN.cizim).toBe('kalkan');
});

it('Teslim: miğferde çekiç izi miğfer diye söylenir', async () => {
  const { musteriTepkisi } = await import('../src/aletler/teslim/teslimKurallari.js');
  expect(musteriTepkisi([{ tur: 'cekic-izi' }], BUYULU_MIGFER).sozler).toContain('Miğferde çekiç izleri var.');
  expect(musteriTepkisi([{ tur: 'cekic-izi' }], BUYULU_KALKAN).sozler).toContain('Kalkanda çekiç izleri var.');
});
