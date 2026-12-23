// Screenshots der Preview: node games/letztesprozent/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13, iPhone SE und 360×640. Ausgabe: .jait/shots/letztesprozent-*.png (Repo-Root).
// Prüft außerdem jedes einzelne Rätsel darauf, ob Frage und Auflösung auf den Bildschirm passen.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5227/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const TV = ["tv-intro", "tv-step-50", "tv-step-1", "tv-question", "tv-reveal", "tv-jackpot", "tv-final"];
const PHONE = ["ctl-step", "ctl-question", "ctl-locked", "ctl-reveal", "ctl-reveal-wrong", "ctl-jackpot", "ctl-final"];
const PHONES = [
  ["", { ...devices["iPhone 13"] }],
  ["-se", { ...devices["iPhone SE"] }],
  ["-360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
];

/** Läuft in der Seite: was ragt über den Rand oder überlappt den Nachbarn? */
const check = () => {
  const bad = [...document.querySelectorAll("#root *")].find((e) => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1);
  });
  if (bad) return `über den Rand: ${bad.getAttribute("class") ?? bad.tagName}`;
  const stage = document.querySelector(".lp-stage")?.getBoundingClientRect();
  if (stage) {
    for (const e of document.querySelector(".lp-stage").children) {
      const r = e.getBoundingClientRect();
      if (r.top < stage.top - 1 || r.bottom > stage.bottom + 1) return `Mitte läuft um ${Math.round(Math.max(stage.top - r.top, r.bottom - stage.bottom))} px über: ${e.className}`;
    }
  }
  for (const box of document.querySelectorAll(".lp-visual, .lp-options li, .lp-btn, .lp-solution b")) if (box.scrollWidth > box.clientWidth + 1) return `zu breit: ${box.className || box.textContent}`;
  return "";
};

const browser = await chromium.launch();
const errors = [];
async function all(page, scene, label) {
  await page.goto(`${base}?scene=${scene}`);
  for (const id of await page.evaluate(() => window.lpIds)) {
    await page.evaluate((x) => window.lpShow(x), id);
    await page.waitForTimeout(20);
    const bad = await page.evaluate(check);
    if (bad) errors.push(`${label} ${id}: ${bad}`);
  }
}
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  for (const key of TV) {
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForTimeout(1500);
    const bad = await tv.evaluate(check);
    if (bad) errors.push(`${key}: ${bad}`);
    await tv.screenshot({ path: `${out}/letztesprozent-${key}.png` });
  }
  await tv.emulateMedia({ reducedMotion: "reduce" });
  await all(tv, "tv-question", "TV Frage");
  await all(tv, "tv-reveal", "TV Auflösung");
  for (const [suffix, opts] of PHONES) {
    const ctx = await browser.newContext(opts);
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of PHONE) {
      await phone.goto(`${base}?scene=${key}`);
      await phone.waitForTimeout(400);
      const bad = await phone.evaluate(check);
      if (bad) errors.push(`${key}${suffix}: ${bad}`);
      await phone.screenshot({ path: `${out}/letztesprozent-${key}${suffix}.png` });
    }
    await all(phone, "ctl-question", `Handy${suffix} Frage`);
    await all(phone, "ctl-reveal", `Handy${suffix} Auflösung`);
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
