// Metal grubu (kalan eşyalar): her eşya kendi kısayoluyla açılır, iş bitirilir, Hazır tepsisine gider, Teslim çizimi görünür.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, dugmeyeTikla, gorunenRenk } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { cizgiNoktalari, runParcalari } from '../../src/aletler/run/runKurallari.js';
import { ESYALAR } from '../../src/veri/yeniEsyalar/metal.js';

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
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').iletiYazisi.text)).toBe('Okları al');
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
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Çan düzeldi! Hazır tepsisine koyabilirsin.');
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
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Dip sağlam, delik yamandı! Hazır tepsisine koyabilirsin.');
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
  expect(await sahneden(page, 'Halka', 'ileti')).toBe('Eklemler sırayla, önce soldakini hizala');
  expect(await halkalariHizala(page)).toBe(3);
  expect((await durum(page)).hasarlar).toEqual([]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Eklemler tıkır tıkır! Hazır tepsisine koyabilirsin.');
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
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Kapı açık, kule dik! Hazır tepsisine koyabilirsin.');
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
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Melodi doğru çalıyor! Hazır tepsisine koyabilirsin.');
  const t = await hazirVeTeslim(page, 'Halka', 'teslim-muzik-zemin');
  expect(await t('balonYazisi')).toContain('ninnisi!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Silindir dişlisi oturdu', '✓ Ara dişli ve yay çarkı oturdu', '✓ Melodi doğru çalıyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

// ---------------------------------------------------------------- Çekiç › Sil
/** Süngeri al, lekenin (lanet alanı) her çizgisini `tur` kez ileri geri ov. */
async function lekeyiOv(page, esya, tur = 3) {
  await tikla(page, orta(await sahneden(page, 'Sil', 'sungerKutusu')));
  for (const c of esya.lanet.cizgiler) {
    const yol = cizgiNoktalari(esya.lanet, c).map((n) => ({ x: ALAN.x + n.x, y: ALAN.y + n.y }));
    const p0 = await oyunNoktasi(page, yol[0]);
    await page.mouse.move(p0.x, p0.y);
    await page.mouse.down();
    for (let t = 0; t < tur; t++) for (const n of [...yol.slice(1), ...yol.slice(0, -1).reverse()]) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps: 4 }); }
    await page.mouse.up();
  }
  await page.waitForTimeout(40);
}

test('Büyülü zırh: ?ekran=zirh Çekiç (5 + 3 nokta), İleri Sil’e, pas silinir, Hazır, Teslim zırhı çizer', async ({ page }) => {
  const zirh = ESYALAR.find((e) => e.id === 'buyulu-zirh');
  const hatalar = await ac(page, 'zirh', 'Cekic');
  expect((await durum(page)).esya.id).toBe('buyulu-zirh');
  expect(await hepsineVur(page)).toBe(8);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').iletiYazisi.text)).toBe('Göçükler düzeldi! Sıra pas lekesinde.');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Cekic').dugmeler.ileri.yazi.text)).not.toBe('Hazır tepsisine ›');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sil');
  await page.waitForTimeout(100);
  expect(await sahneden(page, 'Sil', 'adimDurumlari')).toEqual(['bitti', 'bitti', 'etkin', 'bekliyor']);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').baslik.text)).toBe('PAS LEKESİ');
  expect(String(await gorunenRenk(page, await sahneden(page, 'Sil', 'lanetPikseli')))).toBe('160,82,42'); // #a0522a
  await lekeyiOv(page, zirh);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sil').iletiYazisi.text)).toBe('Pas silindi! Hazır tepsisine koyabilirsin.');
  const t = await hazirVeTeslim(page, 'Sil', 'teslim-zirh-ust');
  expect(await t('balonYazisi')).toContain('Pırıl pırıl, dimdik!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Göğüs göçüğü düzeldi', '✓ Omuz göçüğü düzeldi', '✓ Pas silindi', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Büyülü zırh: ?ekran=zirh-pas Sil’i göçükler düzelmiş açar; sünger zırhın dışına tıklanınca bırakılır', async ({ page }) => {
  const hatalar = await ac(page, 'zirh-pas', 'Sil');
  expect((await durum(page)).cekic.duzelenler).toHaveLength(8);
  await tikla(page, orta(await sahneden(page, 'Sil', 'sungerKutusu')));
  expect(await sahneden(page, 'Sil', 'eldeki')).toBe('sunger');
  await tikla(page, { x: ALAN.x + 40, y: ALAN.y + 40 });
  expect(await sahneden(page, 'Sil', 'eldeki')).toBe('bos');
  expect(hatalar).toEqual([]);
});

// ---------------------------------------------------------------- Rün
/** Rün kalemini al, eşyanın rünlerini çizgi çizgi (her çizgi ayrı basışla) baştan sona izle. */
async function runleriCiz(page, esya) {
  await tikla(page, orta(await page.evaluate(() => window.__oyun.scene.getScene('Run').cizim.kalemKutusu)));
  expect(await sahneden(page, 'Run', 'eldeki')).toBe('kalem');
  const P = runParcalari(esya.runler);
  const baslar = P.map((p, j) => (p.bas ? j : -1)).filter((j) => j >= 0);
  for (let i = 0; i < baslar.length; i++) {
    const yol = P.slice(baslar[i], baslar[i + 1] ?? P.length).map((n) => ({ x: ALAN.x + n.x, y: ALAN.y + n.y }));
    const p0 = await oyunNoktasi(page, yol[0]);
    await page.mouse.move(p0.x, p0.y);
    await page.mouse.down();
    for (const n of yol.slice(1)) { const p = await oyunNoktasi(page, n); await page.mouse.move(p.x, p.y, { steps: 3 }); }
    await page.mouse.up();
    await page.waitForTimeout(40);
  }
  expect((await durum(page)).run.dolanlar).toHaveLength(P.length);
}
const runEsyasi = (id) => ESYALAR.find((e) => e.id === id);

