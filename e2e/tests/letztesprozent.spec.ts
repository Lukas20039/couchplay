// Das letzte Prozent: kurze Leiter zu zweit bis zum Endstand, mit Joker und Leben, die wirklich weggehen.
// (Punkte, Topf, Geheimhaltung, alle Rätsel: games/letztesprozent/test/)
import { expect, otherProfile, test } from "./fixtures.js";

test.describe("Das letzte Prozent", () => {
  test("acht Stufen mit Joker bis zum Ergebnis", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("lp-Anna", profile);
    const b = await lab.newPhone("lp-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await a.hostSelectGame("letztesprozent");
    await a.hostSetSelect("ladder", "Kurz (8 Rätsel)");
    // Der Test rät blind: Mit drei Leben ist nach zwei Fehlern bei 50 % sicher noch eines für den Joker da.
    await a.hostSetNumber("lives", 3);
    await tv.start();
    const stage = tv.tid("lp-tv");

    /** Irgendetwas antworten: ersten Knopf drücken oder Unsinn eintippen. */
    const guess = async (p: typeof a): Promise<void> => {
      await expect(p.tid("lp-controller")).toHaveAttribute("data-phase", "question");
      const input = p.tid("lp-input");
      if ((await input.count()) > 0) {
        await input.fill("Quatsch");
        await p.tid("lp-submit").click();
      } else {
        await p.tid("lp-choice-0").click();
      }
      await expect(p.page.locator("[data-testid=lp-locked], [data-testid=lp-result]")).toBeVisible();
    };

    const levels = [90, 70, 50, 35, 20, 10, 5, 1];
    for (const [i, level] of levels.entries()) {
      await expect(stage).toHaveAttribute("data-phase", "step", { timeout: 20_000 });
      await expect(tv.tid("lp-level")).toHaveText(`${level} %`);
      await expect(stage).toHaveAttribute("data-phase", "question", { timeout: 10_000 });
      // Rätseltext steht auf beiden Bildschirmen, die Lösung noch nirgends.
      await expect(a.tid("lp-controller")).toContainText((await tv.tid("lp-question").textContent())!);
      await expect(tv.tid("lp-solution")).toHaveCount(0);
      if (level === 50) {
        await a.tid("lp-joker").click();
        await expect(a.tid("lp-locked")).toContainText("Joker gespielt");
      } else {
        // Vor 50 %, nach dem Einsatz und beim letzten Prozent gibt es keinen Joker.
        await expect(a.tid("lp-joker")).toHaveCount(0);
        await guess(a);
      }
      await guess(b);
      await expect(stage).toHaveAttribute("data-phase", "reveal");
      await expect(tv.tid("lp-solution")).toBeVisible();
      await expect(a.tid("lp-result")).toBeVisible();
      if (i === 0) await lab.shot(tv.page, "letztesprozent-tv");
      if (level === 50) await expect(a.tid("lp-result")).toContainText("Joker hat dich gerettet");
      await a.tid("skip-button").click();
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
