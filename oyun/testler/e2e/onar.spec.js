import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN, PANEL } from '../../src/ayarlar.js';
import { catlakCizgileri } from '../../src/aletler/incele/catlakSekli.js';
import { buyumusKusurlar } from '../../src/aletler/sabitle/sabitleKurallari.js';
import { PIKSEL } from '../../src/aletler/incele/kureCiz.js';

const KURE = KRISTAL_KURE.kure;
const TUM_KUSURLAR = KRISTAL_KURE.kusurlar.map((k) => k.id);
const renk = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Doğrudan Onar'ı açar: kusurlar bulunmuş, küre sıkılı (Sabitle bitmiş gibi). degisiklik durumun üstüne yazılır. */
async function onaraGit(page, degisiklik = {}) {
  await oyunuAc(page);
  await page.evaluate(({ ids, d }) => {
    const o = window.__oyun;
    const eski = o.registry.get('durum');
    o.registry.set('durum', {
      ...eski, bulunanlar: ids, sabitle: { aci: 0, pedler: true, sikildi: true }, ...d,
    });
    o.scene.getScenes(true)[0].scene.start('Onar');
  }, { ids: TUM_KUSURLAR, d: degisiklik });
  await sahneyeGec(page, 'Onar');
  await page.waitForTimeout(100);
}
const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Onar')[a], alan);
const ciz = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Onar').onar[a], alan);
async function fareyiGotur(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps: 2 });
  await page.waitForTimeout(50);
}

test('Onar açılınca adım 4, İleri kapalı, İlerleme üç satır, Geri ‹ Sabitle / İleri Parlat ›', async ({ page }) => {
  await onaraGit(page);
  expect((await durum(page)).adim).toBe(4);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'ilerlemeYazilari')).toEqual([
    'İLERLEME', '○ Büyük çatlak', '○ Dal çatlak: eksik parça', '○ Büyü sızıntısı (Parlat adımında)',
  ]);
  const yazilar = await page.evaluate(() => {
    const d = window.__oyun.scene.getScene('Onar').dugmeler;
    return [d.geri.yazi.text, d.ileri.yazi.text];
  });
  expect(yazilar).toEqual(['‹ Sabitle', 'Parlat ›']);
});

test('ısı çubuğu: başlık, üç bölge yazısı ve ekranda üç renk', async ({ page }) => {
  await onaraGit(page);
  expect(await sahne(page, 'isiYazilari')).toEqual(['ISI', 'soğuk', 'erime', 'aşırı ısı']);
  const c = await sahne(page, 'cubuk');
  const orta = c.y + c.h / 2;
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.2, y: orta })).toEqual(renk('#2f4f7a'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.5, y: orta })).toEqual(renk('#c8782a'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.9, y: orta })).toEqual(renk('#8a2a2a'));
  expect(await sahne(page, 'isi')).toBe(0);
});

test('"Kıskacı gevşet" düğmesi çalışma alanında, dokunmatiğe uygun', async ({ page }) => {
  await onaraGit(page);
  const d = await page.evaluate(() => {
    const g = window.__oyun.scene.getScene('Onar').gevsetDugmesi;
    return { kutu: g.kutu, yazi: g.yazi.text };
  });
  expect(d.yazi).toBe('Kıskacı gevşet');
  expect(d.kutu.h).toBeGreaterThanOrEqual(44);
  expect(d.kutu.x).toBeGreaterThanOrEqual(ALAN.x);
  expect(d.kutu.x + d.kutu.w).toBeLessThanOrEqual(ALAN.x + ALAN.w);
  expect(d.kutu.y).toBeGreaterThanOrEqual(ALAN.y);
});

test('alev fareyle gelir: soğukta mavi, ısı turuncudayken turuncu; panelde gizlenir', async ({ page }) => {
  await onaraGit(page);
  const kureUstu = { x: ALAN.x + KURE.x + 40, y: ALAN.y + KURE.y + 60 };
  await fareyiGotur(page, kureUstu);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(true);
  let n = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.renkNoktasi);
  expect(await gorunenRenk(page, n)).toEqual(renk('#5aa0e6'));

  await page.evaluate(() => { window.__oyun.scene.getScene('Onar').isi = 0.55; });
  await fareyiGotur(page, { x: kureUstu.x + 4, y: kureUstu.y });
  n = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.renkNoktasi);
  expect(await gorunenRenk(page, n)).toEqual(renk('#f0a040'));

  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
});

test('üfleç, maşa ve cam parçası tepsisi çizili; tepsi tıklanabilir boyutta', async ({ page }) => {
  await onaraGit(page);
  const { isaretler, tepsi } = await page.evaluate(() => {
    const o = window.__oyun.scene.getScene('Onar').onar;
    return { isaretler: o.isaretler, tepsi: o.tepsiKutusu };
  });
  expect(await gorunenRenk(page, isaretler.ufluc)).toEqual(renk('#b08a4a'));
  expect(await gorunenRenk(page, isaretler.tepsi)).toEqual(renk('#9fd8ff'));
  expect(await gorunenRenk(page, isaretler.masa)).toEqual(renk('#8a93a3'));
  expect(tepsi.w).toBeGreaterThanOrEqual(44);
  expect(tepsi.h).toBeGreaterThanOrEqual(44);
});

test('Sabitle’de fazla sıkılmışsa büyük çatlak burada da büyümüş çizilir', async ({ page }) => {
  await onaraGit(page, { hasarlar: ['catlak-buyudu', 'catlak-buyudu'] });
  const buyuk = buyumusKusurlar(KRISTAL_KURE.kusurlar, ['catlak-buyudu', 'catlak-buyudu'])
    .find((k) => k.id === 'buyuk-catlak');
  const [, uc] = catlakCizgileri(buyuk, 0, KURE)[0]; // sol kolun ucu, büyümemiş çatlakta orada çatlak yok
  const px = (v) => Math.floor(v / PIKSEL) * PIKSEL + PIKSEL / 2;
  expect(await gorunenRenk(page, { x: ALAN.x + px(uc.x), y: ALAN.y + px(uc.y) })).toEqual(renk('#e8f4ff'));
});

test('İncele’nin ahşap ayağı çizilmez (küre kıskaçta)', async ({ page }) => {
  await onaraGit(page);
  const [r, g] = await gorunenRenk(page, { x: 422, y: 72 + 104 * 4 + 2 });
  expect(g).toBeGreaterThan(r);
});

test('Onar açıkken konsolda hata yok; Sabitle’ye dönüp gelince de', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await onaraGit(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Onar').scene.start('Sabitle'));
  await sahneyeGec(page, 'Sabitle');
  await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').scene.start('Onar'));
  await sahneyeGec(page, 'Onar');
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/onar-acilis.png' });
  expect(hatalar).toEqual([]);
});

test('eriyen parçalar küre üstünde amber ışıltıyla görünür', async ({ page }) => {
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': [0] }, parcaTakili: false } });
  const buyuk = KRISTAL_KURE.kusurlar.find((k) => k.id === 'buyuk-catlak');
  const [[m]] = catlakCizgileri(buyuk, 0, KURE); // 0. parça = çatlağın merkezi
  const px = (v) => (Math.floor(v / PIKSEL) + 1) * PIKSEL + PIKSEL / 2;
  expect(await gorunenRenk(page, { x: ALAN.x + px(m.x), y: ALAN.y + px(m.y) })).toEqual(renk('#ffd28a'));
});
