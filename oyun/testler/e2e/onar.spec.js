import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN, PANEL } from '../../src/ayarlar.js';
import { catlakCizgileri } from '../../src/aletler/incele/catlakSekli.js';
import { buyumusKusurlar } from '../../src/aletler/sabitle/sabitleKurallari.js';
import { PIKSEL } from '../../src/aletler/incele/kureCiz.js';

const KURE = KRISTAL_KURE.kure;
const TUM_KUSURLAR = KRISTAL_KURE.kusurlar.map((k) => k.id);
const renk = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** Doğrudan Onar'ı açar: kusurlar bulunmuş, küre sıkılı (Sabitle bitmiş gibi). degisiklik durumun üstüne yazılır. */
async function onaraGit(page, degisiklik = {}) {
  await oyunuAc(page, '/?ekran=incele'); // kristal küre tepside
  await page.evaluate(({ ids, d }) => {
    const o = window.__oyun;
    const eski = o.registry.get('durum');
    o.registry.set('durum', {
      ...eski, bulunanlar: ids, sabitle: { aci: 0, pedler: true, sikildi: true }, ...d,
    });
    o.scene.getScenes(true)[0].scene.start('Onar');
  }, { ids: TUM_KUSURLAR, d: degisiklik });
  await sahneyeGec(page, 'Onar');
  await page.waitForTimeout(100);
}
const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Onar')[a], alan);
const ciz = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Onar').onar[a], alan);
/** Fareye basılı tutarak noktaya gider (alev yalnızca basılıyken yanar), bırakmaz. */
async function basiliGotur(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps: 2 });
  await page.mouse.down();
  await page.waitForTimeout(50);
}
async function fareyiGotur(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps: 2 });
  await page.waitForTimeout(50);
}

test('Onar açılınca adım 4, İleri kapalı, İlerleme üç satır, Geri ‹ Sabitle / İleri Parlat ›', async ({ page }) => {
  await onaraGit(page);
  expect((await durum(page)).adim).toBe(4);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'ilerlemeYazilari')).toEqual([
    'İLERLEME', '○ Büyük çatlak', '○ Dal çatlak: eksik parça', '○ Büyü sızıntısı (Parlat adımında)',
  ]);
  const yazilar = await page.evaluate(() => {
    const d = window.__oyun.scene.getScene('Onar').dugmeler;
    return [d.geri.yazi.text, d.ileri.yazi.text];
  });
  expect(yazilar).toEqual(['‹ Sabitle', 'Parlat ›']);
});

test('ısı çubuğu: başlık, üç bölge yazısı ve ekranda üç renk', async ({ page }) => {
  await onaraGit(page);
  expect(await sahne(page, 'isiYazilari')).toEqual(['ISI', 'soğuk', 'erime', 'aşırı ısı']);
  const c = await sahne(page, 'cubuk');
  const orta = c.y + c.h / 2;
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.2, y: orta })).toEqual(renk('#2f4f7a'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.5, y: orta })).toEqual(renk('#c8782a'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.9, y: orta })).toEqual(renk('#8a2a2a'));
  expect(await sahne(page, 'isi')).toBe(0);
});

test('"Kıskacı gevşet" düğmesi çalışma alanında, dokunmatiğe uygun', async ({ page }) => {
  await onaraGit(page);
  const d = await page.evaluate(() => {
    const g = window.__oyun.scene.getScene('Onar').gevsetDugmesi;
    return { kutu: g.kutu, yazi: g.yazi.text };
  });
  expect(d.yazi).toBe('Kıskacı gevşet');
  expect(d.kutu.h).toBeGreaterThanOrEqual(44);
  expect(d.kutu.x).toBeGreaterThanOrEqual(ALAN.x);
  expect(d.kutu.x + d.kutu.w).toBeLessThanOrEqual(ALAN.x + ALAN.w);
  expect(d.kutu.y).toBeGreaterThanOrEqual(ALAN.y);
});

