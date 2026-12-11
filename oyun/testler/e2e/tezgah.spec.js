import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, esyayiAl, penceredenAl, tezgahKutusunaTikla, raftanSec, musteriyeTikla, koseyeGir, bakisaGec, kaymaBitti } from './yardimci.js';
import { ALAN, GENISLIK } from '../../src/ayarlar.js';
import { MUSTERILER } from '../../src/veri/esyalar.js';
import { dalganinYeniEsyalari } from '../../src/veri/yeniEsyalar.js';

// 1. dalga: sıradakiler + listeden bu dalgada gelen eşyalar (hikâye); liste koddan kurulur (test dersi)
const DALGA1 = [...MUSTERILER.map((e) => e.id), ...dalganinYeniEsyalari(1)];
import { GORUS } from '../../src/tezgah/bakis.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Tezgah')[x], a);
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(60); }
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });

test('Tezgâh: müşteri pencerede eşyasını uzatıyor, raf ve tepsi boş, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?dalga=1'); // rehbersiz 1. gün: düz ileti (yeni oyunda Orin konuşur, testler/e2e/rehber.spec.js)
  const d = await durum(page);
  expect(d.esya).toBe(null);
  expect(d.dukkan).toMatchObject({ pencere: DALGA1, raf: [] });
  expect(await ileti(page)).toBe('Müşteri pencerede bekliyor. Uzattığı eşyaya tıkla, rafa konsun.');
  expect(await sahne(page, 'fisYazilari')).toBe(null); // tepsi boş: fiş kâğıdı yok
  const e = await sahne(page, 'pencereEsyaKutusu');
  const p = await sahne(page, 'pencereKutusu');
  expect(e.x + e.w / 2).toBeGreaterThan(p.x);
  expect(e.x + e.w / 2).toBeLessThan(p.x + p.w);
  expect(await sahne(page, 'rafKutulari')).toEqual([]);
  expect(hatalar).toEqual([]);
});

test('penceredeki eşyaya tıklayınca rafa konur, sıradaki müşteri gelir; hepsi alınınca pencere boş', async ({ page }) => {
  await oyunuAc(page, '/?dalga=1'); // rehbersiz 1. gün: düz ileti (yeni oyunda Orin konuşur, testler/e2e/rehber.spec.js)
  await penceredenAl(page);
  expect((await durum(page)).dukkan).toMatchObject({ pencere: DALGA1.slice(1), raf: ['kristal-kure'] });
  for (let k = 1; k < DALGA1.length; k++) await penceredenAl(page);
  const hepsi = DALGA1;
  expect((await durum(page)).dukkan).toMatchObject({ pencere: [], raf: hepsi });
  expect(await sahne(page, 'pencereEsyaKutusu')).toBe(null);
  expect(await sahne(page, 'ziyaretciVar')).toBe(true); // pencere boşalınca dalganın ziyaretçisi gelir (mini oyunlar)
  expect((await sahne(page, 'rafKutulari')).map((r) => r.id)).toEqual(hepsi);
  expect(await ileti(page)).toBe('Raftan bir eşya seç, gelen tepsisine konsun');
});

test('raftaki tılsım bronz, küre açık mavi görünür', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  const raf = await sahne(page, 'rafKutulari');
  const kure = await gorunenRenk(page, orta(raf[0].kutu));
  expect(['159,208,240', '74,122,168']).toContain(String(kure));
  const tilsim = await gorunenRenk(page, orta(raf[1].kutu));
  expect(['192,128,64', '224,160,96', '138,90,48']).toContain(String(tilsim));
});

