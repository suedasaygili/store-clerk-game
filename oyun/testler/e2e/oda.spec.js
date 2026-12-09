// Arka oda (dükkân genişletme 1, Oturum 24): yana dönülen üçüncü bakış, sikkeyle açılır, zemin süsleri konur.
import { test, expect, bakmayiAc } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { testRengi, SUS_YERLERI } from '../../src/tezgah/susCiz.js';

/** Süsün boyadığı pikseller: 'x,y' → renk (süsün kendi kutusunda). */
function boyama(id) {
  const m = new Map();
  SUS_YERLERI[id].ciz((renk, x, y, w = 1, h = 1) => { for (let i = 0; i < w; i += 1) for (let j = 0; j < h; j += 1) m.set(`${x + i},${y + j}`, renk); });
  return m;
}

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

// --- Düzenle'de arka oda (Görev 3) ---
async function duzenleAc(page, { acik }) {
  const hatalar = await ac(page);
  await page.evaluate(async (a) => {
    const { satinAl } = await import('/src/tezgah/dukkan.js');
    let d = window.__oyun.registry.get('durum');
    if (a) d = satinAl({ ...d, dukkan: { ...d.dukkan, genisleme: 1 } }, 'kabak-koltuk').durum;
    window.__oyun.registry.set('durum', d);
    window.__oyun.scene.getScene('Tezgah').scene.start('Duzenle');
  }, acik);
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.bittiDugmesi);
  return hatalar;
}
const dk = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Duzenle')[a], alan);

test('Düzenle: oda kapalıyken oda düğmesi yok', async ({ page }) => {
  await duzenleAc(page, { acik: false });
  expect(await dk(page, 'odaDugmesi')).toBe(null);
});

test('Düzenle: "Arka oda ▸" kamerayı odaya kaydırır; koltuk zeminde öne çekilir, sandık onun arkasında kalır ve öndeki tutulur', async ({ page }) => {
  const hatalar = await duzenleAc(page, { acik: true });
  const once = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  expect(once.x).toBeGreaterThanOrEqual(400);
  expect(once.y + 28).toBe(84); // ilk boş yer: en arka
  const od = await dk(page, 'odaDugmesi');
  expect(od.yazi).toBe('Arka oda ▸');
  await tikla(page, od.kutu);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle').cameras.main.scrollX === 1600);
  expect((await dk(page, 'odaDugmesi')).yazi).toBe('◂ Pencere');
  const k = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  expect(k.x).toBe(once.x * 4 - 1600); // ekranda, kamera kaymış
  const a = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  const b = await oyunNoktasi(page, { x: k.x + k.w / 2 + 600, y: k.y + k.h / 2 + 80 }); // sağa ve öne (aşağı)
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').golge)).toMatchObject({ id: 'kabak-koltuk', tamam: true });
  await page.mouse.up();
  await page.waitForTimeout(80);
  const sonra = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  expect(Math.abs(sonra.x - (once.x + 150))).toBeLessThanOrEqual(4);
  expect(sonra.y + 28).toBe(104); // 20 piksel öne
  // Arkasına sandık: koltuğun arkasında (en arka çizgi), üst üste biner; öndeki koltuk onu örter
  await page.evaluate(async (x) => {
    const sahne = window.__oyun.scene.getScene('Duzenle');
    const d = window.__oyun.registry.get('durum');
    const dukkan = { ...d.dukkan, sikke: 0, susler: [...d.dukkan.susler, 'hazine-sandigi'], yerlesim: { ...d.dukkan.yerlesim, 'hazine-sandigi': { x, y: 84 - 24 } } };
    window.__oyun.registry.set('durum', { ...d, dukkan });
    sahne.scene.restart({ odada: true });
  }, sonra.x + 6);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.susKutulari?.['hazine-sandigi']);
  const kutular = await dk(page, 'susKutulari');
  const koltuk = kutular['kabak-koltuk'];
  const sandik = kutular['hazine-sandigi'];
  // İkisinin de boyadığı, renklerin farklı olduğu bir nokta: orada görünen renk öndeki koltuğun
  const kb = boyama('kabak-koltuk'); const sb = boyama('hazine-sandigi');
  const ky = (await durum(page)).dukkan.yerlesim;
  let ortak = null;
  for (const [anahtar, renk] of kb) {
    const [x, y] = anahtar.split(',').map(Number);
    const sx = ky['kabak-koltuk'].x + x - ky['hazine-sandigi'].x; const sy = ky['kabak-koltuk'].y + y - ky['hazine-sandigi'].y;
    const sr = sb.get(`${sx},${sy}`);
    if (sr != null && sr !== renk) { ortak = { x, y, renk }; break; }
  }
  expect(ortak).not.toBe(null);
  const nokta = { x: koltuk.x + (ortak.x + 0.5) * 4, y: koltuk.y + (ortak.y + 0.5) * 4 };
  expect(await gorunenRenk(page, nokta)).toEqual(rgb(ortak.renk));
  koltuk.test = nokta;
  // Üst üste binen yerden tutunca öndeki koltuk gelir
  const p = await oyunNoktasi(page, koltuk.test);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x + 4, p.y, { steps: 2 });
  expect((await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').golge))?.id).toBe('kabak-koltuk');
  await page.mouse.up();
  expect(hatalar).toEqual([]);
});

