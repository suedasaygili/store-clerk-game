// Rün grubu eşyalarının istasyon çizimleri (Rün, Sil, Taş yuvası ve Teslim aynı çizimi kullanır).
// Her eşya: boya(c, esya, { golge, tasli }) → 200 × 140 sanat pikselik tuvale (çalışma alanı) eşyayı çizer.
//   golge: keçedeki gölge rengi; tasli: false → Taş yuvası ekranı (yuvalar boş, taşları istasyon çizer).
// bitince(c, esya): rünler bitince ışık katmanına eklenen (ör. mumun alevi). Çizimler esya_cizim.py tasarımına sadık,
// istasyon için büyütülüp rünlere yer açılmış hâli. Phaser kullanmaz.
import { bolgeCizim } from './bolgeCiz.js';

const W = 200;
const H = 140;

/** ops(c) ile bölge çizimini kurar ve tuvale boyar (gölge 3 piksel sağ altta, kenar bandı 2 piksel). */
function ciz(c, golge, ops) {
  const b = bolgeCizim(W, H, 1);
  ops(b);
  b.boya(c, 0, 0, { bant: 2, golge: golge ? { renk: golge, kay: 3 } : null });
}

export const RUN_ZEMINLERI = {
  // Büyü parşömeni: iki ahşap çubuk arasında açık kâğıt; sağ alt köşesi yırtılıp yerine konmuş, solda kırmızı mühür.
  parsomen: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.rect(40, 20, 159, 113, 'kagit');
        b.poly([[134, 113], [141, 96], [150, 99], [159, 88], [159, 113]], 'kagit'); // yırtık köşe (kendi bölgesi: kenarı belli)
        b.rect(36, 12, 163, 19, 'ahsap');
        b.rect(36, 114, 163, 121, 'ahsap');
        for (const [x, y] of [[32, 15], [167, 15], [32, 117], [167, 117]]) b.elips(x, y, 4, 5, 'kahve');
        b.elips(56, 104, 6, 6, 'kirmizi'); // mühür
        for (const y of [84, 90, 96]) b.ust(68, y, 128 - (y - 84) * 3, y, '#cdb184'); // solmuş yazı satırları
        b.ust(54, 101, 55, 102, '#ffb4a8');
      });
    },
  },
  // Büyülü mum: bronz tabakta krem mum, eriyen damlalar; fitili kopmuş (kısa kütük, kopan parça tabakta).
  // Rün (Kenaz) bitince fitilin üstünde alev yanar (Teslim balonunun altında kalsın diye mum aşağıda).
  mum: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.elips(100, 123, 44, 7, 'bronz');
        b.elips(100, 121, 36, 4, 'bronz');
        b.rect(76, 56, 123, 119, 'krem');
        b.elips(100, 56, 23, 4, 'krem');
        b.rect(80, 58, 83, 70, 'krem'); b.elips(81, 71, 2, 2, 'krem', 99); // damla
        b.rect(115, 58, 117, 64, 'krem');
        b.rect(99, 47, 101, 54, 'siyah'); // kopmuş fitil
        b.cizgi(132, 121, 141, 117, 'siyah', 2); // kopan parça
      });
    },
    bitince(c) {
      const b = bolgeCizim(W, H, 1);
      b.poly([[100, 28], [108, 40], [105, 47], [95, 47], [92, 40]], 'turuncu');
      b.elips(100, 42, 3, 4, 'sari');
      b.ust(99, 41, 100, 43, '#fffbe0');
      b.boya(c, 0, 0, { bant: 2 });
    },
  },
};
