// İncele ekranının piksel sanat çizimi. Her şey 4 kat küçük "sanat pikseli" tuvallerine çizilir
// ve 4× büyütülerek gösterilir (pixelArt: true sayesinde kenarlar keskin kalır).
import { RENK } from '../../ayarlar.js';
import { kusurKonumu } from '../../mekanik/dondurme.js';
import { catlakCizgileri } from './catlakSekli.js';
import { PALET, kureyiBoya, pikselCizgisi, bayer } from './pikselSanat.js';
import { GOVDELER, govdeSecenegi, LEKELER } from '../../yeniEsyalar/camGovde.js';

export const PIKSEL = 4;
export const CATLAK_RENGI = '#e8f4ff';
const CATLAK_GOLGE = '#1f3560';
// Onar'da kapanan çatlak: amber dikiş (Sueda: "onarıldıktan sonra belli etsin")
export const DIKIS_RENGI = '#ffd28a';
const DIKIS_GOLGE = '#7a4a1a';
const SIZINTI_KOYU = '#8c5fc0';

/** Varsa eski tuvali kullanır (sahneye geri dönülünce), yoksa yenisini açar. */
function tuval(sahne, anahtar, w, h) {
  if (sahne.textures.exists(anahtar)) sahne.textures.remove(anahtar);
  return sahne.textures.createCanvas(anahtar, w, h);
}

const nokta = (ctx, renk, x, y, w = 1, h = 1) => { ctx.fillStyle = renk; ctx.fillRect(x, y, w, h); };

/**
 * Eşyaya göre çizim seçeneği: iksir şişesinde { sise: { seviye } } (seviye Doldur'dan, yoksa eşyanın kendi seviyesi).
 * alaniCiz ve kureSanati'ye verilir; kristal kürede boş nesne.
 */
export function esyaSecenegi(durum) {
  const { esya } = durum;
  if (GOVDELER[esya?.cizim]) return govdeSecenegi(GOVDELER[esya.cizim], durum); // cam grubu: kendi gövde çizimi
  if (esya?.cizim !== 'sise') return {};
  return { sise: { seviye: durum.doldur?.seviye ?? esya.seviye } };
}

/**
 * Keçe, masa kenarı, ayak ve gölge: dönmeyen her şey. Bir kez çizilir. Sabitle'de ayak yok (küre kıskaçta).
 * Şişede ayak yerine her ekranda boyun ve mantar tıpa (sise seçeneği).
 */
export function alaniCiz(sahne, alan, kure, { ayak = true, sise = null, govde = null } = {}) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const t = tuval(sahne, 'incele-alan', w, h);
  const ctx = t.context;

  // Keçe: koyu yeşil, titreme ile hafif doku
  nokta(ctx, '#2e5238', 0, 0, w, h);
  for (let y = 0; y < 120; y++) {
    for (let x = 0; x < w; x++) {
      const tohum = ((x * 73856093) ^ (y * 19349663)) >>> 0;
      const r = (tohum % 97) / 97;
      if (r < 0.06) nokta(ctx, '#294a32', x, y);
      else if (r > 0.96) nokta(ctx, '#34593f', x, y);
    }
    // Üstten aşağı hafif kararma (mum ışığı masanın ortasına düşer)
    if (y < 14) for (let x = 0; x < w; x++) if (bayer(x, y) * 14 > y) nokta(ctx, '#264530', x, y);
  }
  // Masa kenarı (ahşap)
  nokta(ctx, '#4a2e1a', 0, 120, w, h - 120);
  nokta(ctx, '#5f3b22', 0, 120, w, 1);
  for (let x = 0; x < w; x += 23) nokta(ctx, '#3b2416', x, 121, 1, h - 121);

  if (govde) govde.alan(ctx, kure, { ayak, sise }); // cam grubu: boyun, kapak, ayak eşyanın kendi dosyasında
  else if (sise) boynuCiz(ctx, kure, sise);
  if (!ayak || sise || govde) {
    t.refresh();
    return sahne.add.image(alan.x, alan.y, 'incele-alan').setOrigin(0).setScale(PIKSEL);
  }

  ayagiCiz(ctx, kure);
  t.refresh();
  return sahne.add.image(alan.x, alan.y, 'incele-alan').setOrigin(0).setScale(PIKSEL);
}

