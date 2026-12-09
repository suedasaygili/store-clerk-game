// Rün grubu (listeden kalan eşyalar): her eşya kendi kısayoluyla açılır, işi bitirilir, Hazır'a geçilir, Teslim çizimi görünür.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { ESYALAR } from '../../src/veri/yeniEsyalar/run.js';
import { MALZEME } from '../../src/yeniEsyalar/bolgeCiz.js';
import { runParcalari, esyaRunleri, cizgiNoktalari } from '../../src/aletler/run/runKurallari.js';

const CIKTI = '/home/user/ciktilar/run';
const esya = (id) => ESYALAR.find((e) => e.id === id);
const oyunda = (a) => ({ x: ALAN.x + a.x, y: ALAN.y + a.y });
const renk = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ISIK = [renk('#7fe8ff'), renk('#e8ffff')]; // ışık mürekkebi ya da parlak ortası
const sahne = (page, s, a) => page.evaluate(([k, x]) => window.__oyun.scene.getScene(k)[x], [s, a]);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function git(page, n, steps = 1) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps }); }
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }

/** Kısayolla açar, sahneyi bekler; konsol hatalarını toplar. */
async function ac(page, anahtar, key) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto(`/?ekran=${anahtar}`);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, key);
  await page.waitForTimeout(150);
  return hatalar;
}

/** Rün kalemini alır, eşyanın bütün rün çizgilerini sırayla (her çizgi ayrı basışla) çizer. */
async function runleriCiz(page, e) {
  await tikla(page, orta(await page.evaluate(() => window.__oyun.scene.getScene('Run').cizim.kalemKutusu)));
  const P = runParcalari(esyaRunleri(e)).map((p) => ({ ...p, ...oyunda(p) }));
  const cizgiler = [];
  for (const p of P) { if (p.bas) cizgiler.push([]); cizgiler.at(-1).push(p); }
  for (const c of cizgiler) {
    await git(page, c[0]);
    await page.mouse.down();
    for (const n of c.slice(1)) await git(page, n, 2);
    await page.mouse.up();
    await page.waitForTimeout(20);
  }
}

/** Hazır tepsisine › ile Tezgâh'a döner (hazır işaretlenir), sonra Teslim'i açar; Teslim panelini ve çizimini döner. */
async function teslimeGec(page, key) {
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  return sahne(page, 'Teslim', 'panelYazilari');
}

/** Rün ekranında (açık): işi bitir, ekran görüntüsü, Hazır'a geç, Teslim'de yanan rün görünür. */
async function runBitir(page, e, anahtar, goruntu = true) {
  expect(await sahne(page, 'Run', 'ileriAcik')).toBe(false);
  if (goruntu) await page.screenshot({ path: `${CIKTI}/${anahtar}.png` });
  await runleriCiz(page, e);
  expect(await sahne(page, 'Run', 'ileriAcik')).toBe(true);
  if (goruntu) await page.screenshot({ path: `${CIKTI}/${anahtar}-bitti.png` });
  const panel = await teslimeGec(page, 'Run');
  expect(panel.slice(0, e.teslimSatirlari.length + 1)).toEqual(['TESLİM', ...e.teslimSatirlari]);
  const P = runParcalari(esyaRunleri(e));
  const ikinci = P.findIndex((p, i) => i > 0 && !p.bas); // ilk çizginin ikinci parçası: yanmış ışık
  expect(ISIK).toContainEqual(await gorunenRenk(page, oyunda({ x: Math.floor(P[ikinci].x / 4) * 4 + 1, y: Math.floor(P[ikinci].y / 4) * 4 + 1 })));
  await page.screenshot({ path: `${CIKTI}/${e.cizim}-teslim.png` });
}

/** Rün akışı biten eşya: kısayolla Rün'ü aç, işi bitir, Teslim'e kadar git; konsol temiz. */
async function runIsi(page, id, anahtar, { goruntu = true } = {}) {
  const e = esya(id);
  const hatalar = await ac(page, anahtar, 'Run');
  expect((await durum(page)).esya.id).toBe(id);
  await runBitir(page, e, anahtar, goruntu);
  expect(hatalar).toEqual([]);
  return e;
}

