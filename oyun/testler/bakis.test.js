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

// --- Fareyle etrafa bakma (Sueda, 2026-12-06; tasarım A: kenara yakınken hafif kayma) ---
import { BAKMA, bakmaHedefi, yaklas } from '../src/tezgah/bakis.js';

test('bakma ölçüleri: en fazla 64 px, orta yarı ölü bölge, kenardaki 20 px tam bakış, 120 ms yumuşaklık', () => {
  expect(BAKMA).toEqual({ en: 64, olu: 0.5, kenar: 20, sure: 120 });
});

test('bakmaHedefi: fare ortadaki yarıda iken kamera kaymaz', () => {
  for (const x of [340, 500, 660, 800, 980]) expect(bakmaHedefi(x, 1320)).toBe(0);
});

test('bakmaHedefi: sol kenar sola (-64), sağ kenar sağa (+64), arada yumuşak ve tek yönlü artar', () => {
  expect(bakmaHedefi(0, 1320)).toBe(-64);
  expect(bakmaHedefi(20, 1320)).toBe(-64); // en kenara tam denk getirmek gerekmesin
  expect(bakmaHedefi(1300, 1320)).toBe(64);
  expect(bakmaHedefi(1320, 1320)).toBe(64);
  const sol = [300, 200, 100, 0].map((x) => bakmaHedefi(x, 1320));
  for (let i = 1; i < sol.length; i++) expect(sol[i]).toBeLessThan(sol[i - 1]);
  expect(bakmaHedefi(180, 1320)).toBeCloseTo(-32, 5); // dış bölgenin tam ortası: yarısı
  expect(bakmaHedefi(1140, 1320)).toBeCloseTo(32, 5);
});

test('bakmaHedefi: ekran dışı değerler sınırda kalır; fare yoksa (null) 0', () => {
  expect(bakmaHedefi(-50, 1320)).toBe(-64);
  expect(bakmaHedefi(5000, 1320)).toBe(64);
  expect(bakmaHedefi(null, 1320)).toBe(0);
});

test('yaklas: hedefe sıçramaz, zamanla yaklaşır, hedefi aşmaz', () => {
  const bir = yaklas(0, 64, 16);
  expect(bir).toBeGreaterThan(0);
  expect(bir).toBeLessThan(16);
  expect(yaklas(0, 64, 120)).toBeCloseTo(64 * (1 - Math.exp(-1)), 5);
  expect(yaklas(0, 64, 5000)).toBeCloseTo(64, 3);
  expect(yaklas(64, 0, 16)).toBeLessThan(64);
  expect(yaklas(10, 10, 16)).toBe(10);
});

test('yaklas: hedefe 0,5 px kalınca tam hedefe oturur (kamera titremesin)', () => {
  expect(yaklas(63.7, 64, 16)).toBe(64);
});

test('ekranda: kamera yana kaymışken kutu ters yöne kayar', () => {
  const k = { x: 100, y: 600, w: 20, h: 30 };
  expect(ekranda(k, 520, -64)).toEqual({ x: 164, y: 152, w: 20, h: 30 });
  expect(ekranda(k, 520, 64)).toEqual({ x: 36, y: 152, w: 20, h: 30 });
});

// --- Fare tekerleğiyle bakış (Sueda, 2026-12-06): düğmelere ve ↑↓/W S'ye ek ---
import { tekerBakisi } from '../src/tezgah/bakis.js';

test('tekerBakisi: aşağı çevirmek (deltaY > 0) tezgâha, yukarı (deltaY < 0) pencereye; 0 hiçbir şey', () => {
  expect(tekerBakisi(100)).toBe('tezgah');
  expect(tekerBakisi(3)).toBe('tezgah'); // dokunmatik yüzeyin küçük adımları da sayılır
  expect(tekerBakisi(-100)).toBe('pencere');
  expect(tekerBakisi(0)).toBe(null);
});

