// Mini oyun 7: İksir karıştır (2026-12-09). Tarif görünür, kapanır; şişelere sırayla tıkla; 3 tur; ödül bir kez.
import { test, expect } from './temel.js';
import { oyunuAc, oyunNoktasi, sahneyeGec } from './yardimci.js';

function hataTopla(page) {
  const h = [];
  page.on('pageerror', (e) => h.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') h.push(m.text()); });
  return h;
}
const s = (page, f, a) => page.evaluate(f, a);
const RENKLER = ['kirmizi', 'mavi', 'yesil', 'sari', 'mor'];
const bilgi = (page) => s(page, () => { const x = window.__oyun.scene.getScene('IksirKaristir'); return { o: x.oyun, tur: x.turYazisi.text, iksir: x.basariYazisi.text, ileti: x.iletiYazisi.text, odul: x.odulSayisi.text, sikke: window.__oyun.registry.get('durum').dukkan.sikke, soru: x.damlaYazilari.length }; });
async function tikla(page, k) {
  const p = await oyunNoktasi(page, { x: k.x + k.w / 2, y: k.y + k.h / 2 });
  await page.mouse.click(p.x, p.y);
  await page.waitForTimeout(60);
}
const dugme = async (page, ad) => tikla(page, await s(page, (a) => window.__oyun.scene.getScene('IksirKaristir').dugmeler[a].kutu, ad));
const sise = async (page, renk) => tikla(page, await s(page, (i) => window.__oyun.scene.getScene('IksirKaristir').siseKutusu(i), RENKLER.indexOf(renk)));
async function ac(page) {
  await oyunuAc(page, '/?ekran=iksir-karistir');
  await page.waitForFunction(() => window.__oyun.scene.getScene('IksirKaristir')?.sys.isActive() && window.__oyun.scene.getScene('IksirKaristir').iletiYazisi);
}

test('açılış: tarif görünür, kendiliğinden kapanır; şişeye erken tıklamak dökmez; konsol temiz', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  let r = await bilgi(page);
  expect([r.o.hal, r.o.tarif.length, r.tur, r.ileti, r.soru]).toEqual(['goster', 3, '1 / 3', 'Tarifi ezberle…', 0]);
  await sise(page, 'mavi');
  expect((await bilgi(page)).o.dokulen).toEqual([]);
  await page.waitForFunction(() => window.__oyun.scene.getScene('IksirKaristir').oyun.hal === 'dok', null, { timeout: 4000 });
  r = await bilgi(page);
  expect(r.soru).toBe(3);
  expect(r.ileti).toBe('Sırayla dök (0 / 3)');
  expect(hatalar).toEqual([]);
});

test('Ezberledim, doğru sıra: iksir oldu; yanlış damla: pıf; 2 iksir kazandı +12 bir kez', async ({ page }) => {
  const hatalar = hataTopla(page);
  await ac(page);
  for (const basarili of [true, false, true]) {
    await dugme(page, 'ileri'); // Ezberledim ›
    const { o } = await bilgi(page);
    expect(o.hal).toBe('dok');
    if (basarili) for (const r of o.tarif) await sise(page, r);
    else await sise(page, RENKLER.find((r) => r !== o.tarif[0]));
    const r = await bilgi(page);
    expect(r.o.hal).toBe('sonuc');
    if (r.tur !== '3 / 3') {
      expect(r.ileti).toBe(basarili ? 'İksir oldu!' : 'Pıf! Yanlış damla');
      await dugme(page, 'ileri'); // Sonraki tur ›
      expect((await bilgi(page)).o.hal).toBe('goster');
    }
  }
  const r = await bilgi(page);
  expect([r.iksir, r.odul, r.sikke, r.ileti]).toEqual(['2', '+12', 32, 'İksir oldu! · Kazandın! Üç iksir de oldu.']);
  await sise(page, 'mor');
  expect((await bilgi(page)).sikke).toBe(32);
  await dugme(page, 'don');
  await sahneyeGec(page, 'Tezgah');
  expect(hatalar).toEqual([]);
});
