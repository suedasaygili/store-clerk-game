import { describe, test, expect } from 'vitest';
import { YASLI_ORIN, ORIN_MUSTERI } from '../src/veri/ozelMusteriler.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, fisSozu, musteriOf, teslimEt, ozelSoz, penceredenAl, raftanSec } from '../src/tezgah/dukkan.js';
import { musteriPikselleri } from '../src/musteri/musteriCiz.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

describe('Yaşlı Orin: gelir', () => {
  test('veri', () => {
    expect(ORIN_MUSTERI).toEqual({ tip: 'insan-buyucu', varyant: 2, ozel: 'yasli-orin' });
    expect(YASLI_ORIN.ad).toBe('Yaşlı Orin');
    expect(YASLI_ORIN.fisSozleri).toHaveLength(3);
  });
  test('yeni hikâye ilk dalgada; Orin kürenin müşterisi, tılsımınki rastgele', () => {
    expect(yeniHikaye()).toEqual({ dalga: 1, orin: 0, kehanet: null, hatiralar: [] });
    const dk = yeniDukkan(() => 0, 0, yeniHikaye());
    expect(dk.musteriler['kristal-kure']).toEqual(ORIN_MUSTERI);
    expect(dk.musteriler['koruyucu-tilsim']).toEqual({ tip: 'insan-cadi', varyant: 0 });
    expect(dk.hikaye).toEqual({ ...yeniHikaye(), kehanet: { tip: 'insan-cadi', varyant: 0 } }); // kürede görülen, önceden belli
  });
  test('2. dalgada Orin gelmez; 3 ziyaretten sonra gelmez; hikâyesiz dükkânda gelmez', () => {
    expect(yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: 2, orin: 1 }).musteriler['kristal-kure'].tip).toBe('insan-cadi');
    expect(yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: 3, orin: 1 }).musteriler['kristal-kure']).toEqual(ORIN_MUSTERI);
    expect(yeniDukkan(() => 0, 0, { ...yeniHikaye(), dalga: 7, orin: 3 }).musteriler['kristal-kure'].tip).toBe('insan-cadi');
    const hikayesiz = yeniDukkan(() => 0, 0);
    expect(hikayesiz.hikaye).toBe(undefined);
    expect(hikayesiz.musteriler['kristal-kure'].ozel).toBe(undefined);
  });
  test('oyun başında hikâye başlar', () => {
    const d = baslangicDurumu();
    expect(d.dukkan.hikaye.dalga).toBe(1);
    expect(musteriOf(d, 'kristal-kure')).toEqual(ORIN_MUSTERI);
  });
  test('fiş: ziyarete özel söz + titizlik cümlesi', () => {
    const dk = yeniDukkan(() => 0, 0, yeniHikaye());
    expect(fisSozu({ esya: KRISTAL_KURE, dukkan: dk })).toBe(`${YASLI_ORIN.fisSozleri[0]} İz istemem, lütfen dikkatli ol!`);
    const ikinci = { ...dk, hikaye: { ...dk.hikaye, dalga: 3, orin: 1 } };
    expect(fisSozu({ esya: KRISTAL_KURE, dukkan: ikinci })).toBe(`${YASLI_ORIN.fisSozleri[1]} İz istemem, lütfen dikkatli ol!`);
  });
  test('görünüş: asasında küre, sıradan Ak büyücüden farklı', () => {
    const orin = musteriPikselleri(ORIN_MUSTERI);
    const sirali = musteriPikselleri({ tip: 'insan-buyucu', varyant: 2 });
    expect(JSON.stringify(orin)).not.toBe(JSON.stringify(sirali));
    expect(orin[12][36]).toBe('#8fd0f0'); // asa ucunda parlayan küre
  });
});

describe('Yaşlı Orin: kehanet', () => {
  // Bir eşyayı teslim edilmiş say: tepsiye al, teslim et
  const teslim = (d, id, r) => teslimEt(raftanSec(penceredenAl(penceredenAl(d)), id).durum, r, 0);
  test('Teslim balonuna kehanet; Orin teslim edilince sayılır, dalga bitince kehanet kürenin müşterisi olur', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye()));
    const kehanet = d.dukkan.hikaye.kehanet;
    d = { ...d, esya: KRISTAL_KURE };
    const ad = 'Kürede yakında gelecek birini görüyorum: bir ';
    expect(ozelSoz(d).startsWith(ad)).toBe(true);
    d = teslim(d, 'kristal-kure', () => 0);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 1, orin: 1 });
    d = teslim(d, 'koruyucu-tilsim', () => 0); // dalga biter
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 2, orin: 1, kehanet: null });
    expect(d.dukkan.musteriler['kristal-kure']).toEqual(kehanet);
    expect(d.dukkan.musteriler['koruyucu-tilsim']).toEqual({ tip: 'insan-cadi', varyant: 0 });
  });
  test('önce tılsım teslim edilirse hikâye bozulmaz; sıradan müşteride özel söz yok', () => {
    let d = baslangicDurumu(yeniDukkan(() => 0.5, 0, yeniHikaye()));
    d = teslim(d, 'koruyucu-tilsim', () => 0);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 1, orin: 0 });
    expect(ozelSoz({ ...d, esya: { id: 'koruyucu-tilsim' } })).toBe(null);
    d = teslim(d, 'kristal-kure', () => 0);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 2, orin: 1 });
  });
  test('kehanet sözü tipin adını küçük harfle söyler', () => {
    const d = { esya: KRISTAL_KURE, dukkan: { ...yeniDukkan(() => 0, 0, yeniHikaye()), hikaye: { ...yeniHikaye(), kehanet: { tip: 'cuce-demirci', varyant: 0 } } } };
    expect(ozelSoz(d)).toBe('Kürede yakında gelecek birini görüyorum: bir cüce demirci.');
  });
  test('üçüncü dalgada Orin yine gelir (2. ziyaret sözü)', () => {
    const h = { dalga: 3, orin: 1, kehanet: null, hatiralar: [] };
    const d = { esya: KRISTAL_KURE, dukkan: yeniDukkan(() => 0, 0, h) };
    expect(fisSozu(d).startsWith(YASLI_ORIN.fisSozleri[1])).toBe(true);
  });
});

describe('Yaşlı Orin: hatıra', () => {
  test('3. ziyaret teslim edilince duvara yıldız haritası; sonra Orin gelmez, hatıra bir kez', () => {
    const h = { dalga: 5, orin: 2, kehanet: null, hatiralar: [] };
    let d = baslangicDurumu(yeniDukkan(() => 0, 0, h));
    expect(d.dukkan.hikaye.kehanet).toBe(null); // son ziyarette kehanet yok
    d = { ...d, esya: KRISTAL_KURE };
    expect(ozelSoz(d)).toBe(YASLI_ORIN.hatiraSozu);
    d = teslimEt(raftanSec(penceredenAl(penceredenAl(d)), 'kristal-kure').durum, () => 0, 0);
    expect(d.dukkan.hikaye).toMatchObject({ orin: 3, hatiralar: ['yildiz-haritasi'] });
    d = teslimEt(raftanSec(d, 'koruyucu-tilsim').durum, () => 0, 0);
    expect(d.dukkan.hikaye).toMatchObject({ dalga: 6, orin: 3, hatiralar: ['yildiz-haritasi'] });
    const yedinci = yeniDukkan(() => 0, 0, { ...d.dukkan.hikaye, dalga: 7 });
    expect(yedinci.musteriler['kristal-kure'].ozel).toBe(undefined);
  });
});
