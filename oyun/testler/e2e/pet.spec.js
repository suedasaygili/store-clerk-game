// Evcil hayvan (Görev 3, 2026-12-09): arka odada yatak alınınca gelen kedi; hareketli çizim, derinlik.
import { test, expect } from './temel.js';
import { oyunuAc, sahneyeGec } from './yardimci.js';

async function ac(page, rastgele = null) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  if (rastgele !== null) await page.addInitScript((r) => { window.__petRastgele = () => r; }, rastgele);
  await oyunuAc(page, '/?ekran=pet');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  return hatalar;
}
const pet = (page) => page.evaluate(() => {
  const t = window.__oyun.scene.getScene('Tezgah');
  const { sprite: s, anlik: a } = t.pet;
  const k = t.cameras.main;
  return { hal: a.hal, x: a.x, y: a.y, doku: s.texture.key, gorunur: s.visible && s.active, ekranX: s.x - k.scrollX, ekranY: s.y - k.scrollY, flip: s.flipX };
});

test('?ekran=pet: kedi odada, ekranda görünür, ayakları zemin içinde; konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  const p = await pet(page);
  expect(p.gorunur).toBe(true);
  expect(p.doku).toMatch(/^pet-kedi-tekir-/);
  expect(p.ekranX).toBeGreaterThan(0);
  expect(p.ekranX).toBeLessThan(1320);
  expect(p.y).toBeGreaterThanOrEqual(84);
  expect(p.y).toBeLessThanOrEqual(124);
  expect(hatalar).toEqual([]);
});

test('kedi dolaşır: yer ve kare değişir, yürüdüğü yöne bakar', async ({ page }) => {
  await ac(page, 0); // rastgele 0: hep "dolaş", hedef zeminin sol arka köşesi
  await page.evaluate(() => { const a = window.__oyun.scene.getScene('Tezgah').pet.anlik; a.x = 640; a.y = 120; a.kalan = 0; });
  const once = await pet(page);
  const dokular = new Set();
  for (let i = 0; i < 8; i += 1) { await page.waitForTimeout(150); dokular.add((await pet(page)).doku); }
  const sonra = await pet(page);
  expect(sonra.hal).toBe('dolas');
  expect(sonra.x).toBeLessThan(once.x); // sola gidiyor
  expect(sonra.flip).toBe(true); // sola bakıyor
  expect(dokular.size).toBeGreaterThan(1); // kareler değişiyor
});

test('uyurken yatağa girer: yatağın önünde, ön kenarın arkasında çizilir', async ({ page }) => {
  test.setTimeout(30000);
  await ac(page, 0.99); // rastgele 0,99: hep "uyu"
  await page.evaluate(() => { const a = window.__oyun.scene.getScene('Tezgah').pet.anlik; a.x = 520; a.y = 120; a.kalan = 0; });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').pet.anlik.hal === 'uyu', null, { timeout: 20000 });
  const sira = await page.evaluate(() => {
    const t = window.__oyun.scene.getScene('Tezgah');
    return { pet: t.dunya.getIndex(t.pet.sprite), yatak: t.dunya.getIndex(t.dk.susNesneleri['pet-yatagi']), onKenar: t.dunya.getIndex(t.pet.onKenar), gorunur: t.pet.onKenar.visible };
  });
  expect(sira.pet).toBe(sira.yatak + 1);
  expect(sira.onKenar).toBe(sira.pet + 1);
  expect(sira.gorunur).toBe(true);
  expect((await pet(page)).doku).toMatch(/-uyu-/);
});

test('sahne yeniden kurulunca (istasyondan dönüş gibi) kedi yine gelir, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.restart());
  await page.waitForTimeout(300);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite?.active);
  await page.waitForTimeout(500);
  expect(hatalar).toEqual([]);
});

test('yatak yokken hayvan çizilmez (oda kısayolu)', async ({ page }) => {
  await oyunuAc(page, '/?ekran=oda');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet)).toBe(null);
});

// Görev 4: sevme
import { oyunNoktasi } from './yardimci.js';

test('kediye tıklayınca sevilir: mutlu kare ve üstünde kalp; sonra kalp kaybolur', async ({ page }) => {
  const hatalar = await ac(page, 0.5);
  await page.evaluate(() => {
    window.__oyun.scene.getScene('Tezgah').pet.anlik.kalan = 60000; // otursun
    const d = window.__oyun.registry.get('durum'); // pencereye gidip oyalamasın (bu dalgadaki hakkı bitmiş)
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, pet: { ...d.dukkan.pet, oyalama: 2 } } });
  });
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').petKutusu);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').pet.anlik.hal === 'sevil');
  expect((await pet(page)).doku).toMatch(/-sevil-/);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.kalp.visible)).toBe(true);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').pet.anlik.hal !== 'sevil', null, { timeout: 4000 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.kalp.visible)).toBe(false);
  expect(hatalar).toEqual([]);
});

