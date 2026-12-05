import { test, expect } from '@playwright/test';
import { oyunuAc, durum, dugmeyeTikla, sahneyeGec, gorunenRenk, etkinSahne } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';

const TUM_KUSURLAR = KRISTAL_KURE.kusurlar.map((k) => k.id);
const KIRMIZI = [0xe0, 0x4a, 0x4a];
const YESIL = [0x5a, 0xd0, 0x7a];

/** İncele'de dört kusur bulunmuş gibi başlatır ve "Sabitle ›" düğmesiyle Sabitle'ye geçer. */
async function sabitleyeGit(page) {
  await oyunuAc(page);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Incele');
  await page.evaluate((ids) => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), bulunanlar: ids });
    o.scene.getScene('Incele').scene.restart();
  }, TUM_KUSURLAR);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Incele').ileriAcik === true);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
  await page.waitForTimeout(100);
}

const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Sabitle')[a], alan);

test('Sabitle açılınca hazırlık listesi boş, İleri kapalı, adım 3', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'hazirlikYazilari')).toEqual([
    'HAZIRLIK', '? Kusurlar çenelerden uzakta', '? Yumuşak pedler takılı', '? Küre sıkıldı',
  ]);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect((await durum(page)).adim).toBe(3);
  expect((await durum(page)).bulunanlar).toEqual(TUM_KUSURLAR);
  await page.screenshot({ path: 'testler/e2e/ciktilar/sabitle-acilis.png' });
});

test('başlangıç açısında çatlak çenenin altında: uyarı kırmızı, ileti ne yapılacağını söyler (ceza yok)', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'ceneDurumu')).toBe('tehlike');
  expect(await sahne(page, 'ileti')).toBe('Önce kusurları çenelerden uzaklaştır');
  const isaretler = await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.isaretler);
  expect(isaretler).toHaveLength(2);
  for (const n of isaretler) expect(await gorunenRenk(page, n)).toEqual(KIRMIZI);
});

test('güvenli açıda işaretler yeşil olur', async ({ page }) => {
  await sabitleyeGit(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.ceneUyarisi('guvenli'));
  await page.waitForTimeout(100);
  const isaretler = await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.isaretler);
  for (const n of isaretler) expect(await gorunenRenk(page, n)).toEqual(YESIL);
});

test('sıkma gücü çubuğu: başlık, üç bölge yazısı ve sıfırda işaretçi', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'gucYazilari')).toEqual(['SIKMA GÜCÜ', 'gevşek', 'doğru', 'fazla']);
  expect(await sahne(page, 'guc')).toBe(0);
});

test('keçe ped kutusu ve kol tutma kutusu çalışma alanının içinde', async ({ page }) => {
  await sabitleyeGit(page);
  const { ped, kol } = await page.evaluate(() => {
    const k = window.__oyun.scene.getScene('Sabitle').kiskac;
    return { ped: k.pedKutusu, kol: k.kol.kutu };
  });
  for (const b of [ped, kol]) {
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.y).toBeGreaterThanOrEqual(72);
    expect(b.x + b.w).toBeLessThanOrEqual(800);
    expect(b.y + b.h).toBeLessThanOrEqual(632);
    expect(b.w).toBeGreaterThanOrEqual(44); // dokunmatik için en az 44 px
    expect(b.h).toBeGreaterThanOrEqual(44);
  }
});

test('Geri "‹ İncele" İncele’ye döner, bulunanlar korunur', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').dugmeler.geri.yazi.text)).toBe('‹ İncele');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').dugmeler.ileri.yazi.text)).toBe('Onar ›');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Incele');
  expect(await etkinSahne(page)).toBe('Incele');
  expect((await durum(page)).bulunanlar).toEqual(TUM_KUSURLAR);
});

test('Sabitle açıkken konsolda hata yok', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await sabitleyeGit(page);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
  await page.waitForTimeout(150);
  expect(hatalar).toEqual([]);
});

test('Sabitle’de İncele’nin ahşap ayağı çizilmez (küre kıskaçta), altında keçe görünür', async ({ page }) => {
  await sabitleyeGit(page);
  // Küre ile kıskaç tabanı arasındaki boşluk: İncele'de burada ayağın ahşap gövdesi var.
  const [r, g] = await gorunenRenk(page, { x: 422, y: 72 + 104 * 4 + 2 });
  expect(g).toBeGreaterThan(r); // yeşil keçe, kahverengi ahşap değil
});
