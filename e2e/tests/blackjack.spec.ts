// Blackjack: drei Runden zu zweit gegen den Dealer bis zum Ergebnis.
// (Regeln, Auszahlung, Geheimhaltung: games/blackjack/test/)
import { expect, otherProfile, test } from "./fixtures.js";

test.describe("Blackjack", () => {
  test("setzen, spielen, abrechnen bis zum Ergebnis", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("bj-Anna", profile);
    const b = await lab.newPhone("bj-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await a.hostSelectGame("blackjack");
    await a.hostSetNumber("rounds", 3);
    await tv.start();
    const stage = tv.tid("bj-tv");
    const chips = async (p: typeof a): Promise<number> => Number((await p.tid("bj-chips").textContent())!.replace(/\D/g, ""));

    await expect(stage).toHaveAttribute("data-phase", "intro");
    await a.tid("skip-button").click();
    for (let round = 0; round < 3; round++) {
      await expect(stage).toHaveAttribute("data-phase", "bet", { timeout: 15_000 });
      await expect(a.tid("bj-controller")).toHaveAttribute("data-phase", "bet");
      const before = await chips(a);
      await a.tid("bj-chip-50").click();
      await a.tid("bj-chip-10").click();
      await a.tid("bj-place").click();
      await expect(a.tid("bj-placed")).toContainText("60 Chips gesetzt");
      // Ben setzt in der zweiten Runde aus.
      if (round === 1) await b.tid("bj-sitout").click();
      else {
        await b.tid("bj-chip-100").click();
        await b.tid("bj-place").click();
      }
      // Halten, solange es etwas zu entscheiden gibt (Blackjacks überspringen die Phase).
      await expect
        .poll(
          async () => {
            for (const p of [a, b]) {
              const stand = p.tid("bj-stand");
              if ((await stand.count()) > 0 && (await stand.isEnabled())) await stand.click({ timeout: 1_000 }).catch(() => {});
            }
            return stage.getAttribute("data-phase");
          },
          { timeout: 45_000, intervals: [300] },
        )
        .toBe("result");
      await expect(a.tid("bj-delta")).toBeVisible();
      const delta = Number((await a.tid("bj-delta").textContent())!.replace("−", "-").replace("±", ""));
      expect([-60, 0, 60, 90]).toContain(delta);
      expect(await chips(a)).toBe(before + delta);
      await expect(tv.tid("bj-dealer-total")).toBeVisible();
      if (round === 0) await lab.shot(tv.page, "blackjack-tv");
      await a.tid("skip-button").click();
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
