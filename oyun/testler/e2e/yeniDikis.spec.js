// Dikiş grubu (listeden kalan kâğıt/kumaş eşyaları): her eşya kendi kısayoluyla Dikiş'te açılır, kendi delikleri
// zikzak dikilir, Hazır'da (Teslim) dikilmiş hâli görünür; rünlü olanlarda Rün'de kendi rünü çizilir.
import fs from 'node:fs';
import { test, expect } from './temel.js';
import { oyunNoktasi, durum, sahneyeGec, gorunenRenk } from './yardimci.js';
import { ALAN } from '../../src/ayarlar.js';
import { ESYALAR } from '../../src/veri/yeniEsyalar/dikis.js';
import { MALZEME } from '../../src/yeniEsyalar/dikisPiksel.js';
import { esyaDikisi } from '../../src/aletler/dikis/dikisKurallari.js';

const CIKTI = '/home/user/ciktilar/dikis';
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tonlar = (m) => MALZEME[m].map(rgb);
/** Her eşyanın Dikiş ekranında kendine özgü bir pikseli (sanat pikseli) ve malzemesi: başka eşyanın çizimi gelmesin. */
const ORNEK = {
  'buyu-kitabi': { x: 100, y: 18, malzeme: 'kahve' }, // cilt sırtı
  'malzeme-kesesi': { x: 100, y: 66, malzeme: 'deri' }, // gövde
  'el-cantasi': { x: 70, y: 112, malzeme: 'mor' }, // gövde
  'buyulu-cizme': { x: 96, y: 60, malzeme: 'deri' }, // konç
  'gorunmezlik-pecesi': { x: 100, y: 18, malzeme: 'gumus' }, // üst şerit
  yay: { x: 88, y: 19, malzeme: 'ahsap' }, // üst yay kolu
};

const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
const sanatta = ({ x, y }) => ({ x: ALAN.x + (x + 0.5) * 4, y: ALAN.y + (y + 0.5) * 4 });
async function tikla(page, n) { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(30); }
async function ac(page, anahtar, sahneAdi) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await page.goto(`/?ekran=${anahtar}`);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
  await sahneyeGec(page, sahneAdi);
  await page.waitForTimeout(120);
  return hatalar;
}
const sahne = (page, ad, a) => page.evaluate(([s, x]) => window.__oyun.scene.getScene(s)[x], [ad, a]);
async function goruntu(page, ad) {
  fs.mkdirSync(CIKTI, { recursive: true });
  await page.screenshot({ path: `${CIKTI}/${ad}.png` });
}
async function teslimeGec(page, from) {
  await page.evaluate((s) => window.__oyun.scene.getScene(s).scene.start('Teslim'), from);
  await sahneyeGec(page, 'Teslim');
  await page.waitForTimeout(150);
}

for (const esya of ESYALAR) {
  const [dikisAnahtari] = Object.keys(esya.kisayollar);
  const { delikler } = esyaDikisi(esya);

  test(`${esya.ad}: Dikiş kısayolu kendi çizimi ve ${delikler.length} deliğiyle açılır; zikzak dikilince Hazır, Teslim çizimi, konsol temiz`, async ({ page }) => {
    const hatalar = await ac(page, dikisAnahtari, 'Dikis');
    expect((await durum(page)).esya.id).toBe(esya.id);
    const kutular = await sahne(page, 'Dikis', 'delikKutulari');
    expect(kutular).toHaveLength(delikler.length);
    expect(orta(kutular[0])).toEqual(sanatta(delikler[0]));
    const ornek = ORNEK[esya.id];
    expect(tonlar(ornek.malzeme)).toContainEqual(await gorunenRenk(page, sanatta(ornek)));
    await goruntu(page, dikisAnahtari);

    await tikla(page, orta(await sahne(page, 'Dikis', 'igneKutusu')));
    await tikla(page, orta(await sahne(page, 'Dikis', 'makaraKutusu')));
    for (const k of kutular) await tikla(page, orta(k));
    expect((await durum(page)).dikis.dikilenler).toEqual(delikler.map((_, i) => i));
    expect((await durum(page)).hasarlar).toEqual([]);
    expect(await sahne(page, 'Dikis', 'ileriAcik')).toBe(true);
    if (!esya.runler) expect(await page.evaluate(() => window.__oyun.scene.getScene('Dikis').iletiYazisi.text)).toBe(esya.bittiSozu);
    await goruntu(page, `${dikisAnahtari}-dikildi`);

    await teslimeGec(page, 'Dikis');
    expect(await sahne(page, 'Teslim', 'balonYazisi')).toContain(esya.mutluSoz.split(' ')[0]);
    expect((await sahne(page, 'Teslim', 'panelYazilari')).slice(1, 1 + esya.teslimSatirlari.length))
      .toEqual(esya.teslimSatirlari);
    expect(await page.evaluate(() => window.__oyun.textures.exists('teslim-dikis-zemin'))).toBe(true);
    // Teslim'de eşya balonun altında: örnek piksel aşağı kaymış yerinde görünür
    const asagi = await sahne(page, 'Teslim', 'esyaAsagi');
    expect(tonlar(ornek.malzeme)).toContainEqual(await gorunenRenk(page, sanatta({ x: ornek.x, y: ornek.y + asagi })));
    await goruntu(page, `${dikisAnahtari}-teslim`);
    expect(hatalar).toEqual([]);
  });

  test(`${esya.ad}: Tezgâh'ta tepside küçük resmi çizilir`, async ({ page }) => {
    const hatalar = await ac(page, dikisAnahtari, 'Dikis');
    await page.evaluate(() => window.__oyun.scene.getScene('Dikis').scene.start('Tezgah'));
    await sahneyeGec(page, 'Tezgah');
    await page.waitForTimeout(150);
    expect(await page.evaluate((id) => window.__oyun.textures.exists(`tezgah-esya-${id}`), esya.id)).toBe(true);
    expect(hatalar).toEqual([]);
  });
}
