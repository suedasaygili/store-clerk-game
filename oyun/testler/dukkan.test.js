import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM, esyaBul, MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, tezgahIletisi, koseHedefi, aletHedefi, hazirla } from '../src/tezgah/dukkan.js';
import { dalganinYeniEsyalari } from '../src/veri/yeniEsyalar.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';

// 1. dalga: sıradakiler + listeden bu dalgada gelen eşyalar (hikâye)
const HEPSI = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
const haric = (...ids) => HEPSI.filter((id) => !ids.includes(id));
const hepsiRafta = () => HEPSI.reduce((d) => penceredenAl(d), baslangicDurumu());

test('eşyalar kimliğiyle bulunur', () => {
  expect(esyaBul('kristal-kure')).toBe(KRISTAL_KURE);
  expect(esyaBul('koruyucu-tilsim')).toBe(KORUYUCU_TILSIM);
});

test('başlangıç: müşteriler pencerede sırayla, raf ve tepsi boş', () => {
  const d = baslangicDurumu();
  expect(d.esya).toBe(null);
  expect(d.gelen.alindi).toBe(false);
  expect(d.dukkan).toMatchObject({ pencere: HEPSI, raf: [] });
  expect([...yeniDukkan().pencere, ...dalganinYeniEsyalari(1)]).toEqual(d.dukkan.pencere); // hikâyesiz dükkânda yeni eşya yok
});

test('pencereden almak: ilk müşterinin eşyası rafa konur, sıradaki müşteri pencereye gelir', () => {
  const d = penceredenAl(baslangicDurumu());
  expect(d.dukkan).toMatchObject({ pencere: haric('kristal-kure'), raf: ['kristal-kure'] });
  const d2 = HEPSI.slice(1).reduce((x) => penceredenAl(x), d);
  expect(d2.dukkan).toMatchObject({ pencere: [], raf: HEPSI });
  expect(penceredenAl(d2)).toBe(d2); // pencere boş: değişmez
});

test('raftan seçmek: eşya tepsiye gelir, raftan çıkar, eşyanın kendi durumu sıfırdan başlar', () => {
  const d = hepsiRafta();
  const { durum, ileti } = raftanSec(d, 'koruyucu-tilsim');
  expect(ileti).toBe(null);
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.gelen).toEqual({ alindi: true, basladi: false, hazir: false, sonSahne: null });
  expect(durum.dukkan).toMatchObject({ pencere: [], raf: haric('koruyucu-tilsim') });
  expect(durum.run).toEqual({ dolanlar: [] });
});

test('tepsideki eşyaya başlanmadıysa raftan başka eşya seçilebilir: eski eşya rafa döner', () => {
  const d = hepsiRafta();
  const { durum } = raftanSec(raftanSec(d, 'kristal-kure').durum, 'koruyucu-tilsim');
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.dukkan.raf).toEqual([...haric('kristal-kure', 'koruyucu-tilsim'), 'kristal-kure']);
});

test('tepsideki eşyaya başlandıysa başka eşya seçilmez, ileti yönlendirir', () => {
  const d = hepsiRafta();
  const secili = gelenGuncelle(raftanSec(d, 'kristal-kure').durum, { basladi: true });
  const { durum, ileti } = raftanSec(secili, 'koruyucu-tilsim');
  expect(durum).toBe(secili);
  expect(ileti).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
});

test('teslim: tepsi boşalır, raftaki eşyalar kalır; pencere ve raf boşsa yeni müşteriler gelir', () => {
  const d = hepsiRafta();
  const t1 = teslimEt(raftanSec(d, 'kristal-kure').durum);
  expect(t1.esya).toBe(null);
  expect(t1.dukkan).toMatchObject({ pencere: [], raf: haric('kristal-kure') });
  const t2 = haric('kristal-kure').reduce((d, id) => teslimEt(raftanSec(d, id).durum), t1);
  expect(t2.dukkan).toMatchObject({ pencere: [...yeniDukkan().pencere, ...dalganinYeniEsyalari(2), 'ucan-supurge'], raf: [] }); // 2. dalga: Morla Teyze süpürgesini getirir
});