test('basılı tutunca alev fareyle gelir: soğukta mavi, ısı turuncudayken turuncu; panelde gizlenir', async ({ page }) => {
  await onaraGit(page);
  await isiyiDondur(page, 0); // alev camda ısıtır; renk testi için ısıyı sabitle
  const kureUstu = { x: ALAN.x + KURE.x + 40, y: ALAN.y + KURE.y + 60 };
  await basiliGotur(page, kureUstu);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(true);
  let n = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.renkNoktasi);
  expect(await gorunenRenk(page, n)).toEqual(renk('#5aa0e6'));

  await isiyiDondur(page, 0.55);
  await fareyiGotur(page, { x: kureUstu.x + 4, y: kureUstu.y });
  n = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.renkNoktasi);
  expect(await gorunenRenk(page, n)).toEqual(renk('#f0a040'));

  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
  await page.mouse.up();
});

test('Sueda: fare basılı değilken alev yok ve ısı artmaz (ısıtıcı elden bırakılabilir)', async ({ page }) => {
  await onaraGit(page);
  await fareyiGotur(page, { x: ALAN.x + KURE.x + 40, y: ALAN.y + KURE.y + 60 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
  expect(await sahne(page, 'isi')).toBe(0);
});

test('Sueda: basılı tutunca ısınır, bırakınca alev söner ve soğur', async ({ page }) => {
  await onaraGit(page);
  await basiliGotur(page, { x: ALAN.x + KURE.x + 40, y: ALAN.y + KURE.y + 60 });
  await expect.poll(() => sahne(page, 'isi'), { timeout: 3000 }).toBeGreaterThan(0.1);
  await page.mouse.up();
  await page.waitForTimeout(50);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
  const yuksek = await sahne(page, 'isi');
  await expect.poll(() => sahne(page, 'isi'), { timeout: 3000 }).toBeLessThan(yuksek - 0.05);
});

test('üfleç, maşa ve cam parçası tepsisi çizili; tepsi tıklanabilir boyutta', async ({ page }) => {
  await onaraGit(page);
  const { isaretler, tepsi } = await page.evaluate(() => {
    const o = window.__oyun.scene.getScene('Onar').onar;
    return { isaretler: o.isaretler, tepsi: o.tepsiKutusu };
  });
  expect(await gorunenRenk(page, isaretler.ufluc)).toEqual(renk('#b08a4a'));
  expect(await gorunenRenk(page, isaretler.tepsi)).toEqual(renk('#9fd8ff'));
  expect(await gorunenRenk(page, isaretler.masa)).toEqual(renk('#8a93a3'));
  expect(tepsi.w).toBeGreaterThanOrEqual(44);
  expect(tepsi.h).toBeGreaterThanOrEqual(44);
});

test('Sabitle’de fazla sıkılmışsa büyük çatlak burada da büyümüş çizilir', async ({ page }) => {
  await onaraGit(page, { hasarlar: ['catlak-buyudu', 'catlak-buyudu'] });
  const buyuk = buyumusKusurlar(KRISTAL_KURE.kusurlar, ['catlak-buyudu', 'catlak-buyudu'])
    .find((k) => k.id === 'buyuk-catlak');
  const [, uc] = catlakCizgileri(buyuk, 0, KURE)[0]; // sol kolun ucu, büyümemiş çatlakta orada çatlak yok
  const px = (v) => Math.floor(v / PIKSEL) * PIKSEL + PIKSEL / 2;
  expect(await gorunenRenk(page, { x: ALAN.x + px(uc.x), y: ALAN.y + px(uc.y) })).toEqual(renk('#e8f4ff'));
});

test('İncele’nin ahşap ayağı çizilmez (küre kıskaçta)', async ({ page }) => {
  await onaraGit(page);
  const [r, g] = await gorunenRenk(page, { x: 422, y: 72 + 104 * 4 + 2 });
  expect(g).toBeGreaterThan(r);
});

test('Onar açıkken konsolda hata yok; Sabitle’ye dönüp gelince de', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await onaraGit(page);
  await page.evaluate(() => window.__oyun.scene.getScene('Onar').scene.start('Sabitle'));
  await sahneyeGec(page, 'Sabitle');
  await page.evaluate(() => window.__oyun.scene.getScene('Sabitle').scene.start('Onar'));
  await sahneyeGec(page, 'Onar');
  await page.waitForTimeout(150);
  await page.screenshot({ path: 'testler/e2e/ciktilar/onar-acilis.png' });
  expect(hatalar).toEqual([]);
});

test('eriyen parçalar küre üstünde amber ışıltıyla görünür', async ({ page }) => {
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': [0] }, parcaTakili: false } });
  const buyuk = KRISTAL_KURE.kusurlar.find((k) => k.id === 'buyuk-catlak');
  const [[m]] = catlakCizgileri(buyuk, 0, KURE); // 0. parça = çatlağın merkezi
  const px = (v) => (Math.floor(v / PIKSEL) + 1) * PIKSEL + PIKSEL / 2;
  expect(await gorunenRenk(page, { x: ALAN.x + px(m.x), y: ALAN.y + px(m.y) })).toEqual(renk('#ffd28a'));
});

// ---------- Görev 5: etkileşim ----------
import { catlakParcalari } from '../../src/aletler/onar/onarKurallari.js';
import { kusurKonumu, DERECE_PIKSEL } from '../../src/mekanik/dondurme.js';

const kusurBul = (id) => KRISTAL_KURE.kusurlar.find((k) => k.id === id);
const BUYUK = kusurBul('buyuk-catlak');
const DAL = kusurBul('dal-catlak');
const tumParcalar = (k) => catlakParcalari(k, KURE).map((_, i) => i);
const ekranda = (k, aci) => {
  const p = kusurKonumu(k, aci, KURE);
  return { x: ALAN.x + p.x, y: ALAN.y + p.y };
};
const isiyiDondur = (page, isi) => page.evaluate((v) => {
  const s = window.__oyun.scene.getScene('Onar');
  s.isi = v;
  s.isiDonduruldu = true; // test yardımı: ısı zamanla değişmesin
}, isi);
async function tikla(page, nokta) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(30);
}
/** Alevi çatlağın tüm parçalarının üstünden geçirir. */
async function catlagiGez(page, kusur) {
  const aci = (await durum(page)).sabitle.aci;
  const parcalar = catlakParcalari(kusur, KURE);
  await basiliGotur(page, ekranda(parcalar[0], aci));
  for (const parca of parcalar) await fareyiGotur(page, ekranda(parca, aci));
  await page.mouse.up();
}
async function koluCek(page, piksel, birak = true) {
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Onar').kiskac.kol.kutu);
  const m = { x: k.x + k.w / 2, y: k.y + k.h / 2 };
  const bas = await oyunNoktasi(page, m);
  const son = await oyunNoktasi(page, { x: m.x, y: m.y + piksel });
  await page.mouse.move(bas.x, bas.y, { steps: 2 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 10 });
  if (birak) await page.mouse.up();
}
async function kureyiCevir(page, derece) {
  const dx = derece / DERECE_PIKSEL;
  const bas = await oyunNoktasi(page, { x: ALAN.x + KURE.x - dx / 2, y: ALAN.y + KURE.y + 40 });
  const son = await oyunNoktasi(page, { x: ALAN.x + KURE.x + dx / 2, y: ALAN.y + KURE.y + 40 });
  await page.mouse.move(bas.x, bas.y, { steps: 2 });
  await page.mouse.down();
  await page.mouse.move(son.x, son.y, { steps: 12 });
  await page.mouse.up();
}
const gevset = async (page) => {
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Onar').gevsetDugmesi.kutu);
  await tikla(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
};
const tepsiyeTikla = async (page) => {
  const k = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.tepsiKutusu);
  await tikla(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
};
const satir = async (page, i) => (await sahne(page, 'ilerlemeYazilari'))[i];

test('ısı turuncudayken alevi büyük çatlak boyunca gezdirince çatlak kapanır', async ({ page }) => {
  await onaraGit(page);
  await isiyiDondur(page, 0.55);
  await catlagiGez(page, BUYUK);
  expect((await durum(page)).onar.eriyenler['buyuk-catlak']).toEqual(tumParcalar(BUYUK));
  expect(await satir(page, 1)).toBe('✓ Büyük çatlak kapandı');
});

test('ısı soğukken hiçbir şey erimez, ileti "Biraz daha ısıt"', async ({ page }) => {
  await onaraGit(page);
  await isiyiDondur(page, 0);
  await catlagiGez(page, BUYUK);
  expect((await durum(page)).onar.eriyenler['buyuk-catlak'] ?? []).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Biraz daha ısıt');
});

test('alev camdayken ısı kendiliğinden yükselir; çekilince düşer', async ({ page }) => {
  await onaraGit(page);
  await basiliGotur(page, { x: ALAN.x + KURE.x + 60, y: ALAN.y + KURE.y + 80 });
  // Kare hızı makineye göre değişir: belirli bir süre beklemek yerine değişimi bekle.
  await expect.poll(() => sahne(page, 'isi'), { timeout: 3000 }).toBeGreaterThan(0.1);
  await fareyiGotur(page, { x: ALAN.x + 40, y: ALAN.y + 300 }); // keçe, cam değil
  const yuksek = await sahne(page, 'isi');
  await expect.poll(() => sahne(page, 'isi'), { timeout: 3000 }).toBeLessThan(yuksek - 0.05);
});

test('aşırı ısı: alevin yerinde kalıcı yeni çatlak açılır, ısı soğuğa iner', async ({ page }) => {
  await onaraGit(page);
  const nokta = { x: ALAN.x + KURE.x + 60, y: ALAN.y + KURE.y + 80 };
  await basiliGotur(page, nokta);
  await page.evaluate(() => { window.__oyun.scene.getScene('Onar').isi = 0.69; });
  await expect.poll(async () => (await durum(page)).hasarlar.length, { timeout: 3000 }).toBe(1);
  const d = await durum(page);
  const izler = d.hasarlar.filter((h) => typeof h === 'object' && h.tur === 'asiri-isi');
  expect(izler).toHaveLength(1);
  expect(await sahne(page, 'isi')).toBeLessThan(0.4);
  expect(await sahne(page, 'ileti')).toBe('Fazla ısındı, yeni bir çatlak açıldı');
  await page.mouse.up();
  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 }); // alev gizlensin
  const px = (v) => Math.floor(v / PIKSEL) * PIKSEL + PIKSEL / 2;
  const iz = ekranda({ ...izler[0] }, d.sabitle.aci);
  expect(await gorunenRenk(page, { x: px(iz.x - ALAN.x) + ALAN.x, y: px(iz.y - ALAN.y) + ALAN.y })).toEqual(renk('#e8f4ff'));
});

