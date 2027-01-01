// Screenshots der Preview: node games/blackjack/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13, iPhone SE und 360×640. Ausgabe: .jait/shots/blackjack-*.png (Repo-Root).
// Prüft außerdem, ob etwas über den Rand ragt.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5228/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const TV = ["tv-intro", "tv-bet", "tv-play-1", "tv-play-3", "tv-play-4", "tv-play-8", "tv-result-5", "tv-result-8", "tv-final"];
const PHONE = ["ctl-bet", "ctl-placed", "ctl-play", "ctl-many", "ctl-split", "ctl-win", "ctl-result-split", "ctl-final"];
const PHONES = [
  ["", { ...devices["iPhone 13"], defaultBrowserType: undefined }],
  ["-se", { ...devices["iPhone SE"], defaultBrowserType: undefined }],
  ["-360", { viewport: { width: 360, height: 640 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }],
];

/** Läuft in der Seite: was ragt über den Rand, welche Plätze stoßen in die Dealer-Zone? */
const check = () => {
  const bad = [...document.querySelectorAll("#root *")].find((e) => {
    if (e.closest("svg") || e.matches(".bj-rim, .bj-felt")) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1 || r.top < -1);
  });
  if (bad) return `über den Rand: ${bad.getAttribute("class") ?? bad.tagName}`;
  const status = document.querySelector(".bj-status")?.getBoundingClientRect();
  for (const e of document.querySelectorAll(".bj-hand, .bj-hand > .bj-total")) {
    if (status && e.getBoundingClientRect().top < status.bottom) return "Hand ragt in die Dealer-Zone";
  }
  const seats = [...document.querySelectorAll(".bj-seat .bj-plaque")].map((e) => e.getBoundingClientRect());
  if (seats.some((r, i) => i > 0 && r.left < seats[i - 1].right)) return "Plätze überlappen";
  return "";
};

const browser = await chromium.launch();
const errors = [];
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  await tv.goto(`${base}?scene=cards`);
  await tv.waitForTimeout(500);
  await tv.screenshot({ path: `${out}/blackjack-cards.png`, fullPage: true });
  for (const key of TV) {
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForSelector("[data-testid=bj-tv]");
    await tv.waitForTimeout(1500);
    const bad = await tv.evaluate(check);
    if (bad) errors.push(`${key}: ${bad}`);
    await tv.screenshot({ path: `${out}/blackjack-${key}.png` });
  }
  for (const [suffix, opts] of PHONES) {
    const ctx = await browser.newContext(opts);
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of PHONE) {
      await phone.goto(`${base}?scene=${key}`);
      await phone.waitForSelector("[data-testid=bj-controller]");
      if (key === "ctl-bet") for (const c of [100, 50, 10]) await phone.click(`[data-testid=bj-chip-${c}]`);
      await phone.waitForTimeout(500);
      const bad = await phone.evaluate(check);
      if (bad) errors.push(`${key}${suffix}: ${bad}`);
      await phone.screenshot({ path: `${out}/blackjack-${key}${suffix}.png` });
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