test('raftan seçilen eşya gelen tepsisine geçer; kendi köşesine tıklayınca işi açılır (Sueda: istasyona tıklayıp gir)', async ({ page }) => {
  await oyunuAc(page, '/?dalga=1'); // rehbersiz 1. gün: düz ileti (yeni oyunda Orin konuşur, testler/e2e/rehber.spec.js)
  await esyayiAl(page, 'koruyucu-tilsim');
  const d = await durum(page);
  expect(d.esya.id).toBe('koruyucu-tilsim');
  expect(d.dukkan.raf).toEqual(['kristal-kure']);
  const e = await sahne(page, 'tepsiKutusu');
  const t = await sahne(page, 'gelenTepsisi');
  expect(e.x + e.w / 2).toBeGreaterThanOrEqual(t.x);
  expect(e.x + e.w / 2).toBeLessThanOrEqual(t.x + t.w);
  expect(await sahne(page, 'adimDurumlari')).toEqual(['etkin', 'bekliyor', 'bekliyor']);
  expect(await ileti(page)).toBe('Koruyucu tılsım gelen tepsisinde: büyü ve rün köşesine tıkla');
  expect(await sahne(page, 'dugmeler')).toEqual({ geri: null, ileri: null }); // İleri düğmesi yok: istasyona tıklanır
  await koseyeGir(page, 'cam');
  await page.waitForTimeout(80);
  expect(await ileti(page)).toBe('Koruyucu tılsım büyü ve rün köşesinde onarılır');
  await koseyeGir(page, 'run');
  await sahneyeGec(page, 'Run');
});

test('başlanmamış eşya tepsideyken başka eşya seçilirse eskisi rafa döner', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  await esyayiAl(page, 'kristal-kure');
  await raftanSec(page, 'koruyucu-tilsim');
  await page.waitForFunction(() => window.__oyun.registry.get('durum').esya?.id === 'koruyucu-tilsim');
  expect((await durum(page)).dukkan.raf).toEqual(['kristal-kure']);
});

test('tepsideki eşyaya başlandıysa raftan başka eşya alınmaz, ileti yönlendirir', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await penceredenAl(page);
  await esyayiAl(page, 'kristal-kure');
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(100);
  await raftanSec(page, 'koruyucu-tilsim');
  expect((await durum(page)).esya.id).toBe('kristal-kure');
  expect(await ileti(page)).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
});

test('eşyanın dışına (duvara, tezgâha) tıklamak hiçbir şey almaz', async ({ page }) => {
  await oyunuAc(page);
  await tikla(page, { x: ALAN.x + 400, y: ALAN.y + 40 });
  await tikla(page, { x: ALAN.x + 100, y: ALAN.y + 400 });
  expect((await durum(page)).dukkan.raf).toEqual([]);
});

test('dört köşe de açık: eşya yokken köşeye tıklamak raftan seçmeye yönlendirir', async ({ page }) => {
  await oyunuAc(page);
  await bakisaGec(page, 'tezgah');
  const koseler = await sahne(page, 'koseKutulari');
  expect(koseler.map((k) => k.id)).toEqual(['cam', 'run', 'kagit', 'mekanik']);
  await tikla(page, orta(koseler[2].kutu));
  expect(await ileti(page)).toBe('Önce raftan bir eşya seç'); // pelerinle açıldı
  await tikla(page, orta(koseler[3].kutu));
  expect(await ileti(page)).toBe('Önce raftan bir eşya seç'); // kalkanla açıldı
});

test('sahne çizili: pencerede gece göğü, tezgâhın cam köşesi ahşap', async ({ page }) => {
  await oyunuAc(page);
  const p = await sahne(page, 'pencereKutusu');
  const gok = await gorunenRenk(page, { x: p.x + 28, y: p.y + 256 }); // çerçeve 12 px; müşterinin baş ve gövdesi arasında, alt köşede müşteri var
  expect(['47,90,138', '38,72,112']).toContain(String(gok));
  await bakisaGec(page, 'tezgah');
  const cam = (await sahne(page, 'koseKutulari'))[0].kutu;
  const ahsap = await gorunenRenk(page, { x: cam.x + 6, y: cam.y + cam.h - 10 });
  expect(['138,90,48', '122,78,40']).toContain(String(ahsap));
});

test('Geri dönüp gelince eşya tepside kalır', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  const e = await sahne(page, 'tepsiKutusu');
  const t = await sahne(page, 'gelenTepsisi');
  expect(e.x + e.w / 2).toBeGreaterThanOrEqual(t.x);
  expect(e.x + e.w / 2).toBeLessThanOrEqual(t.x + t.w);
});

