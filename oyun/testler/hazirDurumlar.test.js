import { test, expect } from 'vitest';
import { EKRANLAR, hazirDurum, adrestenEkran, ekranEsyasi } from '../src/durum/hazirDurumlar.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';
import { yeniDukkan } from '../src/tezgah/dukkan.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE, MUSTERILER } from '../src/veri/esyalar.js';
import { guvenliMi } from '../src/aletler/sabitle/sabitleKurallari.js';
import { onarBittiMi } from '../src/aletler/onar/onarKurallari.js';
import { parlatBittiMi } from '../src/aletler/parlat/parlatKurallari.js';
import { ayakParcalari, ayakBittiMi } from '../src/aletler/ayak/ayakKurallari.js';

const TUM = KRISTAL_KURE.kusurlar.map((k) => k.id);

test('ekran kısayolu (müşteri galerisi ve Dükkânı düzenle ve arka oda ve evcil hayvan dahil), sahne anahtarlarıyla', () => {
  expect(EKRANLAR).toEqual({ incele: 'Incele', sabitle: 'Sabitle', onar: 'Onar', parlat: 'Parlat', ayak: 'Ayak', teslim: 'Teslim', run: 'Run', doldur: 'Doldur', tas: 'Tas', dikis: 'Dikis', cekic: 'Cekic', migfer: 'Cekic', kolye: 'Sil', supurge: 'Dikis', fener: 'Isik', telefon: 'Sil', halka: 'Halka', bile: 'Bile', musteriler: 'Galeri', duzenle: 'Duzenle', oda: 'Tezgah', cati: 'Tezgah', pet: 'Tezgah', sahiplen: 'Tezgah', 'alet-katalog': 'Tezgah', 'altin-kalem': 'Run', 'buyuk-sunger': 'Sil', 'ipek-bez': 'Parlat', paket: 'Paket', run21: 'Run21', ziyaretci: 'Tezgah', 'kazi-kazan': 'KaziKazan', 'kristal-hafiza': 'KristalHafiza', 'uc-sise': 'UcSise', 'buyulu-zar': 'BuyuluZar', 'yuksek-alcak': 'YuksekAlcak', 'iksir-karistir': 'IksirKaristir', 'sikke-cevir': 'SikkeCevir', 'run-carki': 'RunCarki', 'kedi-kupasi': 'KediKupasi', 'takas-pazarligi': 'TakasPazarligi', 'yildiz-fali': 'YildizFali', 'gitar-koltuk': 'Tezgah', 'yan-duvar': 'Tezgah', 'donen-musteri': 'Tezgah', 'gun-sonu': 'Tezgah', sandik: 'Sandik', 'sandik-dolu': 'Sandik', rehber: 'Tezgah', 'rehber-hazir': 'Tezgah', acilis: 'Acilis' });
});

test('İncele: yeni oyun gibi, yalnızca eşya tezgâhta alınmış', () => {
  expect(hazirDurum('incele', KRISTAL_KURE)).toEqual({
    ...yeniOyunDurumu(KRISTAL_KURE, { pencere: MUSTERILER.map((e) => e.id).filter((id) => id !== 'kristal-kure'), raf: [], musteriler: yeniDukkan(() => 0).musteriler }), gelen: { alindi: true, basladi: false, hazir: false, sonSahne: null },
  });
});

test('Sabitle: dört kusur bulunmuş, kıskaç açık', () => {
  const d = hazirDurum('sabitle', KRISTAL_KURE);
  expect(d.bulunanlar).toEqual(TUM);
  expect(d.sabitle.sikildi).toBe(false);
  expect(d.hasarlar).toEqual([]);
});

test('Onar: Sabitle bitmiş (güvenli açı, pedler, sıkılı), onarım başlamamış', () => {
  const d = hazirDurum('onar', KRISTAL_KURE);
  expect(d.bulunanlar).toEqual(TUM);
  expect(d.sabitle.pedler).toBe(true);
  expect(d.sabitle.sikildi).toBe(true);
  expect(guvenliMi(KRISTAL_KURE.kusurlar, d.sabitle.aci)).toBe(true);
  expect(d.onar.eriyenler).toEqual({});
});

test('Parlat: Onar bitmiş (çatlaklar kapalı, parça takılı), parlatma başlamamış', () => {
  const d = hazirDurum('parlat', KRISTAL_KURE);
  expect(onarBittiMi({ kusurlar: KRISTAL_KURE.kusurlar, eriyenler: d.onar.eriyenler, kure: KRISTAL_KURE.kure })).toBe(true);
  expect(d.onar.parcaTakili).toBe(true);
  expect(d.parlat).toEqual(yeniOyunDurumu(KRISTAL_KURE).parlat);
  expect(d.hasarlar).toEqual([]);
});

