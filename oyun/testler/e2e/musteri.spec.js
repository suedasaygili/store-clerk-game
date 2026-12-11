// Müşteri tipleri · görünüş (Sueda): pencerede hep tek müşteri, sıradakiler kenarda "+N".
import { test, expect } from './temel.js';
import { oyunuAc, durum, penceredenAl, bakisaGec, gorunenRenk } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => {
  const v = window.__oyun.scene.getScene('Tezgah')[x];
  return v && v.text !== undefined ? v.text : v;
}, a);

async function durumuKur(page, kur) {
  await page.evaluate(async (kod) => {
    const d = await import('/src/tezgah/dukkan.js');
    const o = await import('/src/durum/oyunDurumu.js');
    const yeni = new Function('d', 'o', 'durum', kod)(d, o, window.__oyun.registry.get('durum'));
    window.__oyun.registry.set('durum', yeni);
    window.__oyun.scene.getScene('Tezgah').scene.restart({});
  }, kur);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').dk);
  await page.waitForTimeout(100);
}

test('açılışta pencerede kürenin müşterisi, sırada kalanlar (+N, dalganın yeni eşyaları dahil), konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page);
  await bakisaGec(page, 'pencere');
  const d = await durum(page);
  expect(await sahne(page, 'musteriTipi')).toEqual(d.dukkan.musteriler['kristal-kure']);
  expect(await sahne(page, 'siraYazisi')).toBe(`+${d.dukkan.pencere.length - 1}`); // listeyi durumdan kur (test dersi)
  expect(hatalar).toEqual([]);
});

test('kürenin eşyası alınınca pencereye tılsımın müşterisi gelir, sıra bir azalır', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  const d = await durum(page);
  expect(await sahne(page, 'musteriTipi')).toEqual(d.dukkan.musteriler['koruyucu-tilsim']);
  expect(await sahne(page, 'siraYazisi')).toBe(`+${d.dukkan.pencere.length - 1}`);
  for (let k = 0; k < d.dukkan.pencere.length - 1; k++) await penceredenAl(page);
  expect(await sahne(page, 'siraYazisi')).toBe(null); // son müşteri: sıra kalmaz
});

test('bütün eşyalar alınınca pencere boş: müşteri yok, eski siyah siluet de yok (ziyaretçi gitmişse)', async ({ page }) => {
  await oyunuAc(page);
  // Mini oyunlar (2026-12-09): pencere boşalınca dalganın ziyaretçisi gelir; bu test ziyaretçi gitmişken boş pencereye bakar
  await page.evaluate(() => { const d = window.__oyun.registry.get('durum'); window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, ziyaretci: { ...d.dukkan.ziyaretci, hal: 'gitti' } } }); });
  const n = (await durum(page)).dukkan.pencere.length; // 1. dalga ≤ 12: hepsi rafa sığar
  for (let k = 0; k < n; k++) await penceredenAl(page);
  expect(await sahne(page, 'musteriTipi')).toBe(null);
  expect(await sahne(page, 'siraYazisi')).toBe(null);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereKutusu);
  const [r, , b] = await gorunenRenk(page, { x: k.x + k.w / 2, y: k.y + 144 });
  expect(b).toBeGreaterThan(r + 30); // gece göğü, siluet (#120f1c) değil
});

test('küre hazırken pencerede kürenin sahibi bekler, sıradakiler bekler (+N)', async ({ page }) => {
  await oyunuAc(page);
  await durumuKur(page, `
    let x = d.penceredenAl(durum);
    x = d.raftanSec(x, 'kristal-kure').durum;
    x = d.hazirla(o.gelenGuncelle(x, { basladi: true }));
    return d.bakisaGec(x, 'pencere');`);
  const st = await durum(page);
  expect(st.gelen.hazir).toBe(true);
  expect(await sahne(page, 'musteriTipi')).toEqual(st.dukkan.musteriler['kristal-kure']);
  expect(await sahne(page, 'siraYazisi')).toBe(`+${st.dukkan.pencere.length}`);
});

