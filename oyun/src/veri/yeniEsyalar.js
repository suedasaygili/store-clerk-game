// Listeden kalan eşyalar (2026-12-08): dört grupta, her grup kendi dosyasında (çakışma olmasın diye).
// Hikâyeye (dalgalara) dağıtılana kadar yalnız kısayolla (?ekran=…) açılır; MUSTERILER sırasına girmez.
import { ESYALAR as DIKIS } from './yeniEsyalar/dikis.js';
import { ESYALAR as METAL } from './yeniEsyalar/metal.js';
import { ESYALAR as RUN } from './yeniEsyalar/run.js';
import { ESYALAR as CAM } from './yeniEsyalar/cam.js';

export const YENI_ESYALAR = [...DIKIS, ...METAL, ...RUN, ...CAM];

/** { 'adres-anahtari': { esya, sahne } }: her eşyanın kendi kısayolları (düğme listesine girmez, yalnız adres). */
export const YENI_KISAYOLLAR = Object.fromEntries(
  YENI_ESYALAR.flatMap((esya) => Object.entries(esya.kisayollar ?? {}).map(([anahtar, sahne]) => [anahtar, { esya, sahne }])),
);

/**
 * Hikâye (Claude'un önerisi, 2026-12-09): 39 eşya 12 dalgaya dağıtılır; her eşya kendi dalgasında sıradakilerin
 * ardından pencereye gelir. İlk dalgalar tek istasyonlu eşyalar, iki-üç istasyonlular sonra; her dalgada köşeler karışık.
 */
export const DALGA_ESYALARI = {
  1: ['buyu-kitabi', 'malzeme-kesesi', 'buyulu-oklar'],
  2: ['el-cantasi', 'cagirma-cani', 'buyu-parsomeni'],
  3: ['buyulu-cizme', 'iksir-kazani', 'buyulu-mum', 'degerli-tas'],
  4: ['gorunmezlik-pecesi', 'buyu-eldiveni', 'buyulu-kupe', 'murekkep-sisesi'],
  5: ['yay', 'minyatur-sato', 'buyulu-sac-tokasi', 'kristal-parcalari'],
  6: ['muzik-kutusu', 'buyulu-bilezik', 'ejderha-yumurtasi'],
  7: ['kara-kitap', 'buyulu-zirh', 'asa', 'simya-sisesi'],
  8: ['konusan-bebek', 'buyulu-kilic', 'buyulu-ayna', 'sisede-ani'],
  9: ['isinlanma-kolyesi', 'donusum-maskesi', 'baglama-kristali'],
  10: ['cep-boyutu', 'degnek', 'kum-saati'],
  11: ['buyulu-muska', 'peri-kanadi'],
  12: ['ruh-bagi-yuzugu', 'yakalanmis-yildiz'],
};

/** O dalgada ilk kez gelen eşyaların kimlikleri. */
export const dalganinYeniEsyalari = (dalga) => DALGA_ESYALARI[dalga] ?? [];