test('Ayak: Parlat bitmiş (pırıl pırıl, mühürlü, toz yok), ayak onarımı başlamamış, hasar yok', () => {
  const d = hazirDurum('ayak', KRISTAL_KURE);
  expect(parlatBittiMi(d.parlat)).toBe(true);
  expect(onarBittiMi({ kusurlar: KRISTAL_KURE.kusurlar, eriyenler: d.onar.eriyenler, kure: KRISTAL_KURE.kure })).toBe(true);
  expect(d.ayak).toEqual({ dolanlar: [] });
  expect(d.hasarlar).toEqual([]);
});

test('Teslim: Ayak da bitmiş (bütün parçalar dolu), hasar yok', () => {
  const d = hazirDurum('teslim', KRISTAL_KURE);
  const kilcal = KRISTAL_KURE.kusurlar.find((k) => k.id === 'kilcal-catlak');
  expect(ayakBittiMi(d.ayak.dolanlar, ayakParcalari(kilcal, KRISTAL_KURE.kure))).toBe(true);
  expect(parlatBittiMi(d.parlat)).toBe(true);
  expect(d.hasarlar).toEqual([]);
});

test('adresten ekran: ?ekran= ya da #ekran=, büyük/küçük harf fark etmez; bilinmeyen → null', () => {
  expect(adrestenEkran('?ekran=parlat', '')).toBe('parlat');
  expect(adrestenEkran('', '#ekran=Onar')).toBe('onar');
  expect(adrestenEkran('?x=1&ekran=SABITLE', '')).toBe('sabitle');
  expect(adrestenEkran('?ekran=ayak', '')).toBe('ayak');
  expect(adrestenEkran('#ekran=teslim', '')).toBe('teslim');
  expect(adrestenEkran('?ekran=yok', '')).toBe(null);
  expect(adrestenEkran('', '')).toBe(null);
});