test('dal çatlak önde ama parça yokken erimez, ileti parçayı söyler', async ({ page }) => {
  await onaraGit(page, { sabitle: { aci: 200, pedler: true, sikildi: true } });
  await isiyiDondur(page, 0.55);
  await basiliGotur(page, ekranda(DAL, 200));
  await page.mouse.up();
  expect((await durum(page)).onar.eriyenler['dal-catlak'] ?? []).toEqual([]);
  expect(await sahne(page, 'ileti')).toBe('Önce eksik parçayı maşayla tak');
});

test('dal çatlak arkadayken parça bırakılamaz, ileti gevşetip çevirmeyi söyler', async ({ page }) => {
  await onaraGit(page);
  await tepsiyeTikla(page);
  expect(await sahne(page, 'ileti')).toBe('Parçayı dal çatlağın üstüne bırak');
  await tikla(page, { x: ALAN.x + KURE.x, y: ALAN.y + KURE.y });
  expect((await durum(page)).onar.parcaTakili).toBe(false);
  expect(await sahne(page, 'ileti')).toBe('Dal çatlak arkada kaldı. Kıskacı gevşet, küreyi çevir.');
});

test('takılan cam parçası dal çatlağın üstünde görünür', async ({ page }) => {
  await onaraGit(page, { sabitle: { aci: 200, pedler: true, sikildi: true }, onar: { eriyenler: {}, parcaTakili: true } });
  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  const m = ekranda(DAL, 200);
  const px = (v) => (Math.floor(v / PIKSEL) + 1) * PIKSEL + PIKSEL / 2;
  expect(await gorunenRenk(page, { x: ALAN.x + px(m.x - ALAN.x), y: ALAN.y + px(m.y - ALAN.y) })).toEqual(renk('#9fd8ff'));
});

