// Dükkânı düzenle (Sueda, 2026-12-07: "oyuncu kendi dizsin, ona da alan ayarlayalım"): süsü sürükle, izinli alana bırak.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, durum, gorunenRenk } from './yardimci.js';
import { testRengi } from '../../src/tezgah/susCiz.js';
import { DUZENLE_SUSLERI } from '../../src/durum/hazirDurumlar.js';

const s = (page, alan, sahne = 'Duzenle') => page.evaluate(([a, k]) => window.__oyun.scene.getScene(k)[a], [alan, sahne]);
const renkler = (id) => [[16, 8, 0].map((b) => (testRengi(id) >> b) & 255).join(',')];
const SANAT = (x, y) => ({ x: x * 4, y: 72 + y * 4 }); // sanat pikseli → ekran (görüş 72 px aşağıdan başlar)

async function ac(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, '/?ekran=duzenle');
  await sahneyeGec(page, 'Duzenle');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Duzenle')?.susKutulari?.saksi_cicek);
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

test('açılır: kısayolun süsleri ve alanlar görünür, konsol temiz', async ({ page }) => {
  const hatalar = await ac(page);
  expect(Object.keys(await s(page, 'susKutulari')).sort()).toEqual([...DUZENLE_SUSLERI].sort());
  const alanlar = await s(page, 'alanKutulari');
  expect(alanlar.duvar).toHaveLength(2);
  expect(alanlar.yuzey).toHaveLength(1);
  expect(await s(page, 'iletiYazisi')).toContain('Süsü sürükle');
  expect(hatalar).toEqual([]);
});

test('saksı çiçeği tezgâhın sağ ucuna taşınır: yeşil gölge, yeni yer dükkâna yazılır ve orada boyanır', async ({ page }) => {
  await ac(page);
  const once = (await s(page, 'susKutulari')).saksi_cicek;
  // ortasından tutulur (~6, 11); bırakış sanat (250, 107) → sol üst ~ (244, 96): ördeğin (224–236) sağında
  await surukle(page, once, SANAT(250, 107), async () => {
    expect(await s(page, 'golge')).toMatchObject({ id: 'saksi_cicek', tamam: true });
  });
  const y = (await durum(page)).dukkan.yerlesim.saksi_cicek;
  expect(y.y).toBe(118 - 22); // altı tezgâhta
  expect(y.x).toBeGreaterThanOrEqual(236);
  expect(y.x + 13).toBeLessThanOrEqual(262);
  const sonra = (await s(page, 'susKutulari')).saksi_cicek;
  expect(sonra.x).toBe(y.x * 4);
  expect(renkler('saksi_cicek')).toContain(String(await gorunenRenk(page, sonra.test)));
  expect(await s(page, 'golge')).toBe(null);
});

test('pencerenin önüne bırakılan süs eski yerine döner, ileti nedenini söyler', async ({ page }) => {
  await ac(page);
  const once = (await s(page, 'susKutulari')).saksi_cicek;
  const yerOnce = (await durum(page)).dukkan.yerlesim.saksi_cicek;
  await surukle(page, once, SANAT(165, 108), async () => {
    expect(await s(page, 'golge')).toMatchObject({ id: 'saksi_cicek', tamam: false });
  });
  expect((await durum(page)).dukkan.yerlesim.saksi_cicek).toEqual(yerOnce);
  expect((await s(page, 'susKutulari')).saksi_cicek).toEqual(once);
  expect(await s(page, 'iletiYazisi')).toBe('Pencerenin önünü kapatır');
  expect(renkler('saksi_cicek')).toContain(String(await gorunenRenk(page, once.test))); // gerçekten eski yerinde boyalı
});

test('fincanın üstüne bırakılamaz; Bitti ile Tezgâh pencere bakışında, süs yeni yerinde', async ({ page }) => {
  await ac(page);
  const fincan = (await durum(page)).dukkan.yerlesim.kafe_fincan;
  await surukle(page, (await s(page, 'susKutulari')).saksi_cicek, SANAT(fincan.x + 8, 107)); // fincana biner, pencereye değil
  expect(await s(page, 'iletiYazisi')).toBe('Başka bir süsün üstüne gelir');
  await surukle(page, (await s(page, 'susKutulari')).saksi_cicek, SANAT(250, 107));
  const yeni = (await durum(page)).dukkan.yerlesim.saksi_cicek;
  const b = await s(page, 'bittiDugmesi');
  const p = await oyunNoktasi(page, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Tezgah');
  expect((await durum(page)).bakis).toBe('pencere');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.susKutulari?.saksi_cicek);
  expect((await s(page, 'susKutulari', 'Tezgah')).saksi_cicek.x).toBe(yeni.x * 4);
});

// Şeritte "Düzenle" düğmesi (2026-12-08): oyunun içinden Dükkânı düzenle açılır
async function duzenleDugmesineBas(page) {
  const d = await s(page, 'duzenleDugmesi', 'Tezgah');
  const p = await oyunNoktasi(page, { x: d.x + d.w / 2, y: d.y + d.h / 2 });
  await page.mouse.click(p.x, p.y);
  await sahneyeGec(page, 'Duzenle');
}

test('Tezgâh şeridindeki Düzenle düğmesi ekranı açar; süs yoksa ileti Katalog\'a yönlendirir', async ({ page }) => {
  await oyunuAc(page);
  await sahneyeGec(page, 'Tezgah');
  await duzenleDugmesineBas(page);
  expect(await s(page, 'susKutulari')).toEqual({});
  expect(await s(page, 'iletiYazisi')).toBe('Henüz süs yok: Katalog\'dan sikkeyle al');
});

test('Katalog\'dan alınan süs Düzenle\'de görünür ve taşınabilir', async ({ page }) => {
  await oyunuAc(page);
  await sahneyeGec(page, 'Tezgah');
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: 50 } });
    const t = window.__oyun.scene.getScene('Tezgah');
    t.katalogGoster(true);
    t.susAl('kaktus');
  });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.registry.get('durum').dukkan.susler.length === 1);
  await page.evaluate(() => window.__oyun.scene.getScene('Tezgah').katalogGoster(false));
  await duzenleDugmesineBas(page);
  const k = (await s(page, 'susKutulari')).kaktus;
  expect(k).toBeTruthy();
  expect(renkler('kaktus')).toContain(String(await gorunenRenk(page, k.test)));
  await surukle(page, k, SANAT(250, 112));
  expect(await s(page, 'iletiYazisi')).toBe('Konuldu');
  expect((await durum(page)).dukkan.yerlesim.kaktus.x).toBeGreaterThanOrEqual(236);
});