test('tezgâh iletisi duruma göre yönlendirir', () => {
  const b = baslangicDurumu();
  expect(tezgahIletisi(b)).toBe('Müşteri pencerede bekliyor. Uzattığı eşyaya tıkla, rafa konsun.');
  const r = hepsiRafta();
  expect(tezgahIletisi(r)).toBe('Raftan bir eşya seç, gelen tepsisine konsun');
  expect(tezgahIletisi(raftanSec(r, 'kristal-kure').durum)).toBe('Kristal küre gelen tepsisinde: cam ve kristal köşesine tıkla');
  expect(tezgahIletisi(raftanSec(r, 'koruyucu-tilsim').durum)).toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  expect(tezgahIletisi(hazirla(raftanSec(r, 'koruyucu-tilsim').durum))).toBe('Koruyucu tılsım hazır: tepsiden al, müşteriye ver');
});

test('köşeye tıklamak: tepsideki eşyanın köşesiyse işe girer, değilse ya da tepsi boşsa yönlendirir', () => {
  const r = hepsiRafta();
  expect(koseHedefi(r, 'cam')).toEqual({ ileti: 'Önce raftan bir eşya seç' });
  const kure = raftanSec(r, 'kristal-kure').durum;
  expect(koseHedefi(kure, 'cam')).toEqual({ sahne: 'Incele' });
  expect(koseHedefi(kure, 'run')).toEqual({ ileti: 'Kristal küre cam ve kristal köşesinde onarılır' });
  const tilsim = raftanSec(r, 'koruyucu-tilsim').durum;
  expect(koseHedefi(tilsim, 'run')).toEqual({ sahne: 'Run' });
  // Yarıda bırakılan iş kaldığı yerden sürer
  expect(koseHedefi({ ...kure, gelen: { ...kure.gelen, basladi: true, sonSahne: 'Onar' } }, 'cam')).toEqual({ sahne: 'Onar' });
  expect(koseHedefi(hazirla(kure), 'cam')).toEqual({ ileti: 'Kristal küre hazır: tepsiden al, müşteriye ver' });
});

test('hazırla: iş bitti, eşya hazır tepsisinde; raftan yenisi alınmaz', () => {
  const r = hepsiRafta();
  const h = hazirla(raftanSec(r, 'kristal-kure').durum);
  expect(h.gelen.hazir).toBe(true);
  expect(raftanSec(h, 'koruyucu-tilsim').ileti).toBe('Önce hazır Kristal küre müşterisine verilsin');
});

test('Sueda: alete tıklayınca o aletin ekranı açılır; sırası gelmemiş alet yönlendirir', async () => {
  const { aletHedefi } = await import('../src/tezgah/dukkan.js');
  const r = hepsiRafta();
  const kure = raftanSec(r, 'kristal-kure').durum;
  expect(aletHedefi(kure, 'cam', 'Incele')).toEqual({ sahne: 'Incele' });
  expect(aletHedefi(kure, 'cam', 'Sabitle')).toEqual({ ileti: 'Daha sırası gelmedi, önce İncele' });
  expect(aletHedefi(kure, 'run', 'Run')).toEqual({ ileti: 'Kristal küre cam ve kristal köşesinde onarılır' });
  // Onar'a kadar gelinmiş: önceki aletler ve Onar açılır, Parlat açılmaz
  const onarda = gelenGuncelle(kure, { basladi: true, sonSahne: 'Incele', enIleri: 'Onar' });
  expect(aletHedefi(onarda, 'cam', 'Sabitle')).toEqual({ sahne: 'Sabitle' });
  expect(aletHedefi(onarda, 'cam', 'Onar')).toEqual({ sahne: 'Onar' });
  expect(aletHedefi(onarda, 'cam', 'Parlat')).toEqual({ ileti: 'Daha sırası gelmedi, önce Onar' });
  expect(aletHedefi(raftanSec(r, 'koruyucu-tilsim').durum, 'run', 'Run')).toEqual({ sahne: 'Run' });
  expect(aletHedefi(hazirla(kure), 'cam', 'Incele')).toEqual({ ileti: 'Kristal küre hazır: tepsiden al, müşteriye ver' });
});