test('kedinin dışına tıklamak onu sevmez', async ({ page }) => {
  await ac(page, 0.5);
  await page.evaluate(() => { window.__oyun.scene.getScene('Tezgah').pet.anlik.kalan = 60000; });
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').petKutusu);
  const p = await oyunNoktasi(page, { x: k.x + k.w + 200, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(200);
  expect((await pet(page)).hal).toBe('otur');
});

// Görev 5: mama kabı
test('kap varken kedi kaba gidip yer', async ({ page }) => {
  test.setTimeout(40000);
  await ac(page, 0.7); // ağırlıklı seçimde "ye"
  await page.evaluate(() => { const a = window.__oyun.scene.getScene('Tezgah').pet.anlik; a.x = 560; a.y = 110; a.kalan = 0; });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').pet.anlik.hal === 'ye', null, { timeout: 30000 });
  const { p, kap } = await page.evaluate(() => { const t = window.__oyun.scene.getScene('Tezgah'); return { p: t.pet.anlik, kap: t.pet.kap }; });
  expect(Math.abs(p.x - kap.x)).toBeLessThan(12); // kabın hemen solunda
  expect((await pet(page)).doku).toMatch(/-ye-/);
});

// Görev 6: sabırsız müşteriyi oyalama (?ekran=pet: pencerede sabırsız müşteri)
test('kedi sabırsız müşteriyi oyalar: pervazda görünür, müşteri sakinleşir, ileti söyler; sonra pervaz boşalır', async ({ page }) => {
  const hatalar = await ac(page, 0.3); // oturur/dolaşır, uyumaz
  await page.evaluate(() => { const a = window.__oyun.scene.getScene('Tezgah').pet.anlik; a.hal = 'otur'; a.kalan = 60000; });
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.pet.oyalama === 1, null, { timeout: 3000 });
  const t = () => page.evaluate(() => { const s = window.__oyun.scene.getScene('Tezgah'); return { ifade: s.musteriIfadesi, pervaz: s.pet.pervaz.visible, oda: s.pet.sprite.visible, ileti: s.iletiYazisi.text, doku: s.pet.pervaz.texture.key }; });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah').musteriIfadesi === 'normal', null, { timeout: 2000 });
  const r = await t();
  expect(r.pervaz).toBe(true);
  expect(r.oda).toBe(false);
  expect(r.doku).toMatch(/-oyala-/);
  // Sueda 2026-12-09: "pencerede biraz küçük" → pervazda 1,5 kat (tam sayı piksel: 6 ekran pikseli)
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.pervaz.scale)).toBe(6);
  expect(r.ileti).toBe('Kedi müşteriyi oyaladı');
  await page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').pet.pervaz.visible, null, { timeout: 5000 });
  expect((await t()).oda).toBe(true);
  expect(hatalar).toEqual([]);
});

test('uyuyan kedi oyalamaz', async ({ page }) => {
  await ac(page, 0.99);
  await page.evaluate(() => { const a = window.__oyun.scene.getScene('Tezgah').pet.anlik; a.hal = 'uyu'; a.kalan = 60000; });
  await page.waitForTimeout(2500);
  expect((await page.evaluate(() => window.__oyun.registry.get('durum').dukkan.pet.oyalama))).toBe(0);
});

// Görev 7: yataktaki sikke
test('yatakta buluntu varsa sikke görünür; tıklayınca sayaca eklenir, ileti söyler', async ({ page }) => {
  const hatalar = await ac(page, 0.3);
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, pet: { ...d.dukkan.pet, buluntu: 2, oyalama: 2 } } });
    window.__oyun.scene.getScene('Tezgah').scene.restart();
  });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.buluntuResmi?.visible);
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').buluntuKutusu);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.sikke === 2);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.buluntuResmi.visible)).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Kedi yatağına +2 sikke getirmiş');
  expect(hatalar).toEqual([]);
});

test('buluntu yokken yatakta sikke yok', async ({ page }) => {
  await ac(page, 0.3);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.buluntuResmi.visible)).toBe(false);
});

// Görev 8: sahiplenme kartı
async function kartla(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=sahiplen');
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sahiplenme);
  return hatalar;
}
const kart = (page) => page.evaluate(() => window.__oyun.scene.getScene('Tezgah').sahiplenme.bilgi());
async function kutuyaTikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
}

test('?ekran=sahiplen: kart açık, 6 kedi rengi, üç tür de seçilebilir; hayvan yok; konsol temiz', async ({ page }) => {
  const hatalar = await kartla(page);
  const k = await kart(page);
  expect(k.acik).toBe(true);
  expect(k.renkler.map((r) => r.renk)).toEqual(['tekir', 'sarman', 'kara', 'beyaz', 'ucrenkli', 'smokin']);
  expect(k.sekmeler.map((s) => [s.tur, s.hazir])).toEqual([['kedi', true], ['kopek', true], ['kurbaga', true]]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet)).toBe(null);
  for (const r of k.renkler) { expect(r.kutu.x).toBeGreaterThan(0); expect(r.kutu.x + r.kutu.w).toBeLessThan(1320); }
  expect(hatalar).toEqual([]);
});

