// Yan duvarlara süs (2026-12-10): arka odanın ve çatı katının yan duvarları da süslenir. Tasarım:
// docs/superpowers/specs/2026-12-10-yan-duvar-susleri-design.md
import { test, expect } from 'vitest';
import { ODA, CATI, ODA_ALANLARI, CATI_ALANLARI, YAN_DUVARLAR, odaAlanlari } from '../src/dekor/oda.js';
import { sanaldanDunyaya, dunyadanSanala, yanDuvarNoktasi, yanDuvarinda, egikBoya, susuYerindeBoya, ekranKoseleri, egikTestNoktasi } from '../src/dekor/yanDuvar.js';
import { baslangicDurumu, yeniDukkan } from '../src/tezgah/dukkan.js';
import { konumOner, yerlesebilirMi, bosYerBul, yerlesikKutular } from '../src/dekor/yerlesimKurallari.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';
import { dukkanAlanlari } from '../src/tezgah/dukkan.js';
import { susBul } from '../src/veri/susler.js';

const dukkan = (genisleme) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 0, genisleme }).dukkan;
const duvar = (ad) => YAN_DUVARLAR.find((d) => d.ad === ad);
const kesisir = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('dört yan duvar: oda sol/sağ, çatı sol/sağ; sanal dikdörtgenler hiçbir gerçek alanla ve birbiriyle kesişmez', () => {
  expect(YAN_DUVARLAR.map((d) => d.ad)).toEqual(['oda-sol', 'oda-sag', 'cati-sol', 'cati-sag']);
  const gercek = [...Object.values(ODA_ALANLARI).flat(), ...Object.values(CATI_ALANLARI).flat(), { x: 0, y: 0, w: 330, h: 260 }];
  for (const d of YAN_DUVARLAR) {
    for (const r of gercek) expect(kesisir(d.sanal, r), d.ad).toBe(false);
    for (const e of YAN_DUVARLAR) if (e !== d) expect(kesisir(d.sanal, e.sanal)).toBe(false);
    expect(d.sanal.w % 4).toBe(0);
  }
});

test('yan duvarlar alanlarda yalnız bölgeleri açıkken: oda açık › odanın iki yanı; çatı açık › dördü', () => {
  expect(odaAlanlari(dukkan(0))).toEqual({});
  const bir = odaAlanlari(dukkan(1)).duvar;
  expect(bir).toContainEqual(duvar('oda-sol').sanal);
  expect(bir).toContainEqual(duvar('oda-sag').sanal);
  expect(bir).not.toContainEqual(duvar('cati-sol').sanal);
  const iki = odaAlanlari(dukkan(2)).duvar;
  for (const d of YAN_DUVARLAR) expect(iki).toContainEqual(d.sanal);
});

test('izdüşüm gidip gelir; arka köşe arka duvarın köşesine, öbür uç ekranın kenarına düşer (bölgenin içinde)', () => {
  for (const d of YAN_DUVARLAR) {
    const b = d.bolge === 'oda' ? ODA : CATI;
    for (const [u, v] of [[d.sanal.x, d.sanal.y], [d.sanal.x + d.sanal.w, d.sanal.y + d.sanal.h], [d.sanal.x + 13, d.sanal.y + 7]]) {
      const p = sanaldanDunyaya(d, u, v);
      expect(p.x, d.ad).toBeGreaterThanOrEqual(b.x - 0.01);
      expect(p.x, d.ad).toBeLessThanOrEqual(b.x + b.w + 0.01);
      expect(p.y, d.ad).toBeGreaterThanOrEqual(b.y - 0.01);
      expect(p.y, d.ad).toBeLessThanOrEqual(b.y + b.h + 0.01);
      const g = dunyadanSanala(d, p.x, p.y);
      expect(g.x).toBeCloseTo(u, 6);
      expect(g.y).toBeCloseTo(v, 6);
    }
    const kose = sanaldanDunyaya(d, d.taraf === 'sol' ? d.sanal.x + d.sanal.w : d.sanal.x, d.sanal.y);
    expect(kose.x).toBeCloseTo(d.kose, 6);
    expect(kose.y).toBeCloseTo(d.sanal.y, 6); // köşede ölçek 1: arka duvarla aynı boy
  }
});

