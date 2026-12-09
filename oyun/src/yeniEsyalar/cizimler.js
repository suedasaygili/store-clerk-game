// Yeni eşyaların Tezgâh küçük resimleri ve Teslim çizimleri tek sözlükte (TezgahCiz ve TeslimSahnesi buradan bakar).
import { CIZIMLER as DIKIS } from './dikisCiz.js';
import { CIZIMLER as METAL } from './metalCiz.js';
import { CIZIMLER as RUN } from './runCiz.js';
import { CIZIMLER as CAM } from './camCiz.js';

export const YENI_CIZIMLER = { ...DIKIS, ...METAL, ...RUN, ...CAM };
