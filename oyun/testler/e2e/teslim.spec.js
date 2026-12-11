import { test, expect } from './temel.js';
import { durum, sahneyeGec, gorunenRenk, dugmeyeTikla } from './yardimci.js';
import { PANEL, GENISLIK, ALAN } from '../../src/ayarlar.js';

async function teslimeGit(page, hasarlar = null) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=teslim');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Teslim');
  if (hasarlar) {
    await page.evaluate((h) => {
      const s = window.__oyun.scene.getScene('Teslim');
      s.registry.set('durum', { ...s.registry.get('durum'), hasarlar: h });
      s.scene.restart();
    }, hasarlar);
    await page.waitForTimeout(200);
    await sahneyeGec(page, 'Teslim');
  }
  await page.waitForTimeout(100);
  return hatalar;
}
const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Teslim')[a], alan);

test('Teslim açılınca adım 7, Geri yok / Pencereye dön › (açık), müşteri mutlu, panel, konsol temiz', async ({ page }) => {
  const hatalar = await teslimeGit(page);
  expect((await durum(page)).adim).toBe(7);
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'bitti', 'etkin']);
  const yazilar = await page.evaluate(() => ['geri', 'ileri'].map((h) => window.__oyun.scene.getScene('Teslim').dugmeler[h]?.yazi.text ?? null));
  expect(yazilar).toEqual([null, 'Pencereye dön ›']);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await sahne(page, 'ruh')).toBe('mutlu');
<<<<<<< HEAD
  expect(await sahne(page, 'balonYazisi')).toBe('Hm. Tam olması gerektiği gibi. Gelecek yine net görünüyor. Yarın yağmur yağacakmış, bak.'); // kısayol müşterisi İnsan · Cadı (gizemli)
=======
  expect(await sahne(page, 'balonYazisi')).toBe('Ayla: Kehanet doğru çıktı… Vay! Gelecek yine berrak görünüyor. Ellerine sağlık!'); // kısayol müşterisi İnsan · Cadı (gizemli)
>>>>>>> origin/main
  expect(await sahne(page, 'panelYazilari')).toEqual([
    'TESLİM', '✓ Kusurlar bulundu', '✓ Çatlaklar kapandı', '✓ Sızıntı mühürlendi', '✓ Küre pırıl pırıl', '✓ Ayak sağlam', 'Kalıcı iz:', '0', 'Ödeme:', '+10',
  ]);
  expect(hatalar).toEqual([]);
});

test('kalıcı izler varsa müşteri gözlemlerini söyler', async ({ page }) => {
  await teslimeGit(page, ['catlak-buyudu', { tur: 'cizik', boylam: 0, enlem: 0 }, { tur: 'cizik', boylam: 30, enlem: 0 }]);
  expect(await sahne(page, 'ruh')).toBe('uzgun');
<<<<<<< HEAD
  expect(await sahne(page, 'balonYazisi')).toBe('Hm. Bunu konuşmayalım. Çatlak biraz büyümüş sanki. Üstünde ince çizikler var.');
=======
  expect(await sahne(page, 'balonYazisi')).toBe('Ayla: Gölgeler bundan hoşlanmadı. Çatlak sıkılırken biraz büyümüş. Yüzeyde ince çizikler görüyorum.');
>>>>>>> origin/main
  expect((await sahne(page, 'panelYazilari')).slice(-3)).toEqual(['3', 'Ödeme:', '+3']); // üzgün müşteri de öder
});

test('onarılmış küre ayağında görünür: balon açık renk, ayak ahşap', async ({ page }) => {
  await teslimeGit(page);
  const b = await sahne(page, 'balonKutusu');
  expect(String(await gorunenRenk(page, { x: b.x + b.w - 20, y: b.y + 8 }))).toBe('239,227,196'); // fiş rengi #efe3c4
  // Ayaktaki kılcal çatlak altın dikişle onarılmış (Ayak ekranı)
  expect(String(await gorunenRenk(page, { x: ALAN.x + 430, y: ALAN.y + 440 }))).toBe('255,210,138');
  const ayak = await gorunenRenk(page, { x: ALAN.x + 380, y: ALAN.y + 456 });
  expect(['90,56,32', '122,78,44', '59,36,22', '42,24,14']).toContain(String(ayak));
});

