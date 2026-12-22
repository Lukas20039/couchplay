// Screenshots der Preview: node games/ausdruckssache/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13 und iPhone SE. Ausgabe: .jait/shots/ausdruckssache-*.png (Repo-Root).
import { chromium, devices } from "playwright";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5224/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
const file = (key, suffix = "") => `${out}/ausdruckssache-${key.replace(/&\w+=/g, "-")}${suffix}.png`;
const browser = await chromium.launch();
const errors = [];

/** Elemente, die über den Bildschirm ragen oder deren Inhalt abgeschnitten wird. */
const problems = (page, clipped) =>
  page.evaluate((sel) => {
    const bad = [];
    if (document.documentElement.scrollHeight > innerHeight + 1) bad.push("Seite scrollt");
    for (const e of document.querySelectorAll("#root *")) {
      const r = e.getBoundingClientRect();
      if (r.width > 0 && !e.closest("[class*=stage__], .as-sum ul, .as-solved ul, .as-tv .as-curtain") && (r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.left < -1))
        bad.push(`ragt hinaus: ${e.className || e.tagName}`);
    }
    for (const e of document.querySelectorAll(sel)) if (e.scrollHeight > e.clientHeight + 2) bad.push(`abgeschnitten: ${e.className}`);
    return [...new Set(bad)];
  }, clipped);

try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  const scenes = ["tv-intro", "tv-choose", "tv-ready", "tv-explain", "tv-violation", "tv-draw", "tv-finale", "tv-summary", "tv-change", "tv-final"];
  const keys = [...scenes.map((s) => `${s}&n=6`), ...scenes.map((s) => `${s}&n=8`), ...["tv-intro", "tv-explain", "tv-draw", "tv-finale", "tv-summary", "tv-final"].flatMap((s) => [`${s}&n=8&mode=solo`, `${s}&n=3`])];
  for (const key of keys) {
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForTimeout(1300);
    for (const p of await problems(tv, ".as-solved, .as-entries, .as-side, .as-center, .as-announce")) errors.push(`${key}: ${p}`);
    await tv.screenshot({ path: file(key) });
  }
  for (const [device, suffix] of [["iPhone 13", ""], ["iPhone SE", "-se"]]) {
    const ctx = await browser.newContext({ ...devices[device] });
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`pad: ${e.message}`));
    const check = async (key) => {
      for (const p of await problems(phone, ".as-perform, .as-mid, .as-ask__list")) errors.push(`${key}${suffix}: ${p}`);
      await phone.screenshot({ path: file(key, suffix) });
    };
    for (const key of ["ctl-intro", "ctl-choose", "ctl-explain", "ctl-watchdog", "ctl-draw", "ctl-guess", "ctl-summary"]) {
      await phone.goto(`${base}?scene=${key}&n=8`);
      await phone.waitForTimeout(600);
      await check(key);
    }
    // Jeder gegen jeden mit 8 Personen: Auswahl „Wer hat es erraten?“.
    await phone.goto(`${base}?scene=ctl-draw&n=8&mode=solo`);
    await phone.waitForTimeout(600);
    await phone.click("[data-testid=as-correct]");
    await phone.waitForTimeout(100);
    await check("ctl-ask");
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
