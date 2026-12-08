// Dükkânı düzenle (Sueda, 2026-12-07: "oyuncu kendi dizsin, ona da alan ayarlayalım"): süsü sürükle, izinli alana bırak.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { SUS_RENKLERI } from '../../src/tezgah/susCiz.js';

const s = (page, alan, sahne = 'Duzenle') => page.evaluate(([a, k]) => window.__oyun.scene.getScene(k)[a], [alan, sahne]);
const renkler = (id) => Object.values(SUS_RENKLERI[id]).map((h) => [16, 8, 0].map((b) => (h >> b) & 255).join(','));
const SANAT = (x, y) => ({ x: x * 4, y: 72 + y * 4 }); // sanat pikseli → ekran (görüş 72 px aşağıdan başlar)

async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=duzenle');
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.susKutulari?.saksi);
  return hatalar;
}
async function surukle(page, kutu, hedef, araKontrol) {
  const a = await oyunNoktasi(page, { x: kutu.x + kutu.w / 2, y: kutu.y + kutu.h / 2 });
  const b = await oyunNoktasi(page, hedef);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 });
  await page.mouse.move(b.x, b.y, { steps: 4 });
  if (araKontrol) await araKontrol();
  await page.mouse.up();
  await page.waitForTimeout(80);
}

test('açılır: üç süs ve alanlar görünür, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect(Object.keys(await s(page, 'susKutulari')).sort()).toEqual(['flama', 'saksi', 'samdan']);
  const alanlar = await s(page, 'alanKutulari');
  expect(alanlar.duvar).toHaveLength(2);
  expect(alanlar.yuzey).toHaveLength(1);
  expect(await s(page, 'iletiYazisi')).toContain('Süsü sürükle');
  expect(hatalar).toEqual([]);
});

test('saksı tezgâhın sağ ucuna taşınır: yeşil gölge, yeni yer dükkâna yazılır ve orada boyanır', async ({ page }) => {
  await ac(page);
  const once = (await s(page, 'susKutulari')).saksi;
  // saksı ortasından tutulur (7, 10); bırakış noktası sanat (243, 108) → sol üst ~ (236, 98)
  await surukle(page, once, SANAT(243, 108), async () => {
    expect(await s(page, 'golge')).toMatchObject({ id: 'saksi', tamam: true });
  });
  const y = (await durum(page)).dukkan.yerlesim.saksi;
  expect(y.y).toBe(98); // altı tezgâhta
  expect(y.x).toBeGreaterThanOrEqual(220); // şamdanın sağında, çakışmadan
  expect(y.x + 14).toBeLessThanOrEqual(262);
  const sonra = (await s(page, 'susKutulari')).saksi;
  expect(sonra.x).toBe(y.x * 4);
  expect(renkler('saksi')).toContain(String(await gorunenRenk(page, sonra.test)));
  expect(await s(page, 'golge')).toBe(null);
});

test('pencerenin önüne bırakılan saksı eski yerine döner, ileti nedenini söyler', async ({ page }) => {
  await ac(page);
  const once = (await s(page, 'susKutulari')).saksi;
  await surukle(page, once, SANAT(165, 108), async () => {
    expect(await s(page, 'golge')).toMatchObject({ id: 'saksi', tamam: false });
  });
  expect((await durum(page)).dukkan.yerlesim?.saksi).toBeUndefined();
  expect((await s(page, 'susKutulari')).saksi).toEqual(once);
  expect(await s(page, 'iletiYazisi')).toBe('Pencerenin önünü kapatır');
  expect(renkler('saksi')).toContain(String(await gorunenRenk(page, once.test))); // gerçekten eski yerinde boyalı
});

test('şamdanın üstüne bırakılamaz; Bitti ile Tezgâh pencere bakışında, süs yeni yerinde', async ({ page }) => {
  await ac(page);
  const samdan = (await s(page, 'susKutulari')).samdan;
  expect(samdan.x).toBe(211 * 4);
  await surukle(page, (await s(page, 'susKutulari')).saksi, SANAT(214 + 7, 108)); // sol üst ~214: şamdana (211–219) biner, pencereye (–209) değil
  expect(await s(page, 'iletiYazisi')).toBe('Başka bir süsün üstüne gelir');
  await surukle(page, (await s(page, 'susKutulari')).saksi, SANAT(243, 108));
  const yeni = (await durum(page)).dukkan.yerlesim.saksi;
  const b = await s(page, 'bittiDugmesi');
  const p = await oyunNoktasi(page, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).bakis).toBe('pencere');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.saksi);
  expect((await s(page, 'susKutulari', 'Tezgah')).saksi.x).toBe(yeni.x * 4);
});