test('kıskaç sıkılıyken küre çevrilmez', async ({ page }) => {
  await onaraGit(page);
  await kureyiCevir(page, 60);
  expect((await durum(page)).sabitle.aci).toBe(0);
});

test('Sueda: gevşekken elde alev yok; küreye basmak çevirir, ısıtmaz', async ({ page }) => {
  await onaraGit(page);
  await gevset(page);
  expect((await durum(page)).sabitle.sikildi).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').gevsetDugmesi.yazi.text)).toBe('Kıskaç gevşek');
  await basiliGotur(page, ekranda(BUYUK, 0));
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
  await page.waitForTimeout(300);
  await page.mouse.up();
  expect(await sahne(page, 'isi')).toBe(0);
  expect((await durum(page)).onar.eriyenler['buyuk-catlak'] ?? []).toEqual([]);
});

test('Sueda: gevşekken küre dışına basınca da alev yanmaz, ileti kıskacı sıkmayı söyler', async ({ page }) => {
  await onaraGit(page);
  await gevset(page);
  await basiliGotur(page, { x: ALAN.x + 60, y: ALAN.y + 300 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.alev.gorunur)).toBe(false);
  expect(await sahne(page, 'ileti')).toBe('Önce kıskacı sık');
  await page.mouse.up();
});

