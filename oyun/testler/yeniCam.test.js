// Cam grubu (listeden kalan 10 cam eşya): veri, gövde çizimi ve istasyon kancaları.
// Gövdeler küre gibi döner (aynı aletler); fark çizim (cizim → GOVDELER) ve kusurlardadır.
import { describe, test, expect } from 'vitest';
import { ESYALAR } from '../src/veri/yeniEsyalar/cam.js';
import { GOVDELER, LEKELER } from '../src/yeniEsyalar/camGovde.js';
import { CIZIMLER } from '../src/yeniEsyalar/camCiz.js';
import { ISIK_KAPLARI } from '../src/yeniEsyalar/camIsik.js';
import { ISIK_NOKTASI } from '../src/aletler/isik/isikCiz.js';
import { kureyiBoya, PALET } from '../src/aletler/incele/pikselSanat.js';
import { esyaSecenegi } from '../src/aletler/incele/kureCiz.js';
import { akisAdlari } from '../src/kalip/adimCubugu.js';
import { onarilacaklar, onarBittiMi } from '../src/aletler/onar/onarKurallari.js';
import { sonKontrolSatirlari, yeniParlat } from '../src/aletler/parlat/parlatKurallari.js';
import { hazirDurum } from '../src/durum/hazirDurumlar.js';
import { yeniOyunDurumu } from '../src/durum/oyunDurumu.js';
import { KRISTAL_KURE, IKSIR_SISESI } from '../src/veri/esyalar.js';

const bul = (id) => ESYALAR.find((e) => e.id === id);
const boya = (esya, aci = 0, durum = {}) => {
  const secenek = esyaSecenegi({ esya, ...durum });
  return { d: kureyiBoya(esya.kure.r / 4, aci, secenek), secenek };
};
/** Boyalı gövdede eşyaya özgü (eklenen) palet renklerinin sayısı. */
const ozelRenkSayisi = (d) => [...d].filter((v) => v >= PALET.length).length;

describe('cam grubu: her eşyanın ortak sözleşmesi', () => {
  test.each(ESYALAR.map((e) => [e.id, e]))('%s: cam köşesinde, gövdesi küre gibi, çizimi kayıtlı', (_, e) => {
    expect(e.kose).toBe('cam');
    for (const v of Object.values(e.kure)) expect(v % 4).toBe(0); // sanat pikseline hizalı
    expect(GOVDELER[e.cizim]).toBeTruthy();
    expect(typeof CIZIMLER[e.cizim]?.kucuk).toBe('function');
    expect(typeof CIZIMLER[e.cizim]?.teslim).toBe('function');
    // İş istasyonu başına bir kısayol
    const isler = e.akis.slice(1, -1).map((a) => a.sahne);
    expect(Object.values(e.kisayollar).sort()).toEqual([...isler].sort());
  });
  test.each(ESYALAR.map((e) => [e.id, e]))('%s: gövde eşyaya özgü renklerle boyanır', (_, e) => {
    const { d, secenek } = boya(e);
    expect(secenek.govde).toBe(GOVDELER[e.cizim]);
    expect(ozelRenkSayisi(d)).toBeGreaterThan(100);
  });
  test.each(ESYALAR.map((e) => [e.id, e]))('%s: Onar varsa önünde Sabitle var (kıskaçsız alev yanmaz)', (_, e) => {
    const s = e.akis.map((a) => a.sahne);
    if (s.includes('Onar')) expect(s[s.indexOf('Onar') - 1]).toBe('Sabitle');
  });
  test('kusur yerleri eşyalar arasında birbirinin kopyası değil', () => {
    const imzalar = ESYALAR.map((e) => JSON.stringify(e.kusurlar.map((k) => [k.boylam, k.enlem, k.r])));
    expect(new Set(imzalar).size).toBe(imzalar.length);
  });
  test('kristal küre ve iksir şişesi eski çizimini korur (govde yok)', () => {
    expect(esyaSecenegi({ esya: KRISTAL_KURE }).govde).toBeUndefined();
    expect(esyaSecenegi({ esya: IKSIR_SISESI, doldur: { seviye: 0.5 } })).toEqual({ sise: { seviye: 0.5 } });
  });
});

describe('İncele’siz akış: kusurlar baştan görünür', () => {
  test('İncele olan eşyada bulunanlar boş başlar', () => {
    expect(yeniOyunDurumu(KRISTAL_KURE).bulunanlar).toEqual([]);
  });
  test('İncele’siz akışta bütün kusurlar bulunmuş başlar', () => {
    const esya = { ...KRISTAL_KURE, akis: KRISTAL_KURE.akis.filter((a) => a.sahne !== 'Incele') };
    expect(yeniOyunDurumu(esya).bulunanlar).toEqual(KRISTAL_KURE.kusurlar.map((k) => k.id));
  });
});

