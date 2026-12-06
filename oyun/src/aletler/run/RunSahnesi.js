// Rün (rün kalemi) ekranı: koruyucu tılsımın sönük rünleri sırayla yeniden çizilir. (Görev 5'te dolacak)
import { AletEkrani } from '../../kalip/AletEkrani.js';
import { runCiz } from './runCiz.js';

export class RunSahnesi extends AletEkrani {
  constructor() {
    super({ key: 'Run', adim: 2, geri: 'akis', ileri: { etiket: 'Teslim et ›', sahne: 'Teslim' } });
  }

  calismaAlaniniKur(alan) {
    this.cizim = runCiz(this, alan);
  }

  bittiMi() { return false; }
}
