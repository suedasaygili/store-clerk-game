import { describe, test, expect } from 'vitest';
import { YASLI_ORIN, OZEL_MUSTERILER, ozelBul, ozelMusterisi, dalganinOzelleri } from '../src/veri/ozelMusteriler.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, fisSozu, musteriOf, teslimEt, ozelSoz, penceredenAl, raftanSec } from '../src/tezgah/dukkan.js';
import { musteriPikselleri } from '../src/musteri/musteriCiz.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM, MUSTERILER } from '../src/veri/esyalar.js';

const ORIN = ozelMusterisi(YASLI_ORIN);
const hikaye = (dalga, ek = {}) => ({ ...yeniHikaye(), dalga, ...ek });
// Bir eşyayı teslim edilmiş say: penceredekilerin hepsini rafa al, birini seç, teslim et
const hepsiniAl = (d) => (d.dukkan.pencere.length ? hepsiniAl(penceredenAl(d)) : d);
const teslim = (d, id) => teslimEt(raftanSec(hepsiniAl(d), id).durum, () => 0, 0);
const dalgayiBitir = (d) => MUSTERILER.reduce((s, e) => teslim(s, e.id), d);

describe('özel müşteriler: veri', () => {
  test('dört özel müşteri; her biri 3 ziyaret, kendi eşyası, dalgaları çakışmaz', () => {
    expect(OZEL_MUSTERILER.map((o) => o.id)).toEqual(['yasli-orin', 'grimsa', 'pip', 'lirael']);
    const yerler = new Set();
    for (const o of OZEL_MUSTERILER) {
      expect(o.dalgalar).toHaveLength(3);
      expect(o.fisSozleri).toHaveLength(3);
      expect(o.teslimSozleri).toHaveLength(3);
      expect(['kristal-kure', 'koruyucu-tilsim']).toContain(o.esya);
      for (const d of o.dalgalar) { const y = `${d}-${o.esya}`; expect(yerler.has(y)).toBe(false); yerler.add(y); }
    }
    expect(ORIN).toEqual({ tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' });
    expect(ozelBul('grimsa').musteri.tip).toBe('cuce-demirci');
    expect(ozelBul('yok')).toBe(null);
    expect(dalganinOzelleri(1).map((o) => o.id)).toEqual(['yasli-orin']);
    expect(dalganinOzelleri(2).map((o) => o.id)).toEqual(['grimsa']);
  });
  test('görünüş: her özel müşteri kendi tipinin sıradan hâlinden farklı', () => {
    for (const o of OZEL_MUSTERILER) {
      expect(JSON.stringify(musteriPikselleri(ozelMusterisi(o)))).not.toBe(JSON.stringify(musteriPikselleri(o.musteri)));
    }
    expect(musteriPikselleri(ORIN)[12][36]).toBe('#8fd0f0'); // Orin: asa ucunda parlayan küre
  });
});

describe('özel müşteriler: gelir', () => {
  test('yeni hikâye: 1. dalga, Orin kürenin müşterisi, tılsımınki rastgele', () => {
    expect(yeniHikaye()).toEqual({ dalga: 1, kehanet: null, hatiralar: [] });
    const dk = yeniDukkan(() => 0, 0, yeniHikaye());
    expect(dk.musteriler['kristal-kure']).toEqual(ORIN);
    expect(dk.musteriler['koruyucu-tilsim']).toEqual({ tip: 'insan-cadi', varyant: 0 });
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
        const esya = o.esya === 'kristal-kure' ? KRISTAL_KURE : KORUYUCU_TILSIM;
        expect(fisSozu({ esya, dukkan: yeniDukkan(() => 0, 0, hikaye(dalga)) }).startsWith(o.fisSozleri[i])).toBe(true);
      });
    }
    expect(fisSozu({ esya: KRISTAL_KURE, dukkan: yeniDukkan(() => 0, 0, yeniHikaye()) })).toBe(`${YASLI_ORIN.fisSozleri[0]} İz istemem, lütfen dikkatli ol!`);
  });
});

describe('özel müşteriler: Teslim sözü, kehanet, hatıra', () => {
  test('Orin: Teslim balonuna kehanet; dalga bitince kehanet kürenin müşterisi olur', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye()));
    const { kehanet } = d.dukkan.hikaye;
    expect(ozelSoz({ ...d, esya: KRISTAL_KURE }).startsWith('Kürede yakında gelecek birini görüyorum: bir ')).toBe(true);
    d = dalgayiBitir(d);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 2, kehanet: null });
    expect(d.dukkan.musteriler['kristal-kure']).toEqual(kehanet);
    expect(d.dukkan.musteriler['koruyucu-tilsim'].ozel).toBe('grimsa'); // 2. dalganın tılsımcısı Grimsa
  });
  test('kehanet sözü tipin adını küçük harfle söyler; sıradan müşteride özel söz yok', () => {
    const dk = { ...yeniDukkan(() => 0, 0, yeniHikaye()), hikaye: { ...yeniHikaye(), kehanet: { tip: 'cuce-demirci', varyant: 0 } } };
    expect(ozelSoz({ esya: KRISTAL_KURE, dukkan: dk })).toBe('Kürede yakında gelecek birini görüyorum: bir cüce demirci.');
    expect(ozelSoz({ esya: KORUYUCU_TILSIM, dukkan: dk })).toBe(null);
  });
  test('diğerleri: ziyarete göre Teslim sözü', () => {
    const g = ozelBul('grimsa');
    const dk = yeniDukkan(() => 0, 0, hikaye(g.dalgalar[1]));
    expect(ozelSoz({ esya: KORUYUCU_TILSIM, dukkan: dk })).toBe(g.teslimSozleri[1]);
  });
  test('son ziyarette hatıra sözü; teslim edilince hatıra bir kez eklenir, sonra gelmez', () => {
    for (const o of OZEL_MUSTERILER) {
      const son = o.dalgalar[2];
      let d = baslangicDurumu(yeniDukkan(() => 0, 0, hikaye(son)));
      const esya = o.esya === 'kristal-kure' ? KRISTAL_KURE : KORUYUCU_TILSIM;
      expect(ozelSoz({ ...d, esya })).toBe(o.hatiraSozu);
      d = dalgayiBitir(d);
      expect(d.dukkan.hikaye.hatiralar).toEqual([o.hatira]);
      expect(d.dukkan.hikaye.dalga).toBe(son + 1);
    }
    expect(yeniDukkan(() => 0, 0, hikaye(5)).hikaye.kehanet).toBe(null); // Orin'in son ziyaretinde kehanet yok
  });
  test('hikâye sırayla oynanınca 12 dalgada dört hatıra toplanır', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.3, 0, yeniHikaye()));
    for (let i = 0; i < 12; i++) d = dalgayiBitir(d);
    expect(d.dukkan.hikaye.dalga).toBe(13);
    expect([...d.dukkan.hikaye.hatiralar].sort()).toEqual(OZEL_MUSTERILER.map((o) => o.hatira).sort());
  });
});
