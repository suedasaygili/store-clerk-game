// Mini oyunlar 1. adım: her dalgada oyun teklif eden ziyaretçi (Sueda 2026-12-09).
import { test, expect } from 'vitest';
import { MINI_OYUNLAR, oyunSirasi, dalganinOyunu, yeniZiyaretci, ziyaretciGorunurMu, teklifiReddet, oyunaBasla, oduluVer, ODUL } from '../src/miniOyun/ziyaretciKurallari.js';
import { MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, hazirla } from '../src/tezgah/dukkan.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';

const HEPSI = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
const sirali = () => { let i = 0; return () => ((i++ * 0.37) % 1); };

test('12 oyun, yapılanlar (Rün 21, Kazı kazan, Kristal hafıza, Üç şişe, Büyülü zar, Yüksek-alçak, İksir karıştır, Sikke çevir, Rün çarkı, Kedi kupası, Takas pazarlığı, Yıldız falı); sıra 12 oyunun karışık hâli', () => {
  expect(MINI_OYUNLAR.length).toBe(12);
  expect(MINI_OYUNLAR.find((o) => o.id === 'run21')).toMatchObject({ ad: 'Rün 21', yapildi: true });
  expect(MINI_OYUNLAR.find((o) => o.id === 'kazi-kazan')).toMatchObject({ ad: 'Kazı kazan parşömen', yapildi: true, sahne: 'KaziKazan' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'kristal-hafiza')).toMatchObject({ ad: 'Kristal hafıza', yapildi: true, sahne: 'KristalHafiza' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'uc-sise')).toMatchObject({ ad: 'Üç şişe', yapildi: true, sahne: 'UcSise' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'buyulu-zar')).toMatchObject({ ad: 'Büyülü zar', yapildi: true, sahne: 'BuyuluZar' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'yuksek-alcak')).toMatchObject({ yapildi: true, sahne: 'YuksekAlcak' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'iksir-karistir')).toMatchObject({ yapildi: true, sahne: 'IksirKaristir' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'sikke-cevir')).toMatchObject({ yapildi: true, sahne: 'SikkeCevir' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'run-carki')).toMatchObject({ yapildi: true, sahne: 'RunCarki' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'kedi-kupasi')).toMatchObject({ yapildi: true, sahne: 'KediKupasi' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'takas-pazarligi')).toMatchObject({ yapildi: true, sahne: 'TakasPazarligi' });
  expect(MINI_OYUNLAR.find((o) => o.id === 'yildiz-fali')).toMatchObject({ yapildi: true, sahne: 'YildizFali' });
  expect(MINI_OYUNLAR.every((o) => o.yapildi)).toBe(true); // 12 oyunun hepsi
  for (const o of MINI_OYUNLAR.filter((x) => x.yapildi)) expect(o.davet).toEqual(expect.any(String));
  const s = oyunSirasi(sirali());
  expect([...s].sort()).toEqual(MINI_OYUNLAR.map((o) => o.id).sort());
});

test('dalganın oyunu: sıradaki yapılmış oyun (yapılmamışlar atlanır); dalga sırayı döndürür', () => {
  const s = MINI_OYUNLAR.map((o) => o.id);
  const yapilmis = MINI_OYUNLAR.filter((o) => o.yapildi).map((o) => o.id);
  expect(yapilmis).toEqual(['run21', 'kazi-kazan', 'kristal-hafiza', 'uc-sise', 'buyulu-zar', 'yuksek-alcak', 'iksir-karistir', 'sikke-cevir', 'run-carki', 'kedi-kupasi', 'takas-pazarligi', 'yildiz-fali']);
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 12 } })).toBe('yildiz-fali');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 11 } })).toBe('takas-pazarligi');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 10 } })).toBe('kedi-kupasi');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 9 } })).toBe('run-carki');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 8 } })).toBe('sikke-cevir');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 7 } })).toBe('iksir-karistir');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 6 } })).toBe('yuksek-alcak');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 5 } })).toBe('buyulu-zar');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 3 } })).toBe('kristal-hafiza');
  expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga: 4 } })).toBe('uc-sise');
  for (const dalga of [1, 13]) expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga } })).toBe('run21');
  for (const dalga of [2, 14]) expect(dalganinOyunu({ oyunSirasi: s, hikaye: { dalga } })).toBe('kazi-kazan');
  expect(dalganinOyunu({})).toBe('run21'); // eski kayıt: sıra ve hikâye yok
});

test('yeni dükkân: sıra ve bekleyen ziyaretçi; ödül tablosu', () => {
  const d = yeniDukkan(() => 0);
  expect(d.oyunSirasi.length).toBe(12);
  expect(d.ziyaretci).toMatchObject({ oyun: dalganinOyunu(d), hal: 'bekliyor' });
  expect(MINI_OYUNLAR.filter((o) => o.yapildi).map((o) => o.id)).toContain(d.ziyaretci.oyun);
  expect(d.ziyaretci.tip).toEqual(expect.objectContaining({ tip: expect.any(String) }));
  expect(ODUL).toEqual({ kazandi: 12, berabere: 4, kaybetti: 0 });
  expect(yeniZiyaretci(d, () => 0).hal).toBe('bekliyor');
});

test('görünür: pencere boş, hazır eşyanın sahibi beklemiyor, ziyaretçi bekliyor', () => {
  let d = baslangicDurumu();
  expect(ziyaretciGorunurMu(d)).toBe(false); // pencerede müşteri var
  d = HEPSI.reduce((x) => penceredenAl(x), d);
  expect(d.dukkan.pencere).toEqual([]);
  expect(ziyaretciGorunurMu(d)).toBe(true);
  const hazir = hazirla(raftanSec(d, 'kristal-kure').durum);
  expect(ziyaretciGorunurMu(hazir)).toBe(false); // sahibi pencerede bekliyor
  expect(ziyaretciGorunurMu({ ...d, dukkan: { ...d.dukkan, ziyaretci: undefined } })).toBe(false);
});