test('Tezgâha dön: eşya teslim edilir, tepsi boşalır, sıradaki müşteri (tılsım) pencerede', async ({ page }) => {
  await teslimeGit(page, ['catlak-buyudu']);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  const d = await durum(page);
  expect(d.bulunanlar).toEqual([]);
  expect(d.hasarlar).toEqual([]);
  expect(d.ayak.dolanlar).toEqual([]);
  expect(d.adim).toBe(1);
  expect(d.gelen.alindi).toBe(false);
  expect(d.esya).toBe(null);
  expect(d.dukkan.pencere).toEqual(['koruyucu-tilsim', 'iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'buyulu-pusula', 'buyulu-hancer']);
});

test('Teslim’de Geri yok: eşya müşteriye verildi', async ({ page }) => {
  await teslimeGit(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Teslim').dugmeler.geri)).toBe(null);
});

test('yazılar taşmıyor', async ({ page }) => {
  await teslimeGit(page, ['catlak-buyudu', { tur: 'asiri-isi', boylam: 0, enlem: 0 }, { tur: 'cizik', boylam: 0, enlem: 0 }]);
  const kutular = await page.evaluate(() => window.__oyun.scene.getScene('Teslim').children.list
    .filter((c) => c.type === 'Text' && c.text).map((c) => { const b = c.getBounds(); return { t: c.text, x: b.x, r: b.right, alt: b.bottom }; }));
  for (const k of kutular) expect(k.r, k.t).toBeLessThanOrEqual(GENISLIK);
  for (const k of kutular.filter((q) => q.x >= PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(PANEL.x + PANEL.w);
  for (const k of kutular.filter((q) => q.x < PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(ALAN.x + ALAN.w);
  const b = await sahne(page, 'balonKutusu');
  const balon = await page.evaluate(() => window.__oyun.scene.getScene('Teslim').balon.getBounds().bottom);
  expect(balon).toBeLessThanOrEqual(b.y + b.h);
});

// Müşteri tipleri (Sueda): Teslim'de 12×12 yüz yerine eşyayı getiren müşterinin kendisi, ruh hâline göre ifadeyle
test('Teslim: eşyayı getiren müşteri (kısayolda İnsan · Cadı) mutlu yüzle', async ({ page }) => {
  const hatalar = await teslimeGit(page);
  expect(await sahne(page, 'musteriTipi')).toMatchObject({ tip: 'insan-cadi', varyant: 0 }); // + ad (hatırlama)
  expect(await sahne(page, 'musteriIfadesi')).toBe('mutlu');
  expect(hatalar).toEqual([]);
});

test('Teslim: 3 kalıcı izde müşteri üzgün, 1 izde memnun yüz', async ({ page }) => {
  await teslimeGit(page, ['catlak-buyudu', { tur: 'cizik', boylam: 0, enlem: 0 }, { tur: 'cizik', boylam: 30, enlem: 0 }]);
  expect(await sahne(page, 'musteriIfadesi')).toBe('uzgun');
  await teslimeGit(page, ['catlak-buyudu']);
  expect(await sahne(page, 'musteriIfadesi')).toBe('memnun');
});

test('Teslim: müşteri kaydı olmayan durumda varsayılan müşteri, konsol temiz', async ({ page }) => {
  const hatalar = await teslimeGit(page);
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Teslim');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, dukkan: { pencere: d.dukkan.pencere, raf: [] } });
    s.scene.restart();
  });
  await page.waitForTimeout(200);
  expect(await sahne(page, 'musteriTipi')).toEqual({ tip: 'insan-gezgin', varyant: 0 });
  expect(hatalar).toEqual([]);
});

// Müşteri titizliği: eşikler eşyayı getiren müşteriden
async function musteriyleTeslim(page, musteri, hasarlar) {
  await teslimeGit(page);
  await page.evaluate(({ m, h }) => {
    const s = window.__oyun.scene.getScene('Teslim');
    const d = s.registry.get('durum');
    const musteriler = m ? { ...d.dukkan.musteriler, 'kristal-kure': m } : undefined;
    s.registry.set('durum', { ...d, hasarlar: h, dukkan: { pencere: d.dukkan.pencere, raf: [], ...(musteriler ? { musteriler } : {}) } });
    s.scene.restart();
  }, { m: musteri, h: hasarlar });
  await page.waitForTimeout(200);
}
const ikiIz = [{ tur: 'cizik', boylam: 0, enlem: 0 }, { tur: 'cizik', boylam: 30, enlem: 0 }];

test('titizlik: titiz müşteri (İnsan · Soylu) 2 izde üzgün', async ({ page }) => {
  await musteriyleTeslim(page, { tip: 'insan-soylu', varyant: 0 }, ikiIz);
  expect(await sahne(page, 'musteriTitizligi')).toBe('titiz');
  expect(await sahne(page, 'musteriIfadesi')).toBe('uzgun');
});

test('titizlik: rahat müşteri (İnsan · Gezgin) 2 izde mutlu; kaydı olmayan müşteri de rahat', async ({ page }) => {
  await musteriyleTeslim(page, { tip: 'insan-gezgin', varyant: 1 }, ikiIz);
  expect(await sahne(page, 'musteriTitizligi')).toBe('rahat');
  expect(await sahne(page, 'musteriIfadesi')).toBe('mutlu');
  await musteriyleTeslim(page, null, ikiIz);
  expect(await sahne(page, 'musteriIfadesi')).toBe('mutlu');
});

test('titizlik: tepki penceredeki değil, eşyayı getiren müşteriden', async ({ page }) => {
  await teslimeGit(page);
  await page.evaluate((h) => {
    const s = window.__oyun.scene.getScene('Teslim');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, hasarlar: h, dukkan: { ...d.dukkan, musteriler: { 'kristal-kure': { tip: 'insan-soylu', varyant: 0 }, 'koruyucu-tilsim': { tip: 'insan-gezgin', varyant: 0 } } } });
    s.scene.restart();
  }, ikiIz);
  await page.waitForTimeout(200);
  expect(await sahne(page, 'musteriTitizligi')).toBe('titiz');
});

test('ton: huysuz müşteri (İnsan · Demirci) 1 izde "İdare eder" der', async ({ page }) => {
  await musteriyleTeslim(page, { tip: 'insan-demirci', varyant: 0 }, ikiIz.slice(0, 1));
  expect(await sahne(page, 'musteriTonu')).toBe('huysuz');
  expect((await sahne(page, 'balonYazisi')).startsWith('İdare eder. Ama…')).toBe(true);
});

test('ton: kaydı olmayan müşteri neşeli, mutlu cümlesi "Ayy, bayıldım!" ile başlar', async ({ page }) => {
  await musteriyleTeslim(page, null, []);
  expect(await sahne(page, 'musteriTonu')).toBe('neseli');
  expect((await sahne(page, 'balonYazisi')).startsWith('Ayy, bayıldım!')).toBe(true);
});

test('sabır: 10 dk önce gelen postacı Teslim\'de "Epey bekledim." der; 3 dk önce gelen gezgin demez', async ({ page }) => {
  await teslimeGit(page);
  const kur = (m, dk) => page.evaluate(({ m, dk }) => {
    const s = window.__oyun.scene.getScene('Teslim');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, hasarlar: [], dukkan: { ...d.dukkan, musteriler: { 'kristal-kure': m }, gelis: { 'kristal-kure': Date.now() - dk * 60000 } } });
    s.scene.restart();
  }, { m, dk });
  await kur({ tip: 'insan-postaci', varyant: 0 }, 10);
  await page.waitForTimeout(200);
  expect(await sahne(page, 'musteriSabirsiz')).toBe(true);
  expect((await sahne(page, 'balonYazisi')).startsWith('Epey bekledim. Süper, koşuyorum!')).toBe(true);
  expect(await sahne(page, 'ruh')).toBe('mutlu'); // ceza yok
  await kur({ tip: 'insan-gezgin', varyant: 0 }, 3);
  await page.waitForTimeout(200);
  expect(await sahne(page, 'musteriSabirsiz')).toBe(false);
});

test('Yaşlı Orin: Teslim balonunun sonunda kehanet', async ({ page }) => {
  await teslimeGit(page);
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Teslim');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, hasarlar: [], dukkan: { ...d.dukkan, musteriler: { 'kristal-kure': { tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' } }, hikaye: { dalga: 1, orin: 0, kehanet: { tip: 'cuce-demirci', varyant: 0 }, hatiralar: [] } } });
    s.scene.restart();
  });
  await page.waitForTimeout(200);
  expect((await sahne(page, 'balonYazisi')).endsWith('Kürede biri var. Bir cüce demirci. Yakında pencerene gelir.')).toBe(true);
});
