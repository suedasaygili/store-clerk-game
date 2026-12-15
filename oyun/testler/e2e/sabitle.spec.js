import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, dugmeyeTikla, sahneyeGec, gorunenRenk, etkinSahne, esyayiAl, koseyeGir } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN } from '../../src/ayarlar.js';
import { DERECE_PIKSEL } from '../../src/mekanik/dondurme.js';

const TUM_KUSURLAR = KRISTAL_KURE.kusurlar.map((k) => k.id);
const KIRMIZI = [0xe0, 0x4a, 0x4a];
const YESIL = [0x5a, 0xd0, 0x7a];

/** İncele'de dört kusur bulunmuş gibi başlatır ve "Sabitle ›" düğmesiyle Sabitle'ye geçer. */
async function sabitleyeGit(page) {
  await oyunuAc(page);
  await esyayiAl(page);
  await koseyeGir(page);
  await sahneyeGec(page, 'Incele');
  await page.evaluate((ids) => {
    const o = window.__oyun;
    o.registry.set('durum', { ...o.registry.get('durum'), bulunanlar: ids });
    o.scene.getScene('Incele').scene.restart();
  }, TUM_KUSURLAR);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Incele').ileriAcik === true);
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
  await page.waitForTimeout(100);
}

const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Sabitle')[a], alan);

test('Sabitle açılınca hazırlık listesi boş, İleri kapalı, adım 3', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'hazirlikYazilari')).toEqual([
    'HAZIRLIK', '? Kusurlar çenelerden uzakta', '? Yumuşak pedler takılı', '? Küre sıkıldı',
  ]);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect((await durum(page)).adim).toBe(3);
  expect((await durum(page)).bulunanlar).toEqual(TUM_KUSURLAR);
  await page.screenshot({ path: 'testler/e2e/ciktilar/sabitle-acilis.png' });
});

test('başlangıç açısında çatlak çenenin altında: uyarı kırmızı, ileti ne yapılacağını söyler (ceza yok)', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'ceneDurumu')).toBe('tehlike');
  expect(await sahne(page, 'ileti')).toBe('Önce kusurları çenelerden uzaklaştır');
  const isaretler = await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.isaretler);
  expect(isaretler).toHaveLength(2);
  for (const n of isaretler) expect(await gorunenRenk(page, n)).toEqual(KIRMIZI);
});

test('güvenli açıda işaretler yeşil olur', async ({ page }) => {
  await sabitleyeGit(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.ceneUyarisi('guvenli'));
  await page.waitForTimeout(100);
  const isaretler = await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.isaretler);
  for (const n of isaretler) expect(await gorunenRenk(page, n)).toEqual(YESIL);
});

test('sıkma gücü çubuğu: başlık, üç bölge yazısı ve sıfırda işaretçi', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await sahne(page, 'gucYazilari')).toEqual(['SIKMA GÜCÜ', 'gevşek', 'doğru', 'fazla']);
  expect(await sahne(page, 'guc')).toBe(0);
});

test('keçe ped kutusu ve kol tutma kutusu çalışma alanının içinde', async ({ page }) => {
  await sabitleyeGit(page);
  const { ped, kol } = await page.evaluate(() => {
    const k = window.__oyun.scene.getScene('Sabitle').kiskac;
    return { ped: k.pedKutusu, kol: k.kol.kutu };
  });
  for (const b of [ped, kol]) {
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.y).toBeGreaterThanOrEqual(72);
    expect(b.x + b.w).toBeLessThanOrEqual(800);
    expect(b.y + b.h).toBeLessThanOrEqual(632);
    expect(b.w).toBeGreaterThanOrEqual(44); // dokunmatik için en az 44 px
    expect(b.h).toBeGreaterThanOrEqual(44);
  }
});

test('Geri "‹ İncele" İncele’ye döner, bulunanlar korunur', async ({ page }) => {
  await sabitleyeGit(page);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').dugmeler.geri.yazi.text)).toBe('‹ İncele');
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').dugmeler.ileri.yazi.text)).toBe('Onar ›');
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Incele');
  expect(await etkinSahne(page)).toBe('Incele');
  expect((await durum(page)).bulunanlar).toEqual(TUM_KUSURLAR);
});

