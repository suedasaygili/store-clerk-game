// Büyülü fener (Mırnav): Işık ekranında uçuşan 5 ateşböceği ağla yakalanır, fenere bırakılır.
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';

const sahne = (page, a) => page.evaluate((x) => window.__oyun.scene.getScene('Isik')[x], a);
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(40); }
/** i. böceğin o anki yerine (oyun koordinatı) tıkla. */
async function bocegeTikla(page, i) {
  const n = await page.evaluate((k) => window.__oyun.scene.getScene('Isik').bocekNoktasi(k), i);
  const p = await oyunNoktasi(page, n);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto('/?ekran=fener');
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, 'Isik');
  await page.waitForTimeout(100);
  return hatalar;
}

test('kısayol fenerle Işık’ı açar: adım 2/3, 5 böcek uçuşur, fener sönük, İleri kapalı, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect((await durum(page)).esya.id).toBe('buyulu-fener');
  expect(await sahne(page, 'adimDurumlari')).toEqual(['bitti', 'etkin', 'bekliyor']);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  const a = await page.evaluate(() => window.__oyun.scene.getScene('Isik').bocekNoktasi(0));
  await page.waitForTimeout(600);
  const b = await page.evaluate(() => window.__oyun.scene.getScene('Isik').bocekNoktasi(0));
  expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(5); // böcek uçuyor
  expect(String(await gorunenRenk(page, await sahne(page, 'fenerIsikPikseli')))).toBe('42,40,58'); // sönük cam #2a283a
  expect(await sahne(page, 'bocekSayisi')).toBe(5);
  expect(hatalar).toEqual([]);
});

test('ağ elde değilken böceğe tıklamak bir şey yapmaz, ileti yönlendirir', async ({ page }) => {
  await ac(page);
  await bocegeTikla(page, 1);
  expect((await durum(page)).isik).toEqual({ fenerde: [], agda: null });
  expect(await sahne(page, 'ileti')).toBe('Önce ağı al');
});

test('ağla böcek yakalanır, fenere bırakılınca fener ışır; 5 böcekte İleri açılır ve Teslim fener', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, orta(await sahne(page, 'agKutusu')));
  expect(await sahne(page, 'eldeki')).toBe('ag');
  await bocegeTikla(page, 2);
  expect((await durum(page)).isik).toEqual({ fenerde: [], agda: 2 });
  await bocegeTikla(page, 3); // ağ dolu: ikinci böcek yakalanmaz
  expect((await durum(page)).isik.agda).toBe(2);
  await tikla(page, orta(await sahne(page, 'fenerKutusu')));
  expect((await durum(page)).isik).toEqual({ fenerde: [2], agda: null });
  expect(String(await gorunenRenk(page, await sahne(page, 'fenerIsikPikseli')))).not.toBe('42,40,58');
  for (const i of [0, 1, 3, 4]) {
    await bocegeTikla(page, i);
    await tikla(page, orta(await sahne(page, 'fenerKutusu')));
  }
  expect((await durum(page)).isik.fenerde).toHaveLength(5);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Isik').iletiYazisi.text)).toBe('Fener doldu! Hazır tepsisine koyabilirsin.');
  await page.evaluate(() => window.__oyun.scene.getScene('Isik').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
  const t = (a) => page.evaluate((x) => window.__oyun.scene.getScene('Teslim')[x], a);
  expect(await t('balonYazisi')).toContain('Fener yandı.');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ 5 ateşböceği fenerde', '✓ Fener yine yanıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-isik-fener'))).toBe(true);
  expect(hatalar).toEqual([]);
});

test('ıska: böcekten uzağa tıklamak yakalamaz, ileti söyler; ağın yerine tıklayınca ağ bırakılır', async ({ page }) => {
  await ac(page);
  const ag = orta(await sahne(page, 'agKutusu'));
  await tikla(page, ag);
  await tikla(page, { x: 30, y: 600 }); // alanın sol altı: böcekler oraya inmez
  expect((await durum(page)).isik.agda).toBe(null);
  expect(await sahne(page, 'ileti')).toBe('Kaçtı! Tam böceğin üstüne tıkla.');
  await tikla(page, ag);
  expect(await sahne(page, 'eldeki')).toBe('bos');
});

test('çıkıp yeniden girince fenerdeki böcekler korunur', async ({ page }) => {
  await ac(page);
  await tikla(page, orta(await sahne(page, 'agKutusu')));
  await bocegeTikla(page, 4);
  await tikla(page, orta(await sahne(page, 'fenerKutusu')));
  await page.evaluate(() => window.__oyun.scene.getScene('Isik').scene.start('Tezgah'));
  await sahneyeGec(page, 'Tezgah');
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.start('Isik'));
  await sahneyeGec(page, 'Isik');
  await page.waitForTimeout(100);
  expect((await durum(page)).isik.fenerde).toEqual([4]);
  expect(await sahne(page, 'bocekSayisi')).toBe(4); // fenerdeki uçmaz
});
