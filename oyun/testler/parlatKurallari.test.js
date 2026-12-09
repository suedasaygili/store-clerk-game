import { describe, test, expect } from 'vitest';
import {
  PARLAT, BOLGELER, bolgeBul, yeniParlat, ondeBolgeler, tozSerp, ov,
  surtunmeSogut, uyarilar, cizilenler, ortalamaBerraklik, parlatBittiMi, sonKontrolSatirlari, tozKaldiMi,
} from '../src/aletler/parlat/parlatKurallari.js';
import { kusurKonumu } from '../src/mekanik/dondurme.js';
import { KRISTAL_KURE } from '../src/veri/esyalar.js';

const K = KRISTAL_KURE.kure;
const KUSURLAR = KRISTAL_KURE.kusurlar;
const SIZINTI = KUSURLAR.find((k) => k.renk === 'sizinti');
const bolge = (id) => BOLGELER.find((b) => b.id === id);
const yer = (id, aci) => kusurKonumu(bolge(id), aci, K);
const ovFn = (parlat, onceki, simdiki, aci = 0, surtunme = {}) =>
  ov({ parlat, surtunme, kusurlar: KUSURLAR, aci, kure: K, onceki, simdiki });
const tozlu = (ids) => {
  const p = yeniParlat();
  return { ...p, toz: { ...p.toz, ...Object.fromEntries(ids.map((id) => [id, 1])) } };
};
const hepsi = (deger) => Object.fromEntries(BOLGELER.map((b) => [b.id, deger]));

describe('bölgeler', () => {
  test('72 eşsiz bölge, merkezler 30° aralıklı', () => {
    expect(BOLGELER.length).toBe(72);
    expect(new Set(BOLGELER.map((b) => b.id)).size).toBe(72);
    expect(bolge('b-165e-75')).toEqual({ id: 'b-165e-75', boylam: -165, enlem: -75 });
    expect(bolge('b165e75')).toBeDefined();
  });

  test('bolgeBul bir noktanın bölgesini verir', () => {
    expect(bolgeBul(-30, -15)).toBe('b-15e-15');
    expect(bolgeBul(0, 0)).toBe('b15e15');
    expect(bolgeBul(-179, -89)).toBe('b-165e-75');
    expect(bolgeBul(180, 90)).toBe('b-165e75'); // 180 = -180, 90 en üst banda kırpılır
  });

  test('yeni parlat: berraklık 0,20, toz 0, mühür 0', () => {
    const p = yeniParlat();
    expect(Object.keys(p.berraklik).length).toBe(72);
    expect(Object.values(p.berraklik).every((v) => v === PARLAT.baslangic)).toBe(true);
    expect(Object.values(p.toz).every((v) => v === 0)).toBe(true);
    expect(p.muhur).toBe(0);
    expect(ortalamaBerraklik(p)).toBeCloseTo(0.2, 6);
  });

  test('ondeBolgeler açıya göre değişir', () => {
    const on0 = ondeBolgeler(0, K).map((b) => b.id);
    expect(on0).toContain('b-15e15');
    expect(on0).not.toContain('b165e15');
    const on180 = ondeBolgeler(180, K).map((b) => b.id);
    expect(on180).toContain('b165e15');
    expect(on180).not.toContain('b-15e15');
  });
});

describe('tozSerp', () => {
  test('tıklanan noktaya 60 px içindeki önde bölgeler tozlanır', () => {
    const p = yeniParlat();
    const yeni = tozSerp(p, { x: K.x, y: K.y }, 0, K);
    expect(yeni.toz['b-15e15']).toBe(1);
    expect(yeni.toz['b15e15']).toBe(1);
    expect(yeni.toz['b165e15']).toBe(0);
    expect(yeni.toz['b105e15']).toBe(0); // uzak
    expect(p.toz['b-15e15']).toBe(0); // girdi değişmedi
  });

  test('arkadaki bölge izdüşümü tıklanan yere düşse de tozlanmaz', () => {
    const y = yer('b-15e15', 180); // 180°'de bu bölge arkada
    const yeni = tozSerp(yeniParlat(), y, 180, K);
    expect(yeni.toz['b-15e15']).toBe(0);
  });
});

