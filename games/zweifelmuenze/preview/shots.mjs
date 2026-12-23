// Screenshots der Preview: node games/zweifelmuenze/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13, iPhone SE und 360×640. Ausgabe: .jait/shots/zweifelmuenze-*.png (Repo-Root).
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5226/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const TV = [
  "tv-intro",
  "tv-answer",
  "tv-pick",
  "tv-spin",
  "tv-draw",
  "tv-doubt-8",
  "tv-doubt-3",
  "tv-flip",
  "tv-wrong-8",
  "tv-right-4",
  "tv-notarget",
  "tv-final",
];
const PHONE = [
  "ctl-answer",
  "ctl-pick",
  "ctl-bluff",
  "ctl-doubt",
  "ctl-decided",
  "ctl-result-self",
  "ctl-result",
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
      const root = document.querySelector(".zm-tv");
      if (!root) return "keine zm-tv";
      const bad = [...root.querySelectorAll("*")].find((e) => {
        const r = e.getBoundingClientRect();
        return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1;
      });
      const cut = [...root.querySelectorAll(".zm-card")].find((e) => e.firstElementChild.scrollWidth > e.clientWidth || e.firstElementChild.offsetHeight > e.clientHeight);
      // Liste und Karte dürfen weder in die Lösung noch in den Text darunter ragen, auch bei langer Frage.
      const h2 = root.querySelector("h2");
      const table = root.querySelector(".zm-table");
      if (table) {
        const before = h2.textContent;
        for (const text of [before, "Sehr lange Frage mit vielen Wörtern ".repeat(3) + "am Ende?"]) {
          h2.textContent = text;
          const box = table.getBoundingClientRect();
          for (const e of table.children) {
            const c = e.getBoundingClientRect();
            if (c.top < box.top - 1 || c.bottom > box.bottom + 1) return `Tisch läuft über (${e.className}, ${text.length} Zeichen)`;
          }
        }
        h2.textContent = before;
      }
      return bad ? `über den Rand: ${bad.className}` : cut ? `Karte läuft über: ${cut.textContent}` : "";
    });
    if (overflow) errors.push(`${key}: ${overflow}`);
    await tv.screenshot({ path: `${out}/zweifelmuenze-${key}.png` });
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
      await phone.screenshot({ path: `${out}/zweifelmuenze-${key}${suffix}.png` });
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
