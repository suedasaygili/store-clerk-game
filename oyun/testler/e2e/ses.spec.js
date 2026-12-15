// Ses ve müzik (Oturum 34): üst çubukta ses düğmesi; alet sesleri; sakin arka plan müziği.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec, etkinSahne, dugmeyeTikla } from './yardimci.js';

const sesBilgisi = (page) => page.evaluate(() => ({
  acik: window.__ses.acikMi(), muzik: window.__ses.muzikCaliyor(), calinanlar: [...window.__ses.calinanlar],
}));
const dugme = (page) => page.evaluate(() => window.__oyun.scene.getScene('Ses').dugme);
const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
async function dugmeyeBas(page) {
  const k = (await dugme(page)).kutu;
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
async function ac(page, adres) {
  await page.addInitScript(() => { window.__sesMotoruAcik = true; }); // bu dosya gerçek Web Audio ile koşar
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  await oyunuAc(page, adres);
  await page.waitForFunction(() => window.__oyun.scene.getScene('Ses')?.dugme);
  return hatalar;
}

test('Tezgâh: ses düğmesi görünür, Arka oda düğmesiyle ve sikke sayacıyla çakışmaz; konsol temiz', async ({ page }) => {
  const hatalar = await ac(page, '/?dalga=1');
  const d = await dugme(page);
  expect(d.gorunur).toBe(true);
  const tezgah = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Tezgah');
    return { oda: s.odaDugmesi.kutu, sikke: s.sikkeTestNoktasi };
  });
  expect(kesisir(d.kutu, tezgah.oda)).toBe(false);
  expect(tezgah.sikke.x).toBeGreaterThan(d.kutu.x + d.kutu.w);
  expect(await etkinSahne(page)).toBe('Tezgah'); // ses sahnesi en üstte ama "etkin" oyun sahnesi değişmez
  expect(hatalar).toEqual([]);
});

test('alet ekranında ses düğmesi ⌂ Tezgâh ile ve rehber kutusuyla çakışmaz', async ({ page }) => {
  await ac(page, '/?ekran=rehber-hazir');
  await sahneyeGec(page, 'Tezgah');
  const d = await dugme(page);
  for (const sahne of ['Incele', 'Sabitle', 'Onar', 'Parlat', 'Ayak']) {
    await page.evaluate((s) => {
      const d = window.__oyun.registry.get('durum');
      window.__oyun.registry.set('durum', { ...d, gelen: { ...d.gelen, hazir: false } });
      window.__oyun.scene.getScenes(true)[0].scene.start(s);
    }, sahne);
    await sahneyeGec(page, sahne);
    const s = await page.evaluate((k) => {
      const x = window.__oyun.scene.getScene(k);
      return { tezgah: x.dugmeler.tezgah.kutu, rehber: x.rehber?.kutu ?? null, tasiyor: x.rehber?.bilgi().tasiyor };
    }, sahne);
    expect(kesisir(d.kutu, s.tezgah), sahne).toBe(false);
    expect(s.rehber, sahne).toBeTruthy();
    expect(kesisir(d.kutu, s.rehber), sahne).toBe(false);
    expect(s.tasiyor, sahne).toBe(false); // daralan Orin kutusuna söz hâlâ sığıyor
  }
});

test('düğme sesi kapatır, seçim yenileyince de kalır; yeniden basınca açılır; düğmeye basmak alttaki sahneye geçmez', async ({ page }) => {
  await ac(page, '/?ekran=parlat');
  await sahneyeGec(page, 'Parlat');
  expect((await sesBilgisi(page)).acik).toBe(true);
  await dugmeyeBas(page);
  expect((await sesBilgisi(page)).acik).toBe(false);
  expect((await dugme(page)).acik).toBe(false);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Parlat').ovuyor)).toBeFalsy();
  await page.reload();
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Ses')?.dugme);
  expect((await sesBilgisi(page)).acik).toBe(false);
  expect((await dugme(page)).acik).toBe(false);
  await dugmeyeBas(page);
  expect((await sesBilgisi(page)).acik).toBe(true);
});

test('M tuşu sesi aç/kapa yapar', async ({ page }) => {
  await ac(page, '/?dalga=1');
  await page.keyboard.press('m');
  expect((await sesBilgisi(page)).acik).toBe(false);
  await page.keyboard.press('m');
  expect((await sesBilgisi(page)).acik).toBe(true);
});

