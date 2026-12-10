// Alet yükseltmesi (2026-12-09): Katalog'un "Alet" sekmesinden sikkeyle alınır; alınan alet kendi ekranında belli olur.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi } from './yardimci.js';

const s = (page, alan) => page.evaluate((a) => window.__oyun.scene.getScene('Tezgah')[a], alan);
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(120);
}
function hataTopla(page) {
  const hatalar = [];
  page.on('pageerror', (e) => hatalar.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
  return hatalar;
}
async function katalogAc(page) {
  await oyunuAc(page, '/?ekran=alet-katalog');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.sys.isActive() && window.__oyun.scene.getScene('Tezgah').katalog?.acik);
  await page.waitForTimeout(150);
}

test('?ekran=alet-katalog: Alet sekmesinde üç yükseltme + hediye paketi; altın kalem alınınca sikke düşer, kart "Takılı ✓"', async ({ page }) => {
  const hatalar = hataTopla(page);
  await katalogAc(page);
  let k = await s(page, 'katalog');
  expect(k.kategori).toBe('ALET');
  expect(k.sekmeler.map((x) => x.ad).at(-1)).toBe('Alet');
  expect(k.kartlar.map((c) => [c.id, c.fiyat, c.hal])).toEqual([['altin-kalem', 64, 'alinabilir'], ['buyuk-sunger', 32, 'alinabilir'], ['ipek-bez', 64, 'alinabilir'], ['hediye-paketi', 128, 'alinabilir']]);
  await tikla(page, k.kartlar[0].dugme);
  const d = await page.evaluate(() => window.__oyun.registry.get('durum').dukkan);
  expect(d.sikke).toBe(136);
  expect(d.yukseltmeler).toEqual(['altin-kalem']);
  k = await s(page, 'katalog');
  expect(k.acik).toBe(true);
  expect(k.kategori).toBe('ALET');
  expect(k.kartlar[0]).toMatchObject({ hal: 'alindi', dugmeYazisi: 'Takılı ✓' });
  expect(await s(page, 'ileti')).toBe('Altın rün kalemi takıldı');
  expect(hatalar).toEqual([]);
});

test('Alet sekmesinden Bitki sekmesine dönünce süs kartları geri gelir', async ({ page }) => {
  const hatalar = hataTopla(page);
  await katalogAc(page);
  await tikla(page, (await s(page, 'katalog')).sekmeler[0].kutu);
  const k = await s(page, 'katalog');
  expect(k.kategori).toBe('A');
  expect(k.kartlar.length).toBe(4);
  expect(k.kartlar[0].id).not.toBe('altin-kalem');
  expect(hatalar).toEqual([]);
});

test('yetmezse düğme sönük, ileti kaç sikke lazım olduğunu söyler', async ({ page }) => {
  const hatalar = hataTopla(page);
  await katalogAc(page);
  await page.evaluate(() => {
    const d = window.__oyun.registry.get('durum');
    window.__oyun.registry.set('durum', { ...d, dukkan: { ...d.dukkan, sikke: 40 } });
    window.__oyun.scene.getScene('Tezgah').scene.restart({ katalogAcik: true, katalogKategori: 'ALET' });
  });
  await page.waitForFunction(() => window.__oyun.scene.getScene('Tezgah')?.katalog?.acik);
  await page.waitForTimeout(100);
  const k = await s(page, 'katalog');
  expect(k.kartlar.map((c) => c.hal)).toEqual(['pahali', 'alinabilir', 'pahali', 'pahali']);
  await tikla(page, k.kartlar[0].dugme);
  expect(await s(page, 'ileti')).toBe('Altın rün kalemi için 24 sikke daha lazım');
  expect((await page.evaluate(() => window.__oyun.registry.get('durum').dukkan.sikke))).toBe(40);
  expect(hatalar).toEqual([]);
});

test('?ekran=altin-kalem: Rün ekranında altın kalem yazısı; kalem altın renkte', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=altin-kalem');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Run')?.sys.isActive() && window.__oyun.scene.getScene('Run').aletYazisi);
  const r = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Run');
    return { yazi: s.aletYazisi.text, yaricap: s.kalemAyari.kalemYaricap, doku: s.cizim.kalemResmi.texture.key };
  });
  expect(r).toEqual({ yazi: '★ Altın rün kalemi: basılı tut, parlayan noktadan başla', yaricap: 30, doku: 'run-kalem-altin' });
  expect(hatalar).toEqual([]);
});

test('?ekran=run: yükseltme yokken sıradan kalem', async ({ page }) => {
  await oyunuAc(page, '/?ekran=run');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Run')?.sys.isActive() && window.__oyun.scene.getScene('Run').aletYazisi);
  const r = await page.evaluate(() => { const s = window.__oyun.scene.getScene('Run'); return [s.aletYazisi.text, s.kalemAyari.kalemYaricap]; });
  expect(r).toEqual(['Rün kalemi: basılı tut, parlayan noktadan başla', 22]);
});

test('?ekran=buyuk-sunger: Sil ekranında sünger 1,5 kat, yazıda büyük sünger', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=buyuk-sunger');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Sil')?.sys.isActive() && window.__oyun.scene.getScene('Sil').aletYazisi);
  const r = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Sil');
    return { yazi: s.aletYazisi.text.startsWith('★ Büyük sünger · '), ayar: [s.sungerAyari.yaricap, s.sungerAyari.ovma], olcek: s.cizim.el.scaleX, kutu: s.sungerKutusu.w };
  });
  expect(r).toEqual({ yazi: true, ayar: [42, 100], olcek: 6, kutu: (24 + 4) * 4 });
  expect(hatalar).toEqual([]);
});

test('?ekran=ipek-bez: Parlat ekranında ipek bez yazısı ve açık renk bez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await oyunuAc(page, '/?ekran=ipek-bez');
  await page.waitForFunction(() => window.__oyun.scene.getScene('Parlat')?.sys.isActive() && window.__oyun.scene.getScene('Parlat').aletYazisi);
  const r = await page.evaluate(() => {
    const s = window.__oyun.scene.getScene('Parlat');
    return { yazi: s.aletYazisi.text, artis: s.bezAyari.surtunmeArtis, ipek: s.textures.exists('parlat-bez-ipek') };
  });
  expect(r).toEqual({ yazi: 'Kavanoz: tıkla, serp · ★ İpek bez: basılı tut, ov', artis: 0.0015, ipek: true });
  expect(hatalar).toEqual([]);
});
