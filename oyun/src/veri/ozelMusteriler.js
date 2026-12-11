// Özel müşteriler (müşteri tipleri 7. adım): adı ve hikâyesi olan, 3 kez gelen müşteriler.
// Hepsi Claude'un önerisi (Sueda gece yokken projeyi Claude'a bıraktı); sabah Sueda bakar.
// Her biri belli dalgalarda belli eşyayı getirir (dalga = pencere ve raf boşalınca gelen yeni müşteriler).
// Kalan 6'sı (Morla Teyze, Ser Tüylü, Soluk Hanım, Mırnav, Bay Tak, Yabancı) 2026-12-07'de eklendi: planlanan kendi
// eşyaları (süpürge, kolye, fener, miğfer, telefon) henüz olmadığı için hikâyesine en yakın var olan eşyayı getirirler.

/** Yaşlı Orin: oyundaki ilk kristal kürenin sahibi; kürede gelecek müşteriyi görür (kehanet). */
export const YASLI_ORIN = {
  id: 'yasli-orin',
  ad: 'Yaşlı Orin',
  musteri: { tip: 'insan-buyucu', varyant: 2 }, // Ak büyücü: beyaz sakal hazır; asasında küre
  esya: 'kristal-kure',
  dalgalar: [1, 3, 5],
  fisSozleri: [
    '"Adım Orin. Bu küre yüz yıldır benimle, dün elimden kaydı. Şimdi her şeyi bulanık gösteriyor."',
    '"Hatırladın mı beni, evlat? Küre bu sefer kendi kendine çatladı. Hayra alamet değil."',
    '"Bu son gelişim. Küreyi bir kez daha onar, sana vereceğim bir şey var."',
  ],
  kehanet: true, // son ziyaret dışında Teslim sözü kehanettir
  kehanetSozu: (tipAdi) => `Kürede biri var. Bir ${tipAdi}. Yakında pencerene gelir.`,
  teslimSozleri: [null, null, null],
  hatiraSozu: 'Bu yıldız haritasını gençken çizmiştim. Artık sende dursun.',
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
    '"Ben Grimsa, yan dükkân. Tılsımın rünleri soldu. Bakalım ne kadar becerikli çıkacaksın."',
    '"Geçen seferki fena değildi, itiraf edeyim. Bu sefer rünler iyice sönmüş ama."',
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
    '"Kardeşimi arıyorum. Kaybolmadan önce hep bu küreye bakardı. Onarırsan belki bir iz bulurum."',
    '"Kürede bir orman gördüm, kuzeyde. Bir kez daha bakmam lazım."',
    '"Onu buldum! Kardeşim de geldi, dışarıda bekliyor. Son kez onarır mısın?"',
  ],
  teslimSozleri: ['Kürede bir ok var. Onun oku bu, tanırım!', 'Kuzey ormanı… evet, oraya gidiyorum.', null],
  hatiraSozu: 'Kardeşim bu tüyü sana getirmemi istedi. İkimizden.',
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
    '"Pip derler bana! Çöplükte buldum bunu. Sen tamir et, ben satarım, kâr yarı yarıya. Şaka şaka!"',
    '"Pip geldi! Bunu pazarda takas ettim. Senin elin değince fiyatı ikiye katlanıyor."',
    '"Son malım bu, sonra kendi dükkânımı açacağım. Sen de ilk müşterim olursun!"',
  ],
  teslimSozleri: ['Harika! Bunu iki gümüşe satarım.', 'Satıldı bile! Alan sana selam söyledi.', null],
  hatiraSozu: 'İlk kazandığım bakır para bu. Sakın harcama, uğurludur!',
  hatira: 'bakir-para',
};

/** Morla Teyze: süpürgeden düşüp duran cadı; kedisi Mırmır omzunda. Kendi uçan süpürgesini getirir. */
export const MORLA_TEYZE = {
  id: 'morla-teyze',
  ad: 'Morla Teyze',
  musteri: { tip: 'insan-cadi', varyant: 0 }, // omzunda kara kedi Mırmır
  esya: 'ucan-supurge', // kendi eşyası (Oturum 17)
  dalgalar: [2, 5, 8],
  fisSozleri: [
    '"Morla Teyze derler bana. Süpürgem yere çakıldı, çalıları döküldü. Mırmır, in pencereden!"',
    '"Bir daha düştüm, evlat. Bu sefer suç bacada, ben bir şey yapmadım. Süpürge yan yan uçuyor."',
    '"Yeni süpürge aldım! Bu eskisini son bir kez bağla, vedalaşalım."',
  ],
  teslimSozleri: ['Mırmır da beğendi, bak kuyruğunu sallıyor.', 'Bacaya bir daha çarpmam artık!', null],
  hatiraSozu: 'Eski süpürgem sende kalsın. Duvara as, bakarsın gece kendi kendine uçar.',
  hatira: 'supurge',
};

/** Ser Tüylü: hep aynı ejderhadan kaçarken kalkanını göçerten şövalye; son ziyarette ejderhayı yenmiştir. */
export const SER_TUYLU = {
  id: 'ser-tuylu',
  ad: 'Ser Tüylü',
  musteri: { tip: 'insan-sovalye', varyant: 0 }, // miğferinde kocaman beyaz tüy
  esya: 'buyulu-kalkan',
  dalgalar: [3, 6, 9],
  fisSozleri: [
    '"Ben Ser Tüylü! Ejderhadan… şey, stratejik geri çekilirken kalkanım göçtü."',
    '"Aynı ejderha, aynı kalkan, aynı göçük. Ama bu sefer kaçmadım. Hızlı yürüdüm."',
    '"Ejderhayı yendim! Kalkan bu kez kaçarken değil, savaşırken göçtü. Son bir kez onar."',
  ],
  teslimSozleri: ['Bu kalkanla yarın yine… stratejik geri çekilirim.', 'Ejderha bu kalkanı görünce bir düşünür artık!', null],
  hatiraSozu: 'Bu ejderha pulu senin. Kalkanın olmasa yenemezdim.',
  hatira: 'ejderha-pulu',
};

