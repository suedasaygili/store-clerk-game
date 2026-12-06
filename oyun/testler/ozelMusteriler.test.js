import { describe, test, expect } from 'vitest';
import { YASLI_ORIN, ORIN_MUSTERI } from '../src/veri/ozelMusteriler.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, fisSozu, musteriOf } from '../src/tezgah/dukkan.js';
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
    expect(dk.hikaye).toEqual(yeniHikaye());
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
