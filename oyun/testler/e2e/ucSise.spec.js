// Mini oyun 4: Üç şişe (2026-12-09). Karıştır; şişeler yer değiştirir; seç; 3 tur; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('UcSise'); return { hal: x.oyun.hal, yer: x.oyun.yer, tur: x.turYazisi.text, dogru: x.dogruYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, doku: x.yuvadaki.map((b) => x.siseler[b].texture.key), siseX: x.yuvadaki.map((b) => Math.round(x.siseler[b].x)), yuvaX: [0, 1, 2].map((i) => Math.round(x.yuvaEkranda(i).x)) }; });
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
const dugme = async (page, ad) => tikla(page, await s(page, (a) => window.__oyun.scene.getScene('UcSise').dugmeler[a].kutu, ad));
const yuva = async (page, i) => tikla(page, await s(page, (j) => window.__oyun.scene.getScene('UcSise').yuvaKutusu(j), i));
async function ac(page, carpan = 0.1) {
  await oyunuAc(page, '/?ekran=uc-sise');
  await page.waitForFunction(() => window.__oyun.scene.getScene('UcSise')?.sys.isActive() && window.__oyun.scene.getScene('UcSise').iletiYazisi);
  await s(page, (c) => { window.__oyun.scene.getScene('UcSise').sureCarpani = c; }, carpan);
}
async function karistirVeBekle(page) {
  await dugme(page, 'ileri');
  await page.waitForFunction(() => window.__oyun.scene.getScene('UcSise').oyun.hal === 'sec', null, { timeout: 5000 });
}

test('açılış: iksir bir şişede görünür, tur 1 / 3; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  const r = await bilgi(page);
  expect(r.hal).toBe('goster');
  expect(r.doku.filter((d) => d === 'uc-sise-iksir').length).toBe(1);
  expect(r.doku[r.yer]).toBe('uc-sise-iksir');
  expect([r.tur, r.dogru]).toEqual(['1 / 3', '0']);
  expect(hatalar).toEqual([]);
});

test('Karıştır: başlıklar iner, şişeler yer değiştirir ve yuvalarına oturur; iksirli şişe izlenir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page, 1);
  const once = await bilgi(page);
  const iksirliSise = await s(page, () => { const x = window.__oyun.scene.getScene('UcSise'); return x.yuvadaki[x.oyun.yer]; });
  await dugme(page, 'ileri');
  await page.waitForTimeout(150);
  const orta = await bilgi(page);
  expect(orta.hal).toBe('karistir');
  expect(orta.doku.every((d) => d === 'uc-sise-ortulu')).toBe(true);
  await page.waitForFunction(() => window.__oyun.scene.getScene('UcSise').oyun.hal === 'sec', null, { timeout: 5000 });
  const son = await bilgi(page);
  expect(son.siseX).toEqual(son.yuvaX);
  // iksirin kural yeri ile şişenin gerçekten gittiği yuva aynı
  expect(await s(page, () => { const x = window.__oyun.scene.getScene('UcSise'); return x.yuvadaki[x.oyun.yer]; })).toBe(iksirliSise);
  expect(once.yuvaX).toEqual(son.yuvaX);
  expect(hatalar).toEqual([]);
});

test('3 tur, 2 doğru: kazandı, +12 bir kez; Tezgâha dön', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  for (const dogru of [true, false, true]) {
    await karistirVeBekle(page);
    const { yer } = await bilgi(page);
    await yuva(page, dogru ? yer : (yer + 1) % 3);
    const r = await bilgi(page);
    expect(r.hal).toBe('sonuc');
    expect(r.doku[yer]).toBe('uc-sise-iksir');
    if (r.tur !== '3 / 3') await dugme(page, 'ileri');
  }
  const r = await bilgi(page);
  expect([r.dogru, r.odul, r.sikke]).toEqual(['2', '+12', 32]);
  expect(r.ileti).toBe('Buldun! · Kazandın! Gözün keskin');
  await dugme(page, 'ileri');
  expect((await bilgi(page)).sikke).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});

test('karışırken ve gösterirken şişeye tıklamak bir şey yapmaz', async ({ page }) => {
  await ac(page, 1);
  await yuva(page, 0);
  expect((await bilgi(page)).hal).toBe('goster');
  await dugme(page, 'ileri');
  await yuva(page, 1);
  expect((await bilgi(page)).hal).toBe('karistir');
});
