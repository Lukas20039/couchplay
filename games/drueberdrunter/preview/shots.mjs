// Screenshots der Preview: node games/drueberdrunter/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13, iPhone SE und 360×640. Ausgabe: .jait/shots/drueberdrunter-*.png (Repo-Root).
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5222/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const TV = [
  "tv-intro",
  "tv-topic",
  "tv-tip",
  "tv-tip-8",
  "tv-count-8",
  "tv-reveal-a-8",
  "tv-reveal-b-8",
  "tv-reveal-solo",
  "tv-standings-8",
  "tv-final-8",
];
const PHONE = [
  "ctl-intro",
  "ctl-topic",
  "ctl-tip",
  "ctl-tip-long",
  "ctl-tip-used",
  "ctl-locked",
  "ctl-wait",
  "ctl-right",
  "ctl-wrong",
  "ctl-standings",
  "ctl-final",
];
const PHONES = [
  ["", { ...devices["iPhone 13"] }],
  ["-se", { ...devices["iPhone SE"] }],
  ["-360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
];
const browser = await chromium.launch();
const errors = [];
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  for (const key of TV) {
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForTimeout(1700);
    const overflow = await tv.evaluate(() => {
      const root = document.querySelector(".dd-tv");
      if (!root) return "keine dd-tv";
      // Das Liftseil ragt absichtlich aus dem Schacht (dort abgeschnitten).
      const bad = [...root.querySelectorAll("*")].find((e) => {
        const r = e.getBoundingClientRect();
        if (e.className === "dd-cabin__rope") return false;
        return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1;
      });
      const cut = [...root.querySelectorAll(".dd-card")].find((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1);
      return bad ? `über den Rand: ${bad.className}` : cut ? `Karte läuft über: ${cut.textContent}` : "";
    });
    if (overflow) errors.push(`${key}: ${overflow}`);
    await tv.screenshot({ path: `${out}/drueberdrunter-${key}.png` });
  }
  for (const [suffix, opts] of PHONES) {
    const ctx = await browser.newContext(opts);
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of PHONE) {
      await phone.goto(`${base}?scene=${key}`);
      await phone.waitForTimeout(500);
      const bad = await phone.evaluate(() =>
        [...document.querySelectorAll("#root *")].some((e) => e.getBoundingClientRect().bottom > innerHeight + 1 || e.getBoundingClientRect().right > innerWidth + 1),
      );
      if (bad) errors.push(`${key}${suffix}: Handy-Ansicht läuft über`);
      await phone.screenshot({ path: `${out}/drueberdrunter-${key}${suffix}.png` });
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
