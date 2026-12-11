// Sandık (Sueda 2026-12-11): kilitli sandık, anahtarı Yaşlı Orin 2. gelişinde verir (hikâyeli ödül, sikkeyle alınmaz).
import { describe, test, expect } from 'vitest';
import { anahtarVarMi, anahtarVerilirMi, sandigaTikla, ANAHTAR_SOZU, KILITLI_ILETI } from '../src/sandik/sandikKurallari.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, teslimEt, ozelSoz, penceredenAl, raftanSec } from '../src/tezgah/dukkan.js';
import { YASLI_ORIN } from '../src/veri/ozelMusteriler.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM } from '../src/veri/esyalar.js';
import { EKRANLAR, hazirDurum } from '../src/durum/hazirDurumlar.js';

const hikaye = (dalga) => ({ ...yeniHikaye(), dalga });
const dukkanDalga = (dalga) => baslangicDurumu(yeniDukkan(() => 0, 0, hikaye(dalga)));
const hepsiniAl = (d) => { const s = penceredenAl(d); return s === d ? d : hepsiniAl(s); };
const teslim = (d, id) => teslimEt(raftanSec(hepsiniAl(d), id).durum, () => 0, 0);
const dalgayiBitir = (d) => { // pencere ve raf boşalana kadar teslim et
  const dalga = d.dukkan.hikaye.dalga;
  while (d.dukkan.hikaye.dalga === dalga) d = teslim(d, [...d.dukkan.raf, ...d.dukkan.pencere][0]);
  return d;
};

describe('sandık: anahtar', () => {
  test('yeni dükkânda sandık kilitli; tıklayınca ileti yönlendirir', () => {
    const dk = yeniDukkan(() => 0);
    expect(anahtarVarMi(dk)).toBe(false);
    expect(sandigaTikla(dk)).toEqual({ ileti: KILITLI_ILETI });
    expect(KILITLI_ILETI).toBe('Kilitli. Anahtarı kimde acaba?');
  });
  test('anahtar varsa sandık ekranı açılır', () => {
    const dk = { ...yeniDukkan(() => 0), sandik: { anahtar: true } };
    expect(anahtarVarMi(dk)).toBe(true);
    expect(sandigaTikla(dk)).toEqual({ sahne: 'Sandik' });
  });
  test('anahtarı yalnız Orin 2. gelişinde verir', () => {
    expect(YASLI_ORIN.dalgalar[1]).toBe(3);
    expect(anahtarVerilirMi({ ...dukkanDalga(3), esya: KRISTAL_KURE })).toBe(true);
    expect(anahtarVerilirMi({ ...dukkanDalga(1), esya: KRISTAL_KURE })).toBe(false);
    expect(anahtarVerilirMi({ ...dukkanDalga(5), esya: KRISTAL_KURE })).toBe(false);
    expect(anahtarVerilirMi({ ...dukkanDalga(3), esya: KORUYUCU_TILSIM })).toBe(false); // sıradan müşteri
    const d = dukkanDalga(3);
    expect(anahtarVerilirMi({ ...d, esya: KRISTAL_KURE, dukkan: { ...d.dukkan, sandik: { anahtar: true } } })).toBe(false);
  });
  test('hikâyesiz oyunda anahtar verilmez, hata da çıkmaz', () => {
    expect(anahtarVerilirMi(baslangicDurumu(yeniDukkan(() => 0)))).toBe(false);
    expect(anahtarVerilirMi({ ...baslangicDurumu(yeniDukkan(() => 0)), esya: KRISTAL_KURE })).toBe(false);
  });
  test('Orin 2. teslimde anahtar sözünü söyler', () => {
    expect(ANAHTAR_SOZU).toBe('Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin.');
    expect(ozelSoz({ ...dukkanDalga(3), esya: KRISTAL_KURE })).toContain(ANAHTAR_SOZU);
    expect(ozelSoz({ ...dukkanDalga(1), esya: KRISTAL_KURE })).not.toContain(ANAHTAR_SOZU);
  });
  test('Orin teslim edilince anahtar dükkâna geçer ve yeni dalgaya taşınır', () => {
    let d = teslim(dukkanDalga(3), 'kristal-kure');
    expect(anahtarVarMi(d.dukkan)).toBe(true);
    d = dalgayiBitir(d);
    expect(d.dukkan.hikaye.dalga).toBe(4);
    expect(anahtarVarMi(d.dukkan)).toBe(true);
  });
  test('kısayol ?ekran=sandik: Sandık ekranı, anahtar var', () => {
    expect(EKRANLAR.sandik).toBe('Sandik');
    expect(anahtarVarMi(hazirDurum('sandik').dukkan)).toBe(true);
  });
});