// Arka oda (Oturum 24): üçüncü bakış, yana dönülür
import { BAKIS, BAKMA, odaDugmesiHedefi, bakisDugmesiHedefi, odaDugmesiYazisi, bakisDugmesiYazisi } from '../src/tezgah/bakis.js';
import { ODA } from '../src/dekor/oda.js';

test('arka oda bakışı: pencere görünümünün yanında, fareyle bakma payının ötesinde', () => {
  expect(BAKIS).toEqual({ pencere: { x: 0, y: 0 }, tezgah: { x: 0, y: 520 }, oda: { x: 1600, y: 0 }, cati: { x: 1600, y: -520 } });
  expect(BAKIS.oda.x).toBe(ODA.x * 4);
  expect(BAKIS.oda.x).toBeGreaterThan(GORUS.w + BAKMA.en);
});

test('düğmeler: üstteki oda düğmesi oda ↔ pencere; alttaki bakış düğmesi odadan tezgâha iner', () => {
  expect(odaDugmesiHedefi('pencere')).toBe('oda');
  expect(odaDugmesiHedefi('tezgah')).toBe('oda');
  expect(odaDugmesiHedefi('oda')).toBe('pencere');
  expect(odaDugmesiYazisi('pencere')).toBe('Arka oda ↻');
  expect(odaDugmesiYazisi('oda')).toBe('Pencere ↻');
  expect(bakisDugmesiHedefi('pencere')).toBe('tezgah');
  expect(bakisDugmesiHedefi('tezgah')).toBe('pencere');
  expect(bakisDugmesiHedefi('oda')).toBe('tezgah');
  expect(bakisDugmesiYazisi('pencere')).toBe('Tezgâha bak ▼');
  expect(bakisDugmesiYazisi('tezgah')).toBe('Pencereye bak ▲');
  expect(bakisDugmesiYazisi('oda')).toBe('Tezgâha bak ▼');
});

// Çatı katı (genişletme 2): odanın üstünde; odadan yukarı bakınca çıkılır.
import { catiDugmesiHedefi, catiDugmesiYazisi } from '../src/tezgah/bakis.js';
import { CATI } from '../src/dekor/oda.js';

test('çatı bakışı odanın tam üstünde', () => {
  expect(BAKIS.cati).toEqual({ x: CATI.x * 4, y: CATI.y * 4 });
});

test('tuşlar ve tekerlek bağlama göre: odada ↑ çatı açıksa çatıya; çatıda ↓ odaya, ↑ hiçbir şey', () => {
  expect(tusBakisi('ArrowUp', 'oda', false)).toBe('pencere');
  expect(tusBakisi('ArrowUp', 'oda', true)).toBe('cati');
  expect(tusBakisi('w', 'cati', true)).toBe(null);
  expect(tusBakisi('ArrowDown', 'cati', true)).toBe('oda');
  expect(tusBakisi('ArrowDown', 'oda', true)).toBe('tezgah');
  expect(tusBakisi('ArrowUp', 'tezgah', true)).toBe('pencere');
  expect(tekerBakisi(-100, 'oda', true)).toBe('cati');
  expect(tekerBakisi(100, 'cati', true)).toBe('oda');
  expect(tekerBakisi(-100, 'cati', true)).toBe(null);
});

test('üst çubuk: çatıdayken oda düğmesi pencereye döner; çatı düğmesi çatı ile oda arasında gider', () => {
  expect(odaDugmesiHedefi('cati')).toBe('pencere');
  expect(odaDugmesiYazisi('cati')).toBe('Pencere ↻');
  expect(catiDugmesiHedefi('oda')).toBe('cati');
  expect(catiDugmesiYazisi('oda')).toBe('Çatı katı ▲');
  expect(catiDugmesiHedefi('cati')).toBe('oda');
  expect(catiDugmesiYazisi('cati')).toBe('Arka oda ▼');
});