test('akışında olmayan alete tıklamak yönlendirir: şişede parlatma tablası, kürede huni kullanılmaz', async () => {
  const { IKSIR_SISESI } = await import('../src/veri/esyalar.js');
  const r = hepsiRafta();
  const sise = raftanSec(r, 'iksir-sisesi').durum;
  expect(sise.esya).toBe(IKSIR_SISESI);
  expect(aletHedefi(sise, 'cam', 'Parlat')).toEqual({ ileti: 'İksir şişesinde parlatma tablası kullanılmaz' });
  const kure = raftanSec(r, 'kristal-kure').durum;
  expect(aletHedefi(kure, 'cam', 'Doldur')).toEqual({ ileti: 'Kristal kürede huni kullanılmaz' });
  expect(aletHedefi(kure, 'cam', 'Incele')).toEqual({ sahne: 'Incele' });
});

// --- Müşteri tipleri: her eşyanın bir müşterisi (görünüş adımı) ---
import { musteriOf } from '../src/tezgah/dukkan.js';
import { VARSAYILAN_MUSTERI } from '../src/veri/musteriTipleri.js';

test('yeni dükkânda her eşyaya bir müşteri atanır', () => {
  const d = yeniDukkan(() => 0);
  expect(d.musteriler).toMatchObject(Object.fromEntries(MUSTERILER.map((e) => e.id).map((id) => [id, { tip: 'insan-cadi', varyant: 0 }]))); // + ad (hatırlama)
  const rastgele = yeniDukkan();
  for (const id of rastgele.pencere) expect(rastgele.musteriler[id]).toMatchObject({ tip: expect.any(String), varyant: expect.any(Number) });
});

test('eşya pencere → raf → tepsi → hazır yolunda müşterisi değişmez', () => {
  let d = baslangicDurumu(yeniDukkan(Math.random));
  const ilk = musteriOf(d, 'kristal-kure');
  d = penceredenAl(d);
  d = raftanSec(d, 'kristal-kure').durum;
  d = hazirla(gelenGuncelle(d, { basladi: true }));
  expect(musteriOf(d, 'kristal-kure')).toEqual(ilk);
});

test('teslim: pencere ve raf dolu kaldıkça müşteriler korunur, boşalınca yenileri gelir', () => {
  let d = baslangicDurumu(yeniDukkan(() => 0.5));
  const eski = d.dukkan.musteriler;
  d = raftanSec(penceredenAl(d), 'kristal-kure').durum;
  expect(teslimEt(d).dukkan.musteriler).toEqual(eski);
  const bos = { ...d, dukkan: { pencere: [], raf: [], musteriler: eski } };
  const yeni = teslimEt(bos).dukkan;
  const hepsi = MUSTERILER.map((e) => e.id);
  expect(yeni.pencere).toEqual(hepsi);
  expect(Object.keys(yeni.musteriler)).toEqual(hepsi);
});

test('müşterisi kayıtlı olmayan eşya varsayılan müşteriyle gelir', () => {
  expect(musteriOf({ dukkan: { pencere: [], raf: [] } }, 'x')).toEqual(VARSAYILAN_MUSTERI);
  expect(musteriOf({ dukkan: { pencere: [], raf: [], musteriler: {} } }, 'x')).toEqual(VARSAYILAN_MUSTERI);
});