// --- 2. adım: yarım eşyayı sandıkta saklama ---
import { sandigaKoy, sandiktanAl, sandiktakiler, sandiktaMi, BEKLEME_SOZLERI, SANDIK_YUVA_SAYISI } from '../src/sandik/sandikKurallari.js';
import { gelenGuncelle } from '../src/durum/oyunDurumu.js';
import { ton } from '../src/veri/musteriTipleri.js';

const anahtarli = (d) => ({ ...d, dukkan: { ...d.dukkan, sandik: { anahtar: true } } });
/** Hikâyesiz dükkân, anahtarlı; küre tepside ve başlanmış (iki kusuru bulunmuş). */
function kureBasladi() {
  let d = anahtarli(baslangicDurumu(yeniDukkan(() => 0)));
  d = hepsiniAl(d);
  d = raftanSec(d, 'kristal-kure').durum;
  return { ...gelenGuncelle(d, { basladi: true, sonSahne: 'Sabitle' }), adim: 3, bulunanlar: ['buyuk-catlak', 'dal-catlak'] };
}

describe('sandık: yarım eşya', () => {
  test('başlanmış eşya sandığa girer: tepsi boşalır, iş durumu ve müşterisi saklanır, müşteri ton sözüyle ayrılır', () => {
    const d = kureBasladi();
    const musteri = d.dukkan.musteriler['kristal-kure'];
    const { durum, ileti } = sandigaKoy(d);
    expect(durum.esya).toBe(null);
    expect(durum.gelen.alindi).toBe(false);
    expect(durum.bakis).toBe('tezgah');
    const [k] = sandiktakiler(durum.dukkan);
    expect(k.esyaId).toBe('kristal-kure');
    expect(k.musteri).toEqual(musteri);
    expect(k.is.bulunanlar).toEqual(['buyuk-catlak', 'dal-catlak']);
    expect(k.is.adim).toBe(3);
    expect(ileti).toBe(BEKLEME_SOZLERI[ton(musteri.tip)]);
    expect(sandiktaMi(durum.dukkan, 'kristal-kure')).toBe(true);
    expect(durum.dukkan.sandik.anahtar).toBe(true);
  });
  test('her tonun bekleme sözü var', () => {
    expect(Object.keys(BEKLEME_SOZLERI).sort()).toEqual(['gizemli', 'huysuz', 'neseli', 'resmi', 'telasli', 'utangac']);
  });
  test('sandıktan alınca kaldığı yerden sürer, müşterisi geri gelir', () => {
    const konuldu = sandigaKoy(kureBasladi()).durum;
    const musteri = sandiktakiler(konuldu.dukkan)[0].musteri;
    const { durum, ileti } = sandiktanAl(konuldu, 0, 5000);
    expect(ileti).toBe(null);
    expect(durum.esya.id).toBe('kristal-kure');
    expect(durum.gelen).toMatchObject({ alindi: true, basladi: true, hazir: false, sonSahne: 'Sabitle' });
    expect(durum.adim).toBe(3);
    expect(durum.bulunanlar).toEqual(['buyuk-catlak', 'dal-catlak']);
    expect(durum.dukkan.musteriler['kristal-kure']).toEqual(musteri);
    expect(durum.dukkan.gelis['kristal-kure']).toBe(5000); // sabır yeniden başlar
    expect(sandiktakiler(durum.dukkan)).toEqual([]);
  });
  test('kilitler (ceza yok): anahtar yok, tepsi boş, başlanmamış, hazır, sandık dolu', () => {
    const d = kureBasladi();
    const anahtarsiz = { ...d, dukkan: { ...d.dukkan, sandik: undefined } };
    expect(sandigaKoy(anahtarsiz)).toEqual({ durum: anahtarsiz, ileti: 'Kilitli. Anahtarı kimde acaba?' });
    const bos = anahtarli(baslangicDurumu(yeniDukkan(() => 0)));
    expect(sandigaKoy(bos)).toEqual({ durum: bos, ileti: 'Tepside eşya yok.' });
    const baslanmamis = gelenGuncelle(d, { basladi: false });
    expect(sandigaKoy(baslanmamis).ileti).toBe('Bu işe daha başlamadın, rafta bekleyebilir.');
    const hazir = gelenGuncelle(d, { hazir: true });
    expect(sandigaKoy(hazir).ileti).toBe('Bu iş bitti, müşterisine ver.');
    expect(SANDIK_YUVA_SAYISI).toBe(3);
    const dolu = { ...d, dukkan: { ...d.dukkan, sandik: { anahtar: true, esyalar: [1, 2, 3].map((i) => ({ esyaId: `x${i}`, musteri: {}, is: {} })) } } };
    expect(sandigaKoy(dolu)).toEqual({ durum: dolu, ileti: 'Sandık dolu, önce birini bitir.' });
  });
  test('tepside başlanmış iş varken sandıktan alınmaz; başlanmamış eşya rafa döner', () => {
    const konuldu = sandigaKoy(kureBasladi()).durum;
    let d = raftanSec(konuldu, konuldu.dukkan.raf[0]).durum; // tılsım tepside, başlanmadı
    const tilsim = d.esya.id;
    const r = sandiktanAl(d, 0, 0);
    expect(r.ileti).toBe(null);
    expect(r.durum.esya.id).toBe('kristal-kure');
    expect(r.durum.dukkan.raf).toContain(tilsim);
    d = gelenGuncelle(d, { basladi: true });
    expect(sandiktanAl(d, 0, 0)).toEqual({ durum: d, ileti: `Önce tepsideki ${d.esya.ad} bitsin ya da onu da sandığa koy.` });
    expect(sandiktanAl(konuldu, 2, 0)).toEqual({ durum: konuldu, ileti: null }); // boş yuva: bir şey olmaz
  });
  test('sandıktaki eşya dalganın bitmesini engellemez; yeni dalgada aynı eşya sona kalır ve sandıktaki bitmeden alınmaz', () => {
    let d = sandigaKoy(kureBasladi()).durum;
    let dalga = 0;
    while (!dalga) { // hikâyesiz: pencere ve raf boşalınca yeni dükkân gelir
      const id = [...d.dukkan.raf, ...d.dukkan.pencere][0];
      const once = d.dukkan;
      d = teslim(d, id);
      if (!once.pencere.length && once.raf.length === 1) dalga = 1;
    }
    expect(sandiktaMi(d.dukkan, 'kristal-kure')).toBe(true);
    expect(d.dukkan.pencere.at(-1)).toBe('kristal-kure');
    expect(d.dukkan.pencere.filter((id) => id === 'kristal-kure')).toHaveLength(1);
    const sadeceKure = { ...d, dukkan: { ...d.dukkan, pencere: ['kristal-kure'], raf: [] } };
    expect(penceredenAl(sadeceKure)).toBe(sadeceKure); // önce sandıktaki bitsin
  });
  test('Orin 2. gelişindeki küre sandıkta bekleyip sonraki dalgada teslim edilse de anahtarı verir', () => {
    let d = hepsiniAl(anahtarli(dukkanDalga(3)));
    d = gelenGuncelle(raftanSec(d, 'kristal-kure').durum, { basladi: true });
    const konuldu = sandigaKoy(d).durum;
    expect(sandiktakiler(konuldu.dukkan)[0].is.gelen.dalga).toBe(3);
    const sonra = { ...konuldu, dukkan: { ...konuldu.dukkan, hikaye: { ...konuldu.dukkan.hikaye, dalga: 4 } } };
    const alindi = sandiktanAl(sonra, 0, 0).durum;
    const anahtarsiz = { ...alindi, dukkan: { ...alindi.dukkan, sandik: { ...alindi.dukkan.sandik, anahtar: false } } };
    expect(anahtarVerilirMi(anahtarsiz)).toBe(true); // geldiği dalga (3) sayılır
  });
});

