// Fareyle etrafa bakma (Sueda, 2026-12-06; tasarım A): fare kenara yaklaşınca kamera hafifçe o yana kayar.
import { test, expect, bakmayiAc } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, penceredenAl, bakisaGec, gorunenRenk } from './yardimci.js';
import { GENISLIK } from '../../src/ayarlar.js';
import { GORUS } from '../../src/tezgah/bakis.js';
import { TEZGAH_RENK } from '../../src/tezgah/tezgahCiz.js';

const scrollX = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').cameras.main.scrollX);
const ortaY = GORUS.y + GORUS.h / 2;
async function fare(page, x, y = ortaY) { const p = await oyunNoktasi(page, { x, y }); await page.mouse.move(p.x, p.y); }
async function durdu(page, hedef) {
  await page.waitForFunction((h) => window.__oyun.scene.getScene('Tezgah').cameras.main.scrollX === h, hedef, { timeout: 3000 });
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

test('açılışta fare hareket etmeden kamera ortada; bakma kapalıyken (test anahtarı) kenarda bile kaymaz', async ({ page }) => {
  await oyunuAc(page);
  await page.waitForTimeout(200);
  expect(await scrollX(page)).toBe(0);
  await fare(page, 4);
  await page.waitForTimeout(400);
  expect(await scrollX(page)).toBe(0);
});

test('fare sol kenara gelince kamera sola (-64), sağ kenara gelince sağa (+64), ortada geri 0; yumuşak kayar', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  await fare(page, GENISLIK / 2);
  await fare(page, 0);
  await page.waitForTimeout(30);
  const ara = await scrollX(page);
  expect(ara).toBeLessThan(0);
  expect(ara).toBeGreaterThan(-64); // sıçramaz
  await durdu(page, -64);
  await fare(page, GENISLIK - 1);
  await durdu(page, 64);
  await fare(page, GENISLIK / 2);
  await durdu(page, 0);
});

test('fare ortadaki yarıda gezinirken kamera kıpırdamaz', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  for (const x of [340, 500, 660, 820, 980]) { await fare(page, x); await page.waitForTimeout(40); }
  expect(await scrollX(page)).toBe(0);
});

test('fare oyundan çıkınca kamera ortaya döner', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  await fare(page, 0);
  await durdu(page, -64);
  const kutu = await page.locator('canvas').boundingBox();
  const vp = page.viewportSize();
  // tuvalin dışına çık (sayfanın tuval dışındaki bir köşesi)
  const dis = kutu.y > 2 ? { x: kutu.x + 5, y: kutu.y - 2 } : kutu.x > 2 ? { x: kutu.x - 2, y: kutu.y + 5 } : { x: vp.width - 1, y: vp.height - 1 };
  await page.mouse.move(dis.x, dis.y);
  await page.evaluate(() => window.__oyun.canvas.dispatchEvent(new MouseEvent('mouseout', { bubbles: true, relatedTarget: document.body })));
  await durdu(page, 0);
});

test('yana bakınca dünyanın kenarı çizili: pencerede raf devam eder', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  await fare(page, 0, GORUS.y + 100);
  await durdu(page, -64);
  const zemin = hex('#120f1c');
  const rafta = await gorunenRenk(page, { x: 20, y: GORUS.y + 150 });
  expect(rafta).not.toEqual(zemin); // ekranın solunda boşluk yok, raf var
});

test('Sueda: tezgâh görünümünde fare kenarda olsa da kamera yana kaymaz; pencereden inince ortaya döner', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  await fare(page, 0);
  await durdu(page, -64);
  await bakisaGec(page, 'tezgah');
  await durdu(page, 0);
  for (const x of [0, GENISLIK - 1, 0]) { await fare(page, x, GORUS.y + 300); await page.waitForTimeout(150); }
  expect(await scrollX(page)).toBe(0);
  await bakisaGec(page, 'pencere');
  await fare(page, GENISLIK - 1);
  await durdu(page, 64); // pencerede yine çalışır
});

test('yana bakarken kutular ekrandaki gerçek yerleriyle verilir; raftaki eşyaya tıklamak çalışır', async ({ page }) => {
  await oyunuAc(page);
  await penceredenAl(page); // küre sol rafın ilk yuvasında
  const ortada = (await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').rafKutulari))[0].kutu;
  await bakmayiAc(page);
  await fare(page, 0);
  await durdu(page, -64);
  const solda = (await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').rafKutulari))[0].kutu;
  expect(solda.x).toBe(ortada.x + 64);
  // Fare eşyaya gider, kamera yeni yerinde durur, sonra tıklanır
  await fare(page, solda.x + solda.w / 2, solda.y + solda.h / 2);
  const hedef = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s.bakmaHedefi;
  });
  await durdu(page, hedef);
  const k = (await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').rafKutulari))[0].kutu;
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => window.__oyun.registry.get('durum').gelen?.alindi === true);
  expect((await durum(page)).esya.id).toBe('kristal-kure');
});

test('pencereye geri çıkınca yan bakış fareye göre yeniden başlar; kayma bitince scrollY tam yerinde', async ({ page }) => {
  await oyunuAc(page);
  await bakmayiAc(page);
  await fare(page, GENISLIK - 1);
  await durdu(page, 64);
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s.kayiyor === false && s.cameras.main.scrollY === 520;
  });
  await durdu(page, 0);
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s.kayiyor === false && s.cameras.main.scrollY === 0;
  });
  await durdu(page, 64);
});

test('Sueda: fare tekerleği aşağı → tezgâha bakar, yukarı → pencereye; kayarken gelen tekerlek boşa gider', async ({ page }) => {
  await oyunuAc(page);
  await fare(page, GENISLIK / 2);
  await page.mouse.wheel(0, 120);
  await page.waitForFunction(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s.kayiyor === false && s.cameras.main.scrollY === 520;
  });
  expect((await durum(page)).bakis).toBe('tezgah');
  await page.mouse.wheel(0, 120); // zaten tezgâhta: değişmez
  await page.waitForTimeout(100);
  expect((await durum(page)).bakis).toBe('tezgah');
  await page.mouse.wheel(0, -120);
  await page.waitForTimeout(50);
  await page.mouse.wheel(0, 120); // kayarken: yok sayılır
  await page.waitForFunction(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s.kayiyor === false && s.cameras.main.scrollY === 0;
  });
  expect((await durum(page)).bakis).toBe('pencere');
});