test('Sueda: parça maşadayken de gevşek küre çevrilebilir (parça takma takılmasın)', async ({ page }) => {
  await onaraGit(page);
  await tepsiyeTikla(page);
  await gevset(page);
  await kureyiCevir(page, 200);
  const aci = (await durum(page)).sabitle.aci;
  expect(aci).toBeGreaterThan(185);
  expect(await sahne(page, 'masaDolu')).toBe(true);
});

test('Sueda: maşadaki parça fareyle gelir; tepsiye tekrar tıklayınca geri konur', async ({ page }) => {
  await onaraGit(page);
  await tepsiyeTikla(page);
  await fareyiGotur(page, { x: ALAN.x + 500, y: ALAN.y + 120 });
  const tutulan = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.tutulanParca);
  expect(tutulan.gorunur).toBe(true);
  expect(await gorunenRenk(page, tutulan.renkNoktasi)).toEqual(renk('#9fd8ff'));
  await tepsiyeTikla(page);
  expect(await sahne(page, 'masaDolu')).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.tutulanParca.gorunur)).toBe(false);
});

test('gevşek ve kusur çene altındayken kol çekilmez (Sabitle iletisi)', async ({ page }) => {
  await onaraGit(page, { sabitle: { aci: 95, pedler: true, sikildi: false } });
  await koluCek(page, 100);
  expect((await durum(page)).sabitle.sikildi).toBe(false);
  expect(await sahne(page, 'ileti')).toBe('Önce kusurları çenelerden uzaklaştır');
});

test('kol çekilirken fare çalışma alanından çıkarsa bırakılmış sayılır', async ({ page }) => {
  await onaraGit(page);
  await gevset(page);
  await koluCek(page, 100, false);
  const disari = await oyunNoktasi(page, { x: 1000, y: 380 });
  await page.mouse.move(disari.x, disari.y, { steps: 4 });
  expect((await durum(page)).sabitle.sikildi).toBe(true);
  await page.mouse.up();
});

test('tam akış: gevşet → çevir → yeniden sık → parça tak → dal çatlağı erit → Parlat', async ({ page }) => {
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': tumParcalar(BUYUK) }, parcaTakili: false } });
  await gevset(page);
  await kureyiCevir(page, 200);
  const aci = (await durum(page)).sabitle.aci;
  expect(aci).toBeGreaterThan(185);
  expect(aci).toBeLessThan(215);
  await koluCek(page, 100);
  expect((await durum(page)).sabitle.sikildi).toBe(true);
  expect(await sahne(page, 'ileti')).toBe('Sağlam tutuyor');

  await tepsiyeTikla(page);
  await tikla(page, ekranda(DAL, aci));
  expect((await durum(page)).onar.parcaTakili).toBe(true);
  expect(await sahne(page, 'ileti')).toBe('Parça yerinde. Şimdi alevle kaynat.');

  await isiyiDondur(page, 0.55);
  await catlagiGez(page, DAL);
  expect(await satir(page, 2)).toBe('✓ Dal çatlak kapandı');
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').iletiYazisi.text)).toBe('Çatlaklar kapandı! Sıra parlatmada.');
  await page.screenshot({ path: 'testler/e2e/ciktilar/onar-bitti.png' });
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Parlat');
});

