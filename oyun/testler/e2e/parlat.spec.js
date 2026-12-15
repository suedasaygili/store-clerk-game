import { test, expect } from './temel.js';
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
  await oyunuAc(page, '/?ekran=incele'); // kristal küre tepside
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

test('Parlat açılınca adım 5, İleri kapalı, Son kontrol ve %20, Geri ‹ Onar / İleri Ayak ›, konsol temiz', async ({ page }) => {
  const hatalar = [];
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  page.on('pageerror', (e) => hatalar.push(e.message));
  await parlataGit(page);
  expect((await durum(page)).adim).toBe(5);
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'sonKontrolYazilari')).toEqual([
    'SON KONTROL', '✓ Çatlaklar kapandı (Onar)', '… Büyü sızıntısı mühürleniyor', '○ Berraklık %90 olunca biter', '✓ Kürede toz yok',
  ]);
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Parlat').yuzdeYazisi.text)).toBe('%20');
  const yazilar = await page.evaluate(() => {
    const d = window.__oyun.scene.getScene('Parlat').dugmeler;
    return [d.geri.yazi.text, d.ileri.yazi.text];
  });
  expect(yazilar).toEqual(['‹ Onar', 'Ayak ›']);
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

test('eşiğin altındaki hafif toz çizilmez (sayılmayan toz görünmesin)', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(0.24) } });
  expect((await merkezBlogu(page)).filter((r) => r === TOZ).length).toBe(0);
});

