import { test, expect } from 'vitest';
import { KRISTAL_KURE, KORUYUCU_TILSIM, esyaBul } from '../src/veri/esyalar.js';
import { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt, tezgahIletisi, koseHedefi, aletHedefi, hazirla } from '../src/tezgah/dukkan.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';

test('eşyalar kimliğiyle bulunur', () => {
  expect(esyaBul('kristal-kure')).toBe(KRISTAL_KURE);
  expect(esyaBul('koruyucu-tilsim')).toBe(KORUYUCU_TILSIM);
});

test('başlangıç: müşteriler pencerede sırayla, raf ve tepsi boş', () => {
  const d = baslangicDurumu();
  expect(d.esya).toBe(null);
  expect(d.gelen.alindi).toBe(false);
  expect(d.dukkan).toEqual({ pencere: ['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi'], raf: [] });
  expect(yeniDukkan()).toEqual(d.dukkan);
});

test('pencereden almak: ilk müşterinin eşyası rafa konur, sıradaki müşteri pencereye gelir', () => {
  const d = penceredenAl(baslangicDurumu());
  expect(d.dukkan).toEqual({ pencere: ['koruyucu-tilsim', 'iksir-sisesi'], raf: ['kristal-kure'] });
  const d2 = penceredenAl(penceredenAl(d));
  expect(d2.dukkan).toEqual({ pencere: [], raf: ['kristal-kure', 'koruyucu-tilsim', 'iksir-sisesi'] });
  expect(penceredenAl(d2)).toBe(d2); // pencere boş: değişmez
});

test('raftan seçmek: eşya tepsiye gelir, raftan çıkar, eşyanın kendi durumu sıfırdan başlar', () => {
  const d = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const { durum, ileti } = raftanSec(d, 'koruyucu-tilsim');
  expect(ileti).toBe(null);
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.gelen).toEqual({ alindi: true, basladi: false, hazir: false, sonSahne: null });
  expect(durum.dukkan).toEqual({ pencere: [], raf: ['kristal-kure', 'iksir-sisesi'] });
  expect(durum.run).toEqual({ dolanlar: [] });
});

test('tepsideki eşyaya başlanmadıysa raftan başka eşya seçilebilir: eski eşya rafa döner', () => {
  const d = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const { durum } = raftanSec(raftanSec(d, 'kristal-kure').durum, 'koruyucu-tilsim');
  expect(durum.esya).toBe(KORUYUCU_TILSIM);
  expect(durum.dukkan.raf).toEqual(['iksir-sisesi', 'kristal-kure']);
});

test('tepsideki eşyaya başlandıysa başka eşya seçilmez, ileti yönlendirir', () => {
  const d = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const secili = gelenGuncelle(raftanSec(d, 'kristal-kure').durum, { basladi: true });
  const { durum, ileti } = raftanSec(secili, 'koruyucu-tilsim');
  expect(durum).toBe(secili);
  expect(ileti).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
});

test('teslim: tepsi boşalır, raftaki eşyalar kalır; pencere ve raf boşsa yeni müşteriler gelir', () => {
  const d = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const t1 = teslimEt(raftanSec(d, 'kristal-kure').durum);
  expect(t1.esya).toBe(null);
  expect(t1.dukkan).toEqual({ pencere: [], raf: ['koruyucu-tilsim', 'iksir-sisesi'] });
  const t2 = teslimEt(raftanSec(teslimEt(raftanSec(t1, 'koruyucu-tilsim').durum), 'iksir-sisesi').durum);
  expect(t2.dukkan).toEqual(yeniDukkan());
});

test('tezgâh iletisi duruma göre yönlendirir', () => {
  const b = baslangicDurumu();
  expect(tezgahIletisi(b)).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur');
  const r = penceredenAl(penceredenAl(penceredenAl(b)));
  expect(tezgahIletisi(r)).toBe('Raftan bir eşya seç: gelen tepsisine konur');
  expect(tezgahIletisi(raftanSec(r, 'kristal-kure').durum)).toBe('Kristal küre gelen tepsisinde: cam ve kristal köşesine tıkla');
  expect(tezgahIletisi(raftanSec(r, 'koruyucu-tilsim').durum)).toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  expect(tezgahIletisi(hazirla(raftanSec(r, 'koruyucu-tilsim').durum))).toBe('Koruyucu tılsım hazır: tepsiden al, müşteriye ver');
});

test('köşeye tıklamak: tepsideki eşyanın köşesiyse işe girer, değilse ya da tepsi boşsa yönlendirir', () => {
  const r = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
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
  const r = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const h = hazirla(raftanSec(r, 'kristal-kure').durum);
  expect(h.gelen.hazir).toBe(true);
  expect(raftanSec(h, 'koruyucu-tilsim').ileti).toBe('Önce hazır Kristal küre müşterisine verilsin');
});

test('Sueda: alete tıklayınca o aletin ekranı açılır; sırası gelmemiş alet yönlendirir', async () => {
  const { aletHedefi } = await import('../src/tezgah/dukkan.js');
  const r = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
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
  const r = penceredenAl(penceredenAl(penceredenAl(baslangicDurumu())));
  const sise = raftanSec(r, 'iksir-sisesi').durum;
  expect(sise.esya).toBe(IKSIR_SISESI);
  expect(aletHedefi(sise, 'cam', 'Parlat')).toEqual({ ileti: 'İksir şişesinde parlatma tablası kullanılmaz' });
  const kure = raftanSec(r, 'kristal-kure').durum;
  expect(aletHedefi(kure, 'cam', 'Doldur')).toEqual({ ileti: 'Kristal kürede huni kullanılmaz' });
  expect(aletHedefi(kure, 'cam', 'Incele')).toEqual({ sahne: 'Incele' });
});
