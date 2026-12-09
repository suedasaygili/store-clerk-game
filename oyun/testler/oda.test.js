// Arka oda (dükkân genişletme 1, Oturum 24): sikkeyle açılır, duvar/tavan/zemin alanı ekler.
// Tasarım: docs/superpowers/specs/2026-12-09-arka-oda-design.md
import { test, expect } from 'vitest';
import { ODA, ODA_ALANLARI, ODA_FIYATI, ZEMIN_CIZGISI, odaAcikMi, odaAlanlari, odayiAc } from '../src/dekor/oda.js';
import { baslangicDurumu, yeniDukkan, satinAl, susDurumu, teslimEt, kutudanCikar, kutuyaKaldir } from '../src/tezgah/dukkan.js';
import { konumOner, yerlesebilirMi } from '../src/dekor/yerlesimKurallari.js';
import { susBul, SUSLER, satilirMi } from '../src/veri/susler.js';

const dukkanli = (ek = {}) => baslangicDurumu({ ...yeniDukkan(() => 0), sikke: 0, ...ek });
const acik = (ek = {}) => dukkanli({ genisleme: 1, ...ek });

test('oda alanları yalnız oda açıkken; sabitler tasarımdaki gibi', () => {
  expect(ODA_FIYATI).toBe(60);
  expect(ODA).toEqual({ x: 400, y: 0, w: 330, h: 130 });
  expect(ZEMIN_CIZGISI).toBe(112);
  expect(ODA_ALANLARI.zemin).toEqual([{ x: 404, y: 46, w: 322, h: 66 }]);
  expect(odaAcikMi(dukkanli().dukkan)).toBe(false);
  expect(odaAlanlari(dukkanli().dukkan)).toEqual({});
  expect(odaAcikMi(acik().dukkan)).toBe(true);
  expect(Object.keys(odaAlanlari(acik().dukkan)).sort()).toEqual(['duvar', 'tavan', 'zemin']);
});

test('odayı aç: 60 sikke düşer; yetmezse durum aynı, ileti ne kadar lazım olduğunu söyler; açıksa zaten açık', () => {
  const az = dukkanli({ sikke: 59 });
  const r1 = odayiAc(az);
  expect(r1.durum).toBe(az);
  expect(r1.ileti).toContain('1 sikke daha lazım');
  const r2 = odayiAc(dukkanli({ sikke: 60 }));
  expect(r2.durum.dukkan.sikke).toBe(0);
  expect(r2.durum.dukkan.genisleme).toBe(1);
  expect(r2.ileti).toContain('açıldı');
  const r3 = odayiAc(r2.durum);
  expect(r3.durum).toBe(r2.durum);
  expect(r3.ileti).toContain('zaten açık');
});

test('zemin süsü: altı zemin çizgisine oturur (y + h = 112), yatayda serbest', () => {
  const koltuk = susBul('kabak-koltuk');
  const ek = odaAlanlari(acik().dukkan);
  const k = konumOner(koltuk, 500, 10, ek);
  expect(k.y + koltuk.h).toBe(ZEMIN_CIZGISI);
  expect(Math.abs(k.x - 500)).toBeLessThanOrEqual(4);
  expect(yerlesebilirMi(koltuk, k, { ekAlanlar: ek }).tamam).toBe(true);
  // havada (zemine değmeden) konmaz
  expect(yerlesebilirMi(koltuk, { x: k.x, y: k.y - 8 }, { ekAlanlar: ek }).tamam).toBe(false);
});

test('oda kapalıyken zemin süsü "Yakında", ileti odayı açmaya yönlendirir; açıkken alınır ve odaya konur', () => {
  const kapali = dukkanli({ sikke: 500 });
  expect(susDurumu(kapali, 'kabak-koltuk')).toBe('yakinda');
  const r = satinAl(kapali, 'kabak-koltuk');
  expect(r.durum).toBe(kapali);
  expect(r.ileti).toContain('arka odayı aç');
  const a = acik({ sikke: 500 });
  expect(susDurumu(a, 'kabak-koltuk')).toBe('alinabilir');
  const { durum } = satinAl(a, 'kabak-koltuk');
  const yer = durum.dukkan.yerlesim['kabak-koltuk'];
  expect(yer.x).toBeGreaterThanOrEqual(ODA.x);
  expect(yer.y + susBul('kabak-koltuk').h).toBe(ZEMIN_CIZGISI);
});

