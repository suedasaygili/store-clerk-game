// İlk gün rehberi + köşe tabelaları (Sueda 2026-12-11). Tasarım: docs/superpowers/specs/2026-12-11-ilk-gun-rehberi-design.md
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, penceredenAl, raftanSec, kaymaBitti, musteriyeVer, dugmeyeTikla, bakisaGec } from './yardimci.js';

const rehber = (page) => page.evaluate(() => window.__oyun.scene.getScenes(true)[0].rehber?.bilgi() ?? { gorunur: false });
const ortasi = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
const icinde = (p, k) => p.x >= k.x && p.x <= k.x + k.w && p.y >= k.y && p.y <= k.y + k.h;
const tikla = async (page, k) => { const p = await oyunNoktasi(page, ortasi(k)); await page.mouse.click(p.x, p.y); };
const tezgah = (page, ad) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], ad);
/** Çerçeve hedefin çevresinde: hedefin ortası çerçevenin içinde. */
const cevreliyor = (cerceve, hedef) => cerceve && icinde(ortasi(hedef), cerceve);

test('yeni oyun: Orin konuşur, çerçeve sırayla küreyi, raftaki küreyi ve İncele aletini gösterir', async ({ page }) => {
  await oyunuAc(page, '/');
  await sahneyeGec(page, 'Tezgah');
  let r = await rehber(page);
  expect(r.gorunur).toBe(true);
  expect(r.soz).toMatch(/Küreme tıkla/);
  expect(cevreliyor(r.cerceve, await tezgah(page, 'pencereEsyaKutusu'))).toBe(true);

  await penceredenAl(page);
  r = await rehber(page);
  const rafta = (await tezgah(page, 'rafKutulari')).find((x) => x.id === 'kristal-kure').kutu;
  expect(cevreliyor(r.cerceve, rafta)).toBe(true);

  await raftanSec(page, 'kristal-kure');
  await kaymaBitti(page, 'tezgah');
  await page.waitForTimeout(100);
  r = await rehber(page);
  const incele = (await tezgah(page, 'aletKutulari')).find((a) => a.sahne === 'Incele').kutu;
  expect(r.soz).toMatch(/büyüteç/);
  expect(r.yazi).toBe(`Orin: ${r.soz}`); // Orin şeritte konuşur
  expect(r.yaziSag).toBeLessThan(r.gecKutusu.x); // "Rehberi geç" ile çakışmaz
  expect(cevreliyor(r.cerceve, incele)).toBe(true);

  await tikla(page, incele);
  await sahneyeGec(page, 'Incele');
  r = await rehber(page);
  expect(r.gorunur).toBe(true);
  expect(r.soz).toMatch(/çevir/);
});

test('bakış yanlışsa çerçeve bakış düğmesinde', async ({ page }) => {
  await oyunuAc(page, '/');
  await bakisaGec(page, 'tezgah');
  await page.waitForTimeout(100);
  const r = await rehber(page);
  const d = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').bakisDugmesi.kutu);
  expect(cevreliyor(r.cerceve, d)).toBe(true);
});

test('küre hazır: çerçeve hazır tepsisinde; Orin\'e verince rehber kapanır', async ({ page }) => {
  await oyunuAc(page, '/?ekran=rehber-hazir');
  await sahneyeGec(page, 'Tezgah');
  await kaymaBitti(page, 'tezgah');
  let r = await rehber(page);
  expect(cevreliyor(r.cerceve, await tezgah(page, 'hazirKutusu'))).toBe(true);
  await musteriyeVer(page);
  await sahneyeGec(page, 'Teslim');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForTimeout(100);
  expect((await durum(page)).dukkan.rehber).toBeUndefined();
  r = await rehber(page);
  expect(r.gorunur).toBe(false);
});

test('Rehberi geç: kutu kapanır, rehber bir daha açılmaz', async ({ page }) => {
  await oyunuAc(page, '/');
  await sahneyeGec(page, 'Tezgah');
  const r = await rehber(page);
  await tikla(page, r.gecKutusu);
  await page.waitForFunction(() => !window.__oyun.registry.get('durum').dukkan.rehber);
  await page.waitForTimeout(100);
  expect((await rehber(page)).gorunur).toBe(false);
  expect((await durum(page)).dukkan.raf).toEqual([]); // geç tıklaması dünyaya geçmedi
});

test('kısayolla açılan ekranda rehber yok', async ({ page }) => {
  await oyunuAc(page, '/?ekran=incele');
  await sahneyeGec(page, 'Incele');
  expect((await rehber(page)).gorunur).toBe(false);
});

test('köşe tabelaları: dört köşenin adı, kendi köşesinde, aletlerle çakışmıyor', async ({ page }) => {
  await oyunuAc(page, '/?dalga=2'); // rehbersiz Tezgâh: tabelalar rehberden bağımsız
  await bakisaGec(page, 'tezgah');
  const t = await tezgah(page, 'koseTabelalari');
  expect(t.map((x) => x.yazi)).toEqual(['Cam ve kristal', 'Büyü ve rün', 'Kâğıt ve kumaş', 'Metal ve mekanik']);
  const koseler = await tezgah(page, 'koseKutulari');
  const aletler = await tezgah(page, 'aletKutulari');
  const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  t.forEach((tabela, i) => {
    const k = koseler[i].kutu;
    expect(tabela.kutu.x).toBeGreaterThanOrEqual(k.x);
    expect(tabela.kutu.x + tabela.kutu.w).toBeLessThanOrEqual(k.x + k.w);
    for (const a of aletler) expect(kesisir(tabela.kutu, a.kutu), `${tabela.yazi} × ${a.sahne}`).toBe(false);
  });
});

test('alet ekranlarında Orin kutusu: beş alette de söz kutuya sığıyor', async ({ page }) => {
  await oyunuAc(page, '/?ekran=rehber-hazir');
  await sahneyeGec(page, 'Tezgah');
  for (const sahne of ['Incele', 'Sabitle', 'Onar', 'Parlat', 'Ayak']) {
    await page.evaluate((s) => {
      const d = window.__oyun.registry.get('durum');
      window.__oyun.registry.set('durum', { ...d, gelen: { ...d.gelen, hazir: false } });
      window.__oyun.scene.getScenes(true)[0].scene.start(s);
    }, sahne);
    await sahneyeGec(page, sahne);
    const r = await rehber(page);
    expect(r.gorunur, sahne).toBe(true);
    expect(r.tasiyor, sahne).toBe(false);
    expect(r.kutu.w, sahne).toBeGreaterThan(250);
  }
});