describe('ov', () => {
  test('tozsuz yerde ovmak berraklığı değiştirmez ve bildirir', () => {
    const y = yer('b-15e15', 0);
    const p = yeniParlat();
    const s = ovFn(p, { x: y.x - 50, y: y.y }, { x: y.x + 50, y: y.y });
    expect(s.parlat.berraklik).toEqual(p.berraklik);
    expect(s.tozsuzDokundu).toBe(true);
  });

  test('tozlu bölgede 100 px: berraklık +0,4, toz −0,4, sürtünme +0,25 (Sueda: bi tık kolay çiziliyordu)', () => {
    const y = yer('b-15e15', 0);
    const p = tozlu(['b-15e15']);
    const s = ovFn(p, { x: y.x - 50, y: y.y }, { x: y.x + 50, y: y.y });
    expect(s.parlat.berraklik['b-15e15']).toBeCloseTo(0.6, 2);
    expect(s.parlat.toz['b-15e15']).toBeCloseTo(0.6, 2);
    expect(s.surtunme['b-15e15']).toBeCloseTo(0.25, 2);
    expect(s.tozsuzDokundu).toBe(false);
    expect(p.berraklik['b-15e15']).toBe(0.2); // girdi değişmedi
  });

  test('bez yüzeyde boşluk bırakmaz: küre merkezinden ve bölge köşelerinden geçen yol da tozlu bölgeye değer', () => {
    const p = { ...yeniParlat(), toz: Object.fromEntries(BOLGELER.map((b) => [b.id, 1])) };
    for (const y of [K.y, K.y - 30]) {
      const s = ovFn(p, { x: K.x - 20, y }, { x: K.x + 20, y });
      expect(ortalamaBerraklik(s.parlat)).toBeGreaterThan(0.2);
    }
  });

  test('hızlı hareket: iki olay arasında kalan bölge de ovulur', () => {
    const y = yer('b-15e15', 0);
    const s = ovFn(tozlu(['b-15e15']), { x: y.x - 80, y: y.y }, { x: y.x + 80, y: y.y });
    expect(s.parlat.berraklik['b-15e15']).toBeGreaterThan(0.2);
  });

  test('arkadaki bölge ovulmaz', () => {
    const y = yer('b-15e15', 180);
    const s = ovFn(tozlu(['b-15e15']), { x: y.x - 30, y: y.y }, { x: y.x + 30, y: y.y }, 180);
    expect(s.parlat.berraklik['b-15e15']).toBe(0.2);
    expect(s.parlat.toz['b-15e15']).toBe(1);
  });

  test('önceki konum yoksa hiçbir şey olmaz', () => {
    const y = yer('b-15e15', 0);
    const p = tozlu(['b-15e15']);
    const s = ovFn(p, null, y);
    expect(s.parlat.berraklik).toEqual(p.berraklik);
    expect(s.tozsuzDokundu).toBe(false);
  });

  test('berraklık 1\'i geçmez; bez tozu her ovmada siler (Sueda: tozlu teslim edilmez, silinmeli)', () => {
    const y = yer('b-15e15', 0);
    const s = ovFn(tozlu(['b-15e15']), { x: y.x - 250, y: y.y }, { x: y.x + 250, y: y.y });
    expect(s.parlat.berraklik['b-15e15']).toBe(1);
    expect(s.parlat.toz['b-15e15']).toBe(0); // 500 px × 0,004 ≥ 1
    expect(s.surtunme['b-15e15']).toBeCloseTo(1.25, 6);
  });

  test('temiz (berraklık 1) yerdeki tozu silmek sürtünme biriktirir: hafif sil, fazla ovarsan çizilir', () => {
    const y = yer('b-15e15', 0);
    const p = tozlu(['b-15e15']);
    const temiz = { ...p, berraklik: { ...p.berraklik, 'b-15e15': 1 } };
    const s = ovFn(temiz, { x: y.x - 50, y: y.y }, { x: y.x + 50, y: y.y });
    expect(s.parlat.toz['b-15e15']).toBeCloseTo(0.6, 6);
    expect(s.surtunme['b-15e15']).toBeCloseTo(0.25, 6);
  });

  test('tozu silinmiş temiz camı ovmaya devam etmek de sürtünme biriktirir', () => {
    const y = yer('b-15e15', 0);
    const p = { ...yeniParlat(), berraklik: { ...yeniParlat().berraklik, 'b-15e15': 1 } };
    const s = ovFn(p, { x: y.x - 50, y: y.y }, { x: y.x + 50, y: y.y });
    expect(s.surtunme['b-15e15']).toBeCloseTo(0.25, 6);
  });

  test('tozsuz ve bulanık yeri ovmak sürtünme biriktirmez (hazırlık eksik: ceza yok, yönlendirme)', () => {
    const y = yer('b-15e15', 0);
    const s = ovFn(yeniParlat(), { x: y.x - 50, y: y.y }, { x: y.x + 50, y: y.y });
    expect(s.surtunme['b-15e15'] ?? 0).toBe(0);
    expect(s.tozsuzDokundu).toBe(true);
  });

  test('sızıntı tozluyken üstünden ovulunca mühürlenir', () => {
    const aci = 30;
    const sz = kusurKonumu(SIZINTI, aci, K);
    const p = tozSerp(yeniParlat(), sz, aci, K);
    expect(p.toz[bolgeBul(SIZINTI.boylam, SIZINTI.enlem)]).toBe(1);
    const s = ovFn(p, { x: sz.x - 125, y: sz.y }, { x: sz.x + 125, y: sz.y }, aci);
    expect(s.parlat.muhur).toBe(1);
  });

  test('sızıntı tozsuzken mühür artmaz', () => {
    const aci = 30;
    const sz = kusurKonumu(SIZINTI, aci, K);
    const s = ovFn(yeniParlat(), { x: sz.x - 125, y: sz.y }, { x: sz.x + 125, y: sz.y }, aci);
    expect(s.parlat.muhur).toBe(0);
  });

  test('sızıntı arkadayken mühür artmaz', () => {
    const aci = 200;
    const sz = kusurKonumu(SIZINTI, aci, K);
    const p = { ...yeniParlat(), toz: hepsi(1) };
    const s = ovFn(p, { x: sz.x - 125, y: sz.y }, { x: sz.x + 125, y: sz.y }, aci);
    expect(s.parlat.muhur).toBe(0);
  });
});

