// İngilizce sözlük: anahtar oyundaki Türkçe metnin kendisi. Bölümler ayrı dosyalarda.
// Yazım: docs/yazim-rehberi.md "İngilizce" bölümü (doğal, konuşur gibi; çeviri kokmasın).
import * as arayuz from './arayuz.js';
import * as kure from './kure.js';
import * as esyalar from './esyalar.js';
import * as musteriler from './musteriler.js';
import * as ozelMusteriler from './ozelMusteriler.js';
import * as dekor from './dekor.js';
import * as aletler from './aletler.js';
import * as petSandik from './petSandik.js';
import * as miniOyunlar from './miniOyunlar.js';
import * as yeniEsyalarCamDikis from './yeniEsyalarCamDikis.js';
import * as yeniEsyalarMetalRun from './yeniEsyalarMetalRun.js';
import * as acilis from './acilis.js';

export const BOLUMLER = { arayuz, kure, esyalar, musteriler, ozelMusteriler, dekor, aletler, petSandik, miniOyunlar, yeniEsyalarCamDikis, yeniEsyalarMetalRun, acilis };

export const SOZLUK = Object.assign({}, ...Object.values(BOLUMLER).map((b) => b.SOZLUK));
export const KALIPLAR = Object.assign({}, ...Object.values(BOLUMLER).map((b) => b.KALIPLAR ?? {}));