test('yazılar taşmıyor', async ({ page }) => {
  await oyunuAc(page, '/?dalga=1'); // rehbersiz: düz ileti (Orin'in sözü rehber.spec.js'te ölçülür)
  const kutular = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').children.list
    .filter((c) => c.type === 'Text' && c.text).map((c) => { const b = c.getBounds(); return { t: c.text, x: b.x, r: b.right }; }));
  for (const k of kutular) expect(k.r, k.t).toBeLessThanOrEqual(GENISLIK);
  // İleti şeridindeki yazı, şeritteki düğmelere taşmıyor
  const ileti = kutular.find((k) => k.t.startsWith('Müşteri pencerede'));
  const kisayol = await sahne(page, 'kisayolDugmesi');
  expect(ileti.r).toBeLessThanOrEqual(kisayol.x);
});

test('tepsi boşken köşeye tıklamak raftan eşya seçmeyi söyler; deneme kısayolları gizli, düğmeyle açılır', async ({ page }) => {
  await oyunuAc(page);
  await koseyeGir(page, 'cam');
  await page.waitForTimeout(80);
  expect(await ileti(page)).toBe('Önce raftan bir eşya seç');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.every((k) => !k.gorunur()))).toBe(true);
  const d = await sahne(page, 'kisayolDugmesi');
  await tikla(page, orta(d));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').kisayollar.every((k) => k.gorunur()))).toBe(true);
});

test('alet simgeleri büyük ve köşelere dağınık: kalem ve mürekkep şişesi rün köşesinde', async ({ page }) => {
  await oyunuAc(page);
  await bakisaGec(page, 'tezgah');
  const isaret = await sahne(page, 'runAletIsareti');
  const run = (await sahne(page, 'koseKutulari'))[1].kutu;
  expect(isaret.x).toBeGreaterThan(run.x);
  expect(isaret.x).toBeLessThan(run.x + run.w);
  expect(String(await gorunenRenk(page, isaret))).toBe('127,232,255');
});

/** Tılsımı bitmiş (hazır tepsisinde) hâlde Tezgâh'ı açar. */
async function hazirTilsim(page) {
  await page.goto('/?ekran=run');
  await sahneyeGec(page, 'Run');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Run');
    const d = s.registry.get('durum');
    s.registry.set('durum', { ...d, gelen: { ...d.gelen, basladi: true, hazir: true } });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
}

test('Sueda: hazır eşya elle alınıp müşteriye verilir; eli boşken müşteriye tıklamak yönlendirir', async ({ page }) => {
  await hazirTilsim(page);
  await musteriyeTikla(page);
  await page.waitForTimeout(80);
  expect(await sahne(page, 'scene').then(() => page.evaluate(() => window.__oyun.scene.getScenes(true)[0].scene.key))).toBe('Tezgah');
  expect(await ileti(page)).toBe('Önce hazır tepsisindeki Koruyucu tılsım’ı al, tezgâha bak');
  await bakisaGec(page, 'tezgah');
  const h = await sahne(page, 'hazirKutusu');
  await tikla(page, orta(h));
  expect(await sahne(page, 'eldeki')).toBe('koruyucu-tilsim');
  expect(await ileti(page)).toBe('Koruyucu tılsım elinde: yukarı bak, müşteriye ver');
  // Eşya elindeyken yukarı bakınca elde kalır (ekrana sabit)
  await bakisaGec(page, 'pencere');
  expect(await sahne(page, 'eldeki')).toBe('koruyucu-tilsim');
  expect(await ileti(page)).toBe('Koruyucu tılsım elinde: müşteriye tıkla, ver');
  // El, fareyi izler
  await page.mouse.move(...Object.values(await oyunNoktasi(page, { x: 300, y: 200 })));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').elResmi.visible)).toBe(true);
  await musteriyeTikla(page);
  await sahneyeGec(page, 'Teslim');
});