test('perspektif: bize yakın uç arka köşeden büyük görünür; sanal x ekranda soldan sağa artar (ayna yok)', () => {
  for (const d of YAN_DUVARLAR) {
    const { x, y, w, h } = d.sanal;
    const boy = (u) => sanaldanDunyaya(d, u, y + h).y - sanaldanDunyaya(d, u, y).y;
    const yakin = d.taraf === 'sol' ? x : x + w;
    const uzak = d.taraf === 'sol' ? x + w : x;
    expect(boy(yakin), d.ad).toBeGreaterThan(boy(uzak) * 1.2);
    expect(sanaldanDunyaya(d, x + w, y + 10).x).toBeGreaterThan(sanaldanDunyaya(d, x, y + 10).x);
  }
});

test('yanDuvarNoktasi: yan duvar şeridindeki dünya noktası sanala çevrilir; arka duvar ve kapalı bölge çevrilmez', () => {
  const ac = dukkan(1);
  const d = duvar('oda-sol');
  const p = sanaldanDunyaya(d, d.sanal.x + 20, d.sanal.y + 30);
  const n = yanDuvarNoktasi(ac, p.x, p.y);
  expect(n.x).toBeCloseTo(d.sanal.x + 20, 6);
  expect(n.duvar).toBe('oda-sol');
  expect(yanDuvarNoktasi(ac, ODA.x + 165, 40)).toBeNull(); // arka duvarın ortası
  expect(yanDuvarNoktasi(dukkan(0), p.x, p.y)).toBeNull(); // oda kapalı
  const c = duvar('cati-sag');
  const q = sanaldanDunyaya(c, c.sanal.x + 5, c.sanal.y + 5);
  expect(yanDuvarNoktasi(ac, q.x, q.y)).toBeNull(); // çatı kapalı
  expect(yanDuvarNoktasi(dukkan(2), q.x, q.y).duvar).toBe('cati-sag');
  expect(yanDuvarNoktasi(ac, 100, 40)).toBeNull(); // pencere görünümü
});

test('yanDuvarinda: kutu hangi yan duvarın sanal dikdörtgeninde (yoksa null)', () => {
  const d = duvar('cati-sol');
  expect(yanDuvarinda({ x: d.sanal.x + 4, y: d.sanal.y + 2, w: 16, h: 24 }).ad).toBe('cati-sol');
  expect(yanDuvarinda({ x: 70, y: 10, w: 16, h: 24 })).toBeNull();
});

test('yerleşim kuralları yan duvarda aynen işler: duvar süsü konur, zemin süsü konmaz, üst üste binmez', () => {
  const ek = odaAlanlari(dukkan(1));
  const d = duvar('oda-sag');
  const tablo = { w: 16, h: 24, yer: ['duvar'] };
  const k = konumOner(tablo, d.sanal.x + 9, d.sanal.y + 21, ek);
  expect(k).toEqual({ x: d.sanal.x + 8, y: d.sanal.y + 20 });
  expect(yerlesebilirMi(tablo, k, { ekAlanlar: ek }).tamam).toBe(true);
  expect(yerlesebilirMi(tablo, { x: k.x + 4, y: k.y }, { ekAlanlar: ek, digerleri: [{ id: 'a', ...k, w: 16, h: 24 }] }).neden).toBe('Başka bir süsün üstüne gelir');
  expect(yerlesebilirMi({ w: 16, h: 16, yer: ['zemin'] }, k, { ekAlanlar: ek }).tamam).toBe(false);
});

test('boş yer: arka duvarlar dolunca duvar süsü yan duvara konur', () => {
  const ek = odaAlanlari(dukkan(1));
  const dev = { w: 36, h: 60, yer: ['duvar'] };
  // pencere duvarının iki sütunu ve odanın arka duvarı dolu (koca engeller)
  const digerleri = [...ek.duvar.filter((r) => !yanDuvarinda(r)), { x: 70, y: 10, w: 48, h: 100 }, { x: 212, y: 10, w: 48, h: 100 }].map((r, i) => ({ id: `d${i}`, ...r }));
  const yer = bosYerBul(dev, { digerleri, ekAlanlar: ek });
  expect(yanDuvarinda({ ...yer, w: 36, h: 60 })?.ad).toBe('oda-sol');
});

test('egikBoya: süs kendi pikselleriyle, ekran sanat pikseline oturmuş boyanır; hepsi yan duvar şeridinde', () => {
  const d = duvar('oda-sol');
  const kutu = { x: d.sanal.x + 8, y: d.sanal.y + 12, w: 4, h: 4 };
  const boyali = [];
  egikBoya(d, kutu, (i, j) => (i === 0 && j === 0 ? 0xff0000 : 0x00ff00), (renk, x, y) => boyali.push({ renk, x, y }));
  expect(boyali.length).toBeGreaterThan(8);
  for (const p of boyali) {
    expect(Number.isInteger(p.x) && Number.isInteger(p.y)).toBe(true);
    expect(p.x).toBeGreaterThanOrEqual(ODA.x);
    expect(p.x).toBeLessThan(d.kose);
  }
  expect(boyali.some((p) => p.renk === 0xff0000)).toBe(true);
  // kırmızı (sol üst) piksel, yeşillerin solunda ve üstünde
  const kirmizi = boyali.filter((p) => p.renk === 0xff0000);
  expect(Math.min(...kirmizi.map((p) => p.x))).toBe(Math.min(...boyali.map((p) => p.x)));
  expect(Math.min(...kirmizi.map((p) => p.y))).toBe(Math.min(...boyali.map((p) => p.y)));
});

