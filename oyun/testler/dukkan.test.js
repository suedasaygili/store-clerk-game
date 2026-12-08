import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM, esyaBul, MUSTERILER } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, tezgahIletisi, koseHedefi, aletHedefi, hazirla } from '../src/tezgah/dukkan.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';

const hepsiRafta = () => [1, 2, 3, 4, 5, 6].reduce((d) => penceredenAl(d), baslangicDurumu());

test('eşyalar kimliğiyle bulunur', () => {
  expect(esyaBul('kristal-kure')).toBe(KRISTAL_KURE);
  expect(esyaBul('koruyucu-tilsim')).toBe(KORUYUCU_TILSIM);
});

test('başlangıç: müşteriler pencerede sırayla, raf ve tepsi boş', () => {
  const d = baslangicDurumu();
  expect(d.esya).toBe(null);
  expect(d.gelen.alindi).toBe(false);
  expect(d.dukkan).toMatchObject({ pencere: ['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'], raf: [] });
  expect(yeniDukkan().pencere).toEqual(d.dukkan.pencere);
});

test('pencereden almak: ilk müşterinin eşyası rafa konur, sıradaki müşteri pencereye gelir', () => {
  const d = penceredenAl(baslangicDurumu());
  expect(d.dukkan).toMatchObject({ pencere: ['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'], raf: ['kristal-kure'] });
  const d2 = [1, 2, 3, 4, 5].reduce((x) => penceredenAl(x), d);
  expect(d2.dukkan).toMatchObject({ pencere: [], raf: ['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'] });
  expect(penceredenAl(d2)).toBe(d2); // pencere boş: değişmez
});

test('raftan seçmek: eşya tepsiye gelir, raftan çıkar, eşyanın kendi durumu sıfırdan başlar', () => {
  const d = hepsiRafta();
  const { durum, ileti } = raftanSec(d, 'koruyucu-tilsim');
  expect(ileti).toBe(null);
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.gelen).toEqual({ alindi: true, basladi: false, hazir: false, sonSahne: null });
  expect(durum.dukkan).toMatchObject({ pencere: [], raf: ['kristal-kure', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'] });
  expect(durum.run).toEqual({ dolanlar: [] });
});

test('tepsideki eşyaya başlanmadıysa raftan başka eşya seçilebilir: eski eşya rafa döner', () => {
  const d = hepsiRafta();
  const { durum } = raftanSec(raftanSec(d, 'kristal-kure').durum, 'koruyucu-tilsim');
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.dukkan.raf).toEqual(['iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'kristal-kure']);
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
  expect(t1.dukkan).toMatchObject({ pencere: [], raf: ['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'] });
  const t2 = ['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'].reduce((d, id) => teslimEt(raftanSec(d, id).durum), t1);
  expect(t2.dukkan).toMatchObject({ pencere: [...yeniDukkan().pencere, 'ucan-supurge'], raf: [] }); // 2. dalga: Morla Teyze süpürgesini getirir
});

test('tezgâh iletisi duruma göre yönlendirir', () => {
  const b = baslangicDurumu();
  expect(tezgahIletisi(b)).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur');
  const r = hepsiRafta();
  expect(tezgahIletisi(r)).toBe('Raftan bir eşya seç: gelen tepsisine konur');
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
  expect(aletHedefi(kure, 'cam', 'Sabitle')).toEqual({ ileti: 'Sırası gelmedi: önce İncele' });
  expect(aletHedefi(kure, 'run', 'Run')).toEqual({ ileti: 'Kristal küre cam ve kristal köşesinde onarılır' });
  // Onar'a kadar gelinmiş: önceki aletler ve Onar açılır, Parlat açılmaz
  const onarda = gelenGuncelle(kure, { basladi: true, sonSahne: 'Incele', enIleri: 'Onar' });
  expect(aletHedefi(onarda, 'cam', 'Sabitle')).toEqual({ sahne: 'Sabitle' });
  expect(aletHedefi(onarda, 'cam', 'Onar')).toEqual({ sahne: 'Onar' });
  expect(aletHedefi(onarda, 'cam', 'Parlat')).toEqual({ ileti: 'Sırası gelmedi: önce Onar' });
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
  expect(d.musteriler).toEqual(Object.fromEntries(['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan'].map((id) => [id, { tip: 'insan-cadi', varyant: 0 }])));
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

test('fiş sözü: ton başı + eşyanın sözü + getiren müşterinin titizlik cümlesi', async () => {
  const { fisSozu } = await import('../src/tezgah/dukkan.js');
  const d = (tip) => ({ esya: KRISTAL_KURE, dukkan: { pencere: [], raf: [], musteriler: { 'kristal-kure': { tip, varyant: 0 } } } });
  expect(fisSozu(d('insan-soylu'))).toBe(`İyi günler, usta. ${KRISTAL_KURE.musteriSozu} İz istemem, lütfen dikkatli ol!`);
  expect(fisSozu(d('insan-demirci'))).toBe(`Hıh. ${KRISTAL_KURE.musteriSozu} İz istemem, lütfen dikkatli ol!`);
  expect(fisSozu(d('insan-gezgin'))).toBe(`Merhaba merhaba! ${KRISTAL_KURE.musteriSozu} Ufak bir iz dert değil.`);
  expect(fisSozu(d('insan-cadi'))).toBe(`Kader beni buraya getirdi… ${KRISTAL_KURE.musteriSozu}`);
  expect(fisSozu({ esya: KRISTAL_KURE, dukkan: { pencere: [], raf: [] } })).toBe(`Merhaba merhaba! ${KRISTAL_KURE.musteriSozu} Ufak bir iz dert değil.`);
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
  const kalan = MUSTERILER.map((e) => e.id).slice(2); // eşya listesi büyüyünce test kırılmasın
  d = kalan.reduce((d, id) => teslimEt(raftanSec(d, id).durum), d);
  expect(d.dukkan.pencere).toEqual([...yeniDukkan().pencere, 'ucan-supurge']); // 2. dalga: Morla Teyze süpürgesini getirir
  expect(d.dukkan.sikke).toBe(13 + kalan.length * 10);
});

test('sikke: eşya yokken teslim bir şey kazandırmaz; eski durumda (sikke yok) 0 sayılır', async () => {
  const { teslimOdemesi } = await import('../src/tezgah/dukkan.js');
  expect(teslimOdemesi(baslangicDurumu())).toBe(0);
  const d = raftanSec(hepsiRafta(), 'kristal-kure').durum;
  const eski = { ...d, dukkan: { ...d.dukkan, sikke: undefined } };
  expect(teslimEt(eski).dukkan.sikke).toBe(10);
});
