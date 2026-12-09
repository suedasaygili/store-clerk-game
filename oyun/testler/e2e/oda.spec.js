// Arka oda (dükkân genişletme 1, Oturum 24): yana dönülen üçüncü bakış, sikkeyle açılır, zemin süsleri konur.
import { test, expect, bakmayiAc } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { testRengi } from '../../src/tezgah/susCiz.js';

const s = (page, alan, sahne = 'Tezgah') => page.evaluate(([a, k]) => window.__oyun.scene.getScene(k)[a], [alan, sahne]);
const kamera = (page) => page.evaluate(() => { const c = window.__oyun.scene.getScene('Tezgah').cameras.main; return { x: c.scrollX, y: c.scrollY }; });
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text);
const dugme = (page, ad) => page.evaluate((a) => { const d = window.__oyun.scene.getScene('Tezgah')[a]; return { kutu: d.kutu, yazi: d.yazi.text }; }, ad);
const rgb = (renk) => [16, 8, 0].map((b) => (renk >> b) & 255);

async function ac(page, adres = '/?ekran=oda') {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, adres);
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi);
  return hatalar;
}
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
}
const kaymaBitsin = (page) => page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').kayiyor);

test('?ekran=oda: kamera odada, tabela görünür, ileti tabelaya yönlendirir, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect(await kamera(page)).toEqual({ x: 1600, y: 0 });
  expect((await dugme(page, 'odaDugmesi')).yazi).toBe('Pencere ↻');
  const k = await s(page, 'odaAcKutusu');
  expect(k.x).toBeGreaterThan(0);
  expect(k.x + k.w).toBeLessThan(1320);
  expect((await ileti(page))).toContain('tabelaya tıkla');
  expect(hatalar).toEqual([]);
});

test('tabelaya tıklayınca oda 60 sikkeyle açılır; tabela kalkar', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, await s(page, 'odaAcKutusu'));
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.genisleme === 1);
  const d = await durum(page);
  expect(d.dukkan.sikke).toBe(240);
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi);
  expect(await s(page, 'odaAcKutusu')).toBe(null);
  expect(await kamera(page)).toEqual({ x: 1600, y: 0 }); // yeniden çizimde odada kalır
  expect((await ileti(page))).toContain('Arka oda açıldı');
  expect(hatalar).toEqual([]);
});

test('sikke yetmezse oda açılmaz, ileti ne kadar lazım olduğunu söyler', async ({ page }) => {
  await ac(page);
  await page.evaluate(() => { const d = window.__oyun.registry.get('durum'); window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: 20 } }); });
  await tikla(page, await s(page, 'odaAcKutusu'));
  await page.waitForTimeout(80);
  expect((await durum(page)).dukkan.genisleme ?? 0).toBe(0);
  expect((await ileti(page))).toBe('Arka oda için 40 sikke daha lazım');
});

test('üstteki düğme pencere ↔ oda döndürür; odadan alttaki düğme tezgâha iner', async ({ page }) => {
  await ac(page, '/');
  expect((await dugme(page, 'odaDugmesi')).yazi).toBe('Arka oda ↻');
  await tikla(page, (await dugme(page, 'odaDugmesi')).kutu);
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 1600, y: 0 });
  expect((await durum(page)).bakis).toBe('oda');
  await tikla(page, (await dugme(page, 'odaDugmesi')).kutu);
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 0, y: 0 });
  expect((await durum(page)).bakis).toBe('pencere');
  await tikla(page, (await dugme(page, 'odaDugmesi')).kutu);
  await kaymaBitsin(page);
  expect((await dugme(page, 'bakisDugmesi')).yazi).toBe('Tezgâha bak ▼');
  await tikla(page, (await dugme(page, 'bakisDugmesi')).kutu);
  await kaymaBitsin(page);
  expect(await kamera(page)).toEqual({ x: 0, y: 520 });
});

test('odada fareyle bakma kamerayı kaydırmaz', async ({ page }) => {
  await ac(page);
  await bakmayiAc(page);
  const p = await oyunNoktasi(page, { x: 1315, y: 300 });
  await page.mouse.move(p.x, p.y);
  await page.waitForTimeout(400);
  expect((await kamera(page)).x).toBe(1600);
});

test('açık odada Katalog\'dan alınan koltuk odanın zeminde görünür', async ({ page }) => {
  const hatalar = await ac(page);
  await tikla(page, await s(page, 'odaAcKutusu'));
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.genisleme === 1);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.katalogDugmesi && window.__oyun.scene.getScene('Tezgah').odaAcKutusu === null);
  await tikla(page, await s(page, 'katalogDugmesi'));
  const kat = await s(page, 'katalog');
  await tikla(page, kat.sekmeler.find((x) => x.id === 'D').kutu);
  // Koltuk hangi sayfadaysa oraya git
  for (let i = 0; i < 5; i += 1) {
    const k = await s(page, 'katalog');
    const kart = k.kartlar.find((x) => x.id === 'kabak-koltuk');
    if (kart) { expect(kart.dugmeYazisi).toBe('Satın al ›'); await tikla(page, kart.dugme); break; }
    await tikla(page, k.ileri);
  }
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.yerlesim?.['kabak-koltuk']);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.['kabak-koltuk']);
  await tikla(page, await s(page, 'katalogDugmesi')); // kapat
  await page.waitForTimeout(100);
  const sk = (await s(page, 'susKutulari'))['kabak-koltuk'];
  expect(sk.x).toBeGreaterThanOrEqual(0);
  expect(sk.x + sk.w).toBeLessThanOrEqual(1320);
  expect(await gorunenRenk(page, sk.test)).toEqual(rgb(testRengi('kabak-koltuk')));
  expect(hatalar).toEqual([]);
});
