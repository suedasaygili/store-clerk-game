// Metal grubu (kalan eşyalar): her eşya kendi kısayoluyla açılır, iş bitirilir, Hazır tepsisine gider, Teslim çizimi görünür.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla } from './yardimci.js';

const sahneden = (page, key, a) => page.evaluate(([k, x]) => window.__oyun.scene.getScene(k)[x], [key, a]);
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(40);
}
const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function ac(page, anahtar, sahne) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, `/?ekran=${anahtar}`);
  await sahneyeGec(page, sahne);
  await page.waitForTimeout(100);
  return hatalar;
}
/** Son iş adımında İleri: Hazır tepsisine; sonra Teslim'i aç ve çizimin dokusu var mı bak. */
async function hazirVeTeslim(page, sahne, doku) {
  expect(await sahneden(page, sahne, 'ileriAcik')).toBe(true);
  expect(await page.evaluate((k) => window.__oyun.scene.getScene(k).dugmeler.ileri.yazi.text, sahne)).toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).gelen.hazir).toBe(true);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.start('Teslim'));
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(100);
  expect(await page.evaluate((d) => window.__oyun.textures.exists(d), doku)).toBe(true);
  return (a) => sahneden(page, 'Teslim', a);
}

// ---------------------------------------------------------------- Bile
/** Taşın üstünde `aci` derece yükseklikte basılı tutup `yol` px sağa sola sürt (adım 20 px). */
async function surt(page, aci, yol) {
  const { tasUst, tasX } = await page.evaluate(() => { const c = window.__oyun.scene.getScene('Bile').cizim; return { tasUst: c.tasUst, tasX: c.tasX }; });
  const y = tasUst - aci * 4;
  const o = (tasX[0] + tasX[1]) / 2;
  const noktalar = [];
  let x = o;
  let yon = 1;
  for (let s = 0; s < yol; s += 20) {
    if (Math.abs(x + yon * 20 - o) > 200) yon = -yon;
    x += yon * 20;
    noktalar.push(await oyunNoktasi(page, { x, y }));
  }
  const p0 = await oyunNoktasi(page, { x: o, y });
  await page.mouse.move(p0.x, p0.y);
  await page.mouse.down();
  for (const p of noktalar) await page.mouse.move(p.x, p.y);
  await page.mouse.up();
  await page.waitForTimeout(40);
}