/** Sil › Rün eşyası: kısayolla Sil'i aç, lekeyi süngerle ov (her çizgide 3 gidiş-dönüş), İleri ile Rün'e geç, rünleri çiz, Teslim. */
async function silRunIsi(page, id, anahtar) {
  const e = esya(id);
  const hatalar = await ac(page, anahtar, 'Sil');
  expect((await durum(page)).esya.id).toBe(id);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').baslik.text)).toBe(e.silBaslik);
  await page.screenshot({ path: `${CIKTI}/${anahtar}.png` });
  await tikla(page, orta(await sahne(page, 'Sil', 'sungerKutusu')));
  for (const c of e.lanet.cizgiler) {
    const yol = cizgiNoktalari(e.lanet, c).map(oyunda);
    await git(page, yol[0]);
    await page.mouse.down();
    for (let t = 0; t < 3; t++) for (const n of [...yol.slice(1), ...yol.slice(0, -1).reverse()]) await git(page, n, 4);
    await page.mouse.up();
  }
  await page.waitForTimeout(40);
  expect(await sahne(page, 'Sil', 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').iletiYazisi.text)).toBe(e.bittiSozu);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  await runBitir(page, e, `${anahtar}-run`);
  expect(hatalar).toEqual([]);
  return e;
}

test('Büyü parşömeni: kısayol Rün’ü açar, üç rün yeniden yazılır, Teslim’de rünler parlıyor', async ({ page }) => {
  await runIsi(page, 'buyu-parsomeni', 'parsomen');
  expect(await sahne(page, 'Teslim', 'panelYazilari')).toContain('Kalıcı iz:');
});

test('Büyü parşömeni: kalem kâğıdın dışına (keçeye) tıklanınca bırakılır, kâğıdın üstünde bırakılmaz', async ({ page }) => {
  await ac(page, 'parsomen', 'Run');
  await tikla(page, orta(await page.evaluate(() => window.__oyun.scene.getScene('Run').cizim.kalemKutusu)));
  await tikla(page, oyunda({ x: 400, y: 330 })); // kâğıdın ortası: çizmeye başlar, kalem elde kalır
  expect(await sahne(page, 'Run', 'eldeki')).toBe('kalem');
  await tikla(page, oyunda({ x: 40, y: 520 })); // keçe
  expect(await sahne(page, 'Run', 'eldeki')).toBe('bos');
});

/** Alevin ortası (fitilin üstü), oyun koordinatı. */
const ALEV = oyunda({ x: 100 * 4 + 2, y: 38 * 4 + 2 }); // balonun altında kalır
test('Büyülü mum: Kenaz yeniden çizilince fitilin üstünde alev yanar (Rün’de ve Teslim’de)', async ({ page }) => {
  await ac(page, 'mum', 'Run');
  expect([renk('#2e5238'), renk('#294a32'), renk('#34593f')]).toContainEqual(await gorunenRenk(page, ALEV)); // alev yok: keçe
  await page.goto('about:blank');
  await runIsi(page, 'buyulu-mum', 'mum');
  expect([renk('#2e5238'), renk('#294a32'), renk('#34593f')]).not.toContainEqual(await gorunenRenk(page, ALEV));
});

test('Büyülü küpe: parlak küpenin rünü baştan ışıkta; sönük küpe çizilince ikisi eşleşir', async ({ page }) => {
  const e = esya('buyulu-kupe');
  await ac(page, 'kupe', 'Run');
  const P = runParcalari(esyaRunleri(e));
  const parlak = (p) => ({ x: p.x - e.runler[0].orta.x + e.parlakKupe.orta.x, y: p.y });
  const ikinci = P.findIndex((p, i) => i > 0 && !p.bas);
  const n = (p) => oyunda({ x: Math.floor(p.x / 4) * 4 + 1, y: Math.floor(p.y / 4) * 4 + 1 });
  expect(ISIK).toContainEqual(await gorunenRenk(page, n(parlak(P[ikinci]))));
  expect(ISIK).not.toContainEqual(await gorunenRenk(page, n(P[ikinci])));
  await page.goto('about:blank');
  await runIsi(page, 'buyulu-kupe', 'kupe');
});

test('Büyülü saç tokası: Sowilo yeniden çizilir, Teslim’de parlıyor', async ({ page }) => {
  await runIsi(page, 'buyulu-sac-tokasi', 'toka');
});

test('Asa: Sil’de gövdedeki kurum silinir, Rün’de uçtaki iki rün (Tiwaz, Naudiz) çizilir, Teslim', async ({ page }) => {
  await silRunIsi(page, 'asa', 'asa');
});

test('Büyülü ayna: Sil’de camdaki kara çatlak silinir, Rün’de Dagaz çizilir, Teslim', async ({ page }) => {
  await silRunIsi(page, 'buyulu-ayna', 'ayna');
});

test('Dönüşüm maskesi: Sil’de alındaki yarım büyü silinir, Rün’de Ehwaz çizilir, Teslim', async ({ page }) => {
  await silRunIsi(page, 'donusum-maskesi', 'maske');
});

/** Taş yuvası ekranında (açık): her boş yuvaya sırayla taşı al, oturt, tırnakları karşılıklı kapat; taş eşyanın renginde. */
async function taslariOturt(page, e, anahtar) {
  const n = e.tasYuvasi.yuvalar.length;
  for (let i = 0; i < n; i++) {
    expect(await sahne(page, 'Tas', 'ileriAcik')).toBe(false);
    if (i === 0) await page.screenshot({ path: `${CIKTI}/${anahtar}.png` });
    await tikla(page, orta(await sahne(page, 'Tas', 'tasKutusu')));
    expect(await sahne(page, 'Tas', 'eldeki')).toBe('tas');
    await tikla(page, orta(await sahne(page, 'Tas', 'yuvaKutusu')));
    expect((await durum(page)).tas.yuvada).toBe(true);
    const kutular = await sahne(page, 'Tas', 'tirnakKutulari');
    for (const t of [0, 2, 1, 3]) await tikla(page, orta(kutular[t]));
  }
  expect((await durum(page)).hasarlar).toEqual([]);
  expect(await sahne(page, 'Tas', 'ileriAcik')).toBe(true);
  const y = e.tasYuvasi.yuvalar.at(-1); // son oturan taşın ortası eşyanın taş renginde (ana ya da açık ton)
  const renkler = MALZEME[e.tasYuvasi.tas.malzeme].map(renk);
  expect(renkler).toContainEqual(await gorunenRenk(page, oyunda({ x: y.cx * 4 + 1, y: (y.cy - 2) * 4 + 1 })));
  await page.screenshot({ path: `${CIKTI}/${anahtar}-bitti.png` });
}

/** Taş yuvası › Rün eşyası: kısayolla Taş yuvasını aç, taşı oturt, İleri ile Rün'e geç, rünleri çiz, Teslim. */
async function tasRunIsi(page, id, anahtar) {
  const e = esya(id);
  const hatalar = await ac(page, anahtar, 'Tas');
  expect((await durum(page)).esya.id).toBe(id);
  await taslariOturt(page, e, anahtar);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  await runBitir(page, e, `${anahtar}-run`);
  expect(hatalar).toEqual([]);
}

test('Değnek: Taş yuvası’nda uçtaki mor taş oturur, Rün’de sapa Eihwaz çizilir, Teslim', async ({ page }) => {
  await tasRunIsi(page, 'degnek', 'degnek');
});

test('Büyülü muska: Taş yuvası’nda yeşil taş oturur, Rün’de Berkano çizilir, Teslim', async ({ page }) => {
  await tasRunIsi(page, 'buyulu-muska', 'muska');
});

test('Ruh bağı yüzüğü: Taş yuvası’nda camgöbeği taş oturur, Rün’de halkaya Gebo çizilir, Teslim', async ({ page }) => {
  await tasRunIsi(page, 'ruh-bagi-yuzugu', 'ruh-yuzugu');
});

test('Büyülü bilezik: iki taş sırayla yuvalarına oturur, sonra Hazır; Teslim’de dört taş yerinde', async ({ page }) => {
  const e = esya('buyulu-bilezik');
  const hatalar = await ac(page, 'bilezik', 'Tas');
  expect((await durum(page)).esya.id).toBe('buyulu-bilezik');
  await taslariOturt(page, e, 'bilezik');
  expect((await durum(page)).tas.biten).toEqual([0]);
  const panel = await teslimeGec(page, 'Tas');
  expect(panel.slice(0, e.teslimSatirlari.length + 1)).toEqual(['TESLİM', ...e.teslimSatirlari]);
  const renkler = MALZEME.camMavi.map(renk);
  for (const y of [...e.tasYuvasi.yuvalar, ...e.tasYuvasi.saglam]) {
    expect(renkler).toContainEqual(await gorunenRenk(page, oyunda({ x: y.cx * 4 + 1, y: (y.cy - 2) * 4 + 1 })));
  }
  await page.screenshot({ path: `${CIKTI}/bilezik-teslim.png` });
  expect(hatalar).toEqual([]);
});

test('Büyülü bilezik: ilk taş eğri oturursa iz kalır, ikinci taş yine de oturur', async ({ page }) => {
  await ac(page, 'bilezik', 'Tas');
  for (const yanYana of [true, false]) {
    await tikla(page, orta(await sahne(page, 'Tas', 'tasKutusu')));
    await tikla(page, orta(await sahne(page, 'Tas', 'yuvaKutusu')));
    const kutular = await sahne(page, 'Tas', 'tirnakKutulari');
    for (const t of yanYana ? [0, 1, 2, 3] : [0, 2, 1, 3]) await tikla(page, orta(kutular[t]));
  }
  const d = await durum(page);
  expect(d.hasarlar).toEqual([{ tur: 'egri' }]);
  expect(d.tas.egriler).toEqual([0]);
  expect(await sahne(page, 'Tas', 'ileriAcik')).toBe(true);
});
