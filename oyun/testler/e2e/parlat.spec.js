import { test, expect } from '@playwright/test';
import { oyunuAc, oyunNoktasi, durum, sahneyeGec, gorunenRenk, dugmeyeTikla } from './yardimci.js';
import { KRISTAL_KURE } from '../../src/veri/esyalar.js';
import { ALAN, PANEL, SAYI } from '../../src/ayarlar.js';
import { catlakCizgileri } from '../../src/aletler/incele/catlakSekli.js';
import { pikselCizgisi } from '../../src/aletler/incele/pikselSanat.js';
import { PIKSEL } from '../../src/aletler/incele/kureCiz.js';
import { catlakParcalari } from '../../src/aletler/onar/onarKurallari.js';
import { kusurKonumu } from '../../src/mekanik/dondurme.js';
import { BOLGELER } from '../../src/aletler/parlat/parlatKurallari.js';

const KURE = KRISTAL_KURE.kure;
const TUM_KUSURLAR = KRISTAL_KURE.kusurlar.map((k) => k.id);
const BUYUK = KRISTAL_KURE.kusurlar[0];
const DAL = KRISTAL_KURE.kusurlar[1];
const SIZINTI = KRISTAL_KURE.kusurlar[2];
const renk = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const tumParcalar = (k) => catlakParcalari(k, KURE).map((_, i) => i);
const hepsi = (deger) => Object.fromEntries(BOLGELER.map((b) => [b.id, deger]));
/** Sanat pikselinin ortası (oyun koordinatı). */
const sanat = (x, y) => ({ x: ALAN.x + x * PIKSEL + PIKSEL / 2, y: ALAN.y + y * PIKSEL + PIKSEL / 2 });
const PERDE = [renk('#9a92b0'), renk('#6e6688')].map(String);
const TOZ = String(renk('#4fd1c5'));

/** Doğrudan Parlat'ı açar: kusurlar bulunmuş, çatlaklar kapanmış (Onar bitmiş gibi). */
async function parlataGit(page, degisiklik = {}) {
  await oyunuAc(page);
  await page.evaluate(({ ids, eriyenler, d }) => {
    const o = window.__oyun;
    const eski = o.registry.get('durum');
    const yeni = {
      ...eski, bulunanlar: ids, sabitle: { aci: 0, pedler: true, sikildi: true },
      onar: { eriyenler, parcaTakili: true }, ...d,
    };
    if (d.parlat) yeni.parlat = { ...eski.parlat, ...d.parlat };
    o.registry.set('durum', yeni);
    o.scene.getScenes(true)[0].scene.start('Parlat');
  }, { ids: TUM_KUSURLAR, eriyenler: { 'buyuk-catlak': tumParcalar(BUYUK), 'dal-catlak': tumParcalar(DAL) }, d: degisiklik });
  await sahneyeGec(page, 'Parlat');
  await page.waitForTimeout(100);
}
const sahne = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Parlat')[a], alan);
const ciz = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Parlat').parlat[a], alan);
/** Küre merkezindeki 4×4 sanat pikseli bloğunun renkleri. */
async function merkezBlogu(page) {
  const renkler = [];
  for (let y = 60; y < 64; y++) for (let x = 104; x < 108; x++) renkler.push(String(await gorunenRenk(page, sanat(x, y))));
  return renkler;
}

test('Parlat açılınca adım 5, İleri kapalı, Son kontrol ve %20, Geri ‹ Onar / İleri Teslim et ›, konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await parlataGit(page);
  expect((await durum(page)).adim).toBe(5);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'sonKontrolYazilari')).toEqual([
    'SON KONTROL', '✓ Çatlaklar kapandı (Onar)', '… Büyü sızıntısı mühürleniyor', '○ Berraklık %90 olunca biter',
  ]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Parlat').yuzdeYazisi.text)).toBe('%20');
  const yazilar = await page.evaluate(() => {
    const d = window.__oyun.scene.getScene('Parlat').dugmeler;
    return [d.geri.yazi.text, d.ileri.yazi.text];
  });
  expect(yazilar).toEqual(['‹ Onar', 'Teslim et ›']);
  expect(hatalar).toEqual([]);
});

