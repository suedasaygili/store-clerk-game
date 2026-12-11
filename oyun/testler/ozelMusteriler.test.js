import { describe, test, expect } from 'vitest';
import { YASLI_ORIN, OZEL_MUSTERILER, ozelBul, ozelMusterisi, dalganinOzelleri } from '../src/veri/ozelMusteriler.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, fisSozu, musteriOf, teslimEt, ozelSoz, penceredenAl, raftanSec } from '../src/tezgah/dukkan.js';
import { musteriPikselleri } from '../src/musteri/musteriCiz.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER, esyaBul } from '../src/veri/esyalar.js';
import { sabirsizMi } from '../src/tezgah/dukkan.js';

const ORIN = ozelMusterisi(YASLI_ORIN);
const hikaye = (dalga, ek = {}) => ({ ...yeniHikaye(), dalga, ...ek });
// Bir eşyayı teslim edilmiş say: penceredekileri rafa sığdığı kadar al, birini seç, teslim et
const hepsiniAl = (d) => { const s = penceredenAl(d); return s === d ? d : hepsiniAl(s); }; // raf dolunca (12 yuva) durur
const teslim = (d, id) => teslimEt(raftanSec(hepsiniAl(d), id).durum, () => 0, 0);
const dalgayiBitir = (d) => [...d.dukkan.pencere].reduce((s, id) => teslim(s, id), d); // özel eşya da dahil