test('müşteri kaydı olmayan eski durumda varsayılan müşteri (İnsan · Gezgin) görünür', async ({ page }) => {
  await oyunuAc(page);
  await durumuKur(page, `return { ...durum, dukkan: { pencere: durum.dukkan.pencere, raf: [] } };`);
  expect(await sahne(page, 'musteriTipi')).toEqual({ tip: 'insan-gezgin', varyant: 0 });
});

// --- Deneme galerisi: Sueda 130 tipe tek yerden baksın ---
const galeri = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Galeri')[x], a);
async function galeriDugmesi(page, ad) {
  const { oyunNoktasi } = await import('./yardimci.js');
  const k = await page.evaluate((a) => window.__oyun.scene.getScene('Galeri').dugmeKutulari[a], ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(150);
}

test('galeri: ?ekran=musteriler 65 müşteriyle açılır, sonraki sayfada kalan 65', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await oyunuAc(page, '/?ekran=musteriler');
  const { sahneyeGec } = await import('./yardimci.js');
  await sahneyeGec(page, 'Galeri');
  let kartlar = await galeri(page, 'kartlar');
  expect(kartlar).toHaveLength(65);
  expect(kartlar[0]).toEqual({ tip: 'insan-cadi', ad: 'İnsan · Cadı' });
  await galeriDugmesi(page, 'sonraki');
  kartlar = await galeri(page, 'kartlar');
  expect(kartlar).toHaveLength(65);
  expect(kartlar[64]).toEqual({ tip: 'kedi-yabanci', ad: 'Kedi · Yabancı' });
  await galeriDugmesi(page, 'onceki');
  expect((await galeri(page, 'kartlar'))[0].tip).toBe('insan-cadi');
  expect(hatalar).toEqual([]);
});

test('galeri: ifade ve renk düğmeleri sırayla döner', async ({ page }) => {
  await oyunuAc(page, '/?ekran=musteriler');
  const { sahneyeGec } = await import('./yardimci.js');
  await sahneyeGec(page, 'Galeri');
  const ifadeler = [];
  for (let i = 0; i < 5; i++) { ifadeler.push(await galeri(page, 'ifade')); await galeriDugmesi(page, 'ifade'); }
  expect(ifadeler).toEqual(['normal', 'mutlu', 'memnun', 'uzgun', 'sabirsiz']);
  expect(await galeri(page, 'ifade')).toBe('normal');
  const varyantlar = [];
  for (let i = 0; i < 3; i++) { varyantlar.push(await galeri(page, 'varyant')); await galeriDugmesi(page, 'renk'); }
  expect(varyantlar).toEqual([0, 1, 2]);
  expect(await galeri(page, 'varyant')).toBe(0);
});

test('galeri: Tezgâh’taki "Müşteriler ›" kısayolu açar, "Tezgâha dön ›" geri götürür', async ({ page }) => {
  const { oyunNoktasi, sahneyeGec } = await import('./yardimci.js');
  await oyunuAc(page);
  const d = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayolDugmesi);
  let p = await oyunNoktasi(page, { x: d.x + d.w / 2, y: d.y + d.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.find((x) => x.ad === 'Müşteriler').kutu);
  p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Galeri');
  await galeriDugmesi(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).esya).toBe(null);
});

// Titizlik: müşteri fişteki sözüyle belli eder (Sueda: "sözünden anlaşılsın")
test('titiz müşterinin fişinde "Bir çizik bile olmasın, ona göre." (Tezgâh fişi ve İncele fişi)', async ({ page }) => {
  const { esyayiAl, koseyeGir, sahneyeGec } = await import('./yardimci.js');
  await oyunuAc(page);
  await durumuKur(page, `return { ...durum, dukkan: { ...durum.dukkan, musteriler: { ...durum.dukkan.musteriler, 'kristal-kure': { tip: 'insan-soylu', varyant: 0 } } } };`);
  await esyayiAl(page);
  const tezgahFisi = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').fisYazilari);
  expect(tezgahFisi[1].endsWith('Bir çizik bile olmasın, ona göre.')).toBe(true);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  const inceleFisi = await page.evaluate(() => window.__oyun.scene.getScene('Incele').fisYazilari);
  expect(inceleFisi[2].endsWith('Bir çizik bile olmasın, ona göre.')).toBe(true);
});