test('Sabitle açıkken konsolda hata yok', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await sabitleyeGit(page);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
  await page.waitForTimeout(150);
  expect(hatalar).toEqual([]);
});

test('Sabitle’de İncele’nin ahşap ayağı çizilmez (küre kıskaçta), altında keçe görünür', async ({ page }) => {
  await sabitleyeGit(page);
  // Küre ile kıskaç tabanı arasındaki boşluk: İncele'de burada ayağın ahşap gövdesi var.
  const [r, g] = await gorunenRenk(page, { x: 422, y: 72 + 104 * 4 + 2 });
  expect(g).toBeGreaterThan(r); // yeşil keçe, kahverengi ahşap değil
});

// ---------- Görev 4: etkileşim ----------

const KURE = KRISTAL_KURE.kure;

/** Küreyi 'derece' kadar çevirir (eksi: sola). Kürenin ortasından tutar, küre üstünde kalır. */
async function kureyiCevir(page, derece) {
  const dx = derece / DERECE_PIKSEL;
  const bas = await oyunNoktasi(page, { x: ALAN.x + KURE.x - dx / 2, y: ALAN.y + KURE.y + 40 });
  const son = await oyunNoktasi(page, { x: ALAN.x + KURE.x + dx / 2, y: ALAN.y + KURE.y + 40 });
  await page.mouse.move(bas.x, bas.y, { steps: 2 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 12 });
  await page.mouse.up();
}
const GUVENLIYE = -96; // 95° → 359°: hiçbir kusur çenelerin altında değil

async function kutuOrtasi(page, hangisi) {
  const k = await page.evaluate((h) => {
    const ks = window.__oyun.scene.getScene('Sabitle').kiskac;
    return h === 'ped' ? ks.pedKutusu : ks.kol.kutu;
  }, hangisi);
  return { x: k.x + k.w / 2, y: k.y + k.h / 2 };
}
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
}
/** Kolu topuzundan tutup 'piksel' kadar aşağı çeker; birak=false ise basılı bırakır. */
async function koluCek(page, piksel, birak = true) {
  const m = await kutuOrtasi(page, 'kol');
  const bas = await oyunNoktasi(page, m);
  const son = await oyunNoktasi(page, { x: m.x, y: m.y + piksel });
  await page.mouse.move(bas.x, bas.y, { steps: 2 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 10 });
  if (birak) await page.mouse.up();
}
async function hazirla(page) {
  await sabitleyeGit(page);
  await kureyiCevir(page, GUVENLIYE);
  await tikla(page, await kutuOrtasi(page, 'ped'));
}
const satir = async (page, i) => (await sahne(page, 'hazirlikYazilari'))[i];

test('kusur çenenin altındayken kol çekilmez, ileti ne yapılacağını söyler', async ({ page }) => {
  await sabitleyeGit(page);
  await koluCek(page, 100);
  expect(await sahne(page, 'guc')).toBe(0);
  expect((await durum(page)).sabitle.sikildi).toBe(false);
  expect(await sahne(page, 'ileti')).toBe('Önce kusurları çenelerden uzaklaştır');
});

test('küreyi güvenli açıya çevirince madde ✓ olur, işaretler yeşil, pedsiz kol yine kilitli', async ({ page }) => {
  await sabitleyeGit(page);
  await kureyiCevir(page, GUVENLIYE);
  const aci = (await durum(page)).sabitle.aci;
  expect(aci).toBeCloseTo(359.2, 0);
  expect(await sahne(page, 'aci')).toBe(aci);
  expect(await satir(page, 1)).toBe('✓ Kusurlar çenelerden uzakta');
  expect(await sahne(page, 'ceneDurumu')).toBe('guvenli');
  await page.waitForTimeout(100);
  const isaretler = await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').kiskac.isaretler);
  for (const n of isaretler) expect(await gorunenRenk(page, n)).toEqual(YESIL);
  await koluCek(page, 100);
  expect(await sahne(page, 'guc')).toBe(0);
  expect(await sahne(page, 'ileti')).toBe('Önce yumuşak pedleri tak');
});

