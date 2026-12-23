// Zweifelmünze: drei Runden zu dritt im Modus „Jemand wählt aus“. Die Reihe der Auswählenden wechselt, die verdeckte
// Antwort bleibt bis zum Aufdecken geheim. (Münzen, Zufall, Verlassen: games/zweifelmuenze/test/)
import { expect, otherProfile, test } from "./fixtures.js";

test.describe("Zweifelmünze", () => {
  test("auswählen, bluffen, zweifeln bis zum Ergebnis", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("zm-Anna", profile);
    const b = await lab.newPhone("zm-Ben", otherProfile(profile));
    const c = await lab.newPhone("zm-Cleo", profile);
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await c.joinByCode(code, "Cleo", "katze");
    await tv.expectPlayerCount(3);
    await a.hostSelectGame("zweifelmuenze");
    await a.hostSetSelect("hidden", "Jemand wählt aus");
    await a.hostSetNumber("rounds", 3);
    await tv.start();
    const stage = tv.tid("zm-tv");
    const phones = [a, b, c];

    for (let round = 0; round < 3; round++) {
      const chooser = phones[round]!;
      const target = phones[(round + 1) % 3]!;
      const doubter = phones[(round + 2) % 3]!;
      const names = ["Anna", "Ben", "Cleo"];
      await expect(stage).toHaveAttribute("data-phase", "answer", { timeout: 20_000 });
      await target.tid("zm-input").fill("Geheimquatsch");
      await target.tid("zm-submit").click();
      await expect(target.tid("zm-locked")).toContainText("Geheimquatsch");
      await chooser.tid("zm-pass").click();
      await doubter.tid("zm-pass").click();

      await expect(stage).toHaveAttribute("data-phase", "pick");
      await chooser.page.locator(`[data-player-name="${names[(round + 1) % 3]}"]`).click();
      await expect(stage).toHaveAttribute("data-phase", "doubt", { timeout: 10_000 });
      await target.tid("zm-claim-sure").click();
      await expect(tv.tid("zm-claim")).toContainText("ganz sicher");
      await expect(tv.tid("zm-card")).toHaveText("???");
      await expect(stage).not.toContainText("Geheimquatsch");
      if (round === 0) {
        await lab.shot(tv.page, "zweifelmuenze-tv");
        await lab.shot(doubter.page, "zweifelmuenze-phone");
      }
      await doubter.tid("zm-doubt").click();
      await chooser.tid("zm-believe").click();
      await expect(tv.tid("zm-card")).toContainText("Geheimquatsch");
      await expect(stage).toHaveAttribute("data-phase", "result", { timeout: 10_000 });
      // Falsch: Zweifel +1, Bluff bei einer Person gelungen +1, Glauben ±0.
      await expect(doubter.tid("zm-delta")).toContainText("+1");
      await expect(target.tid("zm-delta")).toContainText("+1");
      await expect(chooser.tid("zm-delta")).toContainText("±0");
      await a.tid("skip-button").click();
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
