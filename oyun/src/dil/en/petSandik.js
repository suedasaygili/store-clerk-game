// Evcil hayvan, sahiplenme kartı, sandık, müşteri galerisi.
const TUR = { Kedi: 'cat', Köpek: 'dog', Kurbağa: 'frog' };
const RENK = {
  Kedi: { Tekir: 'Tabby', Sarman: 'Ginger', Kara: 'Black', Beyaz: 'White', 'Üç renkli': 'Calico', Smokin: 'Tuxedo' },
  Köpek: { Sarı: 'Yellow', 'Kahve-beyaz': 'Brown and white', Benekli: 'Spotted', Gri: 'Gray' },
  Kurbağa: { Yeşil: 'Green', Mavi: 'Blue', Kristal: 'Crystal', Ateş: 'Fire' },
};
// "Tekir kedi yatağına yerleşti!" gibi iletiler için renk + tür birleşimleri
const BIRLESIMLER = Object.fromEntries(Object.entries(RENK).flatMap(([tur, renkler]) => Object.entries(renkler)
  .map(([tr, en]) => [`${tr} ${tur.toLocaleLowerCase('tr')}`, `${en} ${TUR[tur]}`])));

// İsimsiz hayvanın iletileri tür adıyla ("Kedi müşteriyi oyaladı" → "The cat kept…"); isimli hayvanın adı aynen kalır
const ISIMSIZ = Object.fromEntries(Object.entries(TUR).flatMap(([tr, en]) => [
  [`${tr} müşteriyi oyaladı`, `The ${en} kept the customer busy`],
  [`${tr} yatağına yerleşti!`, `The ${en} settled into its bed!`],
  [`${tr} kupalardan birinin altına saklandı.`, `The ${en} is hiding under one of the cups.`],
  [`Buldun! ${tr} çok şaşırdı`, `Found it! The ${en} is so surprised`],
  [`Son hakta buldun! (${tr} sevindi)`, `Found on the last try! (The ${en} is happy)`],
  [`${tr} buradaymış!`, `There's the ${en}!`],
]));