describe('Parlat son kontrol satırları eşyaya göre', () => {
  test('varsayılan satırlar aynı kalır', () => {
    expect(sonKontrolSatirlari(yeniParlat())).toEqual([
      '✓ Çatlaklar kapandı (Onar)', '… Büyü sızıntısı mühürleniyor', '○ Berraklık %90 olunca biter', '✓ Kürede toz yok',
    ]);
  });
  test('eşyanın metni verilince onu yazar; önceki satır yoksa atlanır', () => {
    const metin = { onceki: null, muhurlu: '✓ Leke silindi', muhurleniyor: '… Leke siliniyor' };
    expect(sonKontrolSatirlari({ ...yeniParlat(), muhur: 1 }, metin)).toEqual(['✓ Leke silindi', '○ Berraklık %90 olunca biter', '✓ Kürede toz yok']);
  });
});

describe('Kristal parçaları', () => {
  const e = bul('kristal-parcalari');
  test('veri: söz, akış, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Kristal parçaları', cizim: 'kristal-parca', musteriSozu: '"Kristalim kırıldı, parçaları burada."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'kristal-incele': 'Incele', 'kristal-sabitle': 'Sabitle', 'kristal-onar': 'Onar' });
  });
  test('kusurlar: üç onarılır kırık; biri eksik parçalı (maşayla), biri arkada', () => {
    expect(onarilacaklar(e.kusurlar)).toHaveLength(3);
    expect(e.kusurlar.filter((k) => k.eksikParca)).toHaveLength(1);
    expect(e.kusurlar.some((k) => Math.abs(k.boylam) > 100)).toBe(true);
    for (const k of e.kusurlar) expect(k.kisaAd).toBeTruthy();
  });
  test('Onar kısayolu: kusurlar bulunmuş, kıskaç sıkılı, iş bitmemiş', () => {
    const d = hazirDurum('kristal-onar', e);
    expect(d.bulunanlar).toEqual(e.kusurlar.map((k) => k.id));
    expect(d.sabitle.sikildi).toBe(true);
    expect(onarBittiMi({ kusurlar: e.kusurlar, eriyenler: d.onar.eriyenler, kure: e.kure })).toBe(false);
  });
  test('gövde yüzlü (faset): dönünce desen de döner', () => {
    const a = boya(e, 0).d;
    const b = boya(e, 40).d;
    expect([...a].some((v, i) => v !== b[i])).toBe(true);
  });
});

describe('Büyülü değerli taş', () => {
  const e = bul('degerli-tas');
  test('veri: söz, akış İncele › Parlat, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Büyülü değerli taş', cizim: 'deger-tas', musteriSozu: '"Işığı söndü."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'İncele', 'Parlat', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'tas-incele': 'Incele', 'tas-parlat': 'Parlat' });
  });
  test('kusur: yüzeyde çizikler; Parlat’ta tozla silinir (mühür), Onar’lık kırık yok', () => {
    expect(onarilacaklar(e.kusurlar)).toEqual([]);
    const c = e.kusurlar.find((k) => k.leke === 'cizik');
    expect(c).toMatchObject({ renk: 'sizinti' });
    expect(LEKELER.cizik).toBeTypeOf('function');
  });
  test('Parlat paneli taşın sözleriyle', () => {
    expect(sonKontrolSatirlari(yeniParlat(), e.parlatMetni)).toEqual([
      '✓ Çizikler bulundu (İncele)', '… Çizikler siliniyor', '○ Berraklık %90 olunca biter', '✓ Kürede toz yok',
    ]);
  });
  test('çizik lekesi tuvale çizilir, silindikçe (mühür) seyrelir', () => {
    const say = (muhur) => {
      let n = 0;
      const ctx = { fillRect: () => { n += 1; } };
      LEKELER.cizik(ctx, { ...e.kusurlar[0], muhur }, 0, e.kure, (p) => ({ x: Math.floor(p.x / 4), y: Math.floor(p.y / 4) }));
      return n;
    };
    expect(say(0)).toBeGreaterThan(20);
    expect(say(0.75)).toBeLessThan(say(0) / 2);
  });
});