test('her zemin süsü açık odaya sığar (iksir dolabı en uzunu)', () => {
  for (const s of SUSLER.filter((x) => x.yer.includes('zemin'))) {
    expect(satilirMi(s, odaAlanlari(acik().dukkan)), s.id).toBe(true);
    const { durum } = satinAl(acik({ sikke: 999 }), s.id);
    expect(durum.dukkan.yerlesim[s.id], s.id).toBeTruthy();
  }
});

test('pencere duvarı dolunca duvar süsü odaya; kapalı odaya hiç süs konmaz', () => {
  const doldur = (d) => {
    for (let i = 0; i < 40; i += 1) { // aynı süsü kutuya kaldırmadan çok kez koyamayız: duvar süslerini sırayla al
      const s = SUSLER.find((x) => x.yer.includes('duvar') && !d.dukkan.susler?.includes(x.id) && !x.yuzeyAcar);
      if (!s) break;
      d = satinAl(d, s.id).durum;
    }
    return d;
  };
  const kapali = doldur(dukkanli({ sikke: 99999 }));
  expect(Object.values(kapali.dukkan.yerlesim).every((k) => k.x < ODA.x)).toBe(true);
  const a = doldur(acik({ sikke: 99999 }));
  expect(Object.values(a.dukkan.yerlesim).some((k) => k.x >= ODA.x)).toBe(true);
});

test('duvar rafı oda duvarına konabilir ve üstüne süs alır', () => {
  const raf = susBul('duvar-rafi');
  const ek = odaAlanlari(acik().dukkan);
  expect(yerlesebilirMi(raf, { x: 420, y: 60 }, { ekAlanlar: ek }).tamam).toBe(true);
});

test('kutudan çıkan zemin süsü, oda açıksa odaya konur', () => {
  let d = satinAl(acik({ sikke: 999 }), 'hazine-sandigi').durum;
  d = kutuyaKaldir(d, 'hazine-sandigi');
  const r = kutudanCikar(d, 'hazine-sandigi');
  expect(r.ileti).toBe(null);
  expect(r.durum.dukkan.yerlesim['hazine-sandigi'].x).toBeGreaterThanOrEqual(ODA.x);
});

test('yeni dalgaya geçince oda açık kalır, odadaki süs yerinde durur', () => {
  let d = satinAl(acik({ sikke: 999 }), 'kabak-koltuk').durum;
  d = { ...d, dukkan: { ...d.dukkan, pencere: [], raf: [] } }; // dalganın son eşyası teslim edildi
  const yeni = teslimEt(d, () => 0, 0);
  expect(yeni.dukkan.genisleme).toBe(1);
  expect(yeni.dukkan.yerlesim['kabak-koltuk']).toEqual(d.dukkan.yerlesim['kabak-koltuk']);
});

import { odaIletisi } from '../src/dekor/oda.js';
import { hazirDurum, EKRANLAR } from '../src/durum/hazirDurumlar.js';

test('odadaki ileti: kapalıyken tabelaya yönlendirir, açıkken Katalog ve Düzenle\'ye', () => {
  expect(odaIletisi(dukkanli().dukkan)).toContain('tabelaya tıkla');
  expect(odaIletisi(acik().dukkan)).toContain('Düzenle');
});

test('?ekran=oda: Tezgâh sahnesi, oda kapalı, 300 sikke, bakış odada', () => {
  expect(EKRANLAR.oda).toBe('Tezgah');
  const d = hazirDurum('oda');
  expect(d.bakis).toBe('oda');
  expect(d.dukkan.sikke).toBe(300);
  expect(odaAcikMi(d.dukkan)).toBe(false);
  expect(d.esya).toBe(null);
});