test('fiş sözü: ton başı + eşyanın sözü + getiren müşterinin titizlik cümlesi (tırnaksız, tek ağız)', async () => {
  const { fisSozu } = await import('../src/tezgah/dukkan.js');
  const d = (tip) => ({ esya: KRISTAL_KURE, dukkan: { pencere: [], raf: [], musteriler: { 'kristal-kure': { tip, varyant: 0 } } } });
  expect(fisSozu(d('insan-soylu'))).toBe(`İyi günler. Size bir işim düştü. Düşürdüm, artık geleceği bulanık gösteriyor. Bir çizik bile olmasın, ona göre.`);
  expect(fisSozu(d('insan-demirci'))).toBe(`Hıh. Düşürdüm, artık geleceği bulanık gösteriyor. Bir çizik bile olmasın, ona göre.`);
  expect(fisSozu(d('insan-gezgin'))).toBe(`Selaaam! Düşürdüm, artık geleceği bulanık gösteriyor. Biraz iz kalsa da olur, takılmam.`);
  expect(fisSozu(d('insan-cadi'))).toBe(`Kimse görmeden halledelim. Düşürdüm, artık geleceği bulanık gösteriyor.`);
  expect(fisSozu({ esya: KRISTAL_KURE, dukkan: { pencere: [], raf: [] } })).toBe(`Selaaam! Düşürdüm, artık geleceği bulanık gösteriyor. Biraz iz kalsa da olur, takılmam.`);
});

test('sabır: müşteri pencereye geldiği an bekleyiş başlar; süresi dolunca sabırsız', async () => {
  const { sabirsizMi } = await import('../src/tezgah/dukkan.js');
  const dk = yeniDukkan(() => 0, 1000);
  expect(dk.gelis).toEqual(Object.fromEntries(MUSTERILER.map((e) => [e.id, 1000])));
  const d = { ...baslangicDurumu(dk), dukkan: { ...dk, musteriler: { ...dk.musteriler, 'kristal-kure': { tip: 'insan-postaci', varyant: 0 } } } };
  expect(sabirsizMi(d, 'kristal-kure', 1000 + 119999)).toBe(false);
  expect(sabirsizMi(d, 'kristal-kure', 1000 + 120001)).toBe(true);
  expect(sabirsizMi(d, 'koruyucu-tilsim', 1000 + 120001)).toBe(false); // İnsan · Cadı: orta (4 dk)
  // rafa koyma ve seçme bekleyişi sıfırlamaz
  const secildi = raftanSec(penceredenAl(d), 'kristal-kure').durum;
  expect(sabirsizMi(secildi, 'kristal-kure', 1000 + 120001)).toBe(true);
  // kaydı olmayan müşteri sabırsızlanmaz
  expect(sabirsizMi({ dukkan: { pencere: [], raf: [] } }, 'kristal-kure', 1e12)).toBe(false);
});

// Altın sikke (Sueda, 2026-12-07)
test('sikke: başta 0; teslimde müşterinin ödemesi eklenir, yeni dalgada korunur', async () => {
  const { odeme, musteriTepkisi } = await import('../src/aletler/teslim/teslimKurallari.js');
  const { titizlik } = await import('../src/veri/musteriTipleri.js');
  const { teslimOdemesi } = await import('../src/tezgah/dukkan.js');
  expect(baslangicDurumu().dukkan.sikke).toBe(0);
  expect(yeniDukkan().sikke).toBe(0);
  let d = raftanSec(hepsiRafta(), 'kristal-kure').durum;
  // izsiz teslim: müşteri mutlu, 10 sikke
  expect(teslimOdemesi(d)).toBe(10);
  d = teslimEt(d);
  expect(d.dukkan.sikke).toBe(10);
  // 5 kalıcı iz: her titizlikte üzgün, 3 sikke
  const izli = (d, id) => ({ ...raftanSec(d, id).durum, hasarlar: ['a', 'b', 'c', 'd', 'e'] });
  const t = izli(d, 'koruyucu-tilsim');
  const beklenen = odeme(musteriTepkisi(t.hasarlar, t.esya, titizlik(musteriOf(t, 'koruyucu-tilsim').tip)).ruh);
  expect(beklenen).toBe(3);
  expect(teslimOdemesi(t)).toBe(3);
  d = teslimEt(t);
  expect(d.dukkan.sikke).toBe(13);
  // kalan dört eşya teslim edilince pencere ve raf boşalır, yeni dalga gelir; sikke korunur
  const kalan = HEPSI.slice(2); // eşya listesi büyüyünce test kırılmasın
  d = kalan.reduce((d, id) => teslimEt(raftanSec(d, id).durum), d);
  expect(d.dukkan.pencere).toEqual([...yeniDukkan().pencere, ...dalganinYeniEsyalari(2), 'ucan-supurge']); // 2. dalga: Morla Teyze süpürgesini getirir
  expect(d.dukkan.sikke).toBe(13 + kalan.length * 10);
});

