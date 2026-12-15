// Dil altyapısı (Sueda 2026-12-12: "oyuna İngilizce eklemek de gerekebilir"). Saf çevirmen: Türkçe metin → İngilizce.
import { describe, it, expect } from 'vitest';
import { cevirmenKur, baslangicDili } from '../src/dil/dil.js';

const sozluk = {
  'Katalog': 'Catalog',
  'Kâse çatlamış.': 'The bowl is cracked.',
  'Dikkatli ol.': 'Careful.',
  'Kristal küre': 'Crystal ball',
};
const kaliplar = {
  'Ödeme: +{n}': 'Payment: +{n}',
  '{esya} hazır!': '{esya} is ready!',
  '{x} ile {y}': '{y} and {x}',
};

describe('cevirmen', () => {
  const c = () => cevirmenKur({ sozluk, kaliplar });

  it('tam eşleşmeyi çevirir', () => {
    expect(c().cevir('Katalog')).toBe('Catalog');
  });

  it('kalıptaki sayıyı taşır', () => {
    expect(c().cevir('Ödeme: +10')).toBe('Payment: +10');
  });

  it('kalıptaki metin parçasını da çevirir, sıra değişebilir', () => {
    expect(c().cevir('Kristal küre hazır!')).toBe('Crystal ball is ready!');
    expect(c().cevir('Katalog ile Kristal küre')).toBe('Crystal ball and Catalog');
  });

  it('satır satır ve cümle cümle çevirir', () => {
    expect(c().cevir('Katalog\nKristal küre')).toBe('Catalog\nCrystal ball');
    expect(c().cevir('Kâse çatlamış. Dikkatli ol.')).toBe('The bowl is cracked. Careful.');
  });

  it('kalıbın içindeki çok cümleli parça da çevrilir; iki nokta da cümle ayırır', () => {
    const x = cevirmenKur({ sozluk: { Ayla: 'Ayla', 'Dikkatli ol.': 'Careful.', 'Kâse çatlamış.': 'The bowl is cracked.', 'Şuna bak:': 'Look at this:' }, kaliplar: { '{ad}: {soz}': '{ad}: {soz}' } });
    expect(x.cevir('Ayla: Kâse çatlamış. Dikkatli ol.')).toBe('Ayla: The bowl is cracked. Careful.');
    expect(x.cevir('Şuna bak: Kâse çatlamış.')).toBe('Look at this: The bowl is cracked.');
    expect(x.eksikler()).toEqual([]);
  });

  it('küçük harfle geçen adı büyük harfli girdiden çevirir; {x:k} ilk harfi küçültür', () => {
    const x = cevirmenKur({ sozluk: { 'Kristal küre': 'Crystal ball' }, kaliplar: { '{esya} hâlâ pırıl pırıl.': 'The {esya:k} still shines.' } });
    expect(x.cevir('kristal küre')).toBe('crystal ball');
    expect(x.cevir('Kristal küre hâlâ pırıl pırıl.')).toBe('The crystal ball still shines.');
  });

  it('ardışık cümleleri öbekleyerek tanır (iki cümlelik girdi + tek cümlelik girdi)', () => {
    const x = cevirmenKur({ sozluk: { Ayla: 'Ayla', 'Hm. Tam olması gerektiği gibi.': 'Hm. Just as it should be.', 'Yarın yağmur var.': 'Rain tomorrow.' }, kaliplar: { '{ad}: {soz}': '{ad}: {soz}', 'Ben geldim! {esya} parlıyor.': 'I\'m back! {esya} shines.' } });
    expect(x.cevir('Ayla: Hm. Tam olması gerektiği gibi. Yarın yağmur var.')).toBe('Ayla: Hm. Just as it should be. Rain tomorrow.');
    expect(x.cevir('Ben geldim! Ayla parlıyor. Yarın yağmur var.')).toBe('I\'m back! Ayla shines. Rain tomorrow.');
    expect(x.eksikler()).toEqual([]);
  });

  it('yüzdeyi İngilizce sıraya çevirir', () => {
    expect(c().cevir('%90')).toBe('90%');
  });

  it('{_ad} yer tutucusu çevrilemeyen (oyuncunun yazdığı) ismi aynen bırakır', () => {
    const x = cevirmenKur({ sozluk: { Kedi: 'Cat' }, kaliplar: { '{_ad} müşteriyi oyaladı': '{_ad} kept the customer busy' } });
    expect(x.cevir('Pamukçuk müşteriyi oyaladı')).toBe('Pamukçuk kept the customer busy');
    expect(x.cevir('Kedi müşteriyi oyaladı')).toBe('Cat kept the customer busy');
    expect(x.eksikler()).toEqual([]);
  });

  it('{n}, {a}, {b} yalnız sayı yakalar, önceki cümleyi yutmaz', () => {
    const x = cevirmenKur({ sozluk: { 'Kedi saklandı.': 'The cat hid.' }, kaliplar: { '{n} kupa kaldır.': 'Lift {n} cups.' } });
    expect(x.cevir('Kedi saklandı. 3 kupa kaldır.')).toBe('The cat hid. Lift 3 cups.');
  });

  it('tırnaklı sözü tırnaksız girdiden çevirir', () => {
    expect(c().cevir('"Kâse çatlamış." Dikkatli ol.')).toBe('The bowl is cracked. Careful.');
  });

  it('yan yana iki yer tutucuda doğru bölme noktasını bulur', () => {
    const x = cevirmenKur({ sozluk: { 'İksir şişesinde': 'the potion bottle', 'parlatma tablası': 'polishing kit' }, kaliplar: { '{yer} {alet} kullanılmaz': 'No {alet} needed on {yer}' } });
    expect(x.cevir('İksir şişesinde parlatma tablası kullanılmaz')).toBe('No polishing kit needed on the potion bottle');
  });

  it('harfsiz metni (sayı, simge) olduğu gibi bırakır, eksik saymaz', () => {
    const x = c();
    expect(x.cevir('120')).toBe('120');
    expect(x.cevir('✕')).toBe('✕');
    expect(x.cevir('')).toBe('');
    expect(x.eksikler()).toEqual([]);
  });

  it('bilinmeyen metni Türkçe bırakır ve eksik listesine yazar', () => {
    const x = c();
    expect(x.cevir('Bilinmeyen söz')).toBe('Bilinmeyen söz');
    expect(x.eksikler()).toEqual(['Bilinmeyen söz']);
  });

  it('zaten İngilizce olan metni (çevirinin kendisi) eksik saymaz', () => {
    const x = c();
    expect(x.cevir('Catalog')).toBe('Catalog');
    expect(x.cevir('Payment: +4')).toBe('Payment: +4');
    expect(x.eksikler()).toEqual([]);
  });

  it('daha çok sabit yazı içeren kalıp önce denenir', () => {
    const x = cevirmenKur({ sozluk: { Ayla: 'Ayla', 'Kristal küre': 'Crystal ball' }, kaliplar: { '{ad}: {soz}': '{ad}: {soz}', 'Ödeme: +{n}': 'Payment: +{n}' } });
    expect(x.cevir('Ödeme: +6')).toBe('Payment: +6');
    expect(x.cevir('Ayla: Kristal küre')).toBe('Ayla: Crystal ball');
  });

  it('baştaki/sondaki boşluğu korur', () => {
    expect(c().cevir('  Katalog ')).toBe('  Catalog ');
  });
});

