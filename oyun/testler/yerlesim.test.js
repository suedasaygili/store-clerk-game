// Dekorasyon yerleştirme (Sueda, 2026-12-07: "oyuncu kendi dizsin, ona da alan ayarlayalım").
import { describe, it, expect } from 'vitest';
import { IZGARA, ALANLAR, PENCERE_ICI, BOYLAR, boyu } from '../src/dekor/alanlar.js';
import { konumOner, yerlesebilirMi, yerlestir, susKonumu, yerleriniBul } from '../src/dekor/yerlesimKurallari.js';
import { SUS_YERLERI } from '../src/tezgah/susCiz.js';

const saksi = { w: 14, h: 20, yer: ['yuzey'] };
const fener = { w: 12, h: 24, yer: ['tavan'] };
const tablo = { w: 14, h: 14, yer: ['duvar'] };

describe('alanlar', () => {
  it('ızgara 4 sanat pikseli; zemin bugün yok', () => {
    expect(IZGARA).toBe(4);
    expect(ALANLAR.zemin).toEqual([]);
    expect(ALANLAR.duvar).toHaveLength(2);
  });
  it('boy sınıfları ortak kurallardaki gibi', () => {
    expect(BOYLAR).toEqual({ kucuk: { w: 12, h: 12 }, orta: { w: 16, h: 24 }, buyuk: { w: 24, h: 32 }, mobilya: { w: 40, h: 48 } });
    expect(boyu({ w: 8, h: 22 })).toBe('orta');
    expect(boyu({ w: 12, h: 12 })).toBe('kucuk');
    expect(boyu({ w: 40, h: 48 })).toBe('mobilya');
  });
});

describe('konumOner', () => {
  it('yüzey süsünün altı tezgâhta (y + h = 118), x ızgaraya oturur', () => {
    const k = konumOner(saksi, 75, 40);
    expect(k.y + saksi.h).toBe(118);
    expect((k.x - ALANLAR.yuzey[0].x) % IZGARA).toBe(0);
  });
  it('tavan süsü tavana asılır (üstü y = 1)', () => {
    expect(konumOner(fener, 230, 80).y).toBe(ALANLAR.tavan[0].y);
  });
  it('duvar süsü en yakın duvar sütununa çekilir ve içine sığar', () => {
    const sag = konumOner(tablo, 300, 50); // sağdaki tamir rafının üstü → sağ duvar
    const d = ALANLAR.duvar[1];
    expect(sag.x).toBeGreaterThanOrEqual(d.x);
    expect(sag.x + tablo.w).toBeLessThanOrEqual(d.x + d.w);
    const sol = konumOner(tablo, 0, 200);
    expect(sol.x).toBeGreaterThanOrEqual(ALANLAR.duvar[0].x);
    expect(sol.y + tablo.h).toBeLessThanOrEqual(ALANLAR.duvar[0].y + ALANLAR.duvar[0].h);
  });
  it('izinli alanı olmayan süs (zemin) için null', () => {
    expect(konumOner({ w: 40, h: 48, yer: ['zemin'] }, 100, 100)).toBeNull();
  });
});