test('panelde rakamlar Press Start 2P ile yazılır', async ({ page }) => {
  await parlataGit(page);
  const sayilar = await page.evaluate(() => window.__oyun.scene.getScene('Parlat').children.list
    .filter((c) => c.type === 'Text' && /\d/.test(c.text) && c.x > 808)
    .map((c) => ({ yazi: c.text, font: c.style.fontFamily })));
  expect(sayilar.length).toBeGreaterThanOrEqual(3); // %90 (son kontrol), %20, %90 (hedef)
  for (const s of sayilar) expect(s.font).toBe(SAYI);
});

test('Geri ‹ Onar ekranını açar', async ({ page }) => {
  await parlataGit(page);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Onar');
});

test('kavanoz ve bez masada, dokunmatiğe uygun, ekranda kendi renklerinde', async ({ page }) => {
  await parlataGit(page);
  for (const ad of ['kavanozKutusu', 'bezKutusu']) {
    const k = await ciz(page, ad);
    expect(k.w).toBeGreaterThanOrEqual(44);
    expect(k.h).toBeGreaterThanOrEqual(44);
    expect(k.x).toBeGreaterThanOrEqual(ALAN.x);
    expect(k.x + k.w).toBeLessThanOrEqual(ALAN.x + ALAN.w);
  }
  const is = await ciz(page, 'isaretler');
  expect(await gorunenRenk(page, is.kavanoz)).toEqual(renk('#4fd1c5'));
  expect(await gorunenRenk(page, is.bez)).toEqual(renk('#a77ad8'));
});

test('berraklık çubuğu: turkuaz dolgu %20, sonrası boş, %90 hedef çizgisi', async ({ page }) => {
  await parlataGit(page);
  const c = await sahne(page, 'cubuk');
  const orta = c.y + c.h / 2;
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.1, y: orta })).toEqual(renk('#4fd1c5'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.5, y: orta })).toEqual(renk('#2a2440'));
  expect(await gorunenRenk(page, { x: c.x + c.w * 0.9, y: orta })).toEqual(renk('#f6ead2'));
});

test('bulanık küre: merkezde perde var; berraklık tamken yok', async ({ page }) => {
  await parlataGit(page);
  const bulanik = (await merkezBlogu(page)).filter((r) => PERDE.includes(r)).length;
  expect(bulanik).toBeGreaterThanOrEqual(6);
  await parlataGit(page, { parlat: { berraklik: hepsi(1) } });
  const temiz = (await merkezBlogu(page)).filter((r) => PERDE.includes(r)).length;
  expect(temiz).toBe(0);
});

test('tozlu bölgede turkuaz toz pikselleri görünür; tozsuzken yok', async ({ page }) => {
  await parlataGit(page);
  expect((await merkezBlogu(page)).filter((r) => r === TOZ).length).toBe(0);
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  expect((await merkezBlogu(page)).filter((r) => r === TOZ).length).toBeGreaterThanOrEqual(3);
});

test('küre ayağında duruyor (pirinç beşik çizili)', async ({ page }) => {
  await parlataGit(page);
  expect(await gorunenRenk(page, sanat(80, 101))).toEqual(renk('#b08a4a'));
});

test('kapanmış büyük çatlak amber dikiş olarak görünür', async ({ page }) => {
  await parlataGit(page);
  const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });
  const [a, b] = catlakCizgileri(BUYUK, 0, KURE)[0];
  const p = pikselCizgisi(sp(a), sp(b))[3];
  expect(await gorunenRenk(page, sanat(p.x, p.y))).toEqual(renk('#ffd28a'));
});

test('sızıntı mühürlenmemişken mor, mühürlenince mor değil', async ({ page }) => {
  const yer = kusurKonumu(SIZINTI, 0, KURE);
  const nokta = sanat(Math.floor(yer.x / PIKSEL), Math.floor(yer.y / PIKSEL));
  await parlataGit(page);
  expect(await gorunenRenk(page, nokta)).toEqual(renk('#c9a6ff'));
  await parlataGit(page, { parlat: { muhur: 1 } });
  expect(await gorunenRenk(page, nokta)).not.toEqual(renk('#c9a6ff'));
});

test('panel yazıları düğmelerin üstünde kalır (taşma yok)', async ({ page }) => {
  await parlataGit(page);
  const { alt, dugmeUst } = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Parlat');
    const yazilar = s.children.list.filter((c) => c.type === 'Text' && c.x >= 808 && !Object.values(s.dugmeler).some((d) => d?.yazi === c));
    return { alt: Math.max(...yazilar.map((c) => c.getBounds().bottom)), dugmeUst: s.dugmeler.geri.kutu.y };
  });
  expect(alt).toBeLessThanOrEqual(dugmeUst - 8);
});
