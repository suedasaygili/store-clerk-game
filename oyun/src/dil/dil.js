// Dil seçimi ve çevirmen (Sueda 2026-12-12: "Oyuna İngilizce eklemek de gerekebilir, böylece kitleyi arttırırız").
// Oyunun kaynağı Türkçe kalır. İngilizce seçilince ekrana çıkan her yazı burada, Türkçe metnin kendisini anahtar
// olarak kullanan sözlükten çevrilir. Böylece 150 dosyaya dokunmadan tek noktadan çevrilir. Phaser kullanmaz.
//
// Sıra: tam eşleşme → kalıp ('Ödeme: +{n}') → satır satır → cümle cümle. Bulunamayan parça Türkçe kalır ve
// `eksikler()` listesine yazılır; testler bu listenin boş kaldığını denetler.

export const DILLER = ['tr', 'en'];

const HARF = /\p{L}/u;
const CUMLE_SONU = /(?<=[.!?…:])\s+/g; // "Yalnız şuna bak: Çatlak büyümüş." de iki parça
// Bu adlı yer tutucular yalnız sayı yakalar ('{n} kupa kaldırabilirsin' önceki cümleyi yutmasın)
const SAYI_ADLARI = new Set(['n', 'a', 'b', 'i', 'fiyat', 'gun']);
const kacis = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function harfBicimi(s, bicim) {
  if (!bicim || !s) return s;
  if (bicim === 'a') return `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s[0].toLowerCase()}${s.slice(1)}`; // "an elf"
  return (bicim === 'k' ? s[0].toLowerCase() : s[0].toUpperCase()) + s.slice(1);
}

function kalipDerle(tr, en) {
  const adlar = [];
  const parcalar = []; // { yazi } ya da { ad } sırayla
  const govde = tr.split(/(\{\w+(?::[kBa])?\})/).map((p) => {
    const m = p.match(/^\{(\w+)(?::[kBa])?\}$/);
    if (m) { adlar.push(m[1]); parcalar.push({ ad: m[1] }); return SAYI_ADLARI.has(m[1]) ? '([+-]?\\d[\\d.,]*)' : '(.+?)'; }
    if (p) parcalar.push({ yazi: p });
    return kacis(p);
  }).join('');
  return { re: new RegExp(`^${govde}$`, 's'), adlar, parcalar, en };
}
const SAYI = /^[+-]?\d[\d.,]*$/;

