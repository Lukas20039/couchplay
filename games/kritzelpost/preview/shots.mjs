// Screenshots der Preview: node games/kritzelpost/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13 und iPhone SE. Ausgabe: .jait/shots/kritzelpost-*.png (Repo-Root).
import { chromium, devices } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5220/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
const browser = await chromium.launch();
const errors = [];
/** Elemente, die über den Bildschirm oder (Texte) über ihre Karte hinausragen. */
const overflow = () => {
  const bad = [...document.querySelectorAll("#root *")].filter((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1) && !e.closest(".kp-options");
  });
  const cards = [...document.querySelectorAll(".kp-card__text")].filter((e) => e.scrollHeight > e.clientHeight + 1);
  return [...bad, ...cards].map((e) => e.className);
};
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  for (const key of ["tv-intro", "tv-work&n=8", "tv-vote&n=8", "tv-stamps&n=6", "tv-stamps&n=5", "tv-vote&n=4", "tv-vote&n=3", "tv-final&n=8", "tv-final&n=4"]) {
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForTimeout(1200);
    const bad = await tv.evaluate(overflow);
    if (bad.length > 0) errors.push(`${key}: ragt hinaus: ${bad.join(", ")}`);
    await tv.screenshot({ path: `${out}/kritzelpost-${key.replace("&n=", "-")}.png` });
  }
  for (const [device, suffix] of [["iPhone 13", ""], ["iPhone SE", "-se"]]) {
    const ctx = await browser.newContext({ ...devices[device] });
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of ["ctl-write", "ctl-draw", "ctl-describe", "ctl-vote", "ctl-stamps"]) {
      await phone.goto(`${base}?scene=${key}`);
      await phone.waitForTimeout(700);
      const bad = await phone.evaluate(overflow);
      if (bad.length > 0) errors.push(`${key}${suffix}: ragt hinaus: ${bad.join(", ")}`);
      await phone.screenshot({ path: `${out}/kritzelpost-${key}${suffix}.png` });
    }
    await ctx.close();
  }
} finally {
  await browser.close();
}
if (errors.length > 0) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("ok");