test('Sueda: berraklık tam, mühür tamam, yalnız hafif toz kaldıysa İleri açık', async ({ page }) => {
  await parlataGit(page, { parlat: { berraklik: hepsi(0.95), muhur: 1, toz: hepsi(0.2) } });
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await sahne(page, 'sonKontrolYazilari')).toContain('✓ Kürede toz yok');
  expect(await ileti(page)).toBe('Küre pırıl pırıl! Sıra ayakta.');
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

// ---------- Görev 4: etkileşim ----------
const merkez = { x: ALAN.x + KURE.x, y: ALAN.y + KURE.y };
const bolgeYeri = (id, aci) => {
  const p = kusurKonumu(BOLGELER.find((b) => b.id === id), aci, KURE);
  return { x: ALAN.x + p.x, y: ALAN.y + p.y };
};
async function git(page, nokta, steps = 2) {
  const p = await oyunNoktasi(page, nokta);
  await page.mouse.move(p.x, p.y, { steps });
}
async function tikla(page, nokta) {
  await git(page, nokta);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(50);
}
const kutuOrtasi = (k) => ({ x: k.x + k.w / 2, y: k.y + k.h / 2 });
async function aletAl(page, ad) { await tikla(page, kutuOrtasi(await ciz(page, `${ad}Kutusu`))); }
const parlatD = async (page) => (await durum(page)).parlat;
/** Basılı tutup noktalar boyunca gider, sonunda bırakır. */
async function basiliYol(page, noktalar, { birak = true, steps = 4 } = {}) {
  await git(page, noktalar[0]);
  await page.mouse.down();
  for (const n of noktalar.slice(1)) await git(page, n, steps);
  if (birak) await page.mouse.up();
  await page.waitForTimeout(50);
}
const ileti = (page) => page.evaluate(() => window.__oyun.scene.getScene('Parlat').iletiYazisi.text);

test('eli boşken küreden sürüklemek çevirir; kavanoz ya da bez eldeyken çevirmez', async ({ page }) => {
  await parlataGit(page);
  await basiliYol(page, [{ x: merkez.x - 60, y: merkez.y }, { x: merkez.x + 40, y: merkez.y }]);
  const aci1 = (await parlatD(page)).aci;
  expect(aci1).toBeGreaterThan(50);
  for (const ad of ['kavanoz', 'bez']) {
    await aletAl(page, ad);
    expect(await sahne(page, 'eldeki')).toBe(ad);
    await basiliYol(page, [{ x: merkez.x - 60, y: merkez.y }, { x: merkez.x + 40, y: merkez.y }]);
    expect((await parlatD(page)).aci).toBe(aci1);
    await aletAl(page, ad); // aynı alete tıklamak geri koyar
    expect(await sahne(page, 'eldeki')).toBe('bos');
  }
});

test('Sueda: elde alet varken keçede tıklanan yere bırakılır, oradan yeniden alınır', async ({ page }) => {
  await parlataGit(page);
  for (const [ad, yer] of [['kavanoz', { x: ALAN.x + 200, y: ALAN.y + 120 }], ['bez', { x: ALAN.x + 640, y: ALAN.y + 420 }]]) {
    await aletAl(page, ad);
    await tikla(page, yer);
    expect(await sahne(page, 'eldeki')).toBe('bos');
    const k = await ciz(page, `${ad}Kutusu`);
    expect(Math.abs(k.x + k.w / 2 - yer.x)).toBeLessThanOrEqual(PIKSEL);
    expect(Math.abs(k.y + k.h / 2 - yer.y)).toBeLessThanOrEqual(PIKSEL);
    const is = (await ciz(page, 'isaretler'))[ad];
    await git(page, { x: PANEL.x + 100, y: 300 });
    expect(await gorunenRenk(page, is)).toEqual(renk(ad === 'kavanoz' ? '#4fd1c5' : '#a77ad8'));
    await tikla(page, yer); // bırakılan yerden yeniden alınır
    expect(await sahne(page, 'eldeki')).toBe(ad);
    await tikla(page, yer);
  }
});

test('alet kenara bırakılınca çalışma alanının içinde kalır', async ({ page }) => {
  await parlataGit(page);
  await aletAl(page, 'bez');
  await tikla(page, { x: ALAN.x + 4, y: ALAN.y + 4 });
  const k = await ciz(page, 'bezKutusu');
  expect(k.x).toBeGreaterThanOrEqual(ALAN.x);
  expect(k.y).toBeGreaterThanOrEqual(ALAN.y);
});

test('elde alet varken küreye tıklamak bırakmaz (kullanır)', async ({ page }) => {
  await parlataGit(page);
  await aletAl(page, 'kavanoz');
  await tikla(page, merkez);
  expect(await sahne(page, 'eldeki')).toBe('kavanoz');
});

test('elde alet fareyle gelir ve masadaki yeri boşalır; panelde gizlenir', async ({ page }) => {
  await parlataGit(page);
  const is = await ciz(page, 'isaretler');
  await aletAl(page, 'kavanoz');
  await git(page, { x: ALAN.x + 300, y: ALAN.y + 40 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Parlat').parlat.el.visible)).toBe(true);
  expect(await gorunenRenk(page, is.kavanoz)).not.toEqual(renk('#4fd1c5'));
  await git(page, { x: PANEL.x + 100, y: 300 });
  expect(await page.evaluate(() => window.__oyun.scene.getScene('Parlat').parlat.el.visible)).toBe(false);
});

test('kavanozla küreye tıklamak o yere toz serper, kavanoz elde kalır', async ({ page }) => {
  await parlataGit(page);
  await aletAl(page, 'kavanoz');
  await tikla(page, merkez);
  expect((await parlatD(page)).toz['b-15e15']).toBe(1);
  expect(await sahne(page, 'eldeki')).toBe('kavanoz');
});

test('bez basılı değilken küre üstünde gezdirmek ovmaz', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  await aletAl(page, 'bez');
  for (const dx of [-80, 80, -80, 80]) await git(page, { x: merkez.x + dx, y: merkez.y }, 4);
  expect((await parlatD(page)).berraklik['b-15e15']).toBe(0.2);
  expect(await page.evaluate(() => window.__ses.calinanlar.filter((a) => a === 'ovma').length)).toBe(0); // ovma sesi de yok
});

test('bezle basılı tutup tozlu yeri ovmak berraklığı ve paneldeki yüzdeyi artırır', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  await aletAl(page, 'bez');
  await basiliYol(page, [{ x: merkez.x - 80, y: merkez.y }, { x: merkez.x + 80, y: merkez.y }]);
  expect((await parlatD(page)).berraklik['b-15e15']).toBeGreaterThan(0.5);
  expect(await page.evaluate(() => window.__ses.calinanlar.filter((a) => a === 'ovma').length)).toBeGreaterThan(0); // bezin hışırtısı (Oturum 34)
  await expect.poll(() => page.evaluate(() => window.__oyun.scene.getScene('Parlat').yuzdeYazisi.text)).not.toBe('%20');
});

test('tozsuz yeri ovmak değiştirmez ve yönlendirir', async ({ page }) => {
  await parlataGit(page);
  await aletAl(page, 'bez');
  await basiliYol(page, [{ x: merkez.x - 80, y: merkez.y }, { x: merkez.x + 80, y: merkez.y }]);
  expect((await parlatD(page)).berraklik['b-15e15']).toBe(0.2);
  expect(await ileti(page)).toBe('Önce buraya biraz toz serp');
});

test('bez basılıyken alandan çıkınca ovma biter; basılı geri gelmek ovmaz', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  await aletAl(page, 'bez');
  // Bez 60 px yarıçaplı: yol, merkezdeki dört bölgenin kenarına (x 338–502) değmeyecek kadar uzaktan geçer.
  const sol = { x: ALAN.x + 250, y: ALAN.y + 248 };
  await basiliYol(page, [sol, { x: sol.x, y: ALAN.y - 10 }, { x: ALAN.x + 600, y: ALAN.y - 10 },
    { x: ALAN.x + 600, y: merkez.y }, { x: merkez.x - 80, y: merkez.y }], { steps: 6 });
  expect((await parlatD(page)).berraklik['b-15e15']).toBe(0.2);
  expect((await parlatD(page)).berraklik['b15e15']).toBe(0.2);
});

