// Onar ekranının aletleri, piksel sanat: üfleç (sağ altta), alev (fareyle gelir), maşa ve cam parçası tepsisi (sol üstte),
// eriyen parçaların ışıltısı. Kıskaç ve küre Sabitle/İncele çizimleriyle aynı (onlar ayrıca çizilir).
// Önemli işaretler doğrudan pikselle çizilir (pikselleme dersi); yarı saydam renk yok.
import { PIKSEL } from '../incele/kureCiz.js';
import { pikselCizgisi } from '../incele/pikselSanat.js';

export const ALEV_RENGI = { soguk: '#5aa0e6', erime: '#f0a040', asiri: '#e04a3a' };
const R_ = {
  cerceve: '#2a180e', pirinc: '#b08a4a', pirincAcik: '#e0c080', pirincKoyu: '#7a5a2a',
  metalKoyu: '#3a3f4a', metal: '#5b6270', metalAcik: '#8a93a3', metalCerceve: '#1c1f26',
  ahsapKoyu: '#4a2e1a', ahsap: '#7a4e2c', ahsapAcik: '#9a6a3c',
  cam: '#9fd8ff', camAcik: '#e8f4ff', vana: '#c04a3a', alevIci: '#fff2b0', eriyen: '#ffd28a',
};

function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}
const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };
function blok(ctx, x, y, w, h, cerceve, { koyu, orta, acik }) {
  nokta(ctx, cerceve, x - 1, y - 1, w + 2, h + 2);
  nokta(ctx, orta, x, y, w, h);
  nokta(ctx, acik, x, y, w, 1);
  nokta(ctx, koyu, x, y + h - 1, w, 1);
}

// Alev: 7×11 sanat pikseli damla. Satır genişlikleri yukarıdan aşağı; içi açık sarı, dışı bölge rengi.
const ALEV_SATIRLARI = [1, 1, 3, 3, 5, 5, 7, 7, 7, 5, 3];
const ALEV_W = 7;
const ALEV_H = ALEV_SATIRLARI.length;

/**
 * @returns {{ alev:{ goster(nokta|null, bolge), gorunur, renkNoktasi }, tepsiKutusu, eriyenleriCiz(noktalar), isaretler }}
 * Noktalar ve kutular oyun koordinatında; eriyenleriCiz'in noktaları çalışma alanına göre.
 */
