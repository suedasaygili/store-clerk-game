// Sesleri ve müziği Web Audio ile çalar (dosya yok). Tarayıcılar ilk dokunuştan önce ses çaldırmaz:
// müzik ilk tıklamada/tuşta başlar. Testler window.__ses ile neyin çaldığına bakar.
import { sesAyariniOku, sesAyariniYaz, sesiCevir, sesTarifi, calinsinMi, MUZIK, muzikNotalari } from './sesKurallari.js';

const depo = () => { try { return globalThis.localStorage; } catch { return null; } };

let ayar = sesAyariniOku(depo());
let baglam = null;
let ana = null; // tüm seslerin ana düğmesi (aç/kapa burada)
let muzikKazanc = null;
let gurultuTamponu = null;
let muzik = null; // { zamanlayici, sonrakiDongu }
let dokunuldu = false;
const son = {};
const calinanlar = [];
const dinleyiciler = new Set();

function baglamiAl() {
  if (baglam) return baglam;
  // Testler: gerçek ses motoru kapalı (başsız tarayıcıda işlemciyi yiyip yavaş testleri zaman aşımına itiyordu).
  // Neyin çaldığı yine `calinanlar`a yazılır; e2e/ses.spec.js motoru açar.
  if (globalThis.__sesMotoruKapali && !globalThis.__sesMotoruAcik) return null;
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  try { baglam = new AC(); } catch { return null; }
  ana = baglam.createGain();
  ana.gain.value = ayar.acik ? 1 : 0;
  ana.connect(baglam.destination);
  // 1 sn beyaz gürültü (ovma, çekiç tozu)
  gurultuTamponu = baglam.createBuffer(1, baglam.sampleRate, baglam.sampleRate);
  const v = gurultuTamponu.getChannelData(0);
  for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  return baglam;
}

/** Bir parçayı t anında çalar (hedef: ana ya da müzik kazancı). */
function parcaCal(p, t, hedef) {
  const kazanc = baglam.createGain();
  const bas = t + p.baslangic;
  const bitis = bas + p.sure;
  kazanc.gain.setValueAtTime(0.0001, bas);
  kazanc.gain.exponentialRampToValueAtTime(p.ses, bas + Math.min(0.01, p.sure / 4) + (p.yumusak ?? 0));
  kazanc.gain.exponentialRampToValueAtTime(0.0001, bitis);
  kazanc.connect(hedef);
  let kaynak;
  if (p.tur === 'gurultu') {
    kaynak = baglam.createBufferSource();
    kaynak.buffer = gurultuTamponu;
    const suzgec = baglam.createBiquadFilter();
    suzgec.type = 'bandpass';
    suzgec.frequency.value = p.suzgec ?? 1500;
    kaynak.connect(suzgec).connect(kazanc);
  } else {
    kaynak = baglam.createOscillator();
    kaynak.type = p.tur;
    kaynak.frequency.setValueAtTime(p.frekans, bas);
    if (p.bitisFrekans) kaynak.frequency.exponentialRampToValueAtTime(p.bitisFrekans, bitis);
    kaynak.connect(kazanc);
  }
  kaynak.start(bas);
  kaynak.stop(bitis + 0.02);
}

/** Bir alet sesini çalar. Ses kapalıysa ya da az önce çaldıysa (ovma) hiçbir şey yapmaz. */
export function sesCal(ad, secenek) {
  if (!ayar.acik) return false;
  const simdi = performance.now();
  if (!calinsinMi(ad, simdi, son[ad])) return false;
  son[ad] = simdi;
  calinanlar.push(ad);
  const b = baglamiAl();
  if (!b) return true;
  if (b.state === 'suspended') b.resume();
  for (const p of sesTarifi(ad, secenek)) parcaCal(p, b.currentTime + 0.005, ana);
  return true;
}

// --- Müzik: 200 ms'de bir önümüzdeki döngüyü zamanlar ---
const vurusSn = 60 / MUZIK.tempo;
const NOTALAR = muzikNotalari();

function donguyuZamanla(t0, hedef) {
  for (const n of NOTALAR) {
    parcaCal({ tur: n.tur, frekans: n.frekans, baslangic: n.zaman * vurusSn, sure: n.sure * vurusSn, ses: n.ses,
      yumusak: n.parca === 'pad' ? 0.4 : 0 }, t0, hedef);
  }
}

function muzigiBaslat() {
  if (muzik || !ayar.acik) return;
  const b = baglamiAl();
  if (!b) { muzik = { zamanlayici: null, kazanc: null }; return; }
  if (b.state === 'suspended') b.resume();
  // Her başlatmada yeni kazanç: kapatınca önceden zamanlanmış notalar bununla birlikte susar, açınca üst üste binmez.
  muzikKazanc = b.createGain();
  muzikKazanc.gain.value = 0.8;
  muzikKazanc.connect(ana);
  muzik = { sonrakiDongu: b.currentTime + 0.3, kazanc: muzikKazanc };
  const dongu = MUZIK.dongu * vurusSn;
  const zamanla = () => {
    while (muzik && muzik.sonrakiDongu < b.currentTime + 1) {
      donguyuZamanla(muzik.sonrakiDongu, muzik.kazanc);
      muzik.sonrakiDongu += dongu;
    }
  };
  zamanla();
  muzik.zamanlayici = setInterval(zamanla, 200);
}

function muzigiDurdur() {
  if (!muzik) return;
  clearInterval(muzik.zamanlayici);
  const k = muzik.kazanc;
  if (k) { k.gain.setTargetAtTime(0, baglam.currentTime, 0.05); setTimeout(() => k.disconnect(), 400); }
  muzik = null;
}

export const sesAcikMi = () => ayar.acik;

/** Sesi aç/kapa; seçim tarayıcıda saklanır (oyun yeniden açılınca da geçerli). */
export function sesiAcKapa() {
  ayar = sesiCevir(ayar);
  sesAyariniYaz(depo(), ayar);
  if (ana) ana.gain.setTargetAtTime(ayar.acik ? 1 : 0, baglam.currentTime, 0.05);
  if (ayar.acik) { if (dokunuldu) muzigiBaslat(); } else muzigiDurdur();
  dinleyiciler.forEach((f) => f(ayar.acik));
  return ayar.acik;
}

export function sesDegisinceHaberVer(f) { dinleyiciler.add(f); return () => dinleyiciler.delete(f); }

/** Sayfaya ilk dokunuş/tuşta müzik başlar (tarayıcı kuralı). */
export function sesiKur(pencere) {
  const ilk = () => {
    dokunuldu = true;
    pencere.removeEventListener('pointerdown', ilk, true);
    pencere.removeEventListener('keydown', ilk, true);
    muzigiBaslat();
  };
  pencere.addEventListener('pointerdown', ilk, true);
  pencere.addEventListener('keydown', ilk, true);
  pencere.__ses = { calinanlar, acikMi: () => ayar.acik, muzikCaliyor: () => !!muzik, baglamDurumu: () => baglam?.state ?? null };
}