test('eldeki hazır eşya tepsiye geri tıklanınca yerine konur', async ({ page }) => {
  await hazirTilsim(page);
  await bakisaGec(page, 'tezgah');
  const h = await sahne(page, 'hazirKutusu');
  await tikla(page, orta(h));
  await tikla(page, orta(h));
  expect(await sahne(page, 'eldeki')).toBe(null);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hazirResmi.visible)).toBe(true);
});

// --- İki görünüm (Sueda): pencere üstte, tezgâh altta, kamera kayar ---
const kamera = (page) => page.evaluate(() => {
  const s = window.__oyun.scene.getScene('Tezgah');
  return { y: s.cameras.main.scrollY, kayiyor: s.kayiyor, dugme: s.bakisDugmesi.yazi.text };
});

test('oyun pencere görünümünde başlar: sağ panel yok, dünya tam genişlik', async ({ page }) => {
  await oyunuAc(page);
  await kaymaBitti(page, 'pencere');
  expect((await durum(page)).bakis).toBe('pencere');
  expect((await kamera(page)).dugme).toBe('Tezgâha bak ▼');
  expect(await sahne(page, 'dugmeler')).toEqual({ geri: null, ileri: null });
  // Eskiden panelin olduğu yerde artık sağdaki raf görünür (panel rengi değil)
  expect(String(await gorunenRenk(page, { x: 1200, y: GORUS.y + 200 }))).not.toBe('26,21,40');
  // Raflar iki kenarda: yuvaların bir kısmı solda, bir kısmı sağda
  for (let i = 0; i < 2; i++) await penceredenAl(page);
  const raf = await sahne(page, 'rafKutulari');
  expect(raf[0].kutu.x).toBeLessThan(300);
});

test('Tezgâha bak düğmesi kamerayı 400 ms içinde aşağı kaydırır; ↑ ile geri döner', async ({ page }) => {
  await oyunuAc(page);
  await kaymaBitti(page, 'pencere');
  const d = await sahne(page, 'bakisDugmesi');
  await tikla(page, orta(d.kutu));
  const ara = await kamera(page);
  expect(ara.kayiyor).toBe(true);
  expect(ara.y).toBeLessThan(520);
  await kaymaBitti(page, 'tezgah');
  expect((await kamera(page)).dugme).toBe('Pencereye bak ▲');
  expect((await durum(page)).bakis).toBe('tezgah');
  await page.keyboard.press('ArrowUp');
  await kaymaBitti(page, 'pencere');
});

test('raftan eşya seçince kamera kendiliğinden tezgâha iner, eşya tepside ve fişi yanında', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page);
  await raftanSec(page, 'kristal-kure');
  expect((await kamera(page)).kayiyor).toBe(true); // kayarak iner, atlamaz
  await kaymaBitti(page, 'tezgah');
  const e = await sahne(page, 'tepsiKutusu');
  expect(e.y).toBeGreaterThan(GORUS.y);
  expect(e.y + e.h).toBeLessThan(GORUS.y + GORUS.h);
  const fis = await sahne(page, 'fisYazilari');
  expect(fis[0]).toBe('Kristal küre');
  expect(fis[1]).toContain('dün elimden kaydı'); // oyun başında Yaşlı Orin kendi sözüyle; + titizlik cümlesi
  const f = await sahne(page, 'fisKutusu');
  expect(String(await gorunenRenk(page, { x: f.x + 4, y: f.y + f.h - 8 }))).toBe('239,227,196'); // kâğıt
});

test('işten dönünce tezgâh görünümü kaymadan açılır; kilitli raf seçiminde kamera inmez', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page, 'kristal-kure');
  await koseyeGir(page, 'cam');
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(30);
  expect(await kamera(page)).toMatchObject({ y: 520, kayiyor: false });
  await penceredenAl(page); // yukarı bakar, tılsım rafa
  await raftanSec(page, 'koruyucu-tilsim');
  expect(await ileti(page)).toBe('Önce tepsideki Kristal küre bitsin, sonra raftan yenisini al');
  expect(await kamera(page)).toMatchObject({ y: 0, kayiyor: false });
});

