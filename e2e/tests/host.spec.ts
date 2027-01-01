// Host gibt die Rolle weiter und entfernt Mitspieler – in der Lobby und mitten im Spiel.
import { expect, otherProfile, test } from "./fixtures.js";

test.describe("Host verwaltet Spieler", () => {
  test("Host weitergeben, im Spiel entfernen, Sperre für den Raum", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("host-Anna", profile);
    const b = await lab.newPhone("host-Ben", otherProfile(profile));
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await tv.expectPlayerCount(2);
    await expect(b.tid(`manage-${a.playerId}`)).toHaveCount(0);

    // Anna macht Ben zum Host.
    await a.tid(`manage-${b.playerId}`).click();
    await expect(a.tid("manage-sheet")).toBeVisible();
    await lab.shot(a.page, "host-manage-lobby");
    await a.tid("manage-make-host").click();
    await expect(tv.playerItem(b.playerId)).toHaveAttribute("data-host", "true");
    await expect(tv.playerItem(a.playerId)).toHaveAttribute("data-host", "false");
    await expect(a.tid("host-game-select")).toHaveCount(0);

    // Ben startet und entfernt Anna im laufenden Spiel.
    await b.hostSelectGame("blackjack");
    await tv.start();
    await expect(b.stage).toBeVisible();
    await b.tid("manage-open").click();
    await lab.shot(b.page, "host-manage-game");
    await b.tid(`manage-${a.playerId}`).click();
    await b.tid("manage-kick").click();
    await b.confirm();
    await expect(a.page.getByText("Du wurdest aus dem Raum entfernt.")).toBeVisible();
    await expect(b.tid("manage-open")).toHaveCount(0);
    await expect(b.stage).toBeVisible();

    // Annas Gerät hat eine eigene Adresse (nicht die des TVs) und bleibt für diesen Raum gesperrt.
    await b.hostAbort();
    await a.typeCode(code);
    await a.submitProfile("Anna", "fuchs");
    await expect(a.page.getByRole("alert")).toHaveText("Nicht erlaubt.");
    await tv.expectPlayerCount(1);
    await expect(tv.playerItem(b.playerId)).toHaveAttribute("data-host", "true");
  });
});
