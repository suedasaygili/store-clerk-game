// Rün ekranı: rün kalemiyle tılsımın sönük rünlerini sırayla yeniden çizmek.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla, esyayiAl, koseyeGir, musteriyeTikla, musteriyeVer } from './yardimci.js';
import { ALAN, PANEL, GENISLIK } from '../../src/ayarlar.js';
import { RUNLER, runParcalari } from '../../src/aletler/run/runKurallari.js';

const P = runParcalari(RUNLER);
const renk = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const oyunda = (a) => ({ x: ALAN.x + a.x, y: ALAN.y + a.y });
const ISIK = renk('#7fe8ff');
const IPUCU = renk('#ffe066');

async function runaGit(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=run');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  return hatalar;
}
const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Run')[x], a);
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Run').iletiYazisi.text);
const ciz = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Run').cizim[x], a);
async function git(page, n, steps = 1) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps }); }
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function kalemiAl(page) { await tikla(page, orta(await ciz(page, 'kalemKutusu'))); }
async function basiliYol(page, noktalar) {
  await git(page, noktalar[0]);
  await page.mouse.down();
  for (const n of noktalar.slice(1)) await git(page, n, 3);
  await page.mouse.up();
  await page.waitForTimeout(40);
}
/** i'inci çizginin (0-5) parçaları, oyun koordinatında. */
const cizgi = (i) => {
  const baslar = P.map((p, j) => (p.bas ? j : -1)).filter((j) => j >= 0);
  return P.slice(baslar[i], baslar[i + 1] ?? P.length).map(oyunda);
};
const kose = (pk) => [pk[0], ...pk.filter((_, j) => j % 3 === 0), pk[pk.length - 1]];

test('Rün açılınca adım 2/3, ‹ Gelen / Hazır tepsisine › kapalı, RÜNLER paneli, ileti, konsol temiz', async ({ page }) => {
  const hatalar = await runaGit(page);
  expect((await durum(page)).adim).toBe(2);
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual([
    'RÜNLER', '… Koruma rünü', '… Işık rünü', '… Bağ rünü', '%0',
  ]);
  expect(await ileti(page)).toBe('Rün kalemini al, parlayan noktadan başla');
  expect(hatalar).toEqual([]);
});

test('tılsım bronz, sönük rün oyuğu koyu; sıradaki çizginin başı sarı parlıyor', async ({ page }) => {
  await runaGit(page);
  const bas = oyunda(P[0]);
  expect(await gorunenRenk(page, bas)).toEqual(IPUCU);
  const govde = await gorunenRenk(page, { x: ALAN.x + 400 - 60, y: ALAN.y + 288 + 10 });
  expect([renk('#c08040'), renk('#a86c34'), renk('#e0a060')].map(String)).toContain(String(govde));
  const oyuk = oyunda(P[5]);
  expect(String(await gorunenRenk(page, { x: oyuk.x + 1, y: oyuk.y + 1 }))).toBe(String(renk('#6a4424')));
});

test('eli boşken tılsımda sürmek yakmaz, ileti kalemi gösterir', async ({ page }) => {
  await runaGit(page);
  await basiliYol(page, kose(cizgi(0)));
  expect((await durum(page)).run.dolanlar).toEqual([]);
  expect(await ileti(page)).toBe('Önce rün kalemini al');
});

test('kalem elde görünür; keçeye tıklayınca tıklanan yere bırakılır', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  expect(await sahne(page, 'eldeki')).toBe('kalem');
  await git(page, { x: 100, y: 600 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').cizim.el.visible)).toBe(true);
  await tikla(page, { x: 90, y: 560 });
  expect(await sahne(page, 'eldeki')).toBe('bos');
  const k = await ciz(page, 'kalemKutusu');
  expect(Math.abs(k.x + k.w / 2 - 90)).toBeLessThanOrEqual(12);
});

test('ilk çizgiyi baştan sona izlemek onu ışıkla yakar; ipucu sonraki çizgiye geçer', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  const c0 = cizgi(0);
  await basiliYol(page, kose(c0));
  const d = (await durum(page)).run.dolanlar;
  expect(d.length).toBe(c0.length);
  const m = c0[2]; // ortası değil: ortada sonraki çizginin parlayan başı var
  expect(await gorunenRenk(page, { x: m.x + 1, y: m.y + 1 })).toEqual(ISIK);
  expect(await gorunenRenk(page, cizgi(1)[0])).toEqual(IPUCU);
});

test('çizgi ters yönden de çizilir (Sueda: istediğim yönde); iki ucu da parlıyor', async ({ page }) => {
  await runaGit(page);
  const c0 = cizgi(0);
  expect(await gorunenRenk(page, c0[c0.length - 1])).toEqual(IPUCU);
  await kalemiAl(page);
  await basiliYol(page, kose([...c0].reverse()));
  expect((await durum(page)).run.dolanlar.length).toBe(c0.length);
});

test('başka rüne gitmek "parlayan noktadan başla" der', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  const bag = cizgi(5);
  await basiliYol(page, kose(bag).slice(0, 4));
  expect((await durum(page)).run.dolanlar).toEqual([]);
  expect(await ileti(page)).toBe('Parlayan noktadan başla, rünler sırayla çizilir');
});

