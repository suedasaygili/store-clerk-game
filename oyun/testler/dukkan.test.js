import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM, esyaBul } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, tezgahIletisi, koseHedefi, hazirla } from '../src/tezgah/dukkan.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';

test('eşyalar kimliğiyle bulunur', () => {
  expect(esyaBul('kristal-kure')).toBe(KRISTAL_KURE);
  expect(esyaBul('koruyucu-tilsim')).toBe(KORUYUCU_TILSIM);
});

test('başlangıç: müşteriler pencerede sırayla, raf ve tepsi boş', () => {
  const d = baslangicDurumu();
  expect(d.esya).toBe(null);
  expect(d.gelen.alindi).toBe(false);
  expect(d.dukkan).toMatchObject({ pencere: ['kristal-kure', 'koruyucu-tilsim'], raf: [] });
  expect(yeniDukkan().pencere).toEqual(d.dukkan.pencere);
});

test('pencereden almak: ilk müşterinin eşyası rafa konur, sıradaki müşteri pencereye gelir', () => {
  const d = penceredenAl(baslangicDurumu());
  expect(d.dukkan).toMatchObject({ pencere: ['koruyucu-tilsim'], raf: ['kristal-kure'] });
  const d2 = penceredenAl(d);
  expect(d2.dukkan).toMatchObject({ pencere: [], raf: ['kristal-kure', 'koruyucu-tilsim'] });
  expect(penceredenAl(d2)).toBe(d2); // pencere boş: değişmez
});

test('raftan seçmek: eşya tepsiye gelir, raftan çıkar, eşyanın kendi durumu sıfırdan başlar', () => {
  const d = penceredenAl(penceredenAl(baslangicDurumu()));
  const { durum, ileti } = raftanSec(d, 'koruyucu-tilsim');
  expect(ileti).toBe(null);
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.gelen).toEqual({ alindi: true, basladi: false, hazir: false, sonSahne: null });
  expect(durum.dukkan).toMatchObject({ pencere: [], raf: ['kristal-kure'] });
  expect(durum.run).toEqual({ dolanlar: [] });
});

test('tepsideki eşyaya başlanmadıysa raftan başka eşya seçilebilir: eski eşya rafa döner', () => {
  const d = penceredenAl(penceredenAl(baslangicDurumu()));
  const { durum } = raftanSec(raftanSec(d, 'kristal-kure').durum, 'koruyucu-tilsim');
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.dukkan.raf).toEqual(['kristal-kure']);
});

test('tepsideki eşyaya başlandıysa başka eşya seçilmez, ileti yönlendirir', () => {
  const d = penceredenAl(penceredenAl(baslangicDurumu()));
  const secili = gelenGuncelle(raftanSec(d, 'kristal-kure').durum, { basladi: true });
  const { durum, ileti } = raftanSec(secili, 'koruyucu-tilsim');
  expect(durum).toBe(secili);
  expect(ileti).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
});

test('teslim: tepsi boşalır, raftaki eşyalar kalır; pencere ve raf boşsa yeni müşteriler gelir', () => {
  const d = penceredenAl(penceredenAl(baslangicDurumu()));
  const t1 = teslimEt(raftanSec(d, 'kristal-kure').durum);
  expect(t1.esya).toBe(null);
  expect(t1.dukkan).toMatchObject({ pencere: [], raf: ['koruyucu-tilsim'] });
  const t2 = teslimEt(raftanSec(t1, 'koruyucu-tilsim').durum);
  expect(t2.dukkan).toMatchObject({ pencere: yeniDukkan().pencere, raf: [] });
});

test('tezgâh iletisi duruma göre yönlendirir', () => {
  const b = baslangicDurumu();
  expect(tezgahIletisi(b)).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur');
  const r = penceredenAl(penceredenAl(b));
  expect(tezgahIletisi(r)).toBe('Raftan bir eşya seç: gelen tepsisine konur');
  expect(tezgahIletisi(raftanSec(r, 'kristal-kure').durum)).toBe('Kristal küre gelen tepsisinde: cam ve kristal köşesine tıkla');
  expect(tezgahIletisi(raftanSec(r, 'koruyucu-tilsim').durum)).toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  expect(tezgahIletisi(hazirla(raftanSec(r, 'koruyucu-tilsim').durum))).toBe('Koruyucu tılsım hazır: tepsiden al, müşteriye ver');
});

test('köşeye tıklamak: tepsideki eşyanın köşesiyse işe girer, değilse ya da tepsi boşsa yönlendirir', () => {
  const r = penceredenAl(penceredenAl(baslangicDurumu()));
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
  const r = penceredenAl(penceredenAl(baslangicDurumu()));
  const h = hazirla(raftanSec(r, 'kristal-kure').durum);
  expect(h.gelen.hazir).toBe(true);
  expect(raftanSec(h, 'koruyucu-tilsim').ileti).toBe('Önce hazır Kristal küre müşterisine verilsin');
});

test('Sueda: alete tıklayınca o aletin ekranı açılır; sırası gelmemiş alet yönlendirir', async () => {
  const { aletHedefi } = await import('../src/tezgah/dukkan.js');
  const r = penceredenAl(penceredenAl(baslangicDurumu()));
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

// --- Müşteri tipleri: her eşyanın bir müşterisi (görünüş adımı) ---
import { musteriOf } from '../src/tezgah/dukkan.js';
import { VARSAYILAN_MUSTERI } from '../src/veri/musteriTipleri.js';

test('yeni dükkânda her eşyaya bir müşteri atanır', () => {
  const d = yeniDukkan(() => 0);
  expect(d.musteriler).toEqual({ 'kristal-kure': { tip: 'insan-cadi', varyant: 0 }, 'koruyucu-tilsim': { tip: 'insan-cadi', varyant: 0 } });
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
  expect(yeni.pencere).toEqual(['kristal-kure', 'koruyucu-tilsim']);
  expect(Object.keys(yeni.musteriler)).toEqual(['kristal-kure', 'koruyucu-tilsim']);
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
  expect(dk.gelis).toEqual({ 'kristal-kure': 1000, 'koruyucu-tilsim': 1000 });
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