test('sikke: eşya yokken teslim bir şey kazandırmaz; eski durumda (sikke yok) 0 sayılır', async () => {
  const { teslimOdemesi } = await import('../src/tezgah/dukkan.js');
  expect(teslimOdemesi(baslangicDurumu())).toBe(0);
  const d = raftanSec(hepsiRafta(), 'kristal-kure').durum;
  const eski = { ...d, dukkan: { ...d.dukkan, sikke: undefined } };
  expect(teslimEt(eski).dukkan.sikke).toBe(10);
});

// --- Müşteri hatırlaması (Sueda 2026-12-11: herkese isim, bazıları geri gelir) ---
import { fisSozu, konusanAdi, ozelSoz } from '../src/tezgah/dukkan.js';
import { ISIMLER } from '../src/musteri/hatirlama.js';
import { yeniOyunDurumu as yod } from '../src/durum/oyunDurumu.js';

test('hatırlama: yeni dükkânda her sıradan müşterinin türüne uygun bir adı var', () => {
  const d = baslangicDurumu();
  const hepsi = Object.values(ISIMLER).flat();
  for (const m of Object.values(d.dukkan.musteriler)) if (!m.ozel) expect(hepsi).toContain(m.ad);
});

test('hatırlama: teslim edilen iş deftere yazılır ve defter yeni dalgaya taşınır', () => {
  let d = baslangicDurumu(yeniDukkan(() => 0.5, 0));
  for (const id of [...d.dukkan.pencere]) d = penceredenAl(d);
  const ilk = teslimEt(raftanSec(d, 'kristal-kure').durum, () => 0.9);
  expect(ilk.dukkan.defter).toHaveLength(1);
  expect(ilk.dukkan.defter[0]).toMatchObject({ esya: 'kristal-kure', ruh: 'mutlu', ad: d.dukkan.musteriler['kristal-kure'].ad });
  const son = ilk.dukkan.raf.reduce((x, id) => teslimEt(raftanSec(x, id).durum, () => 0.9), ilk);
  expect(son.dukkan.pencere.length).toBeGreaterThan(0); // yeni dalga geldi
  expect(son.dukkan.defter.length).toBe(d.dukkan.pencere.length + d.dukkan.raf.length);
});

test('hatırlama: yeni dalgada şans tutarsa defterden müşteriler aynı yüz ve adla, önceki ziyaretiyle gelir', () => {
  let d = baslangicDurumu(yeniDukkan(() => 0.5, 0));
  for (const id of [...d.dukkan.pencere]) d = penceredenAl(d);
  const eskiler = Object.values(d.dukkan.musteriler).map((m) => m.ad);
  const yeni = d.dukkan.raf.reduce((x, id) => teslimEt(raftanSec(x, id).durum, () => 0), d).dukkan;
  const donenler = Object.values(yeni.musteriler).filter((m) => m.onceki);
  expect(donenler.length).toBeGreaterThan(0);
  for (const m of donenler) { expect(eskiler).toContain(m.ad); expect(m.onceki.ruh).toBe('mutlu'); }
  const adlar = Object.values(yeni.musteriler).map((m) => m.ad).filter(Boolean);
  expect(new Set(adlar).size).toBe(adlar.length); // aynı ad iki kez yok
});