describe('Ejderha yumurtası', () => {
  const e = bul('ejderha-yumurtasi');
  test('veri: söz, akış İncele › Sabitle › Onar, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Ejderha yumurtası', cizim: 'ejder-yumurta', musteriSozu: '"Kabuğunda çatlak var, üşüyor."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'yumurta-incele': 'Incele', 'yumurta-sabitle': 'Sabitle', 'yumurta-onar': 'Onar' });
  });
  test('kusurlar: kabukta iki çatlak (biri uzun, sıkınca büyür); eksik parça yok', () => {
    expect(onarilacaklar(e.kusurlar)).toHaveLength(2);
    expect(e.kusurlar.some((k) => k.eksikParca)).toBe(false);
    expect(e.kusurlar.filter((k) => k.sikincaBuyur)).toHaveLength(1);
  });
  test('Onar kısayolu: kusurlar bulunmuş, kıskaç sıkılı, iş bitmemiş', () => {
    const d = hazirDurum('yumurta-onar', e);
    expect(d.bulunanlar).toEqual(e.kusurlar.map((k) => k.id));
    expect(d.sabitle.sikildi).toBe(true);
    expect(onarBittiMi({ kusurlar: e.kusurlar, eriyenler: d.onar.eriyenler, kure: e.kure })).toBe(false);
  });
  test('kabukta pullar küreyle döner', () => {
    expect([...boya(e, 0).d].some((v, i) => v !== boya(e, 50).d[i])).toBe(true);
  });
});

describe('Tanıdık bağlama kristali', () => {
  const e = bul('baglama-kristali');
  test('veri: söz, akış Sabitle › Onar › Parlat, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Tanıdık bağlama kristali', cizim: 'bag-kristal', musteriSozu: '"Kedim kaçtı, kristal sönük."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'Sabitle', 'Onar', 'Parlat', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'bag-sabitle': 'Sabitle', 'bag-onar': 'Onar', 'bag-parlat': 'Parlat' });
  });
  test('kusurlar: bağ çatlağı (Onar) ve sönük yüz (Parlat’ta silinir)', () => {
    expect(onarilacaklar(e.kusurlar).map((k) => k.id)).toEqual(['bag-catlagi']);
    expect(e.kusurlar.find((k) => k.leke)).toMatchObject({ id: 'sonuk-yuz', renk: 'sizinti', leke: 'sis' });
    expect(LEKELER.sis).toBeTypeOf('function');
  });
  test('İncele yok: kusurlar baştan bulunmuş; Parlat paneli önceki satırı Onar’dan', () => {
    expect(yeniOyunDurumu(e).bulunanlar).toEqual(e.kusurlar.map((k) => k.id));
    expect(sonKontrolSatirlari(yeniParlat(), e.parlatMetni)[0]).toBe('✓ Bağ çatlağı kaynadı (Onar)');
  });
  test('sis lekesi silindikçe (mühür) seyrelir', () => {
    const say = (muhur) => {
      let n = 0;
      const ctx = { fillRect: () => { n += 1; } };
      const k = e.kusurlar.find((x) => x.leke);
      LEKELER.sis(ctx, { ...k, boylam: 0, enlem: 0, muhur }, 0, e.kure, (p) => ({ x: Math.floor(p.x / 4), y: Math.floor(p.y / 4) }));
      return n;
    };
    expect(say(0)).toBeGreaterThan(30);
    expect(say(0.75)).toBeLessThan(say(0) / 2);
  });
  test('içte, dönmeyen sarı bağ özü var', () => {
    const { d } = boya(e, 0);
    const R = e.kure.r / 4;
    const b = 2 * R + 3;
    const orta = d[(R + 1) * b + (R + 1)];
    expect(GOVDELER['bag-kristal'].palet[orta]).toEqual([0xff, 0xd2, 0x3c]);
  });
});