test('sürtünme ≥ 0,6 olan bölge sarı uyarıyla parlar', async ({ page }) => {
  await parlataGit(page);
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Parlat');
    s.surtunmeDonduruldu = true;
    s.surtunme = { 'b-15e15': 0.7 };
  });
  await page.waitForTimeout(100);
  const y = bolgeYeri('b-15e15', 0);
  const sp = sanat(Math.floor((y.x - ALAN.x) / PIKSEL), Math.floor((y.y - ALAN.y) / PIKSEL));
  expect(await gorunenRenk(page, sp)).toEqual(renk('#ffe066'));
});

test('sürtünme 1\'i aşınca kalıcı çizik: hasar, ileti, ekranda çizik; Onar’a gidip gelince de görünür', async ({ page }) => {
  await parlataGit(page);
  await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Parlat');
    s.surtunmeDonduruldu = true;
    s.surtunme = { 'b-15e15': 1.01 };
  });
  await expect.poll(async () => (await durum(page)).hasarlar).toEqual([{ tur: 'cizik', boylam: -15, enlem: 15 }]);
  expect(await ileti(page)).toBe('Fazla ovdun, yüzey çizildi');
  expect(await sahne(page, 'surtunme')).toEqual({ 'b-15e15': 0 });
  const y = bolgeYeri('b-15e15', 0);
  const sp = sanat(Math.floor((y.x - ALAN.x) / PIKSEL), Math.floor((y.y - ALAN.y) / PIKSEL));
  expect(await gorunenRenk(page, sp)).toEqual(renk('#f6f0ff'));
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Onar');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Parlat');
  await page.waitForTimeout(100);
  expect(await gorunenRenk(page, sp)).toEqual(renk('#f6f0ff'));
});

test('aynı yeri uzun uzun ovmak gerçekten çizer (temizlenen yerde ovma sürtünmeyi artırmaya devam eder)', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  // Soğuma gerçek zamana bağlı (test makinesinin hızına göre değişir); burada yalnızca ovmanın birikimini sınarız.
  await page.evaluate(() => { window.__oyun.scene.getScene('Parlat').surtunmeDonduruldu = true; });
  await aletAl(page, 'bez');
  const yol = [];
  for (let i = 0; i < 8; i++) yol.push({ x: merkez.x + (i % 2 ? 70 : -70), y: merkez.y });
  await basiliYol(page, yol, { steps: 3 });
  await expect.poll(async () => (await durum(page)).hasarlar.some((h) => h.tur === 'cizik')).toBe(true);
});

test('bezi bırakıp çevirince arka yüz öne gelir ve orası da ovulur', async ({ page }) => {
  await parlataGit(page);
  await basiliYol(page, [{ x: merkez.x - 112, y: merkez.y }, { x: merkez.x + 113, y: merkez.y }], { steps: 10 });
  const aci = (await parlatD(page)).aci;
  expect(aci).toBeGreaterThan(150);
  expect(aci).toBeLessThan(210);
  await aletAl(page, 'kavanoz');
  await tikla(page, merkez);
  await aletAl(page, 'bez');
  await basiliYol(page, [{ x: merkez.x - 80, y: merkez.y }, { x: merkez.x + 80, y: merkez.y }]);
  const p = await parlatD(page);
  expect(p.berraklik['b165e15']).toBeGreaterThan(0.2); // arkadaki bölge artık önde
  expect(p.berraklik['b-15e15']).toBe(0.2);
});