test('kısayol ?ekran=sandik-dolu: sandıkta Onar\'a gelmiş küre, tepsi boş', () => {
  expect(EKRANLAR['sandik-dolu']).toBe('Sandik');
  const d = hazirDurum('sandik-dolu');
  expect(d.esya).toBe(null);
  expect(sandiktakiler(d.dukkan).map((k) => [k.esyaId, k.is.gelen.sonSahne])).toEqual([['kristal-kure', 'Onar']]);
  expect(d.dukkan.sandik.malzemeler).toEqual({ 'kristal-tozu': 3, 'run-tozu': 3, 'ay-ipligi': 3, 'ejder-pulu': 3 });
});

// --- 3. adım: malzeme düşmesi ---
import { MALZEMELER, DUSME_OLASILIGI, MALZEME_EN_COK, malzemeDususu, malzemeSayisi } from '../src/sandik/sandikKurallari.js';
import { esyaBul } from '../src/veri/esyalar.js';

describe('sandık: malzemeler', () => {
  test('dört malzeme, her tamir köşesine bir; %30, en çok 9', () => {
    expect(MALZEMELER.map((m) => [m.id, m.ad, m.kose])).toEqual([
      ['kristal-tozu', 'Kristal tozu', 'cam'], ['run-tozu', 'Rün tozu', 'run'], ['ay-ipligi', 'Ay ipliği', 'kagit'], ['ejder-pulu', 'Ejder pulu', 'mekanik'],
    ]);
    expect(DUSME_OLASILIGI).toBe(0.3);
    expect(MALZEME_EN_COK).toBe(9);
  });
  test('anahtar varsa zar < 0,3 iken eşyanın köşesinin malzemesi düşer; değilse yok', () => {
    const d = { ...kureBasladi(), gelen: { alindi: true, basladi: true, hazir: true } };
    expect(malzemeDususu(d, 0.29)).toEqual({ id: 'kristal-tozu', dolu: false });
    expect(malzemeDususu(d, 0.3)).toBe(null);
    const tilsim = { ...d, esya: esyaBul('koruyucu-tilsim') };
    expect(malzemeDususu(tilsim, 0)).toEqual({ id: 'run-tozu', dolu: false });
    const anahtarsiz = { ...d, dukkan: { ...d.dukkan, sandik: undefined } };
    expect(malzemeDususu(anahtarsiz, 0)).toBe(null);
    const dolu = { ...d, dukkan: { ...d.dukkan, sandik: { anahtar: true, malzemeler: { 'kristal-tozu': 9 } } } };
    expect(malzemeDususu(dolu, 0)).toEqual({ id: 'kristal-tozu', dolu: true });
  });
  test('teslimde Teslim ekranının çektiği malzeme sandığa eklenir; dolu ya da yoksa değişmez', () => {
    const hazir = { ...kureBasladi(), gelen: { alindi: true, basladi: true, hazir: true } };
    let d = teslimEt({ ...hazir, dusenMalzeme: 'kristal-tozu' }, () => 0, 0);
    expect(malzemeSayisi(d.dukkan, 'kristal-tozu')).toBe(1);
    expect(d.dusenMalzeme).toBeUndefined();
    d = teslimEt(hazir, () => 0, 0);
    expect(malzemeSayisi(d.dukkan, 'kristal-tozu')).toBe(0);
    const dolu = { ...hazir, dusenMalzeme: 'kristal-tozu', dukkan: { ...hazir.dukkan, sandik: { anahtar: true, malzemeler: { 'kristal-tozu': 9 } } } };
    expect(malzemeSayisi(teslimEt(dolu, () => 0, 0).dukkan, 'kristal-tozu')).toBe(9);
  });
});

