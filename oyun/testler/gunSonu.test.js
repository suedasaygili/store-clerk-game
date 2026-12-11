// Gün sonu özeti (Sueda 2026-12-11: "çok iyi fikirmiş, bayıldım"). Tasarım: docs/superpowers/specs/2026-12-11-gun-sonu-design.md
import { test, expect } from 'vitest';
import { yeniGun, gunuIsle, kazancEkle, gunSonuSozu, donenYazisi } from '../src/tezgah/gunSonu.js';
import { MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, yeniHikaye, penceredenAl, raftanSec, teslimEt, gunSonuKapat } from '../src/tezgah/dukkan.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';
import { oduluVer, sikkeEkle } from '../src/miniOyun/ziyaretciKurallari.js';
import { buluntuAl } from '../src/pet/petKurallari.js';

const HEPSI = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
const hepsiRafta = () => HEPSI.reduce((d) => penceredenAl(d), baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye())));
const hepsiniTeslimEt = (d, ids, rastgele = () => 0.9) => ids.reduce((x, id) => teslimEt(raftanSec(x, id).durum, rastgele), d);

test('yeniGun: sayaçlar sıfır', () => {
  expect(yeniGun()).toEqual({ tamir: 0, sikke: 0, donenler: [] });
});

test('gunuIsle: tamir +1, sikke eklenir; dönen müşteri adı ve eşyasıyla listeye girer', () => {
  let g = gunuIsle(yeniGun(), { sikke: 10 });
  expect(g).toEqual({ tamir: 1, sikke: 10, donenler: [] });
  g = gunuIsle(g, { sikke: 6, donen: { ad: 'Nirel', esya: 'kristal-kure' } });
  expect(g).toEqual({ tamir: 2, sikke: 16, donenler: [{ ad: 'Nirel', esya: 'kristal-kure' }] });
  expect(gunuIsle(undefined, { sikke: 3 })).toEqual({ tamir: 1, sikke: 3, donenler: [] }); // eski kayıt
});

test('kazancEkle: günün sikkesine ekler, sayacı değiştirmez; gün kaydı yoksa açar', () => {
  expect(kazancEkle({ gun: { tamir: 2, sikke: 5, donenler: [] } }, 12).gun).toEqual({ tamir: 2, sikke: 17, donenler: [] });
  expect(kazancEkle({}, 4).gun).toEqual({ tamir: 0, sikke: 4, donenler: [] });
  const d = { gun: yeniGun() };
  expect(kazancEkle(d, 0)).toBe(d);
});

test('teslimEt: gün içinde sayaç artar, gün sonu henüz yok', () => {
  const d = teslimEt(raftanSec(hepsiRafta(), 'kristal-kure').durum);
  expect(d.dukkan.gun).toEqual({ tamir: 1, sikke: 10, donenler: [] });
  expect(d.dukkan.gunSonu).toBeUndefined();
});

test('teslimEt: son teslimde gün sonu yazılır (kaçıncı gün, tamir, sikke), yeni günün sayacı sıfır', () => {
  const d = hepsiniTeslimEt(hepsiRafta(), HEPSI);
  expect(d.dukkan.gunSonu).toEqual({ gun: 1, tamir: HEPSI.length, sikke: HEPSI.length * 10, donenler: [] });
  expect(d.dukkan.gun).toEqual(yeniGun());
  expect(d.dukkan.hikaye.dalga).toBe(2);
  // ertesi günün ilk teslimi önceki özeti silmez ama kart zaten kapatılmış olur; kapatınca kalkar
  expect(gunSonuKapat(d).dukkan.gunSonu).toBeUndefined();
  expect(gunSonuKapat(d).dukkan.pencere).toEqual(d.dukkan.pencere);
});

test('teslimEt: geri gelen sıradan müşteri günün dönenlerine girer', () => {
  const d0 = hepsiRafta();
  const id = 'kristal-kure';
  const nirel = { tip: 'elf-okcu', varyant: 0, ad: 'Nirel', onceki: { esya: 'iksir-sisesi', ruh: 'mutlu', iz: 0, paket: false } };
  const d = { ...d0, dukkan: { ...d0.dukkan, musteriler: { ...d0.dukkan.musteriler, [id]: nirel } } };
  expect(teslimEt(raftanSec(d, id).durum).dukkan.gun.donenler).toEqual([{ ad: 'Nirel', esya: id }]);
});

test('teslimEt: özel müşterinin 2. ziyareti de dönen sayılır, ilk ziyareti sayılmaz', async () => {
  const { OZEL_MUSTERILER } = await import('../src/veri/ozelMusteriler.js');
  const { dalgaDurumu } = await import('../src/durum/hazirDurumlar.js');
  const o = OZEL_MUSTERILER.find((x) => x.dalgalar.length > 1);
  const ziyaret = (dalga) => {
    let d = dalgaDurumu(dalga, () => 0.5, 0);
    for (const _ of [...d.dukkan.pencere]) d = penceredenAl(d);
    return teslimEt(raftanSec(d, o.esya).durum, () => 0.9).dukkan.gun.donenler;
  };
  expect(ziyaret(o.dalgalar[0])).toEqual([]);
  expect(ziyaret(o.dalgalar[1])).toEqual([{ ad: o.ad, esya: o.esya }]);
});

test('öteki kazançlar: mini oyun ödülü ve evcil hayvan buluntusu günün sikkesine eklenir', () => {
  const d = baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye()));
  expect(oduluVer(d, 'kazandi').dukkan.gun.sikke).toBe(12);
  expect(sikkeEkle(d, 5).dukkan.gun.sikke).toBe(5);
  const pet = { ...d, dukkan: { ...d.dukkan, pet: { tur: 'kedi', renk: 0, buluntu: 2 } } };
  expect(buluntuAl(pet).durum.dukkan.gun.sikke).toBe(2);
});

test('gunSonuSozu: tamir sayısına göre kısa, sıcak söz; hiç tamir yoksa da ceza yok', () => {
  for (const n of [0, 1, 3, 6, 12]) {
    const s = gunSonuSozu(n);
    expect(s.length).toBeGreaterThan(5);
    expect(s).not.toMatch(/kötü|başarısız|yetersiz/i);
    expect((s.match(/!/g) ?? []).length).toBeLessThanOrEqual(1);
  }
  expect(gunSonuSozu(1)).not.toBe(gunSonuSozu(8));
});

test('donenYazisi: ad (eşya) listesi; kimse yoksa sıcak bir cümle', () => {
  expect(donenYazisi([])).toBe('Bugün tanıdık yüz yoktu.');
  expect(donenYazisi([{ ad: 'Nirel', esya: 'kristal-kure' }, { ad: 'Borka', esya: 'iksir-sisesi' }]))
    .toBe('Nirel (kristal küre), Borka (iksir şişesi)');
});

test('kısayol ?ekran=gun-sonu: Tezgâh, kart açık, örnek özet ve dönen müşteri', async () => {
  const { EKRANLAR, hazirDurum, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  expect(EKRANLAR['gun-sonu']).toBe('Tezgah');
  const d = hazirDurum('gun-sonu', ekranEsyasi('gun-sonu'));
  expect(d.dukkan.gunSonu).toMatchObject({ gun: 3, tamir: 5 });
  expect(d.dukkan.gunSonu.sikke).toBeGreaterThan(0);
  expect(d.dukkan.gunSonu.donenler.length).toBeGreaterThan(0);
  expect(d.esya).toBe(null); // yeni gün: tepsi boş
});