test('kamera kayarken tıklamak hiçbir şey yapmaz', async ({ page }) => {
  await oyunuAc(page);
  await kaymaBitti(page, 'pencere');
  // Kayma başlar başlamaz, eşyanın tam o anki yerine "tıkla" (aynı karede: konum kesin)
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    s.bak('tezgah');
    const k = s.pencereEsyaKutusu;
    s.bas({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
  });
  await kaymaBitti(page, 'tezgah');
  expect((await durum(page)).dukkan.raf).toEqual([]);
});

test('Sueda: iki tepsinin ne olduğu yazar (solda Gelen, sağda Hazır)', async ({ page }) => {
  await oyunuAc(page);
  await bakisaGec(page, 'tezgah');
  const etiketler = await sahne(page, 'tepsiEtiketleri');
  expect(etiketler.map((e) => e.yazi)).toEqual(['Gelen', 'Hazır']);
  const gelen = await sahne(page, 'gelenTepsisi');
  expect(etiketler[0].x).toBeGreaterThanOrEqual(gelen.x - 20);
  expect(etiketler[0].x).toBeLessThanOrEqual(gelen.x + gelen.w + 20);
  expect(etiketler[0].y).toBeGreaterThan(gelen.y); // tepsinin altında
  expect(etiketler[1].x).toBeGreaterThan(etiketler[0].x);
});

async function aleteTikla(page, sahneAdi) {
  await bakisaGec(page, 'tezgah');
  const k = await page.evaluate((s) => window.__oyun.scene.getScene('Tezgah').aletKutulari.find((a) => a.sahne === s).kutu, sahneAdi);
  await tikla(page, orta(k));
}

test('Sueda: tıklanan alet kendi ekranını açar; sırası gelmemiş alet yönlendirir', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page, 'kristal-kure');
  await aleteTikla(page, 'Sabitle'); // kıskaç
  expect(await ileti(page)).toBe('Daha sırası gelmedi, önce İncele');
  await aleteTikla(page, 'Incele'); // büyüteç
  await sahneyeGec(page, 'Incele');
});

test('Onar’a kadar gelinmişse kıskaca tıklamak Sabitle’yi açar', async ({ page }) => {
  await oyunuAc(page, '/?ekran=onar');
  await sahneyeGec(page, 'Onar');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Onar');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Parlat');
  expect(await ileti(page)).toBe('Daha sırası gelmedi, önce Onar');
  await aleteTikla(page, 'Sabitle');
  await sahneyeGec(page, 'Sabitle');
});

test('cam köşesinde huni: şişede sırası gelince Doldur’u açar, kürede kullanılmaz', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page, 'kristal-kure');
  await aleteTikla(page, 'Doldur');
  expect(await ileti(page)).toBe('Kristal kürede huni kullanılmaz');
  await oyunuAc(page, '/?ekran=doldur');
  await sahneyeGec(page, 'Doldur');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Doldur');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Parlat');
  expect(await ileti(page)).toBe('İksir şişesinde parlatma tablası kullanılmaz');
  await aleteTikla(page, 'Doldur');
  await sahneyeGec(page, 'Doldur');
});

test('rün köşesinde kuyumcu pensesi: yüzükte Taş yuvasını açar, tılsımda kullanılmaz', async ({ page }) => {
  await oyunuAc(page, '/?ekran=run');
  await sahneyeGec(page, 'Run');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Run');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Tas');
  expect(await ileti(page)).toBe('Koruyucu tılsımda kuyumcu pensesi kullanılmaz');
  await oyunuAc(page, '/?ekran=tas');
  await sahneyeGec(page, 'Tas');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tas');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Run');
  expect(await ileti(page)).toBe('Büyülü yüzükte rün kalemi kullanılmaz');
  await aleteTikla(page, 'Tas');
  await sahneyeGec(page, 'Tas');
});