export const SOZLUK = {
  ...ISIMSIZ,
  Köpek: 'Dog', Kurbağa: 'Frog',
  ...Object.assign({}, ...Object.values(RENK)),
  ...BIRLESIMLER,
  'Bu seçim yok': 'That choice isn\'t available',
  'Yatağa kim gelsin?': 'Who gets the bed?',
  'Sahiplen ›': 'Adopt ›',
  'İsim:': 'Name:',
  'yaz (isteğe bağlı)': 'type (optional)',
  'Hayvanın ismi': 'Pet\'s name',
  'Bu seçim kalıcı, dükkânın tek hayvanı o olacak.': 'This is for keeps. It\'ll be the shop\'s only pet.',

  // Sandık
  'SANDIK': 'CHEST',
  'Boş': 'Empty',
  'Yarım kalan işleri burada saklayabilirsin.': 'You can keep half-done jobs here.',
  'MALZEMELER': 'MATERIALS',
  'Tamirden ara sıra artar. Tıkla, seç: üç aynı ya da üç farklı birleşir.': 'Left over from repairs now and then. Click to pick: three of a kind or three different ones combine.',
  'Tamirden ara sıra artar.': 'Left over from repairs now and then.',
  'Tıkla, seç:': 'Click to pick:',
  'üç aynı ya da üç farklı birleşir.': 'three of a kind or three different ones combine.',
  'Tepsideki işi sakla ›': 'Store the job in the tray ›',
  'Birleştir ›': 'Combine ›',
  'Boşalt': 'Clear',
  'Tılsımlar': 'Charms',
  'yok. Üç malzeme birleştir.': 'none. Combine three materials.',
  'yok.': 'none.',
  'Üç malzeme birleştir.': 'Combine three materials.',
  'Vitrin boş. Tılsıma tıkla, vitrine koy.': 'Display is empty. Click a charm to put it on display.',
  'Vitrin boş.': 'Display is empty.',
  'Tılsıma tıkla, vitrine koy.': 'Click a charm to put it on display.',
  'Tılsım sandığa döndü.': 'The charm went back in the chest.',
  'Üç malzeme seçtin. Birleştir ya da boşalt.': 'You picked three materials. Combine or clear.',
  'Kilitli. Anahtarı kimde acaba?': 'Locked. Who could have the key?',
  'Bu anahtar dükkânın eski sahibindeydi. Köşedeki sandığı açar. Artık senin.': 'This key belonged to the shop\'s old owner. It opens the chest in the corner. It\'s yours now.',
  'Acelesi yok, sonra uğrarım! Kolay gelsin.': 'No rush, I\'ll swing by later! Have a good one.',
  'Anlıyorum, işiniz çok. Sonra uğrarım.': 'I understand, you\'re busy. I\'ll come back later.',
  'Hıh. Tamam, sonra gelirim.': 'Hmph. Fine, I\'ll come back.',
  'Beklerim. Ben hep beklerim.': 'I\'ll wait. I always wait.',
  'Olur, hiç acelem yok. Sonra uğrarım.': 'Sure, I\'m in no hurry. I\'ll come back later.',
  'Tamam tamam, dönüşte alırım!': 'Okay, okay, I\'ll grab it on my way back!',
  'Tepside eşya yok.': 'Nothing in the tray.',
  'Bu iş bitti, müşterisine ver.': 'This one\'s done. Give it to its owner.',
  'Bu işe daha başlamadın, rafta bekleyebilir.': 'You haven\'t started this one yet. It can wait on the shelf.',
  'Sandık dolu, önce birini bitir.': 'The chest is full. Finish one first.',
  'Kristal tozu': 'Crystal dust', 'Rün tozu': 'Rune dust', 'Ay ipliği': 'Moon thread', 'Ejder pulu': 'Dragon scale',
  'Kristal tılsım': 'Crystal charm', 'Rün tılsımı': 'Rune charm', 'Ay tılsımı': 'Moon charm', 'Ejder tılsımı': 'Dragon charm',
  'Gökkuşağı tılsımı': 'Rainbow charm',
  'Ay': 'Moon', 'Ejder': 'Dragon', 'Gökkuşağı': 'Rainbow', // "Birleştir: Ay ›" (tılsımın ilk kelimesi)
  'Üç malzeme seç.': 'Pick three materials.',
  'Üç aynı ya da üç farklı malzeme seç.': 'Pick three of a kind or three different materials.',
  'Vitrinde zaten bir tılsım var.': 'There\'s already a charm on display.',

  // Müşteri galerisi
  '‹ Önceki': '‹ Previous',
  'Sonraki ›': 'Next ›',
  'Tezgâha dön ›': 'Back to bench ›',
  'İfade:': 'Face:',
  'Renk:': 'Color:',
  'normal': 'normal',
  'sabirsiz': 'impatient',
  'mutlu': 'happy',
  'memnun': 'content',
  'uzgun': 'sad',
};

export const KALIPLAR = {
  ...Object.fromEntries(Object.entries(TUR).map(([tr, en]) => [`${tr} yatağına +{n} sikke getirmiş`, `The ${en} brought +{n} coins to its bed`])),
  '{__ad}|': '{__ad}|', // isim yazılırken imleç
  '{__ad} müşteriyi oyaladı': '{__ad} kept the customer busy',
  '{__ad} yatağına +{n} sikke getirmiş': '{__ad} brought +{n} coins to its bed',
  '{__ad} yatağına yerleşti!': '{__ad} settled into its bed!',
  '{tur} yakında': '{tur} coming soon',
  '{tur} · yakında': '{tur} · coming soon',
  'Tepsideki {ad}: sakla ›': 'Store the {ad:k} from the tray ›',
  'Birleştir: {ad} ›': 'Combine: {ad} ›',
  'Vitrinde: {ad} (geri al)': 'On display: {ad} (take back)',
  'Başka {ad} yok.': 'No more {ad:k}.',
  'Önce tepsideki {ad} bitsin ya da onu da sandığa koy.': 'Finish the {ad:k} in the tray first, or put it in the chest too.',
  'Yeterli {ad} yok.': 'Not enough {ad:k}.',
  '{ad} hazır!': '{ad} is ready!',
  '{ad} yok.': 'No {ad:k}.',
  '{ad} vitrinde. Sıradaki müşteri görürse alır.': '{ad} is on display. The next customer might buy it.',
  'Müşteri tipleri ({n}) · sayfa {a}/{b}': 'Customer types ({n}) · page {a}/{b}',
  'İfade: {x}': 'Face: {x}',
  'Renk: {a}/3': 'Color: {a}/3',
};
