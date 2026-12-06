import { test, expect } from 'vitest';
import { GORUS, DUNYA, BAKIS_Y, GECIS_MS, tusBakisi, ekranda } from '../src/tezgah/bakis.js';
import { baslangicDurumu, penceredenAl, raftanSec, teslimEt, hazirla, tezgahIletisi, musteriIletisi, bakisaGec } from '../src/tezgah/dukkan.js';
import { gelenGuncelle, yeniOyunDurumu } from '../src/durum/oyunDurumu.js';

const ikiRafta = () => penceredenAl(penceredenAl(baslangicDurumu()));
const tepside = () => raftanSec(ikiRafta(), 'kristal-kure').durum;

test('ölçüler: görüş alanı 1320×520, dünya iki görüş boyu, geçiş 400 ms', () => {
  expect(GORUS).toEqual({ x: 0, y: 72, w: 1320, h: 520 });
  expect(DUNYA).toEqual({ w: 1320, h: 1040 });
  expect(BAKIS_Y).toEqual({ pencere: 0, tezgah: 520 });
  expect(GECIS_MS).toBe(400);
});

test('tuşlar: yukarı/W pencereye, aşağı/S tezgâha, diğerleri hiçbir şey', () => {
  for (const t of ['ArrowUp', 'w', 'W']) expect(tusBakisi(t)).toBe('pencere');
  for (const t of ['ArrowDown', 's', 'S']) expect(tusBakisi(t)).toBe('tezgah');
  expect(tusBakisi('a')).toBe(null);
});

test('ekranda: dünya kutusu kameranın kaymasına göre ekrana çevrilir', () => {
  const k = { x: 10, y: 600, w: 20, h: 30 };
  expect(ekranda(k, 520)).toEqual({ x: 10, y: 152, w: 20, h: 30 });
  expect(ekranda(k, 0)).toEqual({ x: 10, y: 672, w: 20, h: 30 });
});

test('oyun pencere görünümünde başlar; yeni durumun varsayılanı da pencere', () => {
  expect(baslangicDurumu().bakis).toBe('pencere');
  expect(yeniOyunDurumu(null).bakis).toBe('pencere');
  expect(bakisaGec(baslangicDurumu(), 'tezgah').bakis).toBe('tezgah');
});

test('raftan seçince bakış tezgâha iner; kilitli seçimde değişmez', () => {
  expect(tepside().bakis).toBe('tezgah');
  const basli = gelenGuncelle(bakisaGec(tepside(), 'pencere'), { basladi: true });
  const { durum } = raftanSec(penceredenAl(basli), 'koruyucu-tilsim');
  expect(durum.bakis).toBe('pencere');
});

test('iş bitince (hazır) tezgâh, teslimden sonra pencere', () => {
  const h = hazirla(bakisaGec(tepside(), 'pencere'));
  expect(h.bakis).toBe('tezgah');
  expect(teslimEt(h).bakis).toBe('pencere');
});

test('iletiler bakışa göre', () => {
  const t = tepside();
  expect(tezgahIletisi(t)).toBe('Kristal küre gelen tepsisinde: cam ve kristal köşesine tıkla');
  expect(tezgahIletisi(bakisaGec(t, 'pencere'))).toBe('Kristal küre gelen tepsisinde: tezgâha bak, cam ve kristal köşesine tıkla');
  const h = hazirla(t);
  expect(tezgahIletisi(h)).toBe('Kristal küre hazır: tepsiden al, müşteriye ver');
  expect(tezgahIletisi(bakisaGec(h, 'pencere'))).toBe('Kristal küre hazır: tezgâha bak, tepsiden al');
  expect(tezgahIletisi(h, true)).toBe('Kristal küre elinde: yukarı bak, müşteriye ver');
  expect(tezgahIletisi(bakisaGec(h, 'pencere'), true)).toBe('Kristal küre elinde: müşteriye tıkla, ver');
  expect(tezgahIletisi(bakisaGec(ikiRafta(), 'tezgah'))).toBe('Tepsi boş: yukarı bak, raftan bir eşya seç');
  expect(tezgahIletisi(baslangicDurumu())).toBe('Müşteri pencerede bekliyor: uzattığı eşyaya tıkla, eşya rafa konur');
  expect(musteriIletisi(h)).toBe('Önce hazır tepsisindeki Kristal küre’yi al: tezgâha bak');
});