describe('yerlesebilirMi', () => {
  it('boş yerde tamam', () => {
    expect(yerlesebilirMi(saksi, { x: 72, y: 98 })).toEqual({ tamam: true, neden: null });
  });
  it('pencerenin önünü kapatamaz', () => {
    const r = yerlesebilirMi(saksi, { x: 140, y: 98 });
    expect(r.tamam).toBe(false);
    expect(r.neden).toBe('Pencerenin önünü kapatır');
  });
  it('başka süsün üstüne binemez, yan yana değebilir', () => {
    const diger = [{ id: 'samdan', x: 80, y: 96, w: 8, h: 22 }];
    expect(yerlesebilirMi(saksi, { x: 72, y: 98 }, { digerleri: diger }).neden).toBe('Başka bir süsün üstüne gelir');
    expect(yerlesebilirMi(saksi, { x: 72, y: 98 }, { digerleri: [{ x: 86, y: 96, w: 8, h: 22 }] }).tamam).toBe(true); // x 72+14 = 86: değiyor
  });
  it('hatıra ya da rozet gibi engeli örtemez', () => {
    const r = yerlesebilirMi(tablo, { x: 216, y: 30 }, { engeller: [{ x: 219, y: 36, w: 14, h: 14, ad: 'hatıra' }] });
    expect(r).toEqual({ tamam: false, neden: 'Hatıranın üstüne gelir' });
  });
  it('alan dışına konamaz', () => {
    expect(yerlesebilirMi(tablo, { x: 20, y: 30 }).neden).toBe('Buraya konmaz: duvara konur');
  });
  it('bugünkü üç süsün varsayılan yeri geçerli', () => {
    for (const [id, y] of Object.entries(SUS_YERLERI)) {
      const yer = yerleriniBul(y);
      expect(yer.length, id).toBeGreaterThan(0);
      expect(yerlesebilirMi({ w: y.w, h: y.h, yer }, { x: y.x, y: y.y }).tamam, id).toBe(true);
    }
  });
});

describe('yerlestir ve susKonumu', () => {
  it('yerlestir yeni dükkân döner, eskisine dokunmaz', () => {
    const d = { susler: ['saksi'] };
    const y = yerlestir(d, 'saksi', { x: 72, y: 98 });
    expect(y).not.toBe(d);
    expect(y.yerlesim).toEqual({ saksi: { x: 72, y: 98 } });
    expect(d.yerlesim).toBeUndefined();
  });
  it('susKonumu: konmuşsa oradan, değilse varsayılan', () => {
    expect(susKonumu({ yerlesim: { saksi: { x: 72, y: 98 } } }, 'saksi', { x: 104, y: 98 })).toEqual({ x: 72, y: 98 });
    expect(susKonumu({}, 'saksi', { x: 104, y: 98 })).toEqual({ x: 104, y: 98 });
  });
});

describe('susOnizle (Katalog küçük resmi)', () => {
  it('süsün kutusunda boyar ve boyutunu döner', async () => {
    const { susOnizle } = await import('../src/tezgah/susCiz.js');
    const boyalar = [];
    const boyut = susOnizle('samdan', (renk, x, y, w = 1, h = 1) => boyalar.push({ x, y, w, h }));
    expect(boyut).toEqual({ w: 8, h: 22 });
    expect(boyalar.length).toBeGreaterThan(0);
    expect(boyalar.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= 8 && b.y + b.h <= 22)).toBe(true);
  });
});

describe('yeni dalga', () => {
  it('oyuncunun koyduğu yerler yeni dalgaya taşınır', async () => {
    const { baslangicDurumu, yeniDukkan, penceredenAl, raftanSec, teslimEt } = await import('../src/tezgah/dukkan.js');
    let d = baslangicDurumu({ ...yeniDukkan(), susler: ['saksi'], yerlesim: { saksi: { x: 228, y: 98 } } });
    while (d.dukkan.pencere.length) d = penceredenAl(d);
    expect(d.dukkan.pencere).toEqual([]);
    for (const id of [...d.dukkan.raf]) d = teslimEt(raftanSec(d, id).durum);
    expect(d.dukkan.pencere.length).toBeGreaterThan(0); // pencere boşalmıştı: yeni dalga geldi
    expect(d.dukkan.yerlesim).toEqual({ saksi: { x: 228, y: 98 } });
  });
});

describe('deneme kısayolu', () => {
  it('?ekran=duzenle: dükkânın başı, bütün süsler alınmış, eşya yok', async () => {
    const { hazirDurum, ekranEsyasi, EKRANLAR } = await import('../src/durum/hazirDurumlar.js');
    const { SUSLER } = await import('../src/veri/susler.js');
    expect(EKRANLAR.duzenle).toBe('Duzenle');
    const d = hazirDurum('duzenle', ekranEsyasi('duzenle'));
    expect(d.dukkan.susler).toEqual(SUSLER.map((s) => s.id));
    expect(d.esya).toBeFalsy();
  });
});