test('normal ve gizemli müşteri (İnsan · Cadı): fişte yalnız ton başı + eşyanın sözü', async ({ page }) => {
  const { esyayiAl } = await import('./yardimci.js');
  await oyunuAc(page);
  await durumuKur(page, `return { ...durum, dukkan: { ...durum.dukkan, musteriler: { ...durum.dukkan.musteriler, 'kristal-kure': { tip: 'insan-cadi', varyant: 0 } } } };`);
  await esyayiAl(page);
  const fis = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').fisYazilari);
  expect(fis[1]).toBe('Kimse görmeden halledelim. Düşürdüm, artık geleceği bulanık gösteriyor.');
});

test('sabır: penceredeki müşteri süresi dolunca sabırsız yüz; kayıtsız müşteri normal', async ({ page }) => {
  await oyunuAc(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').musteriIfadesi)).toBe('normal');
  await durumuKur(page, `return { ...durum, dukkan: { ...durum.dukkan, musteriler: { ...durum.dukkan.musteriler, 'kristal-kure': { tip: 'insan-postaci', varyant: 0 } }, gelis: { ...durum.dukkan.gelis, 'kristal-kure': Date.now() - 119000 } } };`);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').musteriIfadesi)).toBe('normal');
  // süre pencere açıkken dolar: yüz kendiliğinden değişir
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').musteriIfadesi === 'sabirsiz', null, { timeout: 4000 });
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await durumuKur(page, `return { ...durum, dukkan: { ...durum.dukkan, gelis: undefined } };`);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').musteriIfadesi)).toBe('normal');
  expect(hatalar).toEqual([]);
});

test('Yaşlı Orin: oyun başında kürenin müşterisi o; fişte kendi sözü, dokusu sıradan büyücüyle karışmaz', async ({ page }) => {
  const { esyayiAl } = await import('./yardimci.js');
  await oyunuAc(page);
  const m = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').musteriTipi);
  expect(m).toEqual({ tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' });
  expect(await page.evaluate(() => window.__oyun.textures.exists('musteri-insan-buyucu-2-yasli-orin-normal'))).toBe(true);
  await esyayiAl(page);
  const fis = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').fisYazilari);
  expect(fis[1].startsWith('Adım Orin.')).toBe(true);
});

const TUM_HATIRALAR = ['yildiz-haritasi', 'nal', 'gumus-tuy', 'bakir-para', 'supurge', 'ejderha-pulu', 'solgun-gul', 'posta-pulu', 'arma', 'telefon'];

test('hatıralar: on hatıra duvarda, pencerenin iki yanında, üst üste binmez; hikâye yoksa yok', async ({ page }) => {
  await oyunuAc(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hatiraKutulari)).toEqual({});
  await durumuKur(page, `return { ...durum, dukkan: { ...durum.dukkan, hikaye: { ...durum.dukkan.hikaye, hatiralar: ${JSON.stringify(TUM_HATIRALAR)} } } };`);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hatiraKutulari);
  const p = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereKutusu);
  expect(Object.keys(k).sort()).toEqual([...TUM_HATIRALAR].sort());
  for (const id of ['yildiz-haritasi', 'gumus-tuy', 'ejderha-pulu', 'arma', 'solgun-gul']) expect(k[id].x + k[id].w).toBeLessThan(p.x);
  for (const id of ['nal', 'bakir-para', 'posta-pulu', 'telefon', 'supurge']) expect(k[id].x).toBeGreaterThan(p.x + p.w);
  // raflara taşmaz: duvarın iki yanında en çok 51 sanat pikseli (204 px) yer var
  for (const h of Object.values(k)) { expect(h.x).toBeGreaterThan(p.x - 204); expect(h.x + h.w).toBeLessThan(p.x + p.w + 204); expect(h.y + h.h).toBeLessThan(p.y + p.h); }
  const ust = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const liste = Object.values(k);
  for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) expect(ust(liste[i], liste[j])).toBe(false);
  // "+N" rozetiyle çakışmama ekran görüntüsüyle denetlendi (kontroller/hatiralar.png)
  expect(String(await gorunenRenk(page, { x: k['yildiz-haritasi'].x + 4, y: k['yildiz-haritasi'].y + 4 }))).toBe('90,56,32'); // çerçeve #5a3820
});