describe('baslangicDili', () => {
  it('adresteki ?dil= her şeyden önce gelir', () => {
    expect(baslangicDili({ arama: '?dil=en', kayitli: 'tr', tarayici: 'tr-TR' })).toBe('en');
    expect(baslangicDili({ arama: '?ekran=oda&dil=tr', kayitli: 'en', tarayici: 'en-US' })).toBe('tr');
  });
  it('sonra kayıtlı seçim', () => {
    expect(baslangicDili({ arama: '', kayitli: 'en', tarayici: 'tr-TR' })).toBe('en');
  });
  it('seçim yoksa tarayıcı Türkçeyse Türkçe, değilse İngilizce', () => {
    expect(baslangicDili({ arama: '', kayitli: null, tarayici: 'tr-TR' })).toBe('tr');
    expect(baslangicDili({ arama: '', kayitli: null, tarayici: 'de-DE' })).toBe('en');
  });
  it('bilinmeyen değerleri yok sayar', () => {
    expect(baslangicDili({ arama: '?dil=fr', kayitli: 'xx', tarayici: 'tr' })).toBe('tr');
  });
});

describe('İngilizce sözlük', async () => {
  const { BOLUMLER } = await import('../src/dil/en/index.js');

  it('aynı Türkçe yazı iki bölümde farklı çevrilmez', () => {
    const gorulen = {};
    const cakisan = [];
    for (const [bolum, b] of Object.entries(BOLUMLER)) {
      for (const [tr, en] of [...Object.entries(b.SOZLUK), ...Object.entries(b.KALIPLAR ?? {})]) {
        if (gorulen[tr] && gorulen[tr].en !== en) cakisan.push(`${tr}: ${gorulen[tr].bolum}="${gorulen[tr].en}" ${bolum}="${en}"`);
        gorulen[tr] = { en, bolum };
      }
    }
    expect(cakisan).toEqual([]);
  });

  it('kalıptaki yer tutucular iki dilde aynı', () => {
    const adlar = (s) => [...s.matchAll(/\{(\w+)(?::[kBa])?\}/g)].map((m) => m[1]).sort().join(',');
    const yanlis = Object.values(BOLUMLER).flatMap((b) => Object.entries(b.KALIPLAR ?? {}))
      .filter(([tr, en]) => adlar(tr) !== adlar(en)).map(([tr]) => tr);
    expect(yanlis).toEqual([]);
  });
});