/** Ayak (gölge, pirinç beşik, oymalı gövde, taban), sanat pikseli olarak ctx'e. Ayak ekranı da kullanır. */
export function ayagiCiz(ctx, kure) {
  // Ayağın keçedeki gölgesi
  const cx = Math.round(kure.x / PIKSEL);
  for (let y = 117; y < 121; y++) {
    const yari = 34 - (y - 117) * 2;
    for (let x = cx - yari; x < cx + yari; x++) if (bayer(x, y) < 0.75) nokta(ctx, '#1f3a27', x, y);
  }

  // Ayak: pirinç beşik + oymalı ahşap gövde + taban
  const ust = Math.round((kure.y + kure.r) / PIKSEL) - 3; // kürenin oturduğu yer
  nokta(ctx, '#2a180e', cx - 27, ust - 1, 54, 1);
  nokta(ctx, '#b08a4a', cx - 26, ust, 52, 3);
  nokta(ctx, '#e0c080', cx - 26, ust, 52, 1);
  nokta(ctx, '#7a5a2a', cx - 26, ust + 2, 52, 1);
  const govdeUst = ust + 3;
  const govdeAlt = 116;
  for (let y = govdeUst; y < govdeAlt; y++) {
    const daralma = Math.round(4 * Math.sin(((y - govdeUst) / (govdeAlt - govdeUst)) * Math.PI));
    const sol = cx - 24 + daralma;
    const sag = cx + 24 - daralma;
    nokta(ctx, '#2a180e', sol - 1, y, sag - sol + 2, 1);
    nokta(ctx, '#5a3820', sol, y, sag - sol, 1);
    nokta(ctx, '#7a4e2c', sol, y, 3, 1); // ışık alan sol kenar
    nokta(ctx, '#3b2416', sag - 3, y, 3, 1); // gölgede sağ kenar
  }
  // Oyma çizgisi ve iki küçük rün
  const oyma = Math.round((govdeUst + govdeAlt) / 2);
  nokta(ctx, '#2a180e', cx - 18, oyma, 36, 1);
  nokta(ctx, '#7a4e2c', cx - 18, oyma + 1, 36, 1);
  for (const rx of [cx - 12, cx + 10]) {
    nokta(ctx, '#e0c080', rx, oyma - 4, 1, 3);
    nokta(ctx, '#e0c080', rx - 1, oyma - 3, 3, 1);
  }
  // Taban
  nokta(ctx, '#2a180e', cx - 31, govdeAlt, 62, 5);
  nokta(ctx, '#4a2e1a', cx - 30, govdeAlt + 1, 60, 3);
  nokta(ctx, '#6b4423', cx - 30, govdeAlt + 1, 60, 1);
}

/** İksir şişesinin boynu (cam) ve mantar tıpası, gövdenin tepesinde. sise.tipa === false ise tıpa çizilmez (Doldur). */
export function boynuCiz(ctx, kure, sise = {}) {
  const cx = Math.round(kure.x / PIKSEL);
  const tepe = Math.round((kure.y - kure.r) / PIKSEL); // gövdenin üst kenarı
  const yari = 6;
  const boyunUst = tepe - 12;
  // Boyun: kontur, cam, sol kenar ışık, sağ kenar gölge
  nokta(ctx, '#0f1830', cx - yari - 1, boyunUst, 2 * yari + 2, tepe - boyunUst + 2);
  nokta(ctx, '#4677ad', cx - yari, boyunUst, 2 * yari, tepe - boyunUst + 2);
  nokta(ctx, '#9ccbe8', cx - yari, boyunUst, 2, tepe - boyunUst + 2);
  nokta(ctx, '#2e5487', cx + yari - 2, boyunUst, 2, tepe - boyunUst + 2);
  // Ağız halkası
  nokta(ctx, '#0f1830', cx - yari - 2, boyunUst - 3, 2 * yari + 4, 4);
  nokta(ctx, '#6aa0cf', cx - yari - 1, boyunUst - 2, 2 * yari + 2, 2);
  nokta(ctx, '#c4e6f6', cx - yari - 1, boyunUst - 2, 2 * yari + 2, 1);
  if (sise.tipa === false) return;
  // Mantar tıpa
  const tipaUst = boyunUst - 10;
  nokta(ctx, '#2a180e', cx - yari, tipaUst, 2 * yari, 8);
  nokta(ctx, '#a0683a', cx - yari + 1, tipaUst + 1, 2 * yari - 2, 6);
  nokta(ctx, '#c8905a', cx - yari + 1, tipaUst + 1, 2 * yari - 2, 1);
  nokta(ctx, '#6a4424', cx + yari - 3, tipaUst + 2, 2, 5);
  for (const [x, y] of [[-2, 3], [2, 4], [0, 5]]) nokta(ctx, '#7a4a28', cx + x, tipaUst + y);
}

/** Küre görüntüsü: her dönüşte yeniden boyanır. secenek: esyaSecenegi(durum) (şişede iksir). */
export function kureSanati(sahne, alan, kure, secenek = {}) {
  const R = kure.r / PIKSEL;
  const boyut = 2 * R + 3;
  const t = tuval(sahne, 'incele-kure', boyut, boyut);
  const resim = sahne.add.image(
    alan.x + kure.x - (R + 1) * PIKSEL,
    alan.y + kure.y - (R + 1) * PIKSEL,
    'incele-kure',
  ).setOrigin(0).setScale(PIKSEL);
  const veri = t.context.createImageData(boyut, boyut);
  return {
    resim,
    ciz(aci) {
      const d = kureyiBoya(R, aci, secenek);
      for (let i = 0; i < d.length; i++) {
        const [r, g, b] = (secenek.govde?.palet ?? PALET)[d[i]];
        veri.data[i * 4] = r;
        veri.data[i * 4 + 1] = g;
        veri.data[i * 4 + 2] = b;
        veri.data[i * 4 + 3] = d[i] === 0 ? 0 : 255;
      }
      t.context.putImageData(veri, 0, 0);
      t.refresh();
    },
  };
}

