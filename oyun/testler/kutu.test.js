// Süs kutusu (Sueda 2026-12-08: "kaldırıp kutuya koyabilmek"): alınmış süs dükkândan kaldırılıp kutuda saklanır,
// istenince kutudan çıkıp ilk boş yere konur. Kutudaki süs alınmış sayılır (Katalog'da "Dükkânda ✓" kalır).
import { test, expect } from 'vitest';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, kutuyaKaldir, kutudanCikar, kutudakiler } from '../src/tezgah/dukkan.js';
import { susBul, satilirMi } from '../src/veri/susler.js';

const dukkanli = (susler, yerlesim) => baslangicDurumu({ ...yeniDukkan(), sikke: 0, susler, yerlesim });

test('kutuya kaldırınca yerleşimden çıkar, süs alınmış kalır; kutudakiler listesi', () => {
  const d = dukkanli(['kaktus', 'tek-mum'], { kaktus: { x: 212, y: 106 }, 'tek-mum': { x: 228, y: 106 } });
  const k = kutuyaKaldir(d, 'kaktus');
  expect(k.dukkan.yerlesim).toEqual({ 'tek-mum': { x: 228, y: 106 } });
  expect(k.dukkan.susler).toEqual(['kaktus', 'tek-mum']);
  expect(kutudakiler(k.dukkan)).toEqual(['kaktus']);
  expect(susDurumu(k, 'kaktus')).toBe('alindi');
  expect(d.dukkan.yerlesim.kaktus).toEqual({ x: 212, y: 106 }); // eski durum değişmez
});

test('raf kutuya kalkınca üstündekiler de kutuya girer', () => {
  const d = dukkanli(['duvar-rafi', 'kaktus', 'tek-mum'], { 'duvar-rafi': { x: 70, y: 60 }, kaktus: { x: 75, y: 48 }, 'tek-mum': { x: 212, y: 106 } });
  const k = kutuyaKaldir(d, 'duvar-rafi');
  expect(kutudakiler(k.dukkan).sort()).toEqual(['duvar-rafi', 'kaktus']);
  expect(Object.keys(k.dukkan.yerlesim)).toEqual(['tek-mum']);
});

test('kutudan çıkan süs ilk boş yere konur', () => {
  const d = kutuyaKaldir(dukkanli(['kaktus'], { kaktus: { x: 240, y: 106 } }), 'kaktus');
  const { durum, ileti } = kutudanCikar(d, 'kaktus');
  expect(ileti).toBe(null);
  expect(durum.dukkan.yerlesim.kaktus).toBeTruthy();
  expect(kutudakiler(durum.dukkan)).toEqual([]);
});

test('yer yoksa satın alınan süs kutuya girer (sikke düşer), ileti Düzenle\'ye yönlendirir; kutudan çıkarken de yer yoksa kutuda kalır', () => {
  let d = baslangicDurumu({ ...yeniDukkan(), sikke: 99999 });
  let son = null;
  for (const s of [...new Set(['kaktus', 'mantar_isik', 'havan_lavanta'])].concat(
    ['kafe_fincan', 'kafe_kis_kupasi', 'kafe_cilekli_sut', 'kafe_donut', 'kafe_kruvasan', 'kafe_cupcake', 'kafe_pasta_dilimi', 'kafe_kurabiye', 'lastik-ordek', 'buyucu-ordek', 'tek-mum', 'mum-uclusu', 'kar-mumu', 'kafatasi', 'parsomen'])) {
    const sikke = d.dukkan.sikke;
    const r = satinAl(d, s);
    d = r.durum;
    if (r.ileti) { son = { id: s, ileti: r.ileti, sikke }; break; }
  }
  expect(son).not.toBe(null);
  expect(son.ileti).toBe(`${susBul(son.id).ad} kutuya kondu: dükkânda yer yok, Düzenle'de yer aç`);
  expect(d.dukkan.susler).toContain(son.id);
  expect(d.dukkan.sikke).toBe(son.sikke - susBul(son.id).fiyat);
  expect(kutudakiler(d.dukkan)).toEqual([son.id]);
  const c = kutudanCikar(d, son.id);
  expect(c.durum).toBe(d);
  expect(c.ileti).toBe(`${susBul(son.id).ad} için dükkânda yer yok`);
});

test('kutuda olmayan süs kutudan çıkarılamaz (durum aynı)', () => {
  const d = dukkanli(['kaktus'], { kaktus: { x: 240, y: 106 } });
  expect(kutudanCikar(d, 'kaktus').durum).toBe(d);
  expect(satilirMi(susBul('kaktus'))).toBe(true);
});