test('Rün kısayolu: koruyucu tılsım alınmış, hiçbir rün yanmamış; diğer kısayollar kristal küreyle', async () => {
  const { KORUYUCU_TILSIM } = await import('../src/veri/esyalar.js');
  const { ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  expect(EKRANLAR.run).toBe('Run');
  expect(ekranEsyasi('run')).toBe(KORUYUCU_TILSIM);
  expect(ekranEsyasi('teslim')).toBe(KRISTAL_KURE);
  const d = hazirDurum('run', ekranEsyasi('run'));
  expect(d.esya).toBe(KORUYUCU_TILSIM);
  expect(d.gelen.alindi).toBe(true);
  expect(d.run).toEqual({ dolanlar: [] });
  expect(adrestenEkran('?ekran=run', '')).toBe('run');
});

test('yeni oyun durumunda run alanı; runGuncelle yeni nesne döner', async () => {
  const { runGuncelle } = await import('../src/durum/oyunDurumu.js');
  const d = yeniOyunDurumu(KRISTAL_KURE);
  expect(d.run).toEqual({ dolanlar: [] });
  const d2 = runGuncelle(d, { dolanlar: [0, 1] });
  expect(d2.run.dolanlar).toEqual([0, 1]);
  expect(d.run.dolanlar).toEqual([]);
});

test('Doldur kısayolu iksir şişesiyle: İncele, Sabitle, Onar bitmiş; doldurma başlamamış', async () => {
  const { IKSIR_SISESI } = await import('../src/veri/esyalar.js');
  const { onarBittiMi } = await import('../src/aletler/onar/onarKurallari.js');
  expect(ekranEsyasi('doldur')).toBe(IKSIR_SISESI);
  const d = hazirDurum('doldur', IKSIR_SISESI);
  expect(d.bulunanlar).toEqual(['boyun-catlak', 'arka-catlak']);
  expect(d.sabitle.sikildi).toBe(true);
  expect(onarBittiMi({ kusurlar: IKSIR_SISESI.kusurlar, eriyenler: d.onar.eriyenler, kure: IKSIR_SISESI.kure })).toBe(true);
  expect(d.doldur).toEqual({ seviye: 0.5, huni: false });
  expect(d.dukkan.pencere).toEqual(MUSTERILER.map((e) => e.id).filter((id) => id !== 'iksir-sisesi'));
});

test('Teslim kısayolu kristal küreyle hâlâ her adımı bitmiş sayar', () => {
  const d = hazirDurum('teslim', KRISTAL_KURE);
  expect(d.ayak.dolanlar.length).toBeGreaterThan(0);
  expect(d.parlat.muhur).toBe(1);
});

test('kısayol dükkânında müşteriler İnsan · Cadı', async () => {
  const { hazirDurum, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  const d = hazirDurum('teslim', ekranEsyasi('teslim'));
  expect(d.dukkan.musteriler['kristal-kure']).toMatchObject({ tip: 'insan-cadi', varyant: 0 }); // + ad (hatırlama)
});

// "Dalga seç" kısayolu (Sueda, 2026-12-07): istenen dalgayı/özel müşteriyi beklemeden görmek için.
import { dalgaHikayesi, dalgaDurumu, adrestenDalga, SON_DALGA } from '../src/durum/hazirDurumlar.js';
import { OZEL_MUSTERILER } from '../src/veri/ozelMusteriler.js';

test('son dalga, özel müşterilerin en son geldiği dalga (12)', () => {
  expect(SON_DALGA).toBe(Math.max(...OZEL_MUSTERILER.flatMap((o) => o.dalgalar)));
  expect(SON_DALGA).toBe(12);
});

test('dalga 1 hikâyesi yeni oyunun hikâyesiyle aynı', () => {
  expect(dalgaHikayesi(1, () => 0)).toEqual({ dalga: 1, kehanet: null, hatiralar: [] });
});

test('önceki dalgalarda son ziyaretini bitiren özel müşterilerin hatıraları duvarda (bitiş sırasıyla)', () => {
  // Yeni özel müşteriler eklenebilir: yalnız bilinenlere bak
  const duvar = (n) => dalgaHikayesi(n, () => 0).hatiralar;
  expect(duvar(1)).toEqual([]);
  expect(duvar(5)).not.toContain('yildiz-haritasi');
  expect(duvar(6)).toContain('yildiz-haritasi'); // Orin 5'te bitti
  expect(duvar(6)).not.toContain('nal');
  expect(duvar(7).indexOf('yildiz-haritasi')).toBeLessThan(duvar(7).indexOf('nal')); // Grimsa 6'da
  expect(duvar(12)).toContain('gumus-tuy'); // Lirael 11'de
  expect(duvar(12)).not.toContain('bakir-para'); // Pip 12'de, henüz bitmedi
});

test('önceki dalgada Orin kehanet verdiyse (dalga 2 ve 4) kehanetteki müşteri gelir', () => {
  expect(dalgaHikayesi(2, () => 0).kehanet).not.toBeNull();
  expect(dalgaHikayesi(4, () => 0).kehanet).not.toBeNull();
  expect(dalgaHikayesi(3, () => 0).kehanet).toBeNull();
  expect(dalgaHikayesi(6, () => 0).kehanet).toBeNull(); // 5. ziyaret son ziyaret: kehanet yok
});

test('dalgaDurumu: Tezgâh başında, o dalganın özel müşterileri pencerede', () => {
  const d = dalgaDurumu(7, () => 0);
  expect(d.esya).toBeNull();
  expect(d.dukkan.hikaye.dalga).toBe(7);
  expect(d.dukkan.musteriler['kristal-kure'].tip).toBe('elf-okcu'); // Lirael
  expect(d.dukkan.pencere.length).toBe(MUSTERILER.length + dalganinYeniEsyalari(7).length + 2); // + Mırnav'ın feneri + Yabancı'nın telefonu (7. dalga)
  expect(d.dukkan.pencere).toContain('buyulu-fener');
});

test('dalga sınırların dışındaysa 1..12 arasına çekilir', () => {
  expect(dalgaDurumu(0, () => 0).dukkan.hikaye.dalga).toBe(1);
  expect(dalgaDurumu(99, () => 0).dukkan.hikaye.dalga).toBe(SON_DALGA);
});

test('"?dalga=7" ya da "#dalga=7" → 7; yoksa ya da sayı değilse null', () => {
  expect(adrestenDalga('?dalga=7', '')).toBe(7);
  expect(adrestenDalga('', '#dalga=3')).toBe(3);
  expect(adrestenDalga('?dalga=abc', '')).toBeNull();
  expect(adrestenDalga('?ekran=parlat', '')).toBeNull();
  expect(adrestenDalga('?dalga=40', '')).toBe(SON_DALGA);
});

test('donen-musteri: küre tepside, onu geçen sefer mutlu ayrılan Nirel getirdi (hatırlama)', async () => {
  const { fisSozu } = await import('../src/tezgah/dukkan.js');
  const d = hazirDurum('donen-musteri', ekranEsyasi('donen-musteri'));
  expect(EKRANLAR['donen-musteri']).toBe('Tezgah');
  expect(d.esya.id).toBe('kristal-kure');
  expect(d.bakis).toBe('tezgah');
  expect(d.dukkan.musteriler['kristal-kure']).toMatchObject({ ad: 'Nirel', onceki: { ruh: 'mutlu' } });
  expect(fisSozu(d)).toMatch(/^Nirel: Ben geldim!/);
});