test('kâğıt ve kumaş köşesinde iğne: pelerinde Dikiş’i açar, yüzük başka köşeye yönlendirilir', async ({ page }) => {
  for (const [ekran, sahneAdi] of [['tas', 'Tas'], ['dikis', 'Dikis']]) {
    await oyunuAc(page, `/?ekran=${ekran}`);
    await sahneyeGec(page, sahneAdi);
    await page.evaluate((s) => {
      const sh = window.__oyun.scene.getScene(s);
      sh.registry.set('durum', { ...sh.registry.get('durum'), bakis: 'tezgah' });
      sh.scene.start('Tezgah');
    }, sahneAdi);
    await sahneyeGec(page, 'Tezgah');
    if (ekran === 'tas') {
      await aleteTikla(page, 'Dikis');
      expect(await ileti(page)).toBe('Büyülü yüzük büyü ve rün köşesinde onarılır'); // köşe kuralı önce gelir
    }
  }
  await aleteTikla(page, 'Dikis');
  await sahneyeGec(page, 'Dikis');
});

test('metal köşesinde çekiç: kalkanda Çekiç’i açar', async ({ page }) => {
  await oyunuAc(page, '/?ekran=cekic');
  await sahneyeGec(page, 'Cekic');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Cekic');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Cekic');
  await sahneyeGec(page, 'Cekic');
});

test('metal köşesinde halka anahtarı: pusulada Halka’yı açar; pusulada çekiç yönlendirir', async ({ page }) => {
  await oyunuAc(page, '/?ekran=halka');
  await sahneyeGec(page, 'Halka');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Halka');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  expect(await page.evaluate(() => window.__oyun.textures.exists('tezgah-esya-buyulu-pusula'))).toBe(true);
  await aleteTikla(page, 'Cekic');
  expect(await ileti(page)).toBe('Büyülü pusulada çekiç kullanılmaz');
  await aleteTikla(page, 'Halka');
  await sahneyeGec(page, 'Halka');
});

test('cam köşesinde ateşböceği ağı: fenerde Işık’ı açar, kürede kullanılmaz', async ({ page }) => {
  await oyunuAc(page);
  await esyayiAl(page, 'kristal-kure');
  await aleteTikla(page, 'Isik');
  expect(await ileti(page)).toBe('Kristal kürede ateşböceği ağı kullanılmaz');
  await oyunuAc(page, '/?ekran=fener');
  await sahneyeGec(page, 'Isik');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Isik');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  await aleteTikla(page, 'Isik');
  await sahneyeGec(page, 'Isik');
});

test('metal köşesinde bileği taşı: hançerde Bile’yi açar; hançerde halka anahtarı yönlendirir', async ({ page }) => {
  await oyunuAc(page, '/?ekran=bile');
  await sahneyeGec(page, 'Bile');
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Bile');
    s.registry.set('durum', { ...s.registry.get('durum'), bakis: 'tezgah' });
    s.scene.start('Tezgah');
  });
  await sahneyeGec(page, 'Tezgah');
  expect(await page.evaluate(() => window.__oyun.textures.exists('tezgah-esya-buyulu-hancer'))).toBe(true);
  await aleteTikla(page, 'Halka');
  expect(await ileti(page)).toBe('Büyülü hançerde halka anahtarı kullanılmaz');
  await aleteTikla(page, 'Bile');
  await sahneyeGec(page, 'Bile');
});

test('hikâye: 4. dalgada raf dolunca (12 yuva) pencere kilitli, ileti raftan seçtirir; yeni eşyalar rafta kendi resmiyle', async ({ page }) => {
  await oyunuAc(page, '/?dalga=4');
  for (let k = 0; k < 12; k++) await penceredenAl(page);
  const d = await durum(page);
  expect(d.dukkan.raf.length).toBe(12);
  expect(d.dukkan.raf).toContain('gorunmezlik-pecesi'); // 4. dalganın yeni eşyası
  await tezgahKutusunaTikla(page, 'pencereEsyaKutusu');
  await page.waitForTimeout(200);
  expect((await durum(page)).dukkan.raf.length).toBe(12);
  expect(await ileti(page)).toBe('Raf dolu. Önce raftan bir eşya seç, sonra pencereden yenisini al.');
  expect((await sahne(page, 'rafKutulari')).map((r) => r.id)).toEqual(d.dukkan.raf);
  await page.screenshot({ path: '/home/user/ciktilar/hikaye-raf-dolu.png' });
});
