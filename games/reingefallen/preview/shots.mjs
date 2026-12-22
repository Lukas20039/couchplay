// Screenshots der Preview: node games/reingefallen/preview/shots.mjs [baseUrl]
// Vorher: npx vite --config games/reingefallen/preview/vite.config.ts (Port 5223), danach wieder beenden.
// TV: 1920×1080, Handy: iPhone 13 und iPhone SE (320×568). Ausgabe: .jait/shots/reingefallen-*.png (Repo-Root).
// Prüft jede Szene mit mehreren Seeds auf Überlauf; fotografiert wird jeweils der erste.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5223/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const KINDS = ["fangfrage", "farbe", "verboten", "zahl", "reihe", "aussenseiter", "zaehlen", "licht", "tippen", "gegenteil", "rechnung", "buchstaben", "bedingung", "nachbar", "einzel"];
const SEEDS = [11, 12, 13, 14];
const TV = ["tv-intro", "tv-ready", "tv-watch", "tv-standings", "tv-final", ...KINDS.flatMap((k) => [`tv-play-${k}`, `tv-reveal-${k}`])];
const PHONE = ["ctl-intro", "ctl-final", "ctl-done-farbe", ...KINDS.flatMap((k) => [`ctl-play-${k}`, `ctl-reveal-${k}`])];

/** Erstes Element, das aus dem Wurzelelement ragt (oder ein abgeschnittener Text). */
const overflow = (selector) => {
  const root = document.querySelector(selector);
  if (!root) return `kein ${selector}`;
  const box = root.getBoundingClientRect();
  const limit = Math.min(innerHeight, box.bottom) + 1;
  // Ausgeblendete Elemente (display: none) haben keine Maße und zählen nicht.
  const all = [...root.querySelectorAll("*")].filter((e) => !e.closest("svg") && e.getClientRects().length > 0);
  const bad = all.find((e) => {
    const r = e.getBoundingClientRect();
    return r.bottom > limit || r.right > innerWidth + 1 || r.left < -1 || r.top < box.top - 1;
  });
  if (bad) return `ragt hinaus: ${bad.className}`;
  const clipped = all.find((e) => e.matches("button, .rf-tile, .rf-sign, .rf-award") && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1));
  if (clipped) return `Inhalt zu groß: ${clipped.className} „${clipped.textContent}“`;
  // Bereiche der TV-Ansicht dürfen einander nicht überlappen.
  const parts = [...root.children].map((e) => ({ e, r: e.getBoundingClientRect() }));
  const hit = parts.find(({ r }, i) => i > 0 && r.top < parts[i - 1].r.bottom - 1);
  if (hit) return `überlappt: ${hit.e.className}`;
  const main = root.querySelector(".rf-main");
  const inner = main && all.filter((e) => main.contains(e) && e !== main).find((e) => e.getBoundingClientRect().bottom > main.getBoundingClientRect().bottom + 8 || e.getBoundingClientRect().top < main.getBoundingClientRect().top - 14);
  return inner ? `zu hoch für die Mitte: ${inner.className}` : "";
};

const browser = await chromium.launch();
const errors = [];
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  for (const key of TV) {
    for (const seed of SEEDS) {
      await tv.goto(`${base}?scene=${key}&n=8&seed=${seed}`);
      await tv.waitForTimeout(seed === SEEDS[0] ? 900 : 150);
      const bad = await tv.evaluate(overflow, ".rf-tv");
      if (bad) errors.push(`${key} #${seed}: ${bad}`);
      if (seed === SEEDS[0]) await tv.screenshot({ path: `${out}/reingefallen-${key}.png` });
    }
  }
  await tv.goto(`${base}?scene=tv-final&n=1`);
  await tv.waitForTimeout(900);
  await tv.screenshot({ path: `${out}/reingefallen-tv-final-1.png` });
  for (const [device, suffix] of [["iPhone 13", ""], ["iPhone SE", "-se"]]) {
    const ctx = await browser.newContext({ ...devices[device] });
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of PHONE) {
      for (const seed of SEEDS) {
        await phone.goto(`${base}?scene=${key}&n=8&seed=${seed}&me=${key.includes("reveal") ? "p2" : "p1"}`);
        await phone.waitForTimeout(seed === SEEDS[0] ? 900 : 150);
        const bad = await phone.evaluate(overflow, ".rf-ctl");
        if (bad) errors.push(`${key}${suffix} #${seed}: ${bad}`);
        if (seed === SEEDS[0]) await phone.screenshot({ path: `${out}/reingefallen-${key}${suffix}.png` });
      }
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
