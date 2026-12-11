// Cam grubu (listeden kalan 10 cam eşya): her istasyon kısayolu eşyanın kendi çizimiyle açılır (ekran görüntüsü
// /home/user/ciktilar/cam/<kisayol>.png), son istasyon bitmiş hâlde İleri'yi açar, Hazır tepsisine konur, Teslim'de görünür.
import { mkdirSync } from 'node:fs';
import { test, expect } from './temel.js';
import { oyunuAc, durum, sahneyeGec, gorunenRenk, oyunNoktasi, dugmeyeTikla, bakisaGec } from './yardimci.js';
import { ESYALAR } from '../../src/veri/yeniEsyalar/cam.js';
import { GOVDELER } from '../../src/yeniEsyalar/camGovde.js';
import { hazirDurum } from '../../src/durum/hazirDurumlar.js';
import { ALAN } from '../../src/ayarlar.js';

const CIKTI = '/home/user/ciktilar/cam';
mkdirSync(CIKTI, { recursive: true });
const KECE = [0x2e, 0x52, 0x38];
const benzer = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 14);
const bul = (id) => ESYALAR.find((e) => e.id === id);
const sahneDegeri = (page, s, a) => page.evaluate(([x, y]) => window.__oyun.scene.getScene(x)[y], [s, a]);

function konsolu(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  return hatalar;
}

/** Kısayolla açar; açılan sahnenin adını döner. */
async function kisayolla(page, anahtar, sahne) {
  await oyunuAc(page, `/?ekran=${anahtar}`);
  await sahneyeGec(page, sahne);
  await page.waitForTimeout(200);
}

for (const esya of ESYALAR) {
  for (const [anahtar, sahne] of Object.entries(esya.kisayollar)) {
    test(`${esya.ad}: ?ekran=${anahtar} ${sahne}’i eşyanın kendi gövdesiyle açar, konsol temiz`, async ({ page }) => {
      const hatalar = konsolu(page);
      await kisayolla(page, anahtar, sahne);
      expect((await durum(page)).esya.id).toBe(esya.id);
      const adimlar = await sahneDegeri(page, sahne, 'adimDurumlari');
      expect(adimlar).toHaveLength(esya.akis.length);
      expect(adimlar[esya.akis.findIndex((a) => a.sahne === sahne)]).toBe('etkin');
      if (sahne !== 'Isik') { // gövdenin ortası keçe değil (Işık'ta kap ayrı çizilir)
        const k = esya.kure;
        const y = sahne === 'Doldur' ? k.y + 40 : k.y;
        expect(benzer(await gorunenRenk(page, { x: ALAN.x + k.x, y: ALAN.y + y }), KECE)).toBe(false);
      }
      await page.screenshot({ path: `${CIKTI}/${anahtar}.png` });
      expect(hatalar).toEqual([]);
    });
  }

  test(`${esya.ad}: son istasyon bitmiş hâlde İleri açık; Hazır tepsisine, Teslim’de mutlu ve çizili`, async ({ page }) => {
    const hatalar = konsolu(page);
    const [anahtar, sahne] = Object.entries(esya.kisayollar).at(-1);
    expect(esya.akis.at(-2).sahne).toBe(sahne);
    await kisayolla(page, anahtar, sahne);
    expect(await sahneDegeri(page, sahne, 'ileriAcik')).toBe(false); // iş bitmeden İleri kapalı
    const bitmis = hazirDurum('teslim', esya); // bütün adımlar doğru yapılmış
    await page.evaluate(([s, d]) => {
      const o = window.__oyun;
      o.registry.set('durum', { ...o.registry.get('durum'), ...d, esya: o.registry.get('durum').esya });
      o.scene.getScene(s).scene.restart();
    }, [sahne, { bulunanlar: bitmis.bulunanlar, sabitle: bitmis.sabitle, onar: bitmis.onar, parlat: bitmis.parlat, doldur: bitmis.doldur, isik: bitmis.isik }]);
    await page.waitForTimeout(250);
    expect(await sahneDegeri(page, sahne, 'ileriAcik')).toBe(true);
    await page.screenshot({ path: `${CIKTI}/${anahtar}-bitti.png` });
    await dugmeyeTikla(page, 'ileri'); // "Hazır tepsisine ›"
    await sahneyeGec(page, 'Tezgah');
    expect((await durum(page)).gelen.hazir).toBe(true);
    expect(await page.evaluate((id) => window.__oyun.textures.exists(`tezgah-esya-${id}`), esya.id)).toBe(true);
    await bakisaGec(page, 'tezgah');
    const h = await sahneDegeri(page, 'Tezgah', 'hazirKutusu');
    const a = await oyunNoktasi(page, { x: h.x - 40, y: h.y - 40 });
    await page.screenshot({ path: `${CIKTI}/${esya.cizim}-tezgah.png`, clip: { x: a.x, y: a.y, width: h.w + 80, height: h.h + 60 } });
    await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').scene.start('Teslim'));
    await sahneyeGec(page, 'Teslim');
    await page.waitForTimeout(200);
    expect(await sahneDegeri(page, 'Teslim', 'balonYazisi')).toContain(esya.mutluSoz);
    expect((await sahneDegeri(page, 'Teslim', 'panelYazilari')).slice(0, esya.teslimSatirlari.length + 3))
      .toEqual(['TESLİM', ...esya.teslimSatirlari, 'Kalıcı iz:', '0']);
    const k = esya.kure;
    expect(benzer(await gorunenRenk(page, { x: ALAN.x + k.x, y: ALAN.y + k.y + k.r * 0.5 }), KECE)).toBe(false);
    await page.screenshot({ path: `${CIKTI}/${esya.cizim}-teslim.png` });
    expect(hatalar).toEqual([]);
  });
}