describe('kürenin tepesi ve dibi (Sueda: "kenarlara toz ile tıklanmıyor veya silinemiyor")', () => {
  for (const [ad, dy, id] of [['tepe', -150, 'b-15e75'], ['dip', 150, 'b-15e-75']]) {
    test(`${ad}: tıklanan yere toz serpilir ve orası ovulur`, () => {
      const n = { x: K.x - 5, y: K.y + dy };
      const p = tozSerp(yeniParlat(), n, 0, K);
      expect(p.toz[id]).toBe(1);
      const s = ovFn(p, { x: n.x - 30, y: n.y }, { x: n.x + 30, y: n.y });
      expect(s.parlat.berraklik[id]).toBeGreaterThan(0.2);
    });
  }

  // Ekranda görünen her nokta, merkezi "önde" sayılmayan bir bölgeye ait olsa da serpilip ovulabilmeli.
  for (const [ad, nokta, id] of [['tepede yan', { boylam: -50, enlem: 70 }, 'b-45e75'], ['dipte yan', { boylam: 50, enlem: -70 }, 'b45e-75']]) {
    test(`${ad}: görünen noktanın bölgesi (merkezi kenarda olsa da) serpilir ve ovulur`, () => {
      const yer = kusurKonumu(nokta, 0, K);
      expect(yer.gorunur).toBe(true); // oyuncu bu noktayı görüyor
      const p = tozSerp(yeniParlat(), yer, 0, K);
      expect(p.toz[id]).toBe(1);
      const s = ovFn(p, { x: yer.x - 10, y: yer.y }, { x: yer.x + 10, y: yer.y });
      expect(s.parlat.berraklik[id]).toBeGreaterThan(0.2);
    });
  }

  test('her bölge, öne çevrilince serpilebilir ve ovulabilir (oyun bitirilebilir)', () => {
    for (const b of BOLGELER) {
      const aci = -b.boylam;
      const yer = kusurKonumu({ boylam: b.boylam, enlem: b.enlem }, aci, K);
      const p = tozSerp(yeniParlat(), yer, aci, K);
      expect(p.toz[b.id], b.id).toBe(1);
      const s = ovFn(p, { x: yer.x - 20, y: yer.y }, { x: yer.x + 20, y: yer.y }, aci);
      expect(s.parlat.berraklik[b.id], b.id).toBeGreaterThan(0.2);
    }
  });
});