test('müzik ilk dokunuşta başlar, ses kapanınca durur, açılınca yeniden başlar', async ({ page }) => {
  await ac(page, '/?dalga=1');
  expect((await sesBilgisi(page)).muzik).toBe(false); // tarayıcı ilk dokunuştan önce çaldırmaz
  const p = await oyunNoktasi(page, { x: 660, y: 300 });
  await page.mouse.click(p.x, p.y);
  expect((await sesBilgisi(page)).muzik).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__ses.baglamDurumu())).toBe('running'); // tarayıcı gerçekten çalıyor
  await dugmeyeBas(page);
  expect((await sesBilgisi(page)).muzik).toBe(false);
  await dugmeyeBas(page);
  expect((await sesBilgisi(page)).muzik).toBe(true);
});

test('ses kapalıyken alet sesi çalmaz', async ({ page }) => {
  await ac(page, '/?dalga=1');
  await dugmeyeBas(page);
  const once = (await sesBilgisi(page)).calinanlar.length;
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: (d.dukkan.sikke ?? 0) + 10 } });
  });
  expect((await sesBilgisi(page)).calinanlar.length).toBe(once);
});

test('sikke artınca şıngırtı çalar (teslim ödemesi)', async ({ page }) => {
  await ac(page, '/?ekran=teslim');
  await sahneyeGec(page, 'Teslim');
  const once = (await sesBilgisi(page)).calinanlar.filter((a) => a === 'sikke').length;
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: (d.dukkan.sikke ?? 0) + 6 } });
  });
  expect((await sesBilgisi(page)).calinanlar.filter((a) => a === 'sikke').length).toBe(once + 1);
});

test('düğmeler tık sesi çıkarır (⌂ Tezgâh)', async ({ page }) => {
  await ac(page, '/?ekran=parlat');
  await sahneyeGec(page, 'Parlat');
  await dugmeyeTikla(page, 'tezgah');
  await sahneyeGec(page, 'Tezgah');
  expect((await sesBilgisi(page)).calinanlar).toContain('tik');
});

test('Dükkânı düzenle: ses düğmesi Çevir düğmesinin solunda; galeride gizli', async ({ page }) => {
  await ac(page, '/?ekran=duzenle');
  await sahneyeGec(page, 'Duzenle');
  await page.waitForTimeout(100);
  const d = await dugme(page);
  const cevir = await page.evaluate(() => window.__oyun.scene.getScene('Duzenle').cevirDugmesiVeri.kutu);
  expect(d.gorunur).toBe(true);
  expect(kesisir(d.kutu, cevir)).toBe(false);
  await page.goto('/?ekran=musteriler');
  await page.waitForFunction(() => window.__oyun?.scene.getScene('Ses')?.dugme);
  await sahneyeGec(page, 'Galeri');
  await page.waitForTimeout(100);
  expect((await dugme(page)).gorunur).toBe(false);
  await page.keyboard.press('m'); // tuş yine çalışır
  expect((await sesBilgisi(page)).acik).toBe(false);
});

test('ovma tek, kesintisiz hışırtı: basılı sürtünce tek ses sürer, bırakınca kısa sürede susar (taramalı değil)', async ({ page }) => {
  await ac(page, '/?ekran=parlat');
  await sahneyeGec(page, 'Parlat');
  const p = await oyunNoktasi(page, { x: 400, y: 600 });
  await page.mouse.click(p.x, p.y); // ilk dokunuş: ses bağlamı açılır
  const ornekler = await page.evaluate(async () => {
    const r = [];
    for (let i = 0; i < 12; i++) { // 600 ms boyunca her 50 ms'de bir hareket
      window.__ses.cal('ovma');
      await new Promise((t) => setTimeout(t, 50));
      r.push(window.__ses.surekliCalanlar().join(','));
    }
    return r;
  });
  expect(ornekler.every((o) => o === 'ovma')).toBe(true); // hiç kesilmeden tek ses
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.__ses.surekliCalanlar())).toEqual([]);
});

test('kalıcı iz sesleri: çatlak büyüyünce çatlama, taşınca damla; yeni eşyada (liste sıfırlanınca) ses yok', async ({ page }) => {
  await ac(page, '/?ekran=sabitle');
  await sahneyeGec(page, 'Sabitle');
  const say = (ad) => page.evaluate((a) => window.__ses.calinanlar.filter((x) => x === a).length, ad);
  const ekle = (h) => page.evaluate((x) => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, hasarlar: [...d.hasarlar, x] });
  }, h);
  await ekle('catlak-buyudu');
  expect(await say('catlama')).toBe(1);
  await ekle({ tur: 'tasma' });
  expect(await say('damla')).toBe(1);
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, hasarlar: [] });
  });
  expect(await say('catlama') + await say('damla') + await say('tok')).toBe(2);
});