/** Kusur izleri için piksel tuvali (gizli katman ya da bulunanlar katmanı). */
export function kusurTuvali(sahne, alan, anahtar) {
  const w = alan.w / PIKSEL;
  const h = alan.h / PIKSEL;
  const t = tuval(sahne, anahtar, w, h);
  const resim = sahne.add.image(alan.x, alan.y, anahtar).setOrigin(0).setScale(PIKSEL);
  const ctx = t.context;
  const sp = (p) => ({ x: Math.floor(p.x / PIKSEL), y: Math.floor(p.y / PIKSEL) });
  return {
    resim,
    /** kusurlar: çizilecekler (önde olanlar), konumlar çalışma alanına göre */
    ciz(kusurlar, aci, kure) {
      ctx.clearRect(0, 0, w, h);
      for (const k of kusurlar) {
        if (k.leke && k.renk !== 'onarildi') LEKELER[k.leke](ctx, k, aci, kure, sp); // cam grubu: eşyaya özgü leke
        else if (k.renk === 'sizinti') sizintiCiz(ctx, k, aci, kure, sp);
        else if (k.renk === 'cizik') cizikCiz(ctx, k, aci, kure, sp);
        else if (k.renk === 'onarildi') catlakCiz(ctx, k, aci, kure, sp, DIKIS_RENGI, DIKIS_GOLGE);
        else catlakCiz(ctx, k, aci, kure, sp);
      }
      t.refresh();
    },
  };
}

function catlakCiz(ctx, k, aci, kure, sp, renk = CATLAK_RENGI, golge = CATLAK_GOLGE) {
  const cizgiler = catlakCizgileri(k, aci, kure).map(([a, b]) => pikselCizgisi(sp(a), sp(b)));
  // Önce gölge (bir piksel sağ alt), sonra çatlağın kendisi: derinlik hissi
  for (const c of cizgiler) for (const p of c) nokta(ctx, golge, p.x + 1, p.y + 1);
  for (const c of cizgiler) for (const p of c) nokta(ctx, renk, p.x, p.y);
  // Darbe noktası: çatlağın çıktığı yer 2×2 piksel (kolların birleştiği düğüm)
  const m = sp(catlakCizgileri(k, aci, kure)[0][0]);
  nokta(ctx, renk, m.x - 1, m.y - 1, 2, 2);
  nokta(ctx, renk, m.x, m.y);
}

/** Parlat'ta fazla ovmanın bıraktığı kalıcı ince çizik: kısa eğik çizgi, altında koyu gölge. */
export const CIZIK_RENGI = '#f6f0ff';
function cizikCiz(ctx, k, aci, kure, sp) {
  const m = sp(kusurKonumu(k, aci, kure));
  const cizgi = pikselCizgisi({ x: m.x - 3, y: m.y + 1 }, { x: m.x + 3, y: m.y - 1 });
  for (const p of cizgi) nokta(ctx, '#4a4060', p.x, p.y + 1);
  for (const p of cizgi) nokta(ctx, CIZIK_RENGI, p.x, p.y);
}

function sizintiCiz(ctx, k, aci, kure, sp) {
  // Mor damlalar küre üstünde; kenara yaklaştıkça yatayda daralır
  const derecePiksel = 180 / (Math.PI * kure.r);
  const derinlik = Math.max(0.3, Math.cos(((k.boylam + aci) * Math.PI) / 180) * Math.cos((k.enlem * Math.PI) / 180));
  for (const d of [{ dx: 0, dy: 0, r: 3 }, { dx: 14, dy: 8, r: 2 }, { dx: -12, dy: 12, r: 1.5 }, { dx: 4, dy: 22, r: 1 }]) {
    const p = sp(kusurKonumu({ boylam: k.boylam + d.dx * derecePiksel, enlem: k.enlem - d.dy * derecePiksel }, aci, kure));
    const rx = Math.max(0.5, d.r * derinlik);
    for (let y = -Math.ceil(d.r); y <= Math.ceil(d.r); y++) {
      for (let x = -Math.ceil(rx); x <= Math.ceil(rx); x++) {
        const u = (x / (rx + 0.3)) ** 2 + (y / (d.r + 0.3)) ** 2;
        if (u > 1) continue;
        if (k.muhur && bayer(p.x + x, p.y + y) < k.muhur) continue; // Parlat: mühürlendikçe seyrelir
        nokta(ctx, u > 0.55 ? SIZINTI_KOYU : RENK.sizinti, p.x + x, p.y + y);
      }
    }
  }
}