test('Düzenle: süse tıkla, "Çevir ⇄" ile aynada döner; R tuşu geri çevirir; Tezgâh\'ta da çevrik çizilir', async ({ page }) => {
  const hatalar = await duzenleAc(page, { acik: true });
  await tikla(page, (await dk(page, 'odaDugmesi')).kutu);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle').cameras.main.scrollX === 1600);
  // Seçim yokken Çevir yönlendirir
  await tikla(page, await dk(page, 'cevirDugmesi').then((c) => c.kutu));
  expect(await dk(page, 'iletiYazisi')).toBe('Önce çevireceğin süse tıkla');
  const k = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  await tikla(page, k); // seç (sürüklemeden)
  expect(await dk(page, 'seciliSus')).toBe('kabak-koltuk');
  const yer = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  await tikla(page, (await dk(page, 'cevirDugmesi')).kutu);
  const c = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  expect(c).toEqual({ x: yer.x, y: yer.y, ayna: true });
  expect(await dk(page, 'iletiYazisi')).toBe('Kabak koltuk çevrildi');
  const kc = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  expect(kc.test.x).not.toBe(k.test.x); // test pikseli aynadaki yerinde
  expect(await gorunenRenk(page, kc.test)).toEqual(rgb(testRengi('kabak-koltuk')));
  await page.keyboard.press('r');
  expect((await durum(page)).dukkan.yerlesim['kabak-koltuk'].ayna).toBeUndefined();
  await page.keyboard.press('R');
  // Bitti › Tezgâh: odaya dön, çevrik çizilir
  await tikla(page, await dk(page, 'bittiDugmesi'));
  await sahneyeGec(page, 'Tezgah');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.odaDugmesi);
  await tikla(page, (await dugme(page, 'odaDugmesi')).kutu);
  await kaymaBitsin(page);
  const t = (await s(page, 'susKutulari'))['kabak-koltuk'];
  expect((await durum(page)).dukkan.yerlesim['kabak-koltuk'].ayna).toBe(true);
  const kk = SUS_YERLERI['kabak-koltuk'];
  expect(t.test.x).toBe(t.x + (kk.w - 1 - kk.test[0] + 0.5) * 4); // aynadaki test pikseli
  expect(await gorunenRenk(page, t.test)).toEqual(rgb(testRengi('kabak-koltuk')));
  expect(hatalar).toEqual([]);
});

test('Düzenle: süs eldeyken sağ tık çevirir, sürükleme sürer ve bırakınca çevrik konur; elde değilken sağ tık da çevirir', async ({ page }) => {
  const hatalar = await duzenleAc(page, { acik: true });
  await tikla(page, (await dk(page, 'odaDugmesi')).kutu);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle').cameras.main.scrollX === 1600);
  const k = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  const a = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  const b = await oyunNoktasi(page, { x: k.x + k.w / 2 + 200, y: k.y + k.h / 2 + 40 });
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 4 });
  await page.mouse.down({ button: 'right' });
  await page.mouse.up({ button: 'right' });
  expect((await durum(page)).dukkan.yerlesim['kabak-koltuk'].ayna).toBe(true);
  expect((await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').golge))?.id).toBe('kabak-koltuk'); // hâlâ elde
  await page.mouse.move(b.x + 8, b.y, { steps: 2 });
  await page.mouse.up();
  await page.waitForTimeout(80);
  const yer = (await durum(page)).dukkan.yerlesim['kabak-koltuk'];
  expect(yer.ayna).toBe(true);
  expect(yer.x).toBeGreaterThan(k.x / 4 + 400 + 40); // taşındı
  // Elde değilken: süsün üstünde sağ tık çevirir, taşımaz
  const k2 = (await dk(page, 'susKutulari'))['kabak-koltuk'];
  const c = await oyunNoktasi(page, { x: k2.x + k2.w / 2, y: k2.y + k2.h / 2 });
  await page.mouse.click(c.x, c.y, { button: 'right' });
  await page.waitForTimeout(50);
  expect((await durum(page)).dukkan.yerlesim['kabak-koltuk']).toEqual({ x: yer.x, y: yer.y });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').golge)).toBe(null);
  expect(hatalar).toEqual([]);
});