test('Sabitle’ye gidip dönünce eriyenler, parça ve izler korunur; ısı 0', async ({ page }) => {
  const iz = { tur: 'asiri-isi', boylam: 20, enlem: -10 };
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': [0, 1] }, parcaTakili: true }, hasarlar: [iz] });
  await page.evaluate(() => { window.__oyun.scene.getScene('Onar').isi = 0.6; });
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Sabitle');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Onar');
  const d = await durum(page);
  expect(d.onar).toEqual({ eriyenler: { 'buyuk-catlak': [0, 1] }, parcaTakili: true });
  expect(d.hasarlar).toEqual([iz]);
  expect(await sahne(page, 'isi')).toBe(0);
});

test('büyümüş çatlakta eski parça sayısı kadar eritmek bitirmez', async ({ page }) => {
  await onaraGit(page, {
    hasarlar: ['catlak-buyudu', 'catlak-buyudu'],
    onar: { eriyenler: { 'buyuk-catlak': tumParcalar(BUYUK), 'dal-catlak': tumParcalar(DAL) }, parcaTakili: true },
  });
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await satir(page, 1)).toBe('… Büyük çatlak eriyor');
});


// ---------- Sueda: onarılan çatlak kendini belli etsin (kapanınca parlama + amber dikiş) ----------
import { pikselCizgisi } from '../../src/aletler/incele/pikselSanat.js';

/** Çatlak çizgisinin, eriyen parça noktalarının (2×2) örtmediği bir pikselinin ortası (oyun koordinatı). */
function dikisPikseli(kusur, aci) {
  const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });
  const ortulen = new Set();
  for (const parca of catlakParcalari(kusur, KURE)) {
    const q = sp(kusurKonumu(parca, aci, KURE));
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ortulen.add(`${q.x + dx},${q.y + dy}`);
  }
  const [a, b] = catlakCizgileri(kusur, aci, KURE)[0];
  const serbest = pikselCizgisi(sp(a), sp(b)).find((p) => !ortulen.has(`${p.x},${p.y}`));
  return { x: ALAN.x + serbest.x * PIKSEL + PIKSEL / 2, y: ALAN.y + serbest.y * PIKSEL + PIKSEL / 2 };
}

test('Sueda: kapanmış çatlak tamamen amber dikiş olarak görünür; kapanmamış beyaz kalır', async ({ page }) => {
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': tumParcalar(BUYUK) }, parcaTakili: false } });
  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  expect(await gorunenRenk(page, dikisPikseli(BUYUK, 0))).toEqual(renk('#ffd28a'));
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': [0, 1] }, parcaTakili: false } });
  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  expect(await gorunenRenk(page, dikisPikseli(BUYUK, 0))).toEqual(renk('#e8f4ff'));
});

test('Sueda: amber dikiş çevirirken de görünür', async ({ page }) => {
  await onaraGit(page, {
    sabitle: { aci: 0, pedler: true, sikildi: false },
    onar: { eriyenler: { 'buyuk-catlak': tumParcalar(BUYUK) }, parcaTakili: false },
  });
  await kureyiCevir(page, 30);
  const aci = (await durum(page)).sabitle.aci;
  await fareyiGotur(page, { x: PANEL.x + 100, y: 300 });
  expect(await gorunenRenk(page, dikisPikseli(BUYUK, aci))).toEqual(renk('#ffd28a'));
});

test('Sueda: çatlak kapandığı an kısa bir parlama olur, sonra söner', async ({ page }) => {
  const sonHaric = tumParcalar(BUYUK).slice(0, -1);
  await onaraGit(page, { onar: { eriyenler: { 'buyuk-catlak': sonHaric }, parcaTakili: false } });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.parlama.gorunur)).toBe(false);
  await isiyiDondur(page, 0.55);
  const parcalar = catlakParcalari(BUYUK, KURE);
  await basiliGotur(page, ekranda(parcalar[parcalar.length - 1], 0)); // eksik son parça: çatlak şimdi kapanır
  await page.mouse.up();
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.parlama.gorunur)).toBe(true);
  const n = await page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.parlama.renkNoktasi);
  expect(await gorunenRenk(page, n)).toEqual(renk('#fff6d0'));
  await expect.poll(() => page.evaluate(() => window.__oyun.scene.getScene('Onar').onar.parlama.gorunur), { timeout: 3000 }).toBe(false);
});