test('susuYerindeBoya: arka duvardaki süs düz (kaydırılmış), yan duvardaki eğik boyanır; test noktası test pikselini gösterir', () => {
  const c = { w: 4, h: 4, test: [3, 3], ciz: (px) => { px(1, 0, 0, 4, 2); px(2, 0, 2, 2, 2); px(3, 2, 2, 2, 2); } };
  const duz = [];
  susuYerindeBoya(c, { x: 70, y: 10 }, (...a) => duz.push(a));
  expect(duz).toEqual([[1, 70, 10, 4, 2], [2, 70, 12, 2, 2], [3, 72, 12, 2, 2]]);
  const d = duvar('oda-sag');
  const yer = { x: d.sanal.x + 20, y: d.sanal.y + 20 };
  const egik = [];
  susuYerindeBoya(c, yer, (renk, x, y, w, h) => egik.push({ renk, x, y, w, h }));
  expect(egik.length).toBeGreaterThan(0);
  expect(egik.every((p) => p.w === 1 && p.h === 1 && p.x >= d.kose)).toBe(true);
  const t = egikTestNoktasi(c, yer); // test pikseli sıkışıp çizilmese de aynı renkte çizilen bir pikseli gösterir
  expect(egik.find((p) => p.x === Math.floor(t.x) && p.y === Math.floor(t.y))?.renk).toBe(3);
});

test('ekranKoseleri: düz kutuda dikdörtgen, yan duvarda dört köşe izdüşümü (yamuk: bize yakın kenar uzun)', () => {
  expect(ekranKoseleri({ x: 70, y: 10, w: 16, h: 24 })).toEqual([{ x: 70, y: 10 }, { x: 86, y: 10 }, { x: 86, y: 34 }, { x: 70, y: 34 }]);
  const d = duvar('oda-sol');
  const [a, b, c, e] = ekranKoseleri({ x: d.sanal.x, y: d.sanal.y + 10, w: 24, h: 32 });
  expect(e.y - a.y).toBeGreaterThan(c.y - b.y); // sol (yakın) kenar uzun
});

test('?ekran=yan-duvar: oda ve çatı açık, dört yan duvarın her birinde süs, raf üstünde kuzgun; hepsi kurala uygun, bakış odada', () => {
  const d = hazirDurum('yan-duvar');
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.genisleme).toBe(2);
  const olcu = (id) => { const b = susBul(id); return { w: b.w, h: b.h, ...(b.yuzeyAcar ? { yuzeyAcar: b.yuzeyAcar } : {}) }; };
  const kutular = yerlesikKutular(d.dukkan, olcu);
  const yanda = new Set(kutular.map((k) => yanDuvarinda(k)?.ad).filter(Boolean));
  expect([...yanda].sort()).toEqual(['cati-sag', 'cati-sol', 'oda-sag', 'oda-sol']);
  for (const k of kutular) {
    const digerleri = kutular.filter((o) => o.id !== k.id);
    expect(yerlesebilirMi(susBul(k.id), k, { digerleri, ekAlanlar: dukkanAlanlari(d.dukkan, digerleri) }).tamam, k.id).toBe(true);
  }
  expect(d.dukkan.sikke).toBeGreaterThanOrEqual(64);
});

test('egikTestNoktasi: sıkışıp çizilmeyen test pikselinde aynı renkli çizilen pikseli seçer', () => {
  const d = duvar('oda-sol');
  const c = { w: 8, h: 2, test: [7, 0], ciz: (px) => { px(5, 0, 0, 8, 2); } };
  const yer = { x: d.sanal.x + 30, y: d.sanal.y + 10 };
  const egik = [];
  susuYerindeBoya(c, yer, (renk, x, y) => egik.push({ renk, x, y }));
  const t = egikTestNoktasi(c, yer);
  expect(egik.find((p) => p.x === Math.floor(t.x) && p.y === Math.floor(t.y))?.renk).toBe(5);
});