test('Büyülü kılıç: ?ekran=kilic Bile (kılıç), İleri Rün’e, Tiwaz + Kenaz çizilir, Hazır, Teslim kılıcı çizer', async ({ page }) => {
  const hatalar = await ac(page, 'kilic', 'Bile');
  expect((await durum(page)).esya.id).toBe('buyulu-kilic');
  expect(await sahneden(page, 'Bile', 'boy')).toBe(100 * 4);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').iletiYazisi.text)).toBe('Kılıcı al');
  await tikla(page, orta(await sahneden(page, 'Bile', 'hancerKutusu')));
  await surt(page, 22, 1200);
  expect((await durum(page)).bile.bilenen).toBe(6);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Bile').iletiYazisi.text)).toBe('Ağız keskin! Sıra rünlerde.');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  expect(await sahneden(page, 'Run', 'adimDurumlari')).toEqual(['bitti', 'bitti', 'etkin', 'bekliyor']);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual(['RÜNLER', '… Tiwaz rünü', '… Kenaz rünü', '%0']);
  await runleriCiz(page, runEsyasi('buyulu-kilic'));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual(['RÜNLER', '✓ Tiwaz rünü', '✓ Kenaz rünü', '%100']);
  const t = await hazirVeTeslim(page, 'Run', 'teslim-kilic-zemin');
  expect(await t('balonYazisi')).toContain('Ağzı jilet gibi');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Ağız bilendi', '✓ Tiwaz ve Kenaz rünleri yandı', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Büyülü kılıç: ?ekran=kilic-run Rün’ü bilenmiş açar; kalem kılıcın dışına tıklanınca bırakılır', async ({ page }) => {
  const hatalar = await ac(page, 'kilic-run', 'Run');
  expect((await durum(page)).bile.bilenen).toBe(6);
  await tikla(page, orta(await page.evaluate(() => window.__oyun.scene.getScene('Run').cizim.kalemKutusu)));
  expect(await sahneden(page, 'Run', 'eldeki')).toBe('kalem');
  await tikla(page, { x: ALAN.x + 400, y: ALAN.y + 40 });
  expect(await sahneden(page, 'Run', 'eldeki')).toBe('bos');
  expect(hatalar).toEqual([]);
});

test('Işınlanma kolyesi: ?ekran=isinlanma Halka (dış, sonra iç), İleri Rün’e, Raidho çizilir, Teslim kolyeyi çizer', async ({ page }) => {
  const hatalar = await ac(page, 'isinlanma', 'Halka');
  expect((await durum(page)).esya.id).toBe('isinlanma-kolyesi');
  expect(await sahneden(page, 'Halka', 'panelSatirlari')).toEqual(['Dış halka 145°', 'İç halka 95°']);
  const p = await halkaNoktasi(page, 1, 0); // iç halka sırası gelmeden
  await page.mouse.click(p.x, p.y);
  expect(await sahneden(page, 'Halka', 'ileti')).toBe('Önce dış halkayı hizala');
  expect(await halkalariHizala(page)).toBe(2);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Halkalar oturdu! Sıra Raidho rününde.');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Run').panelYazilari())).toEqual(['RÜNLER', '… Raidho rünü', '%0']);
  await runleriCiz(page, runEsyasi('isinlanma-kolyesi'));
  const t = await hazirVeTeslim(page, 'Run', 'teslim-isinlanma-zemin');
  expect(await t('balonYazisi')).toContain('Fıııt!');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Dış ve iç halka hizalandı', '✓ Raidho rünü yandı', '✓ Yolculuk yarıda kalmaz', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Cep boyutu: ?ekran=cep Halka (üç girdap dıştan içe), İleri Rün’e, Perthro çizilir, Teslim keseyi çizer', async ({ page }) => {
  const hatalar = await ac(page, 'cep', 'Halka');
  expect((await durum(page)).esya.id).toBe('cep-boyutu');
  expect(await sahneden(page, 'Halka', 'panelSatirlari')).toEqual(['Dış girdap 70°', 'Orta girdap 120°', 'İç girdap 160°']);
  expect(await halkalariHizala(page)).toBe(3);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Halka').iletiYazisi.text)).toBe('Girdap sakinledi! Sıra Perthro rününde.');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Run');
  await page.waitForTimeout(100);
  await runleriCiz(page, runEsyasi('cep-boyutu'));
  const t = await hazirVeTeslim(page, 'Run', 'teslim-cep-zemin');
  expect(await t('balonYazisi')).toContain('şemsiyem');
  expect(await t('panelYazilari')).toEqual(['TESLİM', '✓ Girdabın üç halkası hizalandı', '✓ Perthro rünü yandı', '✓ Kese geri veriyor', 'Kalıcı iz:', '0', 'Ödeme:', '+10']);
  expect(hatalar).toEqual([]);
});

test('Işınlanma kolyesi ve cep boyutu: Rün kısayolları halkalar oturmuş açar', async ({ page }) => {
  for (const [anahtar, n] of [['isinlanma-run', 2], ['cep-run', 3]]) {
    const hatalar = await ac(page, anahtar, 'Run');
    expect((await durum(page)).halka.kilitli).toHaveLength(n);
    expect((await durum(page)).run.dolanlar).toEqual([]);
    expect(hatalar).toEqual([]);
  }
});
