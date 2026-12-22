// Drüber oder drunter: Anna tippt immer „Drüber“, Ben immer „Drunter“ – bei jedem Vergleich hat genau eine Person recht.
// (Wertung, Kettenbau, Verlassen: games/drueberdrunter/test/)
import { expect, otherProfile, test } from "./fixtures.js";

test.describe("Drüber oder drunter", () => {
  test("eine Runde zu zweit bis zum Ergebnis", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("dd-Anna", profile);
    const b = await lab.newPhone("dd-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await a.hostSelectGame("drueberdrunter");
    await a.hostSetNumber("rounds", 1);
    await a.hostSetNumber("steps", 5);
    await a.hostSetNumber("answerSeconds", 30);
    await tv.start();
    const stage = tv.tid("dd-tv");
    await expect(stage).toHaveAttribute("data-phase", "topic", { timeout: 20_000 });
    await a.tid("skip-button").click();

    for (let step = 0; step < 5; step++) {
      await expect(stage).toHaveAttribute("data-phase", "tip");
      // Der nächste Wert bleibt bis zur Auflösung geheim.
      await expect(tv.tid("dd-next-value")).toHaveText("?");
      if (step === 0) {
        await a.tid("dc-double").click();
        await lab.shot(tv.page, "drueberdrunter-tv");
        await lab.shot(a.page, "drueberdrunter-phone");
      }
      await a.tid("dc-up").click();
      await expect(a.tid("dc-locked")).toBeVisible();
      await b.tid("dc-down").click();
      await expect(stage).toHaveAttribute("data-phase", "reveal");
      await expect(a.tid("dc-result")).toBeVisible();
      await expect(b.tid("dc-result")).toBeVisible();
      const right = [a, b].map((p) => p.tid("dc-result").evaluate((el) => el.classList.contains("is-right")));
      expect((await Promise.all(right)).filter(Boolean)).toHaveLength(1);
      await a.tid("skip-button").click();
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
