// Tarayıcı testleri için yardımcılar: oyun koordinatını sayfa koordinatına çevirme, sahneye bakma.
import { GENISLIK, YUKSEKLIK } from '../../src/ayarlar.js';

export async function oyunuAc(page) {
  await page.goto('/');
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

/** Tezgâh'ta müşterinin uzattığı eşyaya tıklar (İleri açılır). */
export async function esyayiAl(page) {
  const orta = await page.evaluate(() => {
    const k = window.__oyun.scene.getScene('Tezgah').esyaKutusu;
    return { x: k.x + k.w / 2, y: k.y + k.h / 2 };
  });
  const p = await oyunNoktasi(page, orta);
  await page.mouse.click(p.x, p.y);
  await page.waitForFunction(() => window.__oyun.registry.get('durum').gelen.alindi === true);
}