test('Kristal parçaları: Onar’da maşayla kopan parça yerine takılır', async ({ page }) => {
  const esya = bul('kristal-parcalari');
  await kisayolla(page, 'kristal-onar', 'Onar');
  const tepsi = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.tepsiKutusu);
  const t = await oyunNoktasi(page, { x: tepsi.x + tepsi.w / 2, y: tepsi.y + tepsi.h / 2 });
  await page.mouse.click(t.x, t.y);
  const yer = await page.evaluate((k) => {
    const s = window.__oyun.scene.getScene('Onar');
    const kusur = s.kusurlar.find((x) => x.eksikParca);
    const r = s.durum.sabitle.aci + kusur.boylam;
    const e = (kusur.enlem * Math.PI) / 180;
    return { x: k.ax + k.x + k.r * Math.cos(e) * Math.sin((r * Math.PI) / 180), y: k.ay + k.y - k.r * Math.sin(e) };
  }, { ...esya.kure, ax: ALAN.x, ay: ALAN.y });
  const p = await oyunNoktasi(page, yer);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(80);
  expect((await durum(page)).onar.parcaTakili).toBe(true);
  expect(await sahneDegeri(page, 'Onar', 'ileti')).toBe('Parça yerinde. Şimdi alevle kaynat.');
});

const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
for (const esya of ESYALAR.filter((e) => Object.values(e.kisayollar).includes('Doldur'))) {
  test(`${esya.ad}: Doldur’da huniyi tak, kaptan dök; kap, akış ve panel eşyanın sıvı renginde`, async ({ page }) => {
    const hatalar = konsolu(page);
    const anahtar = Object.keys(esya.kisayollar).find((k) => esya.kisayollar[k] === 'Doldur');
    await kisayolla(page, anahtar, 'Doldur');
    const renk = GOVDELER[esya.cizim].sivi.renk;
    expect(await sahneDegeri(page, 'Doldur', 'siviRengi')).toBe(renk);
    const kapPikseli = await page.evaluate(() => {
      const c = window.__oyun.textures.get('doldur-kap').getSourceImage();
      return [...c.getContext('2d').getImageData(10, 5, 1, 1).data].slice(0, 3);
    });
    expect(kapPikseli).toEqual(hexRgb(renk));
    const orta = async (ad) => { const k = await sahneDegeri(page, 'Doldur', ad); return oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 }); };
    const tikla = async (ad) => { const p = await orta(ad); await page.mouse.click(p.x, p.y); await page.waitForTimeout(40); };
    await tikla('huniKutusu');
    await tikla('agizKutusu');
    expect((await durum(page)).doldur.huni).toBe(true);
    const bas = (await durum(page)).doldur.seviye;
    const k = await orta('kapKutusu');
    await page.mouse.move(k.x, k.y);
    await page.mouse.down();
    await expect.poll(async () => (await durum(page)).doldur.seviye).toBeGreaterThan(bas + 0.05);
    await page.screenshot({ path: `${CIKTI}/${anahtar}-dokuluyor.png` });
    await page.mouse.up();
    expect(hatalar).toEqual([]);
  });
}

for (const esya of ESYALAR.filter((e) => Object.values(e.kisayollar).includes('Isik'))) {
  test(`${esya.ad}: Işık’ta fener yerine kendi kabı; ağla böcek yakalanıp kaba bırakılınca kap ışır`, async ({ page }) => {
    const hatalar = konsolu(page);
    const anahtar = Object.keys(esya.kisayollar).find((k) => esya.kisayollar[k] === 'Isik');
    await kisayolla(page, anahtar, 'Isik');
    expect(await page.evaluate(() => window.__oyun.scene.getScene('Isik').cizim.kap)).toBe(esya.cizim);
    const isikPikseli = await sahneDegeri(page, 'Isik', 'fenerIsikPikseli');
    const sonuk = String(await gorunenRenk(page, isikPikseli));
    const tikla = async (n) => { const p = await oyunNoktasi(page, n); await page.mouse.click(p.x, p.y); await page.waitForTimeout(40); };
    const orta = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
    await tikla(orta(await sahneDegeri(page, 'Isik', 'agKutusu')));
    await tikla(await page.evaluate(() => window.__oyun.scene.getScene('Isik').bocekNoktasi(2)));
    expect((await durum(page)).isik.agda).toBe(2);
    await tikla(orta(await sahneDegeri(page, 'Isik', 'fenerKutusu')));
    expect((await durum(page)).isik.fenerde).toEqual([2]);
    expect(String(await gorunenRenk(page, isikPikseli))).not.toBe(sonuk);
    await page.screenshot({ path: `${CIKTI}/${anahtar}-bir-bocek.png` });
    expect(hatalar).toEqual([]);
  });
}