// --- 4. adım: birleştirme ve vitrin ---
import { TILSIMLAR, tilsimBul, birlestirmeSonucu, birlestir, tilsimSayisi, vitrineKoy, vitrindenAl, vitrinOdemesi } from '../src/sandik/sandikKurallari.js';
import { teslimOdemesi } from '../src/tezgah/dukkan.js';

const malzemeli = (malzemeler, ek = {}) => ({ ...yeniDukkan(() => 0), sandik: { anahtar: true, malzemeler, ...ek } });

describe('sandık: birleştirme ve vitrin', () => {
  test('beş tılsım: dört köşe tılsımı 16, Gökkuşağı 32', () => {
    expect(TILSIMLAR.map((t) => [t.id, t.ad, t.deger])).toEqual([
      ['kristal-tilsim', 'Kristal tılsım', 16], ['run-tilsimi', 'Rün tılsımı', 16], ['ay-tilsimi', 'Ay tılsımı', 16],
      ['ejder-tilsimi', 'Ejder tılsımı', 16], ['gokkusagi-tilsimi', 'Gökkuşağı tılsımı', 32],
    ]);
  });
  test('aynı üç → köşe tılsımı; üç farklı → Gökkuşağı; iki aynı + bir farklı ya da eksik seçim → yok', () => {
    expect(birlestirmeSonucu(['kristal-tozu', 'kristal-tozu', 'kristal-tozu'])).toBe('kristal-tilsim');
    expect(birlestirmeSonucu(['ejder-pulu', 'ejder-pulu', 'ejder-pulu'])).toBe('ejder-tilsimi');
    expect(birlestirmeSonucu(['kristal-tozu', 'ay-ipligi', 'ejder-pulu'])).toBe('gokkusagi-tilsimi');
    expect(birlestirmeSonucu(['kristal-tozu', 'kristal-tozu', 'ay-ipligi'])).toBe(null);
    expect(birlestirmeSonucu(['kristal-tozu', 'kristal-tozu'])).toBe(null);
  });
  test('birleştir: malzemeler düşer, tılsım eklenir; yetmezse ya da tarif yoksa durum aynı, ileti yönlendirir', () => {
    const dk = malzemeli({ 'kristal-tozu': 4, 'ay-ipligi': 1 });
    const r = birlestir(dk, ['kristal-tozu', 'kristal-tozu', 'kristal-tozu']);
    expect(malzemeSayisi(r.dukkan, 'kristal-tozu')).toBe(1);
    expect(tilsimSayisi(r.dukkan, 'kristal-tilsim')).toBe(1);
    expect(r.ileti).toBe('Kristal tılsım hazır!');
    expect(birlestir(dk, ['ay-ipligi', 'ay-ipligi', 'ay-ipligi'])).toEqual({ dukkan: dk, ileti: 'Yeterli Ay ipliği yok.' });
    expect(birlestir(dk, ['kristal-tozu', 'kristal-tozu', 'ay-ipligi'])).toEqual({ dukkan: dk, ileti: 'Üç aynı ya da üç farklı malzeme seç.' });
    expect(birlestir(dk, ['kristal-tozu'])).toEqual({ dukkan: dk, ileti: 'Üç malzeme seç.' });
  });
  test('vitrine koy: tek tılsım; vitrin doluysa kilit; geri alınabilir', () => {
    let dk = malzemeli({}, { tilsimlar: { 'kristal-tilsim': 2 } });
    let r = vitrineKoy(dk, 'kristal-tilsim');
    expect(r.dukkan.sandik.vitrin).toBe('kristal-tilsim');
    expect(tilsimSayisi(r.dukkan, 'kristal-tilsim')).toBe(1);
    expect(r.ileti).toBe('Kristal tılsım vitrinde. Sıradaki müşteri görürse alır.');
    expect(vitrineKoy(r.dukkan, 'kristal-tilsim')).toEqual({ dukkan: r.dukkan, ileti: 'Vitrinde zaten bir tılsım var.' });
    expect(vitrineKoy(dk, 'ay-tilsimi')).toEqual({ dukkan: dk, ileti: 'Ay tılsımı yok.' });
    dk = vitrindenAl(r.dukkan);
    expect(dk.sandik.vitrin).toBe(null);
    expect(tilsimSayisi(dk, 'kristal-tilsim')).toBe(2);
  });
  test('teslimde müşteri vitrindeki tılsımı alır: ödemeye eklenir, vitrin boşalır', () => {
    const hazir = { ...kureBasladi(), gelen: { alindi: true, basladi: true, hazir: true } };
    const vitrinli = { ...hazir, dukkan: { ...hazir.dukkan, sikke: 0, sandik: { anahtar: true, vitrin: 'gokkusagi-tilsimi' } } };
    expect(vitrinOdemesi(vitrinli)).toBe(32);
    expect(vitrinOdemesi(hazir)).toBe(0);
    const d = teslimEt(vitrinli, () => 0, 0);
    expect(d.dukkan.sikke).toBe(teslimOdemesi(vitrinli) + 32);
    expect(d.dukkan.sandik.vitrin).toBe(null);
  });
});

