// Ausdruckssache: ganze Partie zu dritt (jeder gegen jeden, alle drei Arten) und ein Team-Auftritt mit Aufpasser.
// (Finale, Verlassen, Teamwechsel, Wertung: games/ausdruckssache/test/server.test.ts)
import { expect, otherProfile, test } from "./fixtures.js";
import type { PhonePage } from "./pages/phone.js";

/** Das Handy mit der gesuchten Rolle (Teams und Reihenfolge werden ausgelost). */
async function withRole(phones: PhonePage[], role: string, phase: string): Promise<PhonePage> {
  let found: PhonePage | undefined;
  await expect
    .poll(
      async () => {
        for (const p of phones) {
          const el = p.tid("as-controller");
          if ((await el.getAttribute("data-role")) === role && (await el.getAttribute("data-phase")) === phase) found = p;
        }
        return found !== undefined;
      },
      { timeout: 20_000 },
    )
    .toBe(true);
  return found!;
}

test.describe("Ausdruckssache", () => {
  test("ein ganzes Spiel zu dritt: erklären, zeichnen, vorspielen", async ({ lab, phone: profile }) => {
    test.setTimeout(360_000);
    const tv = await lab.openTv();
    const code = await tv.code();
    const a = await lab.newPhone("as-Anna", profile);
    const b = await lab.newPhone("as-Ben", otherProfile(profile));
    const c = await lab.newPhone("as-Cleo", profile);
    await a.joinByCode(code, "Anna", "fuchs");
    await b.joinByCode(code, "Ben", "eule");
    await c.joinByCode(code, "Cleo", "katze");
    await tv.expectPlayerCount(3);
    const phones = [a, b, c];
    await a.hostSelectGame("ausdruckssache");
    await a.hostSetNumber("turnSeconds", 45);
    await a.hostSetNumber("rounds", 1);
    await tv.start();
    const stage = tv.tid("as-tv");
    await expect(stage).toHaveAttribute("data-mode", "solo");

    const kinds = new Set<string | null>();
    for (let turn = 0; turn < 3; turn++) {
      await expect(stage).toHaveAttribute("data-phase", "choose", { timeout: 20_000 });
      const performer = await withRole(phones, "perform", "choose");
      await performer.tid("as-level-1").click();
      await expect(stage).toHaveAttribute("data-phase", "play");
      const kind = await tv.tid("as-kind").getAttribute("data-kind");
      kinds.add(kind);
      if (kind === "draw") {
        const box = (await performer.tid("as-pad").boundingBox())!;
        await performer.page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.2);
        await performer.page.mouse.down();
        for (let i = 1; i <= 10; i++) await performer.page.mouse.move(box.x + box.width * (0.2 + i * 0.06), box.y + box.height * (0.2 + i * 0.05));
        await performer.page.mouse.up();
        // Der Strich kommt am TV an.
        await expect
          .poll(() =>
            tv.tid("as-canvas").evaluate((el) => {
              const cv = (el instanceof HTMLCanvasElement ? el : el.querySelector("canvas")) as HTMLCanvasElement;
              const d = cv.getContext("2d")!.getImageData(0, 0, cv.width, cv.height).data;
              for (let i = 0; i < d.length; i += 4) if (d[i + 3]! > 0 && d[i]! < 100) return true;
              return false;
            }),
          )
          .toBe(true);
      }
      await lab.shot(tv.page, `ausdruckssache-tv-${kind}`);
      await lab.shot(performer.page, `ausdruckssache-phone-${kind}`);
      const word = (await performer.tid("as-word").textContent())!.trim();
      const guesser = phones.find((p) => p !== performer)!;
      await performer.tid("as-correct").click();
      await performer.tid(`as-by-${guesser.playerId}`).click();
      await expect(tv.tid("as-solved")).toContainText(word);
      await expect(performer.tid("as-word")).not.toHaveText(word);
      await expect(stage).toHaveAttribute("data-phase", "summary", { timeout: 60_000 });
      await a.tid("skip-button").click();
    }
    expect([...kinds].sort()).toEqual(["draw", "explain", "mime"]);
    await expect(stage).toHaveAttribute("data-phase", "final");
    await a.tid("skip-button").click();
    await expect(tv.results).toBeVisible();
  });

  test("Teams: der Aufpasser meldet ein verbotenes Wort", async ({ lab, phone: profile }) => {
    const tv = await lab.openTv();
    const code = await tv.code();
    const names = ["Anna", "Ben", "Cleo", "Dino"] as const;
    const avatars = ["fuchs", "eule", "katze", "panda"] as const;
    const phones: PhonePage[] = [];
    for (const [i, name] of names.entries()) {
      const p = await lab.newPhone(`as4-${name}`, i % 2 ? otherProfile(profile) : profile);
      await p.joinByCode(code, name, avatars[i]!);
      phones.push(p);
    }
    await tv.expectPlayerCount(4);
    const host = phones[0]!;
    await host.hostSelectGame("ausdruckssache");
    for (const label of ["Zeichnen", "Vorspielen"]) {
      const chip = host.tid("setting-kinds").getByRole("checkbox", { name: label });
      await chip.click();
      await expect(chip).toHaveAttribute("aria-checked", "false");
    }
    await tv.start();
    const stage = tv.tid("as-tv");
    await expect(stage).toHaveAttribute("data-mode", "teams");
    const performer = await withRole(phones, "perform", "choose");
    await performer.tid("as-level-2").click();
    const watchdog = await withRole(phones, "watchdog", "play");
    const word = (await performer.tid("as-word").textContent())!.trim();
    await expect(watchdog.tid("as-word")).toHaveText(word);
    // Wer rät, sieht den Begriff nicht.
    const guesser = await withRole(phones, "guess", "play");
    await expect(guesser.tid("as-word")).toHaveCount(0);
    await watchdog.tid("as-report").click();
    await expect(tv.tid("as-violation")).toBeVisible();
    await expect(performer.tid("as-word")).not.toHaveText(word);
    await performer.tid("as-correct").click();
    await expect(performer.tid("as-myscore")).toHaveText("2 Punkte");
    await expect(guesser.tid("as-myscore")).toHaveText("2 Punkte");
    await expect(watchdog.tid("as-myscore")).toHaveText("0 Punkte");
    await host.hostAbort();
    await tv.expectPlayerCount(4);
  });
});
