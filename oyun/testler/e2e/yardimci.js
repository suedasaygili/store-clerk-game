// Tarayıcı testleri için yardımcılar: oyun koordinatını sayfa koordinatına çevirme, sahneye bakma.
import { GENISLIK, YUKSEKLIK } from '../../src/ayarlar.js';

/** adres: '/?ekran=incele' gibi; kristal küre tepside hazır açmak için. */
export async function oyunuAc(page, adres = '/') {
  await page.goto(adres);
  await page.waitForFunction(() => window.__oyun?.isBooted === true && window.__oyun.scene.getScenes(true).length > 0);
}

export async function oyunNoktasi(page, { x, y }) {
  const kutu = await page.locator('canvas').boundingBox();
  return { x: kutu.x + (x * kutu.width) / GENISLIK, y: kutu.y + (y * kutu.height) / YUKSEKLIK };
}

export async function etkinSahne(page) {
  return page.evaluate(() => window.__oyun.scene.getScenes(true)[0]?.scene.key);
}

export async function durum(page) {
  return page.evaluate(() => window.__oyun.registry.get('durum'));
}

/** Etkin sahnedeki 'geri' ya da 'ileri' düğmesinin ortasına tıklar. */
export async function dugmeyeTikla(page, hangisi) {
  const orta = await page.evaluate((h) => {
    const s = window.__oyun.scene.getScenes(true)[0];
    const k = s.dugmeler[h].kutu;
    return { x: k.x + k.w / 2, y: k.y + k.h / 2 };
  }, hangisi);
  const p = await oyunNoktasi(page, orta);
  await page.mouse.click(p.x, p.y);
}

export async function sahneyeGec(page, key) {
  await page.waitForFunction((k) => window.__oyun.scene.getScenes(true)[0]?.scene.key === k, key, { timeout: 3000 });
}

/**
 * Ekranda gerçekten görünen rengi okur (sayfanın ekran görüntüsünden, 1×1 piksel).
 */
export async function gorunenRenk(page, { x, y }) {
  const p = await oyunNoktasi(page, { x, y });
  const png = await page.screenshot({ clip: { x: Math.floor(p.x), y: Math.floor(p.y), width: 1, height: 1 } });
  return page.evaluate(async (b64) => {
    const resim = new Image();
    resim.src = `data:image/png;base64,${b64}`;
    await resim.decode();
    const c = document.createElement('canvas');
    c.width = 1; c.height = 1;
    const ctx = c.getContext('2d');
    ctx.drawImage(resim, 0, 0);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b];
  }, png.toString('base64'));
}

/**
 * Ana ekranda bakışı değiştirir (↑ pencere, ↓ tezgâh) ve kamera kaymasının bitmesini bekler.
 * Kutular o anki ekran yerleriyle okunduğu için tıklamadan önce doğru bakışta olmak gerekir.
 */
export async function bakisaGec(page, bakis) {
  await page.waitForFunction(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s?.sys.isActive() && s.kayiyor === false;
  });
  const simdi = await page.evaluate(() => window.__oyun.registry.get('durum').bakis);
  if (simdi !== bakis) await page.keyboard.press(bakis === 'pencere' ? 'ArrowUp' : 'ArrowDown');
  await kaymaBitti(page, bakis);
}

/** Kamera istenen bakışta durdu. */
export async function kaymaBitti(page, bakis) {
  await page.waitForFunction((b) => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s?.sys.isActive() && s.kayiyor === false && s.cameras.main.scrollY === (b === 'pencere' ? 0 : 520);
  }, bakis);
}

export async function tezgahKutusunaTikla(page, ad) {
  const k = await page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], ad);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
}

/** Tezgâh'ta penceredeki müşterinin eşyasını rafa alır. */
export async function penceredenAl(page) {
  await bakisaGec(page, 'pencere');
  const once = await page.evaluate(() => window.__oyun.registry.get('durum').dukkan.raf.length);
  await tezgahKutusunaTikla(page, 'pencereEsyaKutusu');
  await page.waitForFunction((n) => window.__oyun.registry.get('durum').dukkan.raf.length === n + 1, once);
  await page.waitForFunction((n) => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return s?.sys.isActive() && s.rafKutulari?.length === n + 1;
  }, once);
}

/** Raftaki eşyaya tıklar (gelen tepsisine geçer). */
export async function raftanSec(page, id) {
  await bakisaGec(page, 'pencere');
  await page.waitForFunction((i) => window.__oyun.scene.getScene('Tezgah')?.rafKutulari?.some((r) => r.id === i), id);
  const k = await page.evaluate((i) => window.__oyun.scene.getScene('Tezgah').rafKutulari.find((r) => r.id === i).kutu, id);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}

/** Eşyayı (gerekirse pencereden rafa alıp) raftan gelen tepsisine koyar; İleri açılır. */
export async function esyayiAl(page, id = 'kristal-kure') {
  for (let i = 0; i < 4; i++) {
    const { raf, pencere } = await page.evaluate(() => window.__oyun.registry.get('durum').dukkan);
    if (raf.includes(id) || !pencere.length) break;
    await penceredenAl(page);
  }
  await raftanSec(page, id);
  await page.waitForFunction((i) => {
    const d = window.__oyun.registry.get('durum');
    return d.esya?.id === i && d.gelen.alindi === true;
  }, id);
  await page.waitForTimeout(50);
  await kaymaBitti(page, 'tezgah'); // raftan seçilen eşya tepsiye konur, kamera tezgâha iner
}

/** Tezgâh'ta bir köşeye (istasyona) tıklar: tepsideki eşyanın köşesiyse işi açar. */
export async function koseyeGir(page, kose = 'cam') {
  await bakisaGec(page, 'tezgah');
  const k = await page.evaluate((id) => window.__oyun.scene.getScene('Tezgah').koseKutulari.find((x) => x.id === id).kutu, kose);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h - 8 });
  await page.mouse.click(p.x, p.y);
}

/** Hazır tepsisindeki eşyayı ele alır, sonra müşterisine (pencereye) tıklar: Teslim açılır. */
export async function musteriyeVer(page) {
  await bakisaGec(page, 'tezgah');
  const h = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').hazirKutusu);
  const p = await oyunNoktasi(page, { x: h.x + h.w / 2, y: h.y + h.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(50);
  await musteriyeTikla(page);
}

/** Pencereye (müşteriye) tıklar. */
export async function musteriyeTikla(page) {
  await bakisaGec(page, 'pencere');
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').pencereKutusu);
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
}