test('reddet: gider, ileti; oyna: oynandı; ödül sikkeye eklenir (kaybetmek düşürmez)', () => {
  const d = HEPSI.reduce((x) => penceredenAl(x), baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 5 }));
  const r = teklifiReddet(d);
  expect(r.durum.dukkan.ziyaretci.hal).toBe('gitti');
  expect(r.ileti).toBe('Ziyaretçi el salladı: başka zaman uğrayacak');
  expect(ziyaretciGorunurMu(r.durum)).toBe(false);
  const o = oyunaBasla(d);
  expect(o.dukkan.ziyaretci.hal).toBe('oynandi');
  expect(ziyaretciGorunurMu(o)).toBe(false);
  expect(oduluVer(o, 'kazandi').dukkan.sikke).toBe(17);
  expect(oduluVer(o, 'berabere').dukkan.sikke).toBe(9);
  expect(oduluVer(o, 'kaybetti').dukkan.sikke).toBe(5);
});

test('yeni dalgada yeni ziyaretçi bekler; sıra korunur', () => {
  let d = HEPSI.reduce((x) => penceredenAl(x), baslangicDurumu());
  const sira = d.dukkan.oyunSirasi;
  d = teklifiReddet(d).durum;
  d = HEPSI.reduce((x, id) => teslimEt(raftanSec(x, id).durum), d);
  expect(d.dukkan.hikaye.dalga).toBe(2);
  expect(d.dukkan.ziyaretci.hal).toBe('bekliyor');
  expect(d.dukkan.oyunSirasi).toEqual(sira);
});

test('kısayollar: ziyaretci (pencere boş, bekliyor), run21 (oynuyor)', async () => {
  const { hazirDurum, ekranSahnesi, ekranEsyasi } = await import('../src/durum/hazirDurumlar.js');
  expect(ekranSahnesi('run21')).toBe('Run21');
  expect(ekranSahnesi('ziyaretci')).toBe('Tezgah');
  const z = hazirDurum('ziyaretci', ekranEsyasi('ziyaretci'));
  expect(ziyaretciGorunurMu(z)).toBe(true);
  expect(z.dukkan.sikke).toBe(20);
  expect(hazirDurum('run21', ekranEsyasi('run21')).dukkan.ziyaretci.hal).toBe('oynandi');
  expect(ekranSahnesi('kazi-kazan')).toBe('KaziKazan');
  expect(hazirDurum('kazi-kazan', ekranEsyasi('kazi-kazan')).dukkan.ziyaretci).toMatchObject({ oyun: 'kazi-kazan', hal: 'oynandi' });
  expect(ekranSahnesi('kristal-hafiza')).toBe('KristalHafiza');
  expect(hazirDurum('kristal-hafiza', ekranEsyasi('kristal-hafiza')).dukkan.ziyaretci).toMatchObject({ oyun: 'kristal-hafiza', hal: 'oynandi' });
  expect(ekranSahnesi('uc-sise')).toBe('UcSise');
  expect(hazirDurum('uc-sise', ekranEsyasi('uc-sise')).dukkan.ziyaretci).toMatchObject({ oyun: 'uc-sise', hal: 'oynandi' });
  expect(ekranSahnesi('buyulu-zar')).toBe('BuyuluZar');
  expect(hazirDurum('buyulu-zar', ekranEsyasi('buyulu-zar')).dukkan.ziyaretci).toMatchObject({ oyun: 'buyulu-zar', hal: 'oynandi' });
  expect(ekranSahnesi('yuksek-alcak')).toBe('YuksekAlcak');
  expect(hazirDurum('yuksek-alcak', ekranEsyasi('yuksek-alcak')).dukkan.ziyaretci).toMatchObject({ oyun: 'yuksek-alcak', hal: 'oynandi' });
  expect(ekranSahnesi('iksir-karistir')).toBe('IksirKaristir');
  expect(hazirDurum('iksir-karistir', ekranEsyasi('iksir-karistir')).dukkan.ziyaretci).toMatchObject({ oyun: 'iksir-karistir', hal: 'oynandi' });
  expect(ekranSahnesi('sikke-cevir')).toBe('SikkeCevir');
  expect(hazirDurum('sikke-cevir', ekranEsyasi('sikke-cevir')).dukkan.ziyaretci).toMatchObject({ oyun: 'sikke-cevir', hal: 'oynandi' });
  expect(ekranSahnesi('run-carki')).toBe('RunCarki');
  expect(hazirDurum('run-carki', ekranEsyasi('run-carki')).dukkan.ziyaretci).toMatchObject({ oyun: 'run-carki', hal: 'oynandi' });
  expect(ekranSahnesi('kedi-kupasi')).toBe('KediKupasi');
  expect(hazirDurum('kedi-kupasi', ekranEsyasi('kedi-kupasi')).dukkan.ziyaretci).toMatchObject({ oyun: 'kedi-kupasi', hal: 'oynandi' });
  expect(ekranSahnesi('takas-pazarligi')).toBe('TakasPazarligi');
  expect(hazirDurum('takas-pazarligi', ekranEsyasi('takas-pazarligi')).dukkan.ziyaretci).toMatchObject({ oyun: 'takas-pazarligi', hal: 'oynandi' });
  expect(ekranSahnesi('yildiz-fali')).toBe('YildizFali');
  expect(hazirDurum('yildiz-fali', ekranEsyasi('yildiz-fali')).dukkan.ziyaretci).toMatchObject({ oyun: 'yildiz-fali', hal: 'oynandi' });
});
