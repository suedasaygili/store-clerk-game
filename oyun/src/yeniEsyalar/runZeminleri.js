// Rün grubu eşyalarının istasyon çizimleri (Rün, Sil, Taş yuvası ve Teslim aynı çizimi kullanır).
// Her eşya: boya(c, esya, { golge, tasli }) → 200 × 140 sanat pikselik tuvale (çalışma alanı) eşyayı çizer.
//   golge: keçedeki gölge rengi; tasli: false → Taş yuvası ekranı (yuvalar boş, taşları istasyon çizer).
// bitince(c, esya): rünler bitince ışık katmanına eklenen (ör. mumun alevi). Çizimler esya_cizim.py tasarımına sadık,
// istasyon için büyütülüp rünlere yer açılmış hâli. Phaser kullanmaz.
import { bolgeCizim } from './bolgeCiz.js';
import { pikselCizgisi } from '../aletler/incele/pikselSanat.js';
import { cizgiNoktalari } from '../aletler/run/runKurallari.js';

// Rün ekranındaki ışık mürekkebinin renkleri (runCiz.RUN_RENK ile aynı; döngüsel import olmasın diye burada)
const ISIK = { koyu: '#2a8aa8', ana: '#7fe8ff', acik: '#e8ffff' };
const W = 200;
const H = 140;

/** Bir rünü yanmış hâliyle (Rün ekranındaki gibi 2 piksel kalın ışık) c'ye çizer; run.orta px, c sanat pikseli. */
function isikliRun(c, run) {
  const nokta = (renk, x, y, w = 1, h = 1) => { c.fillStyle = renk; c.fillRect(x, y, w, h); };
  for (const cizgi of run.cizgiler) {
    const n = cizgiNoktalari(run, cizgi).map((p) => ({ x: Math.floor(p.x / 4), y: Math.floor(p.y / 4) }));
    for (let k = 1; k < n.length; k++) {
      for (const p of pikselCizgisi(n[k - 1], n[k])) { nokta(ISIK.koyu, p.x + 1, p.y + 1, 2, 2); nokta(ISIK.ana, p.x, p.y, 2, 2); nokta(ISIK.acik, p.x, p.y); }
    }
  }
}

