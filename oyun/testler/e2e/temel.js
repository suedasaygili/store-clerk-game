// Bütün tarayıcı testlerinin `test`'i: fareyle etrafa bakma kapalı açılır. Yoksa fare bir kutuya giderken kamera yana
// kayar ve tıklama ıskalar. Bakmayı sınayan testler `bakmayiAc(page)` ile açar.
import { test as temel, expect } from '@playwright/test';

export const test = temel.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(() => { window.__fareBakisiKapali = true; });
    await use(page);
  },
});

export { expect };

export async function bakmayiAc(page) {
  await page.evaluate(() => { window.__fareBakisiKapali = false; });
}
