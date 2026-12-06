// Özel müşteriler (müşteri tipleri 7. adım): adı ve hikâyesi olan, 3 kez gelen müşteriler.
// Hepsi Claude'un önerisi (Sueda gece yokken projeyi Claude'a bıraktı); sabah Sueda bakar.
// Her biri belli dalgalarda belli eşyayı getirir (dalga = pencere ve raf boşalınca gelen yeni müşteriler).
// Kendi eşyası gereken diğer 6 özel müşteri (Morla Teyze, Ser Tüylü, Soluk Hanım, Mırnav, Bay Tak, Yabancı)
// eşyaları yapılınca eklenir.

/** Yaşlı Orin: oyundaki ilk kristal kürenin sahibi; kürede gelecek müşteriyi görür (kehanet). */
export const YASLI_ORIN = {
  id: 'yasli-orin',
  ad: 'Yaşlı Orin',
  musteri: { tip: 'insan-buyucu', varyant: 2 }, // Ak büyücü: beyaz sakal hazır; asasında küre
  esya: 'kristal-kure',
  dalgalar: [1, 3, 5],
  fisSozleri: [
    '"Ben Orin. Bu küre yüz yıldır benimle… Düşürdüm, artık geleceği bulanık gösteriyor."',
    '"Yine ben, evlat. Küre bu sefer kendi kendine çatladı… Bir uyarı mı acaba?"',
    '"Son kez geldim. Bu küreyi bir kez daha onar, sonra sana bir şey vereceğim."',
  ],
  kehanet: true, // son ziyaret dışında Teslim sözü kehanettir
  kehanetSozu: (tipAdi) => `Kürede yakında gelecek birini görüyorum: bir ${tipAdi}.`,
  teslimSozleri: [null, null, null],
  hatiraSozu: 'Bu yıldız haritası artık senin. Dükkânın hep aydınlık olsun.',
  hatira: 'yildiz-haritasi',
};

/** Grimsa: komşu cüce usta; çok titiz, işini sınar. */
export const GRIMSA = {
  id: 'grimsa',
  ad: 'Grimsa',
  musteri: { tip: 'cuce-demirci', varyant: 0 }, // sakal örgüsünde altın halkalar
  esya: 'koruyucu-tilsim',
  dalgalar: [2, 4, 6],
  fisSozleri: [
    '"Komşu dükkândan Grimsa. Bakalım ellerin ne kadar hünerli. Tılsımın rünleri soldu."',
    '"Yine ben. Geçen sefer fena değildi… Bu kez rünler daha derin sönmüş."',
    '"Son sınav, usta. Bunu da yaparsan şapka çıkarırım."',
  ],
  teslimSozleri: ['Hıh. Fena değil… ama ben daha iyisini yapardım.', 'Fena değil. Gerçekten fena değil.', null],
  hatiraSozu: 'Al şu nalı, kapına as. Burası usta dükkânı, herkes bilsin.',
  hatira: 'nal',
};

/** Lirael: kayıp kardeşini arayan elf okçu; kürede iz arar. */
export const LIRAEL = {
  id: 'lirael',
  ad: 'Lirael',
  musteri: { tip: 'elf-okcu', varyant: 0 }, // saçında gümüş tüy
  esya: 'kristal-kure',
  dalgalar: [7, 9, 11],
  fisSozleri: [
    '"Kardeşimi arıyorum… Son gördüğümde bu küreye bakıyordu. Onarırsan belki bir iz görürüm."',
    '"Kürede bir orman gördüm, kuzeyde. Bir kez daha bakmam lazım."',
    '"Onu buldum! Kardeşim de geldi, dışarıda bekliyor. Son kez onarır mısın?"',
  ],
  teslimSozleri: ['Kürede… bir ok görüyorum. Onun okuydu bu!', 'Kuzey ormanı… evet, oraya gidiyorum.', null],
  hatiraSozu: 'Bu tüyü kardeşimle birlikte sana bırakıyoruz. Teşekkürler, usta.',
  hatira: 'gumus-tuy',
};

/** Pip: goblin hurdacı; bulduğu kırık şeyleri tamir ettirip satar, hep pazarlık eder. */
export const PIP = {
  id: 'pip',
  ad: 'Pip',
  musteri: { tip: 'goblin-tuccar', varyant: 0 }, // omzunda hurda dişli
  esya: 'koruyucu-tilsim',
  dalgalar: [8, 10, 12],
  fisSozleri: [
    '"Pip derler bana! Çöplükte buldum bunu. Tamir et, satarım, kâr yarı yarıya… şaka şaka!"',
    '"Yine Pip! Pazarda takas ettim. Senin elin değince fiyatı ikiye katlanıyor."',
    '"Son malım bu, sonra kendi dükkânımı açacağım. Sen de ilk müşterim olursun!"',
  ],
  teslimSozleri: ['Harika! Bunu iki gümüşe satarım.', 'Satıldı bile! Alan sana selam söyledi.', null],
  hatiraSozu: 'Bu benim ilk kazandığım bakır para. Uğur getirsin!',
  hatira: 'bakir-para',
};

export const OZEL_MUSTERILER = [YASLI_ORIN, GRIMSA, PIP, LIRAEL];

export const ozelBul = (id) => OZEL_MUSTERILER.find((o) => o.id === id) ?? null;

/** Pencere için müşteri kaydı: { tip, varyant, ozel }. */
export const ozelMusterisi = (o) => ({ ...o.musteri, ozel: o.id });

/** Bu dalgada gelen özel müşteriler. */
export const dalganinOzelleri = (dalga) => OZEL_MUSTERILER.filter((o) => o.dalgalar.includes(dalga));

/** Özel müşterinin bu dalgadaki ziyaret sırası (0, 1, 2); o dalgada gelmiyorsa -1. */
export const ziyaretSirasi = (o, dalga) => o.dalgalar.indexOf(dalga);