// --- Sueda 2026-12-11: "Pencerenin orada dekorasyon varsa?" ---
import { VITRIN_KUTUSU, vitrinEngelleri } from '../src/sandik/sandikKurallari.js';
import { susOlcusu } from '../src/tezgah/dukkan.js';
import { yerlesebilirMi } from '../src/dekor/yerlesimKurallari.js';
import { susBul } from '../src/veri/susler.js';

const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('sandık: vitrin rafı ve duvar süsleri', () => {
  test('anahtar varsa vitrin rafı süse engel, yoksa değil', () => {
    expect(vitrinEngelleri(yeniDukkan(() => 0))).toEqual([]);
    expect(vitrinEngelleri({ ...yeniDukkan(() => 0), sandik: { anahtar: true } })).toEqual([VITRIN_KUTUSU]);
    const sus = susBul('tek-mum');
    const konum = { x: VITRIN_KUTUSU.x, y: VITRIN_KUTUSU.y };
    expect(yerlesebilirMi(sus, konum, { engeller: [] }).tamam).toBe(true); // engel yokken oraya konabiliyor
    expect(yerlesebilirMi(sus, konum, { engeller: [VITRIN_KUTUSU] }).tamam).toBe(false);
  });
  test('anahtar gelince raf yerindeki süs boş bir yere taşınır (kaybolmaz, rafı kapatmaz)', () => {
    const sus = susBul('tek-mum');
    const konum = { x: VITRIN_KUTUSU.x, y: VITRIN_KUTUSU.y };
    let d = dukkanDalga(3);
    d = { ...d, dukkan: { ...d.dukkan, susler: ['tek-mum'], yerlesim: { 'tek-mum': konum } } };
    d = teslim(d, 'kristal-kure');
    expect(anahtarVarMi(d.dukkan)).toBe(true);
    const yeni = d.dukkan.yerlesim['tek-mum'];
    expect(yeni).toBeTruthy();
    expect(kesisir({ ...yeni, ...susOlcusu('tek-mum') }, VITRIN_KUTUSU)).toBe(false);
    expect(sus).toBeTruthy();
  });
});