/** Taş yuvası eşyasının taşları (yerine oturmuş): her yuvada taş boyunda oval, parıltılı. Yuva ortası Taş ekranındaki gibi 2 piksel aşağıda. */
function tasliYuvalar(b, esya, yuvalar = esya.tasYuvasi.yuvalar) {
  const { tas } = esya.tasYuvasi;
  for (const { cx, cy } of yuvalar) {
    b.elips(cx, cy - 2, tas.w / 2 - 1, tas.h / 2 - 1, tas.malzeme);
    b.ust(cx - Math.round(tas.w / 4), cy - 2 - Math.round(tas.h / 4), cx - Math.round(tas.w / 4), cy - 2 - Math.round(tas.h / 4), '#ffffff');
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { // kapalı tırnaklar (Taş ekranındaki gibi köşelerde)
      const x = cx + dx * (tas.w / 2 - 1);
      const y = cy - 2 + dy * (tas.h / 2 - 1);
      b.rect(x - 1, y - 1, x + 1, y + 1, 'altin');
    }
  }
}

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
  // Büyülü küpe: çift altın küpe, damla yeşil taşlı. Soldaki parlak (rünü ışıkta), sağdaki sönük (gri taş, oyuk rün).
  // Sağdakinin rünü çizilince taşı da parlar: ikisi eşlenir.
  kupe: {
    boya(c, esya, { golge }) {
      const sol = esya.parlakKupe.orta.x / 4;
      const sag = esya.runler[0].orta.x / 4;
      ciz(c, golge, (b) => {
        for (const x of [sol, sag]) {
          b.halka(x, 22, 7, 2, 'altin');
          b.cizgi(x - 1, 30, x - 1, 39, 'altin', 3);
          b.poly([[x, 40], [x + 26, 80], [x, 122], [x - 26, 80]], x === sol ? 'camYesil' : 'camSonuk');
        }
        b.ust(sol - 8, 58, sol - 7, 60, '#ffffff');
      });
      isikliRun(c, { ...esya.runler[0], orta: esya.parlakKupe.orta });
    },
    bitince(c, esya) {
      const x = esya.runler[0].orta.x / 4;
      const b = bolgeCizim(W, H, 1);
      b.poly([[x, 40], [x + 26, 80], [x, 122], [x - 26, 80]], 'camYesil');
      b.ust(x - 8, 58, x - 7, 60, '#ffffff');
      b.boya(c, 0, 0, { bant: 2 });
      isikliRun(c, esya.runler[0]);
    },
  },
  // Büyülü saç tokası: altın iğneli toka, pembe mineli oval levha, solda mor taş, sağda iki küçük pembe çiçek.
  toka: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.rect(24, 90, 166, 94, 'altin'); // iğne (levhanın altından geçer)
        b.elips(166, 88, 4, 6, 'altin'); // kopça
        b.elips(104, 64, 58, 34, 'altin');
        b.elips(104, 64, 52, 28, 'pembe');
        b.elips(58, 64, 7, 7, 'camMor');
        for (const [x, y] of [[150, 40], [158, 52]]) { b.elips(x, y, 6, 6, 'pembe'); b.ust(x - 1, y - 1, x, y, '#fff2a0'); }
        b.ust(55, 61, 56, 62, '#ffffff');
      });
    },
  },
  // Asa: yatık ahşap asa; uca doğru kalınlaşan oymalı gövdede iki rün, altın bilezik, ucunda sarı yıldız kristal.
  // Sil'de gövdeyi kurum kaplar (Sil istasyonu esya.lanet'ten çizer).
  asa: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.rect(14, 70, 70, 77, 'ahsap');
        b.rect(8, 68, 15, 79, 'kahve');
        b.poly([[62, 66], [146, 54], [146, 90], [62, 81]], 'ahsap');
        b.rect(146, 52, 152, 92, 'altin');
        const yildiz = [];
        for (let k = 0; k < 10; k++) {
          const a = -Math.PI / 2 + (k * Math.PI) / 5;
          const r = k % 2 ? 9 : 21;
          yildiz.push([170 + Math.cos(a) * r, 72 + Math.sin(a) * r]);
        }
        b.poly(yildiz, 'sari');
        b.ust(165, 66, 166, 67, '#fffbe0');
      });
    },
  },
  // Büyülü ayna: yatık el aynası; altın oval çerçeve, mavi cam, sağda sap. Sil'de camı kara çatlak (esya.lanet) kaplar.
  ayna: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.rect(132, 70, 184, 82, 'altin'); // sap
        b.elips(186, 76, 4, 8, 'altin');
        b.elips(84, 76, 50, 38, 'altin');
        b.elips(84, 76, 42, 30, 'camMavi');
        for (const [x, y] of [[84, 40], [84, 112], [36, 76]]) b.elips(x, y, 3, 3, 'camKirmizi'); // çerçeve taşları
        b.ust(58, 56, 63, 57, '#ffffff'); b.ust(56, 58, 57, 62, '#ffffff'); // camın parıltısı
      });
    },
  },
  // Dönüşüm maskesi: krem yüz maskesi, kara göz delikleri, kırmızı ağız, tepede kalmış iki mor hayvan kulağı.
  // Sil'de alnı yarım kalmış mor büyü (esya.lanet) kaplar.
  maske: {
    boya(c, esya, { golge }) {
      ciz(c, golge, (b) => {
        b.poly([[41, 44], [64, 24], [73, 48]], 'mor');
        b.poly([[159, 44], [136, 24], [127, 48]], 'mor');
        b.poly([[46, 52], [100, 40], [154, 52], [150, 100], [122, 132], [78, 132], [50, 100]], 'krem');
        b.rect(64, 76, 91, 90, 'siyah');
        b.rect(109, 76, 136, 90, 'siyah');
        b.cizgi(66, 112, 134, 112, 'kirmizi', 3);
        b.ust(60, 52, 66, 52, '#ffffff');
      });
    },
  },
  // Değnek: yatık ahşap sap, ucunda kahve halka; halkanın ortasındaki mor taş (Taş yuvası ekranında yuva boş: tasli false).
  degnek: {
    boya(c, esya, { golge, tasli }) {
      ciz(c, golge, (b) => {
        b.rect(14, 66, 133, 86, 'ahsap');
        b.elips(12, 76, 6, 12, 'kahve');
        b.halka(152, 76, 22, 6, 'kahve');
        b.elips(152, 76, 15, 15, 'bronz'); // taşın oturduğu tabla
        if (tasli) tasliYuvalar(b, esya);
      });
    },
  },
  // Büyülü muska: iki altın zincirle asılı altın baklava; ortada yeşil taş, altında rün.
  muska: {
    boya(c, esya, { golge, tasli }) {
      ciz(c, golge, (b) => {
        b.cizgi(58, 22, 98, 42, 'altin', 2);
        b.cizgi(140, 22, 100, 42, 'altin', 2);
        b.poly([[100, 40], [160, 90], [100, 136], [40, 90]], 'altin');
        b.elips(100, 74, 14, 17, 'altin'); // taşın tablası (kenarı belli olsun diye ayrı bölge)
        if (tasli) tasliYuvalar(b, esya);
      });
    },
  },
  // Ruh bağı yüzüğü: kalın gümüş halka, tepesinde gümüş tabla ve camgöbeği taş; rün halkanın altında.
  'ruh-yuzugu': {
    boya(c, esya, { golge, tasli }) {
      ciz(c, golge, (b) => {
        b.halka(100, 84, 44, 20, 'gumus');
        b.elips(100, 38, 13, 13, 'gumus'); // taşın tablası
        if (tasli) tasliYuvalar(b, esya);
      });
    },
  },
  // Büyülü bilezik: kalın gümüş halka, dört yuvada mavi taş; ikisi (saglam) hep yerinde, ikisi Taş yuvasında oturtulur.
  bilezik: {
    boya(c, esya, { golge, tasli }) {
      ciz(c, golge, (b) => {
        b.halka(100, 70, 52, 18, 'gumus');
        for (const { cx, cy } of [...esya.tasYuvasi.yuvalar, ...esya.tasYuvasi.saglam]) b.elips(cx, cy - 2, 11, 10, 'gumus'); // taş tablaları
        tasliYuvalar(b, esya, esya.tasYuvasi.saglam);
        if (tasli) tasliYuvalar(b, esya);
      });
    },
  },
};