describe('Büyülü mürekkep şişesi', () => {
  const e = bul('murekkep-sisesi');
  const g = () => GOVDELER['murekkep-sise'];
  test('veri: söz, akış İncele › Doldur, kısayollar, neredeyse boş', () => {
    expect(e).toMatchObject({ ad: 'Büyülü mürekkep şişesi', cizim: 'murekkep-sise', musteriSozu: '"Mürekkep kurudu, kalem yazmıyor."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'İncele', 'Doldur', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'murekkep-incele': 'Incele', 'murekkep-doldur': 'Doldur' });
    expect(e.seviye).toBeLessThan(0.2);
  });
  test('kusurlar: dipte kuru tortu ve boyunda kuru kabuk (İncele’de bulunur, onarılmaz)', () => {
    expect(onarilacaklar(e.kusurlar)).toEqual([]);
    expect(e.kusurlar.map((k) => k.leke)).toEqual(['tortu', 'kabuk']);
    for (const k of e.kusurlar) expect(LEKELER[k.leke]).toBeTypeOf('function');
  });
  test('sıvısı lacivert mürekkep: Doldur’un kabı, akışı ve lekesi bu renkte', () => {
    expect(g().sivi).toMatchObject({ renk: '#36326e' });
  });
  test('seviye arttıkça gövdede daha çok mürekkep pikseli', () => {
    const say = (seviye) => {
      const { d } = boya(e, 0, { doldur: { seviye } });
      return [...d].filter((v) => g().siviNo.includes(v)).length;
    };
    expect(boya(e, 0, { doldur: { seviye: 0.5 } }).secenek.sise).toEqual({ seviye: 0.5 });
    expect(say(0.85)).toBeGreaterThan(say(0.1) * 3);
  });
});

describe('Simya şişesi', () => {
  const e = bul('simya-sisesi');
  const g = () => GOVDELER['simya-sise'];
  test('veri: söz, akış Parlat › Doldur, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Simya şişesi', cizim: 'simya-sise', musteriSozu: '"İçindeki karışım bulandı."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'Parlat', 'Doldur', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'simya-parlat': 'Parlat', 'simya-doldur': 'Doldur' });
  });
  test('kusur: camda bulanık tortu (Parlat’ta silinir); önceki satır yok', () => {
    expect(e.kusurlar).toHaveLength(1);
    expect(e.kusurlar[0]).toMatchObject({ renk: 'sizinti', leke: 'bulanti' });
    expect(LEKELER.bulanti).toBeTypeOf('function');
    expect(sonKontrolSatirlari(yeniParlat(), e.parlatMetni)[0]).toBe('… Bulanıklık siliniyor');
  });
  test('sıvısı yeşil karışım; seviye arttıkça daha çok sıvı pikseli', () => {
    expect(g().sivi).toMatchObject({ renk: '#6ec86e' });
    const say = (seviye) => [...boya(e, 0, { doldur: { seviye } }).d].filter((v) => g().siviNo.includes(v)).length;
    expect(say(0.85)).toBeGreaterThan(say(e.seviye) * 1.5);
  });
  test('az kalmış karışım bulanık: yeşil tonlar ancak hedef bantta', () => {
    const say = (seviye) => [...boya(e, 0, { doldur: { seviye } }).d].filter((v) => g().siviNo.includes(v)).length;
    expect(say(e.seviye)).toBe(0);
    expect(say(0.85)).toBeGreaterThan(500);
  });
});

describe('Şişelenmiş anı', () => {
  const e = bul('sisede-ani');
  const g = () => GOVDELER['ani-sise'];
  test('veri: söz, akış Parlat › Doldur, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Şişelenmiş anı', cizim: 'ani-sise', musteriSozu: '"Anı bulanıklaştı, hatırlayamıyorum."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'Parlat', 'Doldur', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'ani-parlat': 'Parlat', 'ani-doldur': 'Doldur' });
  });
  test('kusur: camda iki pus bulutu (Parlat’ta silinir)', () => {
    expect(e.kusurlar).toHaveLength(2);
    for (const k of e.kusurlar) expect(k).toMatchObject({ renk: 'sizinti', leke: 'pus' });
    expect(LEKELER.pus).toBeTypeOf('function');
  });
  test('sıvısı pembe anı; anı topları (pembe, camgöbeği, sarı) ancak dolunca renklenir', () => {
    expect(g().sivi).toMatchObject({ renk: '#ec8cac' });
    const toplar = (seviye) => new Set([...boya(e, 0, { doldur: { seviye } }).d].filter((v) => g().topNo.includes(v))).size;
    expect(toplar(0.85)).toBe(3);
    expect(toplar(e.seviye)).toBe(0);
  });
});

describe('Büyülü kum saati', () => {
  const e = bul('kum-saati');
  const g = () => GOVDELER['kum-saat'];
  test('veri: söz, akış İncele › Sabitle › Onar › Doldur, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Büyülü kum saati', cizim: 'kum-saat', musteriSozu: '"Kum akmıyor, zaman durdu."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'İncele', 'Sabitle', 'Onar', 'Doldur', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'kum-incele': 'Incele', 'kum-sabitle': 'Sabitle', 'kum-onar': 'Onar', 'kum-doldur': 'Doldur' });
  });
  test('kusurlar: iki çatlak (biri arkada) Onar’da kaynar; belde kum tıkacı İncele’de bulunur', () => {
    expect(onarilacaklar(e.kusurlar)).toHaveLength(2);
    expect(onarilacaklar(e.kusurlar).some((k) => Math.abs(k.boylam) > 100)).toBe(true);
    expect(e.kusurlar.find((k) => k.leke)).toMatchObject({ id: 'kum-tikaci', leke: 'tikac', enlem: 0 });
    expect(LEKELER.tikac).toBeTypeOf('function');
  });
  test('sıvısı sarı kum; belde dönmeyen pirinç bilezik', () => {
    expect(g().sivi).toMatchObject({ renk: '#ffd23c' });
    const R = e.kure.r / 4;
    const b = 2 * R + 3;
    const bel = (aci) => boya(e, aci).d[(R + 1) * b + (R + 1) - 10];
    expect(bel(0)).toBe(bel(90));
    expect(g().palet[bel(0)]).toEqual([0xe8, 0xa8, 0x30]);
  });
});

