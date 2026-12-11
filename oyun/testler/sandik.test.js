// Sandık (Sueda 2026-12-11): kilitli sandık, anahtarı Yaşlı Orin 2. gelişinde verir (hikâyeli ödül, sikkeyle alınmaz).
import { describe, test, expect } from 'vitest';
import { anahtarVarMi, anahtarVerilirMi, sandigaTikla, ANAHTAR_SOZU, KILITLI_ILETI } from '../src/sandik/sandikKurallari.js';
import { yeniDukkan, yeniHikaye, baslangicDurumu, teslimEt, ozelSoz, penceredenAl, raftanSec } from '../src/tezgah/dukkan.js';
import { YASLI_ORIN } from '../src/veri/ozelMusteriler.js';
import { KRISTAL_KURE, KORUYUCU_TILSIM } from '../src/veri/esyalar.js';
import { EKRANLAR, hazirDurum } from '../src/durum/hazirDurumlar.js';

const hikaye = (dalga) => ({ ...yeniHikaye(), dalga });
const dukkanDalga = (dalga) => baslangicDurumu(yeniDukkan(() => 0, 0, hikaye(dalga)));
const hepsiniAl = (d) => { const s = penceredenAl(d); return s === d ? d : hepsiniAl(s); };
const teslim = (d, id) => teslimEt(raftanSec(hepsiniAl(d), id).durum, () => 0, 0);
const dalgayiBitir = (d) => { // pencere ve raf boşalana kadar teslim et
  const dalga = d.dukkan.hikaye.dalga;
  while (d.dukkan.hikaye.dalga === dalga) d = teslim(d, [...d.dukkan.raf, ...d.dukkan.pencere][0]);
  return d;
};

describe('sandık: anahtar', () => {
  test('yeni dükkânda sandık kilitli; tıklayınca ileti yönlendirir', () => {
    const dk = yeniDukkan(() => 0);
    expect(anahtarVarMi(dk)).toBe(false);
    expect(sandigaTikla(dk)).toEqual({ ileti: KILITLI_ILETI });
    expect(KILITLI_ILETI).toBe('Kilitli. Anahtarı kimde acaba?');
  });
  test('anahtar varsa sandık ekranı açılır', () => {
    const dk = { ...yeniDukkan(() => 0), sandik: { anahtar: true } };
    expect(anahtarVarMi(dk)).toBe(true);
    expect(sandigaTikla(dk)).toEqual({ sahne: 'Sandik' });
  });
  test('anahtarı yalnız Orin 2. gelişinde verir', () => {
    expect(YASLI_ORIN.dalgalar[1]).toBe(3);
    expect(anahtarVerilirMi({ ...dukkanDalga(3), esya: KRISTAL_KURE })).toBe(true);
    expect(anahtarVerilirMi({ ...dukkanDalga(1), esya: KRISTAL_KURE })).toBe(false);
    expect(anahtarVerilirMi({ ...dukkanDalga(5), esya: KRISTAL_KURE })).toBe(false);
    expect(anahtarVerilirMi({ ...dukkanDalga(3), esya: KORUYUCU_TILSIM })).toBe(false); // sıradan müşteri
    const d = dukkanDalga(3);
    expect(anahtarVerilirMi({ ...d, esya: KRISTAL_KURE, dukkan: { ...d.dukkan, sandik: { anahtar: true } } })).toBe(false);
  });
  test('hikâyesiz oyunda anahtar verilmez, hata da çıkmaz', () => {
    expect(anahtarVerilirMi(baslangicDurumu(yeniDukkan(() => 0)))).toBe(false);
    expect(anahtarVerilirMi({ ...baslangicDurumu(yeniDukkan(() => 0)), esya: KRISTAL_KURE })).toBe(false);
  });
  test('Orin 2. teslimde anahtar sözünü söyler', () => {
    expect(ANAHTAR_SOZU).toBe('Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin.');
    expect(ozelSoz({ ...dukkanDalga(3), esya: KRISTAL_KURE })).toContain(ANAHTAR_SOZU);
    expect(ozelSoz({ ...dukkanDalga(1), esya: KRISTAL_KURE })).not.toContain(ANAHTAR_SOZU);
  });
  test('Orin teslim edilince anahtar dükkâna geçer ve yeni dalgaya taşınır', () => {
    let d = teslim(dukkanDalga(3), 'kristal-kure');
    expect(anahtarVarMi(d.dukkan)).toBe(true);
    d = dalgayiBitir(d);
    expect(d.dukkan.hikaye.dalga).toBe(4);
    expect(anahtarVarMi(d.dukkan)).toBe(true);
  });
  test('kısayol ?ekran=sandik: Sandık ekranı, anahtar var', () => {
    expect(EKRANLAR.sandik).toBe('Sandik');
    expect(anahtarVarMi(hazirDurum('sandik').dukkan)).toBe(true);
  });
});