/** Soluk Hanım: yüz yıl önce bıraktığı yüzüğü onartıp huzur bulan hayalet soylu. Nadir: bir kez gelir. */
export const SOLUK_HANIM = {
  id: 'soluk-hanim',
  ad: 'Soluk Hanım',
  musteri: { tip: 'hayalet-soylu', varyant: 0 }, // boynunda inci kolye
  esya: 'lanetli-kolye', // kendi eşyası (Oturum 17)
  dalgalar: [6],
  fisSozleri: ['"Yüz yıl önce bu kolyeyi takardım. Biri üstüne ters bir rün kazımış. Onu silersen belki rahat ederim."'],
  teslimSozleri: [null],
  hatiraSozu: 'Teşekkürler… Artık gidebilirim. Bu gül senin olsun.',
  hatira: 'solgun-gul',
};

/** Mırnav: aceleci kedi postacı; pelerini hep bir yere takılıp yırtılır. */
export const MIRNAV = {
  id: 'mirnav',
  ad: 'Mırnav',
  musteri: { tip: 'kedi-postaci', varyant: 0 }, // çantasından mektup taşıyor
  esya: 'buyulu-fener',
  dalgalar: [4, 7, 10],
  fisSozleri: [
    '"Miyav, posta! Gece turunda fenerim söndü. Çabuk olur mu, mektuplar bekler!"',
    '"Mırnav, posta! Fener gene karardı, ateşböcekleri kaçmış. Sana da bir mektup var: \'Dükkânın çok güzel.\' İmza yok."',
    '"Son turum bu, emekli oluyorum! Fenerimi bir kez daha yakar mısın?"',
  ],
  teslimSozleri: ['Miyav! Tam zamanında, mektuplar beklemez.', 'Sağ ol! Senin mektuplarını hep önce getiririm.', null],
  hatiraSozu: 'Bu pul dükkânına gelen ilk mektuptan. Senin olsun.',
  hatira: 'posta-pulu',
};

/** Kemikçi Bay Tak: unutulmuş bir kalenin son muhafızı; sonsuz sabırlı (hiç sabırsızlanmaz). */
export const BAY_TAK = {
  id: 'bay-tak',
  ad: 'Kemikçi Bay Tak',
  musteri: { tip: 'iskelet-muhafiz', varyant: 0 }, // göğsünde kale arması
  esya: 'buyulu-migfer', // kendi eşyası (Oturum 17)
  dalgalar: [4, 8, 12],
  sonsuzSabir: true,
  fisSozleri: [
    '"Kemikçi Bay Tak. Unutulmuş kalenin son muhafızıyım. Miğferin tepesi göçtü. Acele etme, bekleriz."',
    '"Kaleye kimse saldırmadı. Miğfer kendi kendine düştü. Yaşlılık, ne yapalım."',
    '"Kale müze olacakmış. Miğferim son kez düzelsin, sonra vitrine konacak."',
  ],
  teslimSozleri: ['Yeni gibi. Kale de sevinir.', 'Kemik kemiğe, miğfer başa. Teşekkürler.', null],
  hatiraSozu: 'Kalenin armasını sana bırakıyorum. Artık burayı da ben korurum.',
  hatira: 'arma',
};

/** Yabancı: başka bir dünyadan düşmüş genç; telefonu burada çalışmaz, bulduğu tılsım onu eve götürür. */
export const YABANCI = {
  id: 'yabanci',
  ad: 'Yabancı',
  musteri: { tip: 'insan-yabanci', varyant: 0 }, // elinde parlayan telefon
  esya: 'tuhaf-telefon',
  dalgalar: [7, 9, 11],
  fisSozleri: [
    '"Şey… merhaba. Bir anda buraya düştüm. Telefonumun ekranına tuhaf bir leke bulaştı, silebilir misin?"',
    '"Bu telefonu burada kimse tanımıyor. Ama ekranında bazen evimin ışıkları yanıyor."',
    '"Sanırım eve dönüyorum! Telefonumun ekranını son kez siler misin?"',
  ],
  teslimSozleri: ['Tertemiz… ama burada hiç çekmiyor. Yine de sağ ol.', 'Ekranda bir an evim göründü… eve bir yol var!', null],
  hatiraSozu: 'Telefonum burada işe yaramıyor, sende kalsın. Hoşça kal!',
  hatira: 'telefon',
};

export const OZEL_MUSTERILER = [YASLI_ORIN, GRIMSA, PIP, LIRAEL, MORLA_TEYZE, SER_TUYLU, SOLUK_HANIM, MIRNAV, BAY_TAK, YABANCI];

export const ozelBul = (id) => OZEL_MUSTERILER.find((o) => o.id === id) ?? null;

/** Pencere için müşteri kaydı: { tip, varyant, ozel }. */
export const ozelMusterisi = (o) => ({ ...o.musteri, ozel: o.id });

/** Bu dalgada gelen özel müşteriler. */
export const dalganinOzelleri = (dalga) => OZEL_MUSTERILER.filter((o) => o.dalgalar.includes(dalga));

/** Özel müşterinin bu dalgadaki ziyaret sırası (0, 1, 2); o dalgada gelmiyorsa -1. */
export const ziyaretSirasi = (o, dalga) => o.dalgalar.indexOf(dalga);