test('Onar’a gidip gelince berraklık, toz ve açı korunur; sürtünme sıfırdan başlar', async ({ page }) => {
  await parlataGit(page, { parlat: { toz: hepsi(1) } });
  await aletAl(page, 'bez');
  await basiliYol(page, [{ x: merkez.x - 80, y: merkez.y }, { x: merkez.x + 80, y: merkez.y }]);
  const once = await parlatD(page);
  await dugmeyeTikla(page, 'geri');
  await sahneyeGec(page, 'Onar');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Parlat');
  expect(await parlatD(page)).toEqual(once);
  expect(await sahne(page, 'surtunme')).toEqual({});
  expect(await sahne(page, 'eldeki')).toBe('bos');
});

test('berraklık tamken sızıntı mühürlenip kalan toz silinince İleri açılır ve Ayak’a geçer', async ({ page }) => {
  await parlataGit(page, { parlat: { berraklik: hepsi(0.95), aci: 30 } });
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await ileti(page)).toBe('Mor sızıntı hâlâ açık, tozla ov');
  const yer = kusurKonumu(SIZINTI, 30, KURE);
  const sz = { x: ALAN.x + yer.x, y: ALAN.y + yer.y };
  // sızıntının üstünde, uzakta bir yere de toz serpilir (ovulmadan kalacak)
  const u = kusurKonumu({ boylam: -30, enlem: 45 }, 30, KURE);
  const uzak = { x: ALAN.x + u.x, y: ALAN.y + u.y };
  await aletAl(page, 'kavanoz');
  await tikla(page, sz);
  await tikla(page, uzak);
  expect((await parlatD(page)).toz['b-45e45']).toBe(1);
  await aletAl(page, 'bez');
  await basiliYol(page, [{ x: sz.x - 70, y: sz.y }, { x: sz.x + 70, y: sz.y }, { x: sz.x - 70, y: sz.y }]);
  expect((await parlatD(page)).muhur).toBe(1);
  expect(await sahne(page, 'sonKontrolYazilari')).toContain('✓ Büyü sızıntısı mühürlendi');
  // Sueda (C): kalan toz silinmeden teslim edilemez
  expect(await sahne(page, 'ileriAcik')).toBe(false);
  expect(await sahne(page, 'sonKontrolYazilari')).toContain('… Kalan tozu sil');
  expect(await ileti(page)).toBe('Kalan tozu bezle hafifçe sil');
  await page.evaluate(() => { window.__oyun.scene.getScene('Parlat').surtunmeDonduruldu = true; });
  await basiliYol(page, [{ x: uzak.x - 70, y: uzak.y }, { x: uzak.x + 70, y: uzak.y }, { x: uzak.x - 70, y: uzak.y }, { x: uzak.x + 70, y: uzak.y }]);
  expect(Object.values((await parlatD(page)).toz).every((v) => v === 0)).toBe(true);
  expect(await sahne(page, 'sonKontrolYazilari')).toContain('✓ Kürede toz yok');
  expect(await sahne(page, 'ileriAcik')).toBe(true);
  expect(await ileti(page)).toBe('Küre pırıl pırıl! Sıra ayakta.');
  await dugmeyeTikla(page, 'ileri');
  await sahneyeGec(page, 'Ayak');
});

test('Sueda: kürenin tepesine ve dibine de toz serpilir ve ovulur (kenarın hemen dışından başlayan ovma bezi bırakmaz)', async ({ page }) => {
  await parlataGit(page);
  const yerler = [kusurKonumu({ boylam: -50, enlem: 70 }, 0, KURE), kusurKonumu({ boylam: 50, enlem: -70 }, 0, KURE)]
    .map((p) => ({ x: ALAN.x + p.x, y: ALAN.y + p.y }));
  await aletAl(page, 'kavanoz');
  for (const y of yerler) await tikla(page, y);
  let p = await parlatD(page);
  expect(p.toz['b-45e75']).toBe(1);
  expect(p.toz['b45e-75']).toBe(1);
  await aletAl(page, 'kavanoz');
  await aletAl(page, 'bez');
  for (const y of yerler) await basiliYol(page, [{ x: y.x - 15, y: y.y }, { x: y.x + 15, y: y.y }]); // ilk nokta kürenin hemen dışında
  expect(await sahne(page, 'eldeki')).toBe('bez');
  p = await parlatD(page);
  expect(p.berraklik['b-45e75']).toBeGreaterThan(0.2);
  expect(p.berraklik['b45e-75']).toBeGreaterThan(0.2);
});