test('kalem kaldırılınca ilerleme kalır, kalan yerden devam edilir', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  const c0 = cizgi(0);
  const yari = Math.floor(c0.length / 2);
  await basiliYol(page, kose(c0.slice(0, yari + 1)));
  const d1 = (await durum(page)).run.dolanlar.length;
  expect(d1).toBeGreaterThan(2);
  expect(d1).toBeLessThan(c0.length);
  await basiliYol(page, kose(c0.slice(d1 - 1)));
  expect((await durum(page)).run.dolanlar.length).toBe(c0.length);
});

test('fare alandan çıkınca çizim biter; basılı geri gelmek yeniden başlatmaz', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  const c0 = cizgi(0);
  await git(page, c0[0]);
  await page.mouse.down();
  await git(page, c0[2], 3);
  await git(page, { x: PANEL.x + 100, y: 300 }, 3);
  const once = (await durum(page)).run.dolanlar.length;
  await git(page, c0[2], 3);
  await git(page, c0[c0.length - 1], 6);
  await page.mouse.up();
  expect((await durum(page)).run.dolanlar.length).toBe(once);
});

test('bütün çizgiler çizilince rünler tamam; Hazır tepsisine › eşyayı Tezgâh’ta hazır tepsisine koyar', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  for (let i = 0; i < 6; i++) await basiliYol(page, kose(cizgi(i)));
  expect((await durum(page)).run.dolanlar.length).toBe(P.length);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual([
    'RÜNLER', '✓ Koruma rünü', '✓ Işık rünü', '✓ Bağ rünü', '%100',
  ]);
  expect(await ileti(page)).toBe('Rünler yine parlıyor! Hazır tepsisine koyabilirsin.');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  const h = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hazirKutusu);
  expect(h).not.toBe(null);
  // Pencerede eşyanın sahibi bekler: sıradaki müşterinin eşyası görünmez
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereEsyaKutusu)).toBe(null);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').adimDurumlari)).toEqual(['bitti', 'bitti', 'etkin']);
});

test('Geri ‹ Gelen ve dönünce yanan rünler korunur', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  await basiliYol(page, kose(cizgi(0)));
  const d = (await durum(page)).run.dolanlar;
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
  await koseyeGir(page, 'run');
  await sahneyeGec(page, 'Run');
  expect((await durum(page)).run.dolanlar).toEqual(d);
});

test('yazılar taşmıyor', async ({ page }) => {
  await runaGit(page);
  const kutular = await page.evaluate(() => window.__oyun.scene.getScene('Run').children.list
    .filter((c) => c.type === 'Text' && c.text).map((c) => { const b = c.getBounds(); return { t: c.text, x: b.x, r: b.right }; }));
  for (const k of kutular) expect(k.r, k.t).toBeLessThanOrEqual(GENISLIK);
  for (const k of kutular.filter((q) => q.x >= PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(PANEL.x + PANEL.w);
  for (const k of kutular.filter((q) => q.x < PANEL.x)) expect(k.r, k.t).toBeLessThanOrEqual(ALAN.x + ALAN.w);
});

test('çizgi bitince aynı basışta sonraki çizgiye geçilmez; ileti kalemi kaldırmayı söyler', async ({ page }) => {
  await runaGit(page);
  await kalemiAl(page);
  const c0 = cizgi(0);
  const c1 = cizgi(1);
  await basiliYol(page, [...kose(c0), c1[0], ...kose(c1).slice(1)]);
  expect((await durum(page)).run.dolanlar.length).toBe(c0.length);
  expect(await ileti(page)).toBe('Bu çizgi tamam. Kalemi kaldır, parlayan noktaya bas.');
  await basiliYol(page, kose(c1));
  expect((await durum(page)).run.dolanlar.length).toBe(c0.length + c1.length);
});

test('tam tur: küre teslim → tılsım pencerede → rafa → tepsiye → rün köşesi → çiz → hazır tepsisi → müşteriye tıkla → Teslim (mutlu) → pencerede sıradaki (iksir şişesi)', async ({ page }) => {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  await page.goto('/?ekran=teslim');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Teslim');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  await esyayiAl(page, 'koruyucu-tilsim');
  await koseyeGir(page, 'run');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  await kalemiAl(page);
  for (let i = 0; i < 6; i++) await basiliYol(page, kose(cizgi(i)));
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(80);
  await musteriyeVer(page); // Sueda: hazır eşya elle alınıp müşteriye verilir
  await sahneyeGec(page, 'Teslim');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Teslim').ruh)).toBe('mutlu');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  const d = await durum(page);
  expect(d.esya).toBe(null);
  expect(d.dukkan).toMatchObject({ pencere: ['iksir-sisesi', 'buyulu-yuzuk', 'buyulu-pelerin', 'buyulu-kalkan', 'buyulu-pusula', 'buyulu-hancer'], raf: [] }); // sırada iksir şişesi, yüzük ve pelerin bekliyor
  expect(hatalar).toEqual([]);
});
