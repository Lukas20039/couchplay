// Reingefallen!: zwei Handys tippen sich durch zehn zufällige Aufgaben (ob richtig oder falsch, ist egal);
// jede Auflösung muss auf TV und Handy zusammenpassen.
// (Lösbarkeit und Wertung aller Aufgabentypen: games/reingefallen/test/)
import { expect, otherProfile, test } from "./fixtures.js";
import type { PhonePage } from "./pages/phone.js";

/** Gibt irgendetwas ab: Knöpfe der Reihe nach, bei „So oft tippen“ einmal tippen und fertig. */
async function answer(p: PhonePage): Promise<void> {
  const tiles = p.page.locator("[data-testid^=rf-tile-]");
  await expect(tiles.first()).toBeVisible();
  const count = await tiles.count();
  for (let i = 0; i < count; i++) {
    if ((await p.tid("rf-locked").count()) > 0) return;
    if ((await p.tid("rf-controller").getAttribute("data-phase")) !== "play") return;
    // Kann ins Leere gehen, wenn die Aufgabe genau jetzt aufgelöst wird.
    await tiles.nth(i).click({ timeout: 2_000 }).catch(() => undefined);
    if ((await p.tid("rf-done").count()) > 0) {
      await p.tid("rf-done").click({ timeout: 2_000 }).catch(() => undefined);
      return;
    }
  }
}

test.describe("Reingefallen!", () => {
  test("zehn Aufgaben zu zweit bis zum Ergebnis", async ({ lab, phone: profile }) => {
    test.setTimeout(300_000);
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("rf-Anna", profile);
    const b = await lab.newPhone("rf-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await a.hostSelectGame("reingefallen");
    await a.hostSetNumber("tasks", 10);
    await a.hostSetSelect("tempo", "Gemütlich");
    await tv.start();
    const stage = tv.tid("rf-tv");

    for (let task = 0; task < 10; task++) {
      await expect(stage).toHaveAttribute("data-phase", "play", { timeout: 30_000 });
      if (task === 0) {
        await lab.shot(tv.page, "reingefallen-tv");
        await lab.shot(a.page, "reingefallen-phone");
      }
      // Vor der Auflösung steht die Lösung nirgends.
      await expect(tv.tid("rf-answer")).toHaveCount(0);
      await answer(a);
      await answer(b);
      await expect(stage).toHaveAttribute("data-phase", "reveal", { timeout: 40_000 });
      await expect(tv.tid("rf-answer")).toBeVisible();
      for (const p of [a, b]) {
        const outcome = await p.tid("rf-result").getAttribute("data-outcome");
        expect(["ok", "trap", "miss"]).toContain(outcome);
        await expect(tv.tid(`rf-result-${p.playerId}`)).toHaveAttribute("data-outcome", outcome!);
      }
      await a.tid("skip-button").click();
      if (task === 4) {
        await expect(stage).toHaveAttribute("data-phase", "standings");
        await a.tid("skip-button").click();
      }
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await expect(a.tid("rf-final")).toBeVisible();
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