/** Işık ekranındaki kap: 128×128'lik sahte tuvale çizer, ışık pikselinin rengini döner. */
function kapIsigi(cizim, dolu) {
  const renkler = new Map();
  let renk = null;
  const ctx = { set fillStyle(v) { renk = v; }, fillRect(x, y, w, h) { for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) renkler.set(`${i},${j}`, renk); } };
  ISIK_KAPLARI[cizim](ctx, dolu);
  return { isik: renkler.get(`${ISIK_NOKTASI.x},${ISIK_NOKTASI.y}`), renkler };
}
/** Gövdede, içteki nesnenin (son) parlak renklerinin piksel sayısı. */
const parlakSayisi = (e, isik, adlar) => {
  const g = GOVDELER[e.cizim];
  const { d } = boya(e, 0, { isik: { fenerde: [...Array(isik).keys()] } });
  return [...d].filter((v) => adlar.map((a) => g.no[a]).includes(v)).length;
};

describe('Kavanozda peri kanadı', () => {
  const e = bul('peri-kanadi');
  test('veri: söz, akış Sabitle › Onar › Işık, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Kavanozda peri kanadı', cizim: 'peri-kavanoz', musteriSozu: '"Kanat soldu, kavanoz sızdırıyor."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'Sabitle', 'Onar', 'Işık', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'peri-sabitle': 'Sabitle', 'peri-onar': 'Onar', 'peri-isik': 'Isik' });
  });
  test('kusurlar: kavanozda iki sızıntı çatlağı (biri dipte), Onar’da kaynar', () => {
    expect(onarilacaklar(e.kusurlar)).toHaveLength(2);
    expect(e.kusurlar.some((k) => k.enlem < -40)).toBe(true);
  });
  test('kanatlar ışık topladıkça renklenir (gövde)', () => {
    expect(parlakSayisi(e, 0, ['kanatPembe', 'kanatMor'])).toBe(0);
    expect(parlakSayisi(e, 5, ['kanatPembe', 'kanatMor'])).toBeGreaterThan(40);
  });
  test('Işık ekranında kendi kavanozu: ışık pikseli doldukça değişir', () => {
    expect(kapIsigi('peri-kavanoz', 0).isik).toBeTruthy();
    expect(kapIsigi('peri-kavanoz', 5).isik).not.toBe(kapIsigi('peri-kavanoz', 0).isik);
  });
});

describe('Yakalanmış yıldız', () => {
  const e = bul('yakalanmis-yildiz');
  test('veri: söz, akış Sabitle › Onar › Işık, kısayollar', () => {
    expect(e).toMatchObject({ ad: 'Yakalanmış yıldız', cizim: 'yildiz-kure', musteriSozu: '"Yıldız sönüyor."' });
    expect(akisAdlari(e)).toEqual(['Gelen', 'Sabitle', 'Onar', 'Işık', 'Hazır']);
    expect(e.kisayollar).toEqual({ 'yildiz-sabitle': 'Sabitle', 'yildiz-onar': 'Onar', 'yildiz-isik': 'Isik' });
  });
  test('kusurlar: ışık kaçıran çatlak (sağda) ve sıkınca büyüyen kılcal (arkada)', () => {
    expect(onarilacaklar(e.kusurlar)).toHaveLength(2);
    expect(e.kusurlar.filter((k) => k.sikincaBuyur)).toHaveLength(1);
  });
  test('yıldız ışık topladıkça parlar (gövde)', () => {
    expect(parlakSayisi(e, 0, ['yildiz2', 'yildizOz'])).toBe(0);
    expect(parlakSayisi(e, 5, ['yildiz2', 'yildizOz'])).toBeGreaterThan(20);
  });
  test('Işık ekranında kendi küresi: ışık pikseli doldukça değişir', () => {
    expect(kapIsigi('yildiz-kure', 0).isik).toBeTruthy();
    expect(kapIsigi('yildiz-kure', 5).isik).not.toBe(kapIsigi('yildiz-kure', 0).isik);
  });
});
