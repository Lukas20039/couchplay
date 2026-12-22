// Einer bleibt übrig: zwei Runden zu zweit mit je einem Leben. Runde 1 endet durch Aufgeben,
// in Runde 2 wird der Zug vorher per Joker weitergegeben.
// (Antwortprüfung und Kategorien: games/einerbleibt/test/)
import { expect, otherProfile, test } from "./fixtures.js";
import type { PhonePage } from "./pages/phone.js";

/** Wartet, bis eines der beiden Handys am Zug ist, und liefert [am Zug, wartet]. */
async function whoseTurn(a: PhonePage, b: PhonePage): Promise<[PhonePage, PhonePage]> {
  const mine = async (p: PhonePage): Promise<boolean> => (await p.tid("eb-controller").getAttribute("data-turn")) === "1";
  let current: PhonePage | null = null;
  await expect
    .poll(
      async () => {
        current = (await mine(a)) ? a : (await mine(b)) ? b : null;
        return current !== null;
      },
      { timeout: 30_000 },
    )
    .toBe(true);
  return current === a ? [a, b] : [b, a];
}

async function giveUp(p: PhonePage): Promise<void> {
  await p.tid("eb-giveup").click();
  await p.tid("eb-giveup-confirm").click();
}

test.describe("Einer bleibt übrig", () => {
  test("zwei Runden mit Aufgeben und Joker bis zum Ergebnis", async ({ lab, phone: profile }) => {
    test.setTimeout(180_000);
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("eb-Anna", profile);
    const b = await lab.newPhone("eb-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await a.hostSelectGame("einerbleibt");
    await a.hostSetNumber("rounds", 2);
    await a.hostSetNumber("lives", 1);
    await a.hostSetNumber("turnSeconds", 30);
    await tv.start();
    const stage = tv.tid("eb-tv");

    // Runde 1: eine falsche Antwort kostet kein Leben, Aufgeben schon.
    const [first, second] = await whoseTurn(a, b);
    await expect(stage).toHaveAttribute("data-phase", "turn");
    await lab.shot(tv.page, "einerbleibt-tv");
    await lab.shot(first.page, "einerbleibt-phone");
    await first.tid("eb-input").fill("Xqzwvk Jjqx");
    await first.tid("eb-send").click();
    await expect(first.tid("eb-feedback")).toHaveAttribute("data-kind", "unknown");
    await expect(first.tid("eb-lives")).toHaveAttribute("data-lives", "1");
    await expect(stage).toHaveAttribute("data-phase", "turn");
    await giveUp(first);
    await expect(stage).toHaveAttribute("data-phase", "roundEnd", { timeout: 15_000 });
    await expect(tv.tid("eb-roundend")).toBeVisible();
    await expect(first.tid("eb-result")).toBeVisible();
    await expect(second.tid("eb-result")).toBeVisible();
    await a.tid("skip-button").click();

    // Runde 2: Joker gibt den Zug weiter, danach gibt die andere Person auf.
    const [passer, target] = await whoseTurn(a, b);
    await passer.tid("eb-joker").click();
    await passer.tid(`eb-target-${target.playerId}`).click();
    await expect(target.tid("eb-controller")).toHaveAttribute("data-turn", "1", { timeout: 15_000 });
    await expect(passer.tid("eb-controller")).toHaveAttribute("data-turn", "0");
    await giveUp(target);
    await expect(stage).toHaveAttribute("data-phase", "roundEnd", { timeout: 15_000 });
    await a.tid("skip-button").click();

    await expect(stage).toHaveAttribute("data-phase", "final");
    await expect(tv.tid("eb-final")).toBeVisible();
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