test('renk seç, Sahiplen: kedi o renkle odada; kart kapanır, ileti söyler', async ({ page }) => {
  const hatalar = await kartla(page);
  const k = await kart(page);
  await kutuyaTikla(page, k.renkler.find((r) => r.renk === 'ucrenkli').kutu);
  expect((await kart(page)).secili).toBe('ucrenkli');
  await kutuyaTikla(page, k.dugme);
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.pet?.renk === 'ucrenkli');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.sprite.texture.key)).toMatch(/^pet-kedi-ucrenkli-/);
  expect((await kart(page)).acik).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Üç renkli kedi yatağına yerleşti!');
  expect(hatalar).toEqual([]);
});

test('pencereye bakınca sahiplenme kartı gizlenir', async ({ page }) => {
  await kartla(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').bak('pencere'));
  await page.waitForFunction(() => !window.__oyun.scene.getScene('Tezgah').kayiyor);
  expect((await kart(page)).acik).toBe(false);
});

test('köpek sekmesi: 4 renk; benekli köpek sahiplenilir, odada dolaşır', async ({ page }) => {
  const hatalar = await kartla(page);
  await kutuyaTikla(page, (await kart(page)).sekmeler.find((s) => s.tur === 'kopek').kutu);
  const k = await kart(page);
  expect(k.tur).toBe('kopek');
  expect(k.renkler.map((r) => r.renk)).toEqual(['sari', 'kahvebeyaz', 'benekli', 'gri']);
  await kutuyaTikla(page, k.renkler.find((r) => r.renk === 'benekli').kutu);
  await kutuyaTikla(page, k.dugme);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.sprite.texture.key)).toMatch(/^pet-kopek-benekli-/);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Benekli köpek yatağına yerleşti!');
  expect(hatalar).toEqual([]);
});

test('kurbağa sekmesi: kristal kurbağa sahiplenilir; yatak nilüfer olur; dolaşırken zıplar', async ({ page }) => {
  const hatalar = await kartla(page);
  await kutuyaTikla(page, (await kart(page)).sekmeler.find((s) => s.tur === 'kurbaga').kutu);
  const k = await kart(page);
  expect(k.renkler.map((r) => r.renk)).toEqual(['yesil', 'mavi', 'kristal', 'ates']);
  await kutuyaTikla(page, k.renkler.find((r) => r.renk === 'kristal').kutu);
  await kutuyaTikla(page, k.dugme);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.sprite.texture.key)).toMatch(/^pet-kurbaga-kristal-/);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Kristal kurbağa yatağına yerleşti!');
  // yatağın test pikseli nilüferin yeşili (minderin kremi değil)
  const t = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').susKutulari['pet-yatagi'].test);
  const [r, g, b] = await page.evaluate(({ x, y }) => new Promise((ok) => window.__oyun.renderer.snapshotPixel(Math.round(x), Math.round(y), (c) => ok([c.r, c.g, c.b]))), t);
  expect(g).toBeGreaterThan(r); expect(g).toBeGreaterThan(b);
  // dolaşmaya gönder: havada yükselir
  await page.evaluate(() => { const p = window.__oyun.scene.getScene('Tezgah').pet; p.anlik = { ...p.anlik, hal: 'dolas', x: 450, y: 120, hedef: { x: 680, y: 100 }, sonra: 'otur', kalan: 9999 }; });
  await page.waitForFunction(() => (window.__oyun.scene.getScene('Tezgah').pet.anlik.yuk ?? 0) > 0);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pet.sprite.texture.key)).toBe('pet-kurbaga-kristal-dolas-1');
  expect(hatalar).toEqual([]);
});

test('isim koyma: kart açıkken klavyeyle yazılır (W bakışı değiştirmez), Backspace siler; Enter sahiplendirir, ileti adı söyler', async ({ page }) => {
  const hatalar = await kartla(page);
  // Türkçe klavyedeki gibi her harf bir keydown (Playwright 'ı' tuşunu tanımıyor: olayı pencereye biz göndeririz)
  // (aynı anda gönderilen olayları Phaser kuyruğu yineleyebiliyor; gerçek yazıştaki gibi aralıklı gönder)
  for (const key of 'Zıpzıpw') {
    await page.evaluate((k) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k })), key);
    await page.waitForTimeout(60);
  }
  await page.keyboard.press('Backspace');
  expect((await kart(page)).ad).toBe('Zıpzıp');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').bakis)).toBe('oda');
  await kutuyaTikla(page, (await kart(page)).sekmeler.find((s) => s.tur === 'kurbaga').kutu);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__oyun.registry.get('durum').dukkan.pet?.ad === 'Zıpzıp');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.pet?.sprite);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').iletiYazisi.text)).toBe('Zıpzıp yatağına yerleşti!');
  expect(await page.evaluate(() => window.__oyun.registry.get('durum').dukkan.pet.tur)).toBe('kurbaga');
  expect(hatalar).toEqual([]);
});
