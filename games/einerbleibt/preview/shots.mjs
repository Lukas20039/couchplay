// Screenshots der Preview: node games/einerbleibt/preview/shots.mjs [baseUrl]
// TV: 1920×1080, Handy: iPhone 13 und iPhone SE. Ausgabe: .jait/shots/einerbleibt-*.png (Repo-Root).
// Prüft nebenbei: nichts ragt am TV über den Rand, Sessel überlappen einander nicht, keine Handy-Ansicht scrollt
// nichts liegt unter dem „Weiter“-Knopf der Apps.
import { chromium, devices } from "playwright";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const base = process.argv[2] ?? "http://127.0.0.1:5221/";
const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../.jait/shots");
mkdirSync(out, { recursive: true });
const TV = ["tv-intro", "tv-intro-8", "tv-category", "tv-turn-2", "tv-turn-5", "tv-turn-8", "tv-many-8", "tv-ok", "tv-out-8", "tv-pass", "tv-roundend", "tv-roundend-8", "tv-final", "tv-final-8"];
const PHONE = ["ctl-intro", "ctl-category", "ctl-mine", "ctl-mine-long", "ctl-pass-8", "ctl-other", "ctl-out", "ctl-roundend", "ctl-final"];

/** Im Browser: Blatt-Elemente unter `rootSel`, die die Attrappe des „Weiter“-Knopfs schneiden. */
function overlapsSkip(rootSel) {
  const skip = document.querySelector(".preview-skip");
  const root = document.querySelector(rootSel);
  if (!skip || !root) return "";
  const s = skip.getBoundingClientRect();
  const bad = [...root.querySelectorAll("*")].find((e) => {
    if (e.children.length > 0) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.left < s.right && r.right > s.left && r.top < s.bottom && r.bottom > s.top;
  });
  return bad ? `${bad.className} „${(bad.textContent ?? "").slice(0, 30)}“` : "";
}
/** Im Browser: Elemente außerhalb des Bildschirms und überlappende Sitzplätze. */
function layoutErrors() {
  const root = document.querySelector(".eb-tv");
  if (!root) return "keine eb-tv";
  const outside = [...root.querySelectorAll("*")].find((e) => {
    // Umgefallene Sessel sind unsichtbar; abgeschnittene Listenzeilen meldet die nächste Prüfung.
    if (e.closest(".is-out .eb-chair")) return false;
    const r = e.getBoundingClientRect();
    return r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.top < -1 || r.left < -1;
  });
  if (outside) return `ragt über den Bildschirm (${outside.className})`;
  const list = root.querySelector(".eb-named__list");
  if (list && list.scrollHeight > list.clientHeight + 1) return "Antwortliste abgeschnitten";
  const seats = [...root.querySelectorAll(".eb-seat")].map((e) => e.getBoundingClientRect());
  for (let i = 0; i < seats.length; i++)
    for (let j = 0; j < i; j++) {
      const a = seats[i];
      const b = seats[j];
      if (a.left < b.right - 1 && a.right > b.left + 1 && a.top < b.bottom - 1 && a.bottom > b.top + 1) return `Sessel ${j} und ${i} überlappen`;
    }
  return "";
}

const only = process.env.SHOTS ? new Set(process.env.SHOTS.split(",")) : null;
const browser = await chromium.launch();
const errors = [];
try {
  const tv = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  tv.on("pageerror", (e) => errors.push(`tv: ${e.message}`));
  for (const key of TV) {
    if (only && !only.has(key)) continue;
    await tv.goto(`${base}?scene=${key}`);
    await tv.waitForSelector(".eb-tv", { timeout: 20_000 });
    await tv.waitForTimeout(2_200);
    const layout = await tv.evaluate(layoutErrors);
    if (layout) errors.push(`${key}: ${layout}`);
    const covered = await tv.evaluate(overlapsSkip, ".eb-tv");
    if (covered) errors.push(`${key}: vom „Weiter“-Knopf verdeckt (${covered})`);
    await tv.screenshot({ path: `${out}/einerbleibt-${key}.png` });
  }
  await tv.close();
  for (const [device, suffix] of [["iPhone 13", ""], ["iPhone SE", "-se"]]) {
    const ctx = await browser.newContext({ ...devices[device] });
    const phone = await ctx.newPage();
    phone.on("pageerror", (e) => errors.push(`handy: ${e.message}`));
    for (const key of PHONE) {
      if (only && !only.has(key)) continue;
      await phone.goto(`${base}?scene=${key}`);
      await phone.waitForSelector(".eb-ctl", { timeout: 20_000 });
      if (key.startsWith("ctl-pass")) await phone.click("[data-testid=eb-joker]");
      await phone.waitForTimeout(600);
      const tooTall = await phone.evaluate(() => document.documentElement.scrollHeight > innerHeight + 1);
      if (tooTall) errors.push(`${key}${suffix}: Handy-Ansicht scrollt`);
      const covered = await phone.evaluate(overlapsSkip, ".eb-ctl");
      if (covered) errors.push(`${key}${suffix}: vom „Weiter“-Knopf verdeckt (${covered})`);
      await phone.screenshot({ path: `${out}/einerbleibt-${key}${suffix}.png` });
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