describe('sürtünme', () => {
  test('saniyede 0,6 düşer, 0\'ın altına inmez', () => {
    const s = surtunmeSogut({ a: 0.8, b: 0.2 }, 1);
    expect(s.a).toBeCloseTo(0.2, 6);
    expect(s.b).toBe(0);
  });

  test('uyarı ≥ 0,6; çizik > 1', () => {
    expect(uyarilar({ a: 0.6, b: 0.5 })).toEqual(['a']);
    expect(cizilenler({ a: 1.01, b: 1 })).toEqual(['a']);
  });
});

describe('bitiş', () => {
  const durum = (berraklik, muhur) => ({ berraklik: hepsi(berraklik), toz: hepsi(0), muhur });

  test('berraklık %90 ve mühür tamam → bitti', () => {
    expect(parlatBittiMi(durum(0.9, 1))).toBe(true);
  });
  test('mühür eksikse bitmez', () => {
    expect(parlatBittiMi(durum(0.9, 0.99))).toBe(false);
  });
  test('berraklık eksikse bitmez', () => {
    expect(parlatBittiMi(durum(0.89, 1))).toBe(false);
  });
  test('kürede toz kaldıysa bitmez (Sueda: silmeden teslim edilemesin)', () => {
    const d = durum(0.95, 1);
    expect(parlatBittiMi({ ...d, toz: { ...d.toz, 'b-15e15': 0.5 } })).toBe(false);
    expect(tozKaldiMi({ ...d, toz: { ...d.toz, 'b-15e15': 0.5 } })).toBe(true);
    expect(tozKaldiMi(d)).toBe(false);
  });
  test('eşiğin altında kalan hafif toz sayılmaz (Sueda: bulamıyorum, geçilebilsin)', () => {
    expect(PARLAT.kalanToz).toBe(0.25);
    const d = durum(0.95, 1);
    const hepsiHafif = { ...d, toz: hepsi(0.24) };
    expect(tozKaldiMi(hepsiHafif)).toBe(false);
    expect(parlatBittiMi(hepsiHafif)).toBe(true);
    expect(sonKontrolSatirlari(hepsiHafif)[3]).toBe('✓ Kürede toz yok');
  });
  test('eşik sınırı: 0,25 ve üstü tek bölgede bile kalır', () => {
    const d = durum(0.95, 1);
    expect(tozKaldiMi({ ...d, toz: { ...d.toz, 'b-15e15': 0.25 } })).toBe(true);
    expect(tozKaldiMi({ ...d, toz: { ...d.toz, 'b-15e15': 0.2499 } })).toBe(false);
  });

  test('son kontrol satırları', () => {
    expect(sonKontrolSatirlari(durum(0.2, 0.5))).toEqual([
      '✓ Çatlaklar kapandı (Onar)', '… Büyü sızıntısı mühürleniyor', '○ Berraklık %90 olunca biter', '✓ Kürede toz yok',
    ]);
    const d = durum(0.95, 1);
    expect(sonKontrolSatirlari({ ...d, toz: { ...d.toz, 'b-15e15': 0.5 } })).toEqual([
      '✓ Çatlaklar kapandı (Onar)', '✓ Büyü sızıntısı mühürlendi', '✓ Berraklık %90', '… Kalan tozu sil',
    ]);
  });
});