test('Büyülü oklar: ?ekran=oklar Bile açar, okları al, 6 bölüm bile, Hazır, Teslim okları çizer', async ({ page }) => {
  const hatalar = await ac(page, 'oklar', 'Bile');
  expect((await durum(page)).esya.id).toBe('buyulu-oklar');
  expect(await sahneden(page, 'Bile', 'boy')).toBe(72 * 4);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').iletiYazisi.text)).toBe('Oklara tıkla (al)');
  await tikla(page, orta(await sahneden(page, 'Bile', 'hancerKutusu')));
  expect(await sahneden(page, 'Bile', 'eldeki')).toBe('hancer');
  await surt(page, 22, 1260);
  expect((await durum(page)).bile.bilenen).toBe(6);
  const t = await hazirVeTeslim(page, 'Bile', 'teslim-oklar-hancer');
  expect(await t('balonYazisi')).toContain('Üç uç da iğne gibi!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Üç uç bilendi', '✓ Uçlar yine sivri', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

// ---------------------------------------------------------------- Çekiç
/** Çekici al, her noktaya basılı tut, güç yeşil banda girince bırak. */
async function hepsineVur(page) {
  await tikla(page, orta(await sahneden(page, 'Cekic', 'cekicKutusu')));
  expect(await sahneden(page, 'Cekic', 'eldeki')).toBe('cekic');
  const kutular = await sahneden(page, 'Cekic', 'noktaKutulari');
  for (const k of kutular) {
    const p = await oyunNoktasi(page, orta(k));
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.waitForFunction(() => window.__oyun.scene.getScene('Cekic').guc >= 0.52, null, { polling: 'raf' });
    await page.mouse.up();
    await page.waitForTimeout(40);
  }
  return kutular.length;
}

test('Çağırma çanı: ?ekran=can Çekiç açar, 4 göçük + 3 çatlak noktası, hepsi düzelir, Teslim çanı çizer', async ({ page }) => {
  const hatalar = await ac(page, 'can', 'Cekic');
  expect((await durum(page)).esya.id).toBe('cagirma-cani');
  expect(await sahneden(page, 'Cekic', 'noktaKutulari')).toHaveLength(7);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').durumYazisi.text)).toBe('Düzelen nokta: 0/7');
  expect(await hepsineVur(page)).toBe(7);
  expect((await durum(page)).cekic.duzelenler).toHaveLength(7);
  expect((await durum(page)).hasarlar).toEqual([]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Çan düzeldi: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Cekic', 'teslim-can-ust');
  expect(await t('balonYazisi')).toContain('Dınnn!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Göçük düzeldi', '✓ Çatlak kapandı', '✓ Çan yine berrak çalıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('İksir kazanı: ?ekran=kazan Çekiç açar, 5 göçük + 3 delik noktası, yama, Teslim kazanı çizer', async ({ page }) => {
  const hatalar = await ac(page, 'kazan', 'Cekic');
  expect((await durum(page)).esya.id).toBe('iksir-kazani');
  expect(await hepsineVur(page)).toBe(8);
  expect((await durum(page)).cekic.duzelenler).toHaveLength(8);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Dip sağlam, delik yamandı: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Cekic', 'teslim-kazan-ust');
  expect(await t('balonYazisi')).toContain('Tek damla sızmıyor!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Dipteki göçük düzeldi', '✓ Delik yamandı', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

// ---------------------------------------------------------------- Halka
/** i. halkanın kendi merkezinde, yukarıdan saat yönünde `aci` derecedeki nokta (sayfa px). */
async function halkaNoktasi(page, i, aci) {
  const { m, yc } = await page.evaluate((k) => {
    const s = window.__oyun.scene.getScene('Halka');
    return { m: s.cizim.merkezi(k), yc: s.cizim.yaricap(k) };
  }, i);
  const r = (yc[0] + yc[1]) / 2;
  const a = (aci * Math.PI) / 180;
  return oyunNoktasi(page, { x: m.x + Math.sin(a) * r, y: m.y - Math.cos(a) * r });
}
/** i. halkayı tutup `fark` derece çevir (4°/30 ms: hız sınırının altında) ve bırak. */
async function halkaCevir(page, i, fark) {
  const n = Math.max(1, Math.round(Math.abs(fark) / 4));
  const yol = [];
  for (let k = 0; k <= n; k++) yol.push(await halkaNoktasi(page, i, 20 + (fark * k) / n));
  await page.mouse.move(yol[0].x, yol[0].y);
  await page.mouse.down();
  for (const p of yol.slice(1)) { await page.mouse.move(p.x, p.y); await page.waitForTimeout(30); }
  await page.mouse.up();
  await page.waitForTimeout(40);
}
/** Bütün halkaları sırayla çentiğe çevirir (başlangıç açılarını durumdan okur). */
async function halkalariHizala(page) {
  const { acilar } = (await durum(page)).halka;
  for (let i = 0; i < acilar.length; i++) {
    await halkaCevir(page, i, -acilar[i]);
    expect((await durum(page)).halka.kilitli).toContain(i);
  }
  return acilar.length;
}

test('Büyü eldiveni: ?ekran=eldiven Halka açar, 3 eklem sırayla, sıra iletisi eşyanın dilinde, Teslim eldiveni çizer', async ({ page }) => {
  const hatalar = await ac(page, 'eldiven', 'Halka');
  const d = await durum(page);
  expect(d.esya.id).toBe('buyu-eldiveni');
  expect(d.halka).toEqual({ acilar: [75, -140, 110], kilitli: [] });
  expect(await sahneden(page, 'Halka', 'panelSatirlari')).toEqual(['İşaret eklemi 75°', 'Orta eklem 140°', 'Yüzük eklemi 110°']);
  const p = await halkaNoktasi(page, 2, 0); // sırası gelmemiş halka
  await page.mouse.click(p.x, p.y);
  expect(await sahneden(page, 'Halka', 'ileti')).toBe('Eklemler sırayla: önce soldakini hizala');
  expect(await halkalariHizala(page)).toBe(3);
  expect((await durum(page)).hasarlar).toEqual([]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Eklemler tıkır tıkır: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Halka', 'teslim-eldiven-zemin');
  expect(await t('balonYazisi')).toContain('Parmaklarım tıkır tıkır!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Üç eklem halkası hizalandı', '✓ Parmaklar rahat oynuyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Minyatür şato: ?ekran=sato Halka açar, iki dişli sırayla oturur, Teslim şatoyu çizer', async ({ page }) => {
  const hatalar = await ac(page, 'sato', 'Halka');
  expect((await durum(page)).esya.id).toBe('minyatur-sato');
  expect(await sahneden(page, 'Halka', 'panelSatirlari')).toEqual(['Kapı dişlisi 120°', 'Kule dişlisi 150°']);
  expect(await halkalariHizala(page)).toBe(2);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Kapı açık, kule dik: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Halka', 'teslim-sato-zemin');
  expect(await t('balonYazisi')).toContain('kule dimdik!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Kapı dişlisi oturdu', '✓ Kule dişlisi oturdu', '✓ Kapı açılıyor, kule dik', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Müzik kutusu: ?ekran=muzik Halka açar, üç dişli sırayla oturur, Teslim kutuyu çizer', async ({ page }) => {
  const hatalar = await ac(page, 'muzik', 'Halka');
  expect((await durum(page)).esya.id).toBe('muzik-kutusu');
  expect(await sahneden(page, 'Halka', 'panelSatirlari')).toEqual(['Silindir dişlisi 100°', 'Ara dişli 70°', 'Yay çarkı 135°']);
  expect(await halkalariHizala(page)).toBe(3);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Melodi doğru çalıyor: hazır tepsisine koy');
  const t = await hazirVeTeslim(page, 'Halka', 'teslim-muzik-zemin');
  expect(await t('balonYazisi')).toContain('ninnisi!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Silindir dişlisi oturdu', '✓ Ara dişli ve yay çarkı oturdu', '✓ Melodi doğru çalıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});