export function onarCiz(sahne, alan, { parcalar = true } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const oyun = (x, y) => ({ x: alan.x + x * PIKSEL + PIKSEL / 2, y: alan.y + y * PIKSEL + PIKSEL / 2 });

  // --- Aletler: bir kez ---
  const t = tuval(sahne, 'onar-aletler', w, h);
  const c = t.context;
  // Üfleç: masada duran pirinç gövde, ucu sol üste (küreye) bakar
  const PIRINC = { koyu: R_.pirincKoyu, orta: R_.pirinc, acik: R_.pirincAcik };
  blok(c, 175, 113, 18, 5, R_.metalCerceve, { koyu: R_.metalKoyu, orta: R_.metal, acik: R_.metalAcik }); // taban
  blok(c, 180, 94, 8, 19, R_.cerceve, PIRINC); // gövde
  nokta(c, R_.pirincAcik, 181, 95, 1, 17); // ışık alan kenar
  nokta(c, R_.cerceve, 189, 99, 4, 4); // vana
  nokta(c, R_.vana, 190, 100, 2, 2);
  const uc = pikselCizgisi({ x: 181, y: 93 }, { x: 175, y: 87 });
  for (const p of uc) nokta(c, R_.metalCerceve, p.x - 1, p.y - 1, 3, 3);
  for (const p of uc) nokta(c, R_.metal, p.x, p.y);
  nokta(c, ALEV_RENGI.soguk, 174, 86, 1, 1); // ağız
  // Maşa: tepsinin sağında, iki kol solda birleşir
  const masaKollari = [
    pikselCizgisi({ x: 38, y: 13 }, { x: 60, y: 9 }),
    pikselCizgisi({ x: 38, y: 13 }, { x: 60, y: 17 }),
  ];
  // Cam parçası tepsisi ve maşa: yalnızca eksik parçası olan eşyada (kürede dal çatlak)
  const tepsi = { x: 8, y: 8, w: 26, h: 10 };
  if (parcalar) {
    blok(c, tepsi.x, tepsi.y, tepsi.w, tepsi.h, R_.cerceve, { koyu: R_.ahsapKoyu, orta: R_.ahsap, acik: R_.ahsapAcik });
    nokta(c, R_.ahsapKoyu, tepsi.x + 2, tepsi.y + 2, tepsi.w - 4, tepsi.h - 4);
    for (const [x, y, pw, ph] of [[tepsi.x + 4, tepsi.y + 3, 5, 4], [tepsi.x + 11, tepsi.y + 4, 4, 3], [tepsi.x + 17, tepsi.y + 3, 5, 4]]) {
      nokta(c, R_.cam, x, y, pw, ph);
      nokta(c, R_.camAcik, x, y, 1, 1);
  }
  for (const kol of masaKollari) for (const p of kol) nokta(c, R_.metalCerceve, p.x - 1, p.y - 1, 3, 3);
  for (const kol of masaKollari) for (const p of kol) nokta(c, R_.metal, p.x, p.y, 1, 2);
  for (const kol of masaKollari) for (const p of kol) nokta(c, R_.metalAcik, p.x, p.y);
  }
  t.refresh();
  sahne.add.image(alan.x, alan.y, 'onar-aletler').setOrigin(0).setScale(PIKSEL).setDepth(2);

  // --- Eriyen parçalar: kaynamış cam, amber ışıltı ---
  const e = tuval(sahne, 'onar-eriyen', w, h);
  sahne.add.image(alan.x, alan.y, 'onar-eriyen').setOrigin(0).setScale(PIKSEL).setDepth(1);
  /** noktalar: eriyen parçalar; parca: takılı cam parçasının yeri (yoksa null). Çalışma alanına göre. */
  function eriyenleriCiz(noktalar, parca = null) {
    e.context.clearRect(0, 0, w, h);
    if (parca) {
      const px = Math.floor(parca.x / PIKSEL);
      const py = Math.floor(parca.y / PIKSEL);
      nokta(e.context, R_.cerceve, px - 1, py - 1, 4, 4);
      nokta(e.context, R_.cam, px, py, 3, 3);
      nokta(e.context, R_.camAcik, px, py, 1, 1);
    }
    for (const p of noktalar) nokta(e.context, R_.eriyen, Math.floor(p.x / PIKSEL), Math.floor(p.y / PIKSEL), 2, 2);
    e.refresh();
  }

  // --- Alev: fareyle gelir, bölgeye göre renk ---
  const a = tuval(sahne, 'onar-alev', ALEV_W, ALEV_H);
  const alevResmi = sahne.add.image(0, 0, 'onar-alev').setOrigin(0.5, 1).setScale(PIKSEL).setDepth(3).setVisible(false);
  let sonBolge = null;
  function alevBoya(bolge) {
    if (bolge === sonBolge) return;
    sonBolge = bolge;
    a.context.clearRect(0, 0, ALEV_W, ALEV_H);
    ALEV_SATIRLARI.forEach((gen, y) => {
      const bas = (ALEV_W - gen) / 2;
      nokta(a.context, ALEV_RENGI[bolge], bas, y, gen, 1);
      if (gen >= 5) nokta(a.context, R_.alevIci, bas + 2, y, gen - 4, 1);
    });
    a.refresh();
  }
  const alev = {
    gorunur: false,
    renkNoktasi: null, // dış alevin (0, 8) pikselinin ortası: testler rengi buradan okur
    goster(n, bolge) {
      if (!n) {
        alev.gorunur = false;
        alevResmi.setVisible(false);
        return;
      }
      alevBoya(bolge);
      const x = Math.round(n.x);
      const y = Math.round(n.y);
      alevResmi.setPosition(x, y).setVisible(true);
      alev.gorunur = true;
      alev.renkNoktasi = { x: x - (ALEV_W * PIKSEL) / 2 + PIKSEL / 2, y: y - ALEV_H * PIKSEL + 8 * PIKSEL + PIKSEL / 2 };
    },
  };

  // --- Maşadaki parça: fareyle gelir (farenin sağ altında, imleç görünür kalsın) ---
  const tp = tuval(sahne, 'onar-tutulan', 8, 6);
  nokta(tp.context, R_.metalCerceve, 0, 0, 3, 1); // maşa uçları
  nokta(tp.context, R_.metalAcik, 0, 1, 2, 1);
  nokta(tp.context, R_.cerceve, 2, 1, 6, 5);
  nokta(tp.context, R_.cam, 3, 2, 4, 3);
  nokta(tp.context, R_.camAcik, 3, 2, 1, 1);
  tp.refresh();
  const tutulanResim = sahne.add.image(0, 0, 'onar-tutulan').setOrigin(0).setScale(PIKSEL).setDepth(3).setVisible(false);
  const tutulanParca = {
    gorunur: false,
    renkNoktasi: null, // parçanın (5, 3) pikselinin ortası
    goster(n) {
      tutulanParca.gorunur = Boolean(n);
      tutulanResim.setVisible(tutulanParca.gorunur);
      if (!n) return;
      const x = Math.round(n.x) + 6;
      const y = Math.round(n.y) + 6;
      tutulanResim.setPosition(x, y);
      tutulanParca.renkNoktasi = { x: x + 5 * PIKSEL + PIKSEL / 2, y: y + 3 * PIKSEL + PIKSEL / 2 };
    },
  };

  // --- Kapanma parlaması: çatlak kapandığı an kısa süre görünür ---
  const PARLAMA = [
    '....a....',
    '....p....',
    '...ppp...',
    '..ppppp..',
    'appppppa.',
    '..ppppp..',
    '...ppp...',
    '....p....',
    '....a....',
  ];
  const pt = tuval(sahne, 'onar-parlama', 9, 9);
  PARLAMA.forEach((satir, y) => [...satir].forEach((c, x) => {
    if (c === 'p') nokta(pt.context, '#fff6d0', x, y);
    if (c === 'a') nokta(pt.context, R_.eriyen, x, y);
  }));
  pt.refresh();
  const parlamaResmi = sahne.add.image(0, 0, 'onar-parlama').setOrigin(0.5).setScale(PIKSEL * 2).setDepth(3).setVisible(false);
  let parlamaSayaci = null;
  const parlama = {
    gorunur: false,
    renkNoktasi: null,
    /** n: oyun koordinatı; sure ms sonra söner */
    parla(n, sure = 600) {
      const x = Math.round(n.x);
      const y = Math.round(n.y);
      parlamaResmi.setPosition(x, y).setVisible(true);
      parlama.gorunur = true;
      parlama.renkNoktasi = { x: x - 1, y: y - 1 }; // merkez pikselin içi
      if (parlamaSayaci) parlamaSayaci.remove();
      parlamaSayaci = sahne.time.delayedCall(sure, () => {
        parlamaResmi.setVisible(false);
        parlama.gorunur = false;
      });
    },
  };

  const kutuBas = { x: alan.x + (tepsi.x - 1) * PIKSEL, y: alan.y + (tepsi.y - 1) * PIKSEL };
  return {
    alev,
    tutulanParca,
    parlama,
    tepsiKutusu: parcalar ? { ...kutuBas, w: (tepsi.w + 2) * PIKSEL, h: (tepsi.h + 2) * PIKSEL } : { x: -1, y: -1, w: 0, h: 0 },
    eriyenleriCiz,
    isaretler: {
      ufluc: oyun(184, 104),
      tepsi: oyun(tepsi.x + 6, tepsi.y + 5),
      masa: oyun(masaKollari[0][10].x, masaKollari[0][10].y),
    },
  };
}