test('küre yalnızca üstünden çevrilir: keçeden çekmek açıyı değiştirmez', async ({ page }) => {
  await sabitleyeGit(page);
  const bas = await oyunNoktasi(page, { x: 100, y: 200 });
  const son = await oyunNoktasi(page, { x: 220, y: 200 });
  await page.mouse.move(bas.x, bas.y);
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 8 });
  await page.mouse.up();
  expect((await durum(page)).sabitle.aci).toBe(95);
});

test('ped kutusuna tıklayınca pedler takılır', async ({ page }) => {
  await sabitleyeGit(page);
  await tikla(page, await kutuOrtasi(page, 'ped'));
  expect((await durum(page)).sabitle.pedler).toBe(true);
  expect(await satir(page, 2)).toBe('✓ Yumuşak pedler takılı');
});

test('kolu yeşil alanda bırakınca küre sıkılır, İleri açılır ve Onar’a götürür', async ({ page }) => {
  await hazirla(page);
  await koluCek(page, 100, false);
  expect(await sahne(page, 'guc')).toBeCloseTo(0.5, 1);
  await page.mouse.up();
  expect((await durum(page)).sabitle.sikildi).toBe(true);
  expect(await satir(page, 3)).toBe('✓ Küre sıkıldı');
  expect(await sahne(page, 'ileti')).toBe('Sağlam tutuyor');
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  await page.waitForTimeout(100);
  await page.screenshot({ path: 'testler/e2e/ciktilar/sabitle-sikildi.png' });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Onar');
});

test('gevşek bırakınca küre 40° kayar, sıkılmaz', async ({ page }) => {
  await hazirla(page);
  const once = (await durum(page)).sabitle.aci;
  await koluCek(page, 40);
  const d = await durum(page);
  expect(d.sabitle.sikildi).toBe(false);
  expect(d.sabitle.aci).toBeCloseTo((once + 40) % 360, 5);
  expect(await sahne(page, 'guc')).toBe(0);
  expect(await sahne(page, 'ileti')).toBe('Gevşek kaldı, küre kaydı');
});

test('fazla sıkınca çatlak kalıcı büyür (hasar kaydedilir), sıkılmaz; ikinci kez yine büyür', async ({ page }) => {
  await hazirla(page);
  await koluCek(page, 180);
  let d = await durum(page);
  expect(d.hasarlar).toEqual(['catlak-buyudu']);
  expect(d.sabitle.sikildi).toBe(false);
  expect(await sahne(page, 'guc')).toBe(0);
  expect(await sahne(page, 'ileti')).toBe('Fazla sıktın, çatlak büyüdü');
  await koluCek(page, 180);
  d = await durum(page);
  expect(d.hasarlar).toEqual(['catlak-buyudu', 'catlak-buyudu']);
  expect(await page.evaluate(() => window.__ses.calinanlar.filter((x) => x === 'catlama').length)).toBe(2); // her büyümede çatlama sesi
});

test('kol çekilirken fare çalışma alanından çıkarsa bırakılmış sayılır', async ({ page }) => {
  await hazirla(page);
  await koluCek(page, 100, false);
  const disari = await oyunNoktasi(page, { x: 1000, y: 380 });
  await page.mouse.move(disari.x, disari.y, { steps: 4 });
  expect((await durum(page)).sabitle.sikildi).toBe(true);
  await page.mouse.up();
});

test('sıkıldıktan sonra küre çevrilemez', async ({ page }) => {
  await hazirla(page);
  await koluCek(page, 100);
  const once = (await durum(page)).sabitle.aci;
  await kureyiCevir(page, 60);
  expect((await durum(page)).sabitle.aci).toBe(once);
});

test('İncele’ye dönüp gelince açı, pedler, sıkıldı ve hasar korunur', async ({ page }) => {
  await hazirla(page);
  await koluCek(page, 180);
  await koluCek(page, 100);
  const once = (await durum(page)).sabitle;
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Incele');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Sabitle');
  const d = await durum(page);
  expect(d.sabitle).toEqual(once);
  expect(d.hasarlar).toEqual(['catlak-buyudu']);
  expect(await sahne(page, 'hazirlikYazilari')).toEqual([
    'HAZIRLIK', '✓ Kusurlar çenelerden uzakta', '✓ Yumuşak pedler takılı', '✓ Küre sıkıldı',
  ]);
  expect(await sahne(page, 'ileriAcik')).toBe(true);
});