test('hatırlama: fiş sözü müşterinin adıyla başlar; geri gelen geçen tamiri anar', () => {
  const musteri = { tip: 'elf-okcu', varyant: 0, ad: 'Nirel' };
  const d = yod(KRISTAL_KURE, { pencere: [], raf: [], musteriler: { 'kristal-kure': musteri } });
  expect(konusanAdi(d)).toBe('Nirel');
  expect(fisSozu(d)).toMatch(/^Nirel: /);
  const donen = yod(KRISTAL_KURE, { pencere: [], raf: [], musteriler: { 'kristal-kure': { ...musteri, onceki: { esya: 'iksir-sisesi', ruh: 'mutlu', iz: 0, paket: true } } } });
  expect(fisSozu(donen)).toMatch(/^Nirel: Beni hatırladın mı\? O kurdeleyi/);
  expect(fisSozu({ ...donen, dukkan: { ...donen.dukkan, musteriler: { 'kristal-kure': { ...musteri, onceki: { esya: 'iksir-sisesi', ruh: 'mutlu', iz: 0, paket: false } } } } })).toMatch(/^Nirel: Ben geldim! İksir şişesi hâlâ pırıl pırıl\./);
  const adsiz = yod(KRISTAL_KURE, { pencere: [], raf: [], musteriler: { 'kristal-kure': { tip: 'elf-okcu', varyant: 0 } } });
  expect(fisSozu(adsiz)).not.toMatch(/^[^ ]+: /); // eski kayıt: ad yoksa önek de yok
});

test('hatırlama: özel müşteri tekrar ziyaretinde Teslim’de geçen tamire göre ek söz söyler (fiş dar, orada değil)', () => {
  const dukkan = (defter) => ({ pencere: [], raf: [], musteriler: { 'koruyucu-tilsim': { tip: 'cuce-demirci', varyant: 0, ozel: 'grimsa' } }, hikaye: { dalga: 4, kehanet: null, hatiralar: [] }, defter });
  const kayit = { ad: null, ozel: 'grimsa', tip: 'cuce-demirci', varyant: 0, esya: 'koruyucu-tilsim', ruh: 'uzgun', iz: 3, paket: false };
  expect(konusanAdi(yod(KORUYUCU_TILSIM, dukkan([])))).toBe('Grimsa');
  expect(ozelSoz(yod(KORUYUCU_TILSIM, dukkan([kayit])))).toBe('Geçen sefer biraz iz kalmıştı, bakalım bu sefer nasıl. Fena değil. Gerçekten fena değil.');
  expect(ozelSoz(yod(KORUYUCU_TILSIM, dukkan([])))).toBe('Fena değil. Gerçekten fena değil.');
  expect(fisSozu(yod(KORUYUCU_TILSIM, dukkan([kayit])))).not.toMatch(/Geçen sefer biraz iz/);
});

// --- Pencere balonu (Sueda 2026-12-11: "müşterilerin söyledikleri penceredeyken de bir balonda yazsın") ---
import { penceredekiSoz } from '../src/tezgah/dukkan.js';

test('pencere balonu: penceredeki müşterinin sözü, fişteki sözle aynı; pencere boşsa yok', () => {
  const d = baslangicDurumu(yeniDukkan(() => 0, 0));
  const id = d.dukkan.pencere[0];
  expect(penceredekiSoz(d, id)).toBe(fisSozu({ ...d, esya: esyaBul(id) }));
  expect(penceredekiSoz(d, id)).toMatch(/^Ayla: /);
  expect(penceredekiSoz(d, null)).toBe(null);
});
