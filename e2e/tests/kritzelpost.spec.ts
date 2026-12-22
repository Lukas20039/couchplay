// Kritzelpost: drei Handys schreiben, zeichnen, beschreiben; der TV stellt alle Briefe zu, es wird gestempelt.
// (Zeitablauf, Verlassen, Wertung: games/kritzelpost/test/server.test.ts)
import { expect, otherProfile, test } from "./fixtures.js";
import type { PhonePage } from "./pages/phone.js";

test.describe("Kritzelpost", () => {
  test("ein ganzes Spiel zu dritt", async ({ lab, phone: profile }) => {
    test.setTimeout(240_000);
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("kp-Anna", profile);
    const b = await lab.newPhone("kp-Ben", otherProfile(profile));
    const c = await lab.newPhone("kp-Cleo", profile);
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await c.joinByCode(code, "Cleo", "katze");
    await tv.expectPlayerCount(3);
    const phones: PhonePage[] = [a, b, c];
    await a.hostSelectGame("kritzelpost");
    await tv.start();
    const stage = tv.tid("kp-tv");
    await expect(stage).toHaveAttribute("data-phase", "intro");
    await a.tid("skip-button").click();

    await expect(stage).toHaveAttribute("data-task", "write");
    for (const p of phones) {
      await p.tid("kp-text").fill(`Satz von ${p.name}`);
      await p.tid("kp-send").click();
    }

    await expect(stage).toHaveAttribute("data-task", "draw");
    for (const p of phones) {
      // Niemand zeichnet den eigenen Satz.
      await expect(p.tid("kp-order")).toContainText("Satz von");
      await expect(p.tid("kp-order")).not.toContainText(p.name);
      const box = (await p.tid("kp-pad").boundingBox())!;
      await p.page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
      await p.page.mouse.down();
      for (let i = 1; i <= 10; i++) await p.page.mouse.move(box.x + box.width * (0.2 + i * 0.06), box.y + box.height * (0.2 + i * 0.05));
      await p.page.mouse.up();
      if (p === a) await lab.shot(p.page, "kritzelpost-phone-draw");
      await p.tid("kp-done").click();
    }

    await expect(stage).toHaveAttribute("data-task", "describe");
    for (const p of phones) {
      await expect(p.tid("kp-look")).toBeVisible();
      await p.tid("kp-text").fill(`Strich, sagt ${p.name}`);
      await p.tid("kp-send").click();
    }

    for (let letter = 0; letter < 3; letter++) {
      await expect(stage).toHaveAttribute("data-phase", "vote", { timeout: 40_000 });
      await expect(tv.tid("kp-cards").locator("li")).toHaveCount(3);
      // Die Zeichnung ist wirklich auf der Karte (dunkle Pixel).
      const inked = await tv.tid("kp-card-1").locator("canvas").evaluate((el: HTMLCanvasElement) => {
        const d = el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data;
        for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 0 && d[i]! < 100) return true;
        return false;
      });
      expect(inked).toBe(true);
      if (letter === 0) {
        await lab.shot(tv.page, "kritzelpost-tv-vote");
        await lab.shot(a.page, "kritzelpost-phone-vote");
      }
      for (const p of phones) await p.page.locator("[data-testid^=kp-vote-]").first().click();
      await expect(stage).toHaveAttribute("data-phase", "stamps");
      await a.tid("skip-button").click();
    }
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });
});