describe('özel müşteriler: veri', () => {
  test('on özel müşteri; her biri kendi eşyası, ziyaret sayısı kadar söz, aynı dalgada aynı eşya çakışmaz', () => {
    expect(OZEL_MUSTERILER.map((o) => o.id)).toEqual(['yasli-orin', 'grimsa', 'pip', 'lirael', 'morla-teyze', 'ser-tuylu', 'soluk-hanim', 'mirnav', 'bay-tak', 'yabanci']);
    const yerler = new Set();
    for (const o of OZEL_MUSTERILER) {
      expect(o.dalgalar.length).toBe(o.id === 'soluk-hanim' ? 1 : 3); // Soluk Hanım nadir: bir kez gelir
      expect(o.fisSozleri).toHaveLength(o.dalgalar.length);
      expect(o.teslimSozleri).toHaveLength(o.dalgalar.length);
      expect(esyaBul(o.esya)).not.toBe(null);
      expect(o.dalgalar.every((d) => d >= 1 && d <= 12)).toBe(true);
      for (const d of o.dalgalar) { const y = `${d}-${o.esya}`; expect(yerler.has(y)).toBe(false); yerler.add(y); }
    }
    expect(new Set(OZEL_MUSTERILER.map((o) => o.hatira)).size).toBe(10);
    expect(Object.fromEntries(OZEL_MUSTERILER.slice(4).map((o) => [o.id, [o.musteri.tip, o.esya]]))).toEqual({
      'morla-teyze': ['insan-cadi', 'ucan-supurge'], 'ser-tuylu': ['insan-sovalye', 'buyulu-kalkan'], 'soluk-hanim': ['hayalet-soylu', 'lanetli-kolye'],
      mirnav: ['kedi-postaci', 'buyulu-fener'], 'bay-tak': ['iskelet-muhafiz', 'buyulu-migfer'], yabanci: ['insan-yabanci', 'tuhaf-telefon'],
    });
    expect(ORIN).toEqual({ tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' });
    expect(ozelBul('grimsa').musteri.tip).toBe('cuce-demirci');
    expect(ozelBul('yok')).toBe(null);
    expect(dalganinOzelleri(1).map((o) => o.id)).toEqual(['yasli-orin']);
    expect(dalganinOzelleri(2).map((o) => o.id)).toEqual(['grimsa', 'morla-teyze']);
    expect(dalganinOzelleri(4).map((o) => o.id)).toEqual(['grimsa', 'mirnav', 'bay-tak']);
  });
  test('görünüş: her özel müşteri kendi tipinin sıradan hâlinden farklı', () => {
    for (const o of OZEL_MUSTERILER) {
      expect(JSON.stringify(musteriPikselleri(ozelMusterisi(o)))).not.toBe(JSON.stringify(musteriPikselleri(o.musteri)));
    }
    expect(musteriPikselleri(ORIN)[12][36]).toBe('#8fd0f0'); // Orin: asa ucunda parlayan küre
    const px = (id, x, y) => musteriPikselleri(ozelMusterisi(ozelBul(id)))[y][x];
    expect(px('morla-teyze', 9, 26)).toBe('#8fe060'); // kara kedinin yeşil gözü
    expect(musteriPikselleri(ozelMusterisi(ozelBul('morla-teyze')), 'sabirsiz')[26][9]).toBe('#8fe060'); // sabırsız balonu kediyi örtmez
    expect(px('ser-tuylu', 22, 1)).toBe('#f4f4f4'); // beyaz tüy
    expect(px('soluk-hanim', 18, 33)).toBe('#f4f0e8'); // inci
    expect(px('mirnav', 9, 35)).toBe('#c03030'); // mektubun mührü
    expect(px('bay-tak', 18, 34)).toBe('#f0c040'); // arma
    expect(px('yabanci', 25, 36)).toBe('#7ad8f0'); // telefon ekranı
  });
});

describe('özel müşteriler: gelir', () => {
  test('yeni hikâye: 1. dalga, Orin kürenin müşterisi, tılsımınki rastgele', () => {
    expect(yeniHikaye()).toEqual({ dalga: 1, kehanet: null, hatiralar: [] });
    const dk = yeniDukkan(() => 0, 0, yeniHikaye());
    expect(dk.musteriler['kristal-kure']).toEqual(ORIN);
    expect(dk.musteriler['koruyucu-tilsim']).toMatchObject({ tip: 'insan-cadi', varyant: 0 }); // + ad (hatırlama)
    expect(dk.hikaye).toEqual({ ...yeniHikaye(), kehanet: { tip: 'insan-cadi', varyant: 0 } }); // kürede görülen, önceden belli
  });
  test('her özel müşteri kendi dalgalarında kendi eşyasıyla gelir; başka dalgada gelmez', () => {
    for (const o of OZEL_MUSTERILER) {
      for (const d of o.dalgalar) expect(yeniDukkan(() => 0, 0, hikaye(d)).musteriler[o.esya]).toEqual(ozelMusterisi(o));
    }
    expect(yeniDukkan(() => 0, 0, hikaye(13)).musteriler['kristal-kure'].ozel).toBe(undefined);
    expect(yeniDukkan(() => 0, 0, hikaye(13)).musteriler['koruyucu-tilsim'].ozel).toBe(undefined);
    const hikayesiz = yeniDukkan(() => 0, 0);
    expect(hikayesiz.hikaye).toBe(undefined);
    expect(Object.values(hikayesiz.musteriler).some((m) => m.ozel)).toBe(false);
  });
  test('oyun başında hikâye başlar', () => {
    const d = baslangicDurumu();
    expect(d.dukkan.hikaye.dalga).toBe(1);
    expect(musteriOf(d, 'kristal-kure')).toEqual(ORIN);
  });
  test('fiş: ziyarete özel söz + titizlik cümlesi', () => {
    for (const o of OZEL_MUSTERILER) {
      o.dalgalar.forEach((dalga, i) => {
        const esya = esyaBul(o.esya);
        expect(fisSozu({ esya, dukkan: yeniDukkan(() => 0, 0, hikaye(dalga)) }).startsWith(o.fisSozleri[i].replaceAll('"', ''))).toBe(true);
      });
    }
    expect(fisSozu({ esya: KRISTAL_KURE, dukkan: yeniDukkan(() => 0, 0, yeniHikaye()) })).not.toContain('"');
    expect(fisSozu({ esya: KRISTAL_KURE, dukkan: yeniDukkan(() => 0, 0, yeniHikaye()) })).toBe(`${YASLI_ORIN.fisSozleri[0].replaceAll('"', '')} Bir çizik bile olmasın, ona göre.`);
  });
});

describe('özel müşteriler: Teslim sözü, kehanet, hatıra', () => {
  test('Orin: Teslim balonuna kehanet; dalga bitince kehanet kürenin müşterisi olur', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye()));
    const { kehanet } = d.dukkan.hikaye;
    expect(ozelSoz({ ...d, esya: KRISTAL_KURE }).startsWith('Kürede biri var. Bir ')).toBe(true);
    d = dalgayiBitir(d);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 2, kehanet: null });
    expect(d.dukkan.musteriler['kristal-kure']).toMatchObject(kehanet); // + ad
    expect(d.dukkan.musteriler['koruyucu-tilsim'].ozel).toBe('grimsa'); // 2. dalganın tılsımcısı Grimsa
  });
  test('kehanet sözü tipin adını küçük harfle söyler; sıradan müşteride özel söz yok', () => {
    const dk = { ...yeniDukkan(() => 0, 0, yeniHikaye()), hikaye: { ...yeniHikaye(), kehanet: { tip: 'cuce-demirci', varyant: 0 } } };
    expect(ozelSoz({ esya: KRISTAL_KURE, dukkan: dk })).toBe('Kürede biri var. Bir cüce demirci. Yakında pencerene gelir.');
    expect(ozelSoz({ esya: KORUYUCU_TILSIM, dukkan: dk })).toBe(null);
  });
  test('diğerleri: ziyarete göre Teslim sözü', () => {
    const g = ozelBul('grimsa');
    const dk = yeniDukkan(() => 0, 0, hikaye(g.dalgalar[1]));
    expect(ozelSoz({ esya: KORUYUCU_TILSIM, dukkan: dk })).toBe(g.teslimSozleri[1]);
  });
  test('son ziyarette hatıra sözü; teslim edilince hatıra bir kez eklenir, sonra gelmez', () => {
    for (const o of OZEL_MUSTERILER) {
      const son = o.dalgalar.at(-1);
      let d = baslangicDurumu(yeniDukkan(() => 0, 0, hikaye(son)));
      expect(ozelSoz({ ...d, esya: esyaBul(o.esya) })).toBe(o.hatiraSozu);
      d = dalgayiBitir(d);
      expect(d.dukkan.hikaye.hatiralar).toEqual(dalganinOzelleri(son).filter((x) => x.dalgalar.at(-1) === son).map((x) => x.hatira));
      expect(d.dukkan.hikaye.hatiralar).toContain(o.hatira);
      expect(d.dukkan.hikaye.dalga).toBe(son + 1);
    }
    expect(yeniDukkan(() => 0, 0, hikaye(5)).hikaye.kehanet).toBe(null); // Orin'in son ziyaretinde kehanet yok
  });
  test('hikâye sırayla oynanınca 12 dalgada on hatıra toplanır', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.3, 0, yeniHikaye()));
    for (let i = 0; i < 12; i++) d = dalgayiBitir(d);
    expect(d.dukkan.hikaye.dalga).toBe(13);
    expect([...d.dukkan.hikaye.hatiralar].sort()).toEqual(OZEL_MUSTERILER.map((o) => o.hatira).sort());
  });
});

describe('Kemikçi Bay Tak: sonsuz sabır', () => {
  test('ne kadar beklerse beklesin sabırsızlanmaz; aynı tipin sıradanı sabırsızlanır', () => {
    const dk = yeniDukkan(() => 0, 0, hikaye(4));
    expect(dk.musteriler['buyulu-migfer'].ozel).toBe('bay-tak');
    const birGun = 24 * 3600 * 1000;
    expect(sabirsizMi({ dukkan: dk }, 'buyulu-migfer', birGun)).toBe(false);
    const siradan = { ...dk, musteriler: { ...dk.musteriler, 'buyulu-migfer': { tip: 'iskelet-muhafiz', varyant: 0 } } };
    expect(sabirsizMi({ dukkan: siradan }, 'buyulu-migfer', birGun)).toBe(true);
  });
});