export function cevirmenKur({ sozluk = {}, kaliplar = {} } = {}) {
  const tam = new Map(Object.entries(sozluk));
  // Daha çok sabit yazı içeren kalıp daha özeldir, önce denenir ('Ödeme: +{n}', '{ad}: {soz}'dan önce).
  const sabitUzunluk = (tr) => tr.replace(/\{\w+(?::[kBa])?\}/g, '').length;
  const kaliplarDerli = Object.entries(kaliplar).sort(([a], [b]) => sabitUzunluk(b) - sabitUzunluk(a)).map(([tr, en]) => kalipDerle(tr, en));
  const ingilizce = new Set(Object.values(sozluk));
  const ingilizceKaliplar = Object.values(kaliplar).sort((a, b) => sabitUzunluk(b) - sabitUzunluk(a)).map((en) => kalipDerle(en, en));
  const eksik = new Set();
  const onbellek = new Map();


  // Kaydetmeden dener: bulamazsa null.
  function dene(s, derinlik, bolumle = true) {
    if (!HARF.test(s)) return s.replace(/%(\d+)/g, '$1%'); // Türkçe "%90" → "90%"
    if (tam.has(s)) return tam.get(s);
    if (ingilizce.has(s)) return s;
    // Tırnaklı müşteri sözü ("Düşürdüm…" fişte tırnaksız birleşir): tırnaksız hâli denenir
    if (s.includes('"')) { const c = dene(s.replaceAll('"', ''), derinlik, bolumle); if (c !== null) return c; }
    // Küçük harfle geçen ad ("kristal küre"): büyük harfli sözlük girdisinden, küçük harfle döner.
    const ilk = s[0];
    if (ilk !== ilk.toLocaleUpperCase('tr')) {
      const buyuk = ilk.toLocaleUpperCase('tr') + s.slice(1);
      if (tam.has(buyuk)) return harfBicimi(tam.get(buyuk), 'k');
    }
    if (derinlik > 3) return null;
    for (const k of kaliplarDerli) {
      if (!k.re.test(s)) continue;
      const degerler = esle(k.parcalar, 0, s, 0, derinlik);
      if (!degerler) continue;
      // {ad:k} → ilk harf küçük ("the {esya:k}"), {ad:B} → ilk harf büyük
      return k.en.replace(/\{(\w+)(?::([kBa]))?\}/g, (_, ad, bicim) => harfBicimi(degerler[ad], bicim));
    }
    // Zaten İngilizce (çevrilmiş bir yazı yeniden verildi): parçaları da tanınıyorsa olduğu gibi kalır.
    for (const k of ingilizceKaliplar) {
      const m = s.match(k.re);
      if (m && m.slice(1).every((p) => dene(p, derinlik + 1) === p)) return s;
    }
    // Birden çok cümle (müşteri fişi parçaları birleştirir): ardışık cümleleri öbekleyip her öbeği tanımaya çalışır
    // ("Hm. Tam olması gerektiği gibi." tek girdi, "Gelecek yine net." ayrı girdi olabilir).
    if (bolumle) return cumleleriOble(s, derinlik);
    return null;
  }

  // Yer tutucuya düşen parça çevrilebiliyorsa değerini döner; {__ad} hep aynen, {_ad} çevrilemezse aynen.
  function yerTutucu(ad, parca, derinlik) {
    if (!parca) return null;
    if (SAYI_ADLARI.has(ad)) return SAYI.test(parca) ? parca : null;
    if (ad.startsWith('__')) return parca;
    return dene(parca, derinlik + 1) ?? (ad.startsWith('_') ? parca : null);
  }

  // Kalıbı geri izleyerek eşler: yan yana iki yer tutucuda ("{yer} {alet} kullanılmaz") her bölme noktası denenir.
  function esle(parcalar, i, s, konum, derinlik, degerler = {}) {
    if (i === parcalar.length) return konum === s.length ? degerler : null;
    const p = parcalar[i];
    if (p.yazi !== undefined) return s.startsWith(p.yazi, konum) ? esle(parcalar, i + 1, s, konum + p.yazi.length, derinlik, degerler) : null;
    const sonraki = parcalar[i + 1];
    if (!sonraki) {
      const c = yerTutucu(p.ad, s.slice(konum), derinlik);
      return c === null ? null : { ...degerler, [p.ad]: c };
    }
    // Sonraki parça yazıysa onun geçtiği her yerde, yer tutucuysa her boşlukta bölmeyi dene (kısadan uzuna)
    const ayrac = sonraki.yazi ?? ' ';
    for (let j = s.indexOf(ayrac, konum + 1); j !== -1; j = s.indexOf(ayrac, j + 1)) {
      const c = yerTutucu(p.ad, s.slice(konum, j), derinlik);
      if (c === null) continue;
      const kalan = esle(parcalar, i + 1, s, sonraki.yazi !== undefined ? j : j + 1, derinlik, { ...degerler, [p.ad]: c });
      if (kalan) return kalan;
    }
    return null;
  }

  function cumleleriOble(s, derinlik) {
    const cumleler = s.split(CUMLE_SONU);
    if (cumleler.length < 2) return null;
    const araliklar = s.match(CUMLE_SONU);
    const n = cumleler.length;
    const oge = (i, j) => cumleler.slice(i, j).map((c, k) => c + (i + k < j - 1 ? araliklar[i + k] : '')).join('');
    // en[i]: i'den sona kadarın çevirisi (null: olmaz). Uzun öbek önce denenir.
    const en = new Array(n + 1).fill(null);
    en[n] = '';
    for (let i = n - 1; i >= 0; i--) {
      for (let j = n; j > i; j--) {
        if (en[j] === null || (i === 0 && j === n)) continue;
        const c = dene(oge(i, j), derinlik + 1, false);
        if (c !== null) { en[i] = c + (j < n ? araliklar[j - 1] : '') + en[j]; break; }
      }
    }
    return en[0];
  }

  // Bölerek çevirir; bulunamayan en küçük parçayı eksik listesine yazar.
  function parcala(s) {
    const c = dene(s, 0);
    if (c !== null) return c;
    if (s.includes('\n')) return s.split('\n').map(parcala).join('\n');
    const cumleler = s.split(CUMLE_SONU);
    if (cumleler.length > 1) {
      const araliklar = s.match(CUMLE_SONU);
      return cumleler.map((p, i) => parcala(p) + (araliklar[i] ?? '')).join('');
    }
    eksik.add(s);
    return s;
  }

  function cevir(metin) {
    if (metin === null || metin === undefined) return metin;
    const s = String(metin);
    if (onbellek.has(s)) return onbellek.get(s);
    const bas = s.match(/^\s*/)[0];
    const son = s.slice(bas.length).match(/\s*$/)[0];
    const ic = s.slice(bas.length, s.length - son.length);
    const sonuc = ic ? bas + parcala(ic) + son : s;
    onbellek.set(s, sonuc);
    return sonuc;
  }

  return { cevir, eksikler: () => [...eksik] };
}

// Hangi dille açılır: adresteki ?dil= → kayıtlı seçim → tarayıcı dili (Türkçe değilse İngilizce).
export function baslangicDili({ arama = '', kayitli = null, tarayici = '' } = {}) {
  const adres = new URLSearchParams(arama).get('dil');
  if (DILLER.includes(adres)) return adres;
  if (DILLER.includes(kayitli)) return kayitli;
  return String(tarayici).toLowerCase().startsWith('tr') ? 'tr' : 'en';
}
