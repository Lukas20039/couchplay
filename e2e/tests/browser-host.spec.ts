// Hosten im Browser (Kurz-URL, Fenster ohne 16:9, Bedienung nur mit der Maus) und QR-Scan in der PWA
// mit simulierter Kamera, die den QR-Code vom Bildschirm filmt.
import { rmSync, writeFileSync } from "node:fs";
import { chromium, devices, type Page } from "@playwright/test";
import { PNG } from "pngjs";
import { expect, test } from "./fixtures.js";
import { roomLabel } from "./pages/phone.js";
import { TvPage } from "./pages/tv.js";

/** Bild unverzerrt in ein Kamerabild setzen (`share` = Anteil an der Bildhöhe) und als Y4M-Video (ein Einzelbild) schreiben. */
function writeCameraVideo(png: Buffer, file: string, [W, H]: [number, number] = [640, 480], share = 0.8): void {
  const img = PNG.sync.read(png);
  const y = Buffer.alloc(W * H, 200);
  const scale = Math.min((H * share) / img.height, (W * share) / img.width);
  const w = Math.floor(img.width * scale);
  const h = Math.floor(img.height * scale);
  const [ox, oy] = [Math.floor((W - w) / 2), Math.floor((H - h) / 2)];
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const p = (Math.floor(j / scale) * img.width + Math.floor(i / scale)) * 4;
      y[(oy + j) * W + ox + i] = Math.round(16 + (img.data[p]! * 219) / 255);
    }
  }
  const frame = Buffer.concat([Buffer.from("FRAME\n"), y, Buffer.alloc((W * H) / 2, 128)]);
  writeFileSync(file, Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420jpeg\n`), frame, frame]));
}

/** Nichts Sichtbares ragt aus dem 16:9-Ausschnitt; der Ausschnitt liegt mittig im Fenster. */
async function expectFramed(page: Page): Promise<void> {
  const box = (await page.locator("#app").boundingBox())!;
  const view = page.viewportSize()!;
  expect(box.width / box.height).toBeCloseTo(16 / 9, 1);
  expect(Math.abs(box.x * 2 + box.width - view.width)).toBeLessThan(3);
  expect(Math.abs(box.y * 2 + box.height - view.height)).toBeLessThan(3);
}

test.describe("Hosten im Browser", () => {
  test("Startseite → hosten; /host führt zum großen Bildschirm", async ({ lab }) => {
    const ctx = await lab.newContext("chromium", "laptop", { viewport: { width: 1280, height: 800 } });
    const page = await ctx.newPage();
    await page.goto("/");
    await page.getByTestId("host-link").click();
    const tv = new TvPage(page, lab);
    await tv.waitReady();
    await page.goto("/host");
    await tv.waitReady();
    expect(new URL(page.url()).pathname).toBe("/tv/");
  });

  test("Spiel nur mit der Maus starten und abbrechen, in jedem Fensterformat", async ({ lab }) => {
    const ctx = await lab.newContext("chromium", "laptop", { viewport: { width: 1280, height: 900 } });
    const page = await ctx.newPage();
    const tv = new TvPage(page, lab);
    await page.goto("/host");
    await tv.waitReady();
    await expectFramed(page);
    await lab.shot(page, "browser-host-lobby");

    const anna = await lab.newPhone("bh-Anna");
    await anna.joinByCode(await tv.code(), "Anna", "fuchs");
    const tile = page.locator('[data-testid="game-tile"][data-game-id="quiz"]');
    await tile.click();
    await expect(tile).toHaveAttribute("aria-pressed", "true");
    await tv.startButton.click();
    await expect(tv.stage).toBeVisible();
    for (const size of [{ width: 1280, height: 900 }, { width: 1600, height: 700 }]) {
      await page.setViewportSize(size);
      await expectFramed(page);
    }

    await page.mouse.move(300, 300);
    await page.mouse.move(320, 320);
    await tv.tid("browser-menu").click();
    await expect(tv.tid("pause-menu")).toBeVisible();
    await tv.tid("abort-game").click();
    await expect(tv.roomCode).toBeVisible();
  });
});

test.describe("QR-Scan in der PWA", () => {
  test("Kamera filmt den QR-Code → Name eingeben → in der Lobby", async ({ lab, baseURL }, info) => {
    test.skip(info.project.name !== "pixel7", "Die simulierte Kamera gibt es nur in Chromium.");
    const tv = await lab.openTv();
    const video = info.outputPath("kamera.y4m");
    writeCameraVideo(await tv.joinQr.screenshot(), video);
    const browser = await chromium.launch({
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${video}`],
    });
    try {
      const ctx = await browser.newContext({ ...devices["Pixel 7"], baseURL: baseURL!, permissions: ["camera"] });
      const page = await ctx.newPage();
      await page.goto("/");
      await lab.shot(page, "scan-start");
      await page.getByTestId("scan-open").click();
      await expect(page.getByTestId("profile-room")).toHaveText(roomLabel(await tv.code()));
      await page.getByTestId("name-input").fill("Scanni");
      await page.getByTestId("join-button").click();
      await expect(page.getByTestId("lobby-status")).toBeVisible();
      await tv.expectPlayerCount(1);
    } finally {
      await browser.close();
      rmSync(video, { force: true });
    }
  });

  test("QR-Code weit weg: erst mit Zoom lesbar", async ({ lab, baseURL }, info) => {
    test.skip(info.project.name !== "pixel7", "Die simulierte Kamera gibt es nur in Chromium.");
    const tv = await lab.openTv();
    const video = info.outputPath("kamera-weit.y4m");
    writeCameraVideo(await tv.joinQr.screenshot(), video, [1920, 1080], 0.1);
    const browser = await chromium.launch({
      args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", `--use-file-for-fake-video-capture=${video}`],
    });
    try {
      const ctx = await browser.newContext({ ...devices["Pixel 7"], baseURL: baseURL!, permissions: ["camera"] });
      const page = await ctx.newPage();
      await page.goto("/");
      await page.getByTestId("scan-open").click();
      await expect.poll(() => page.getByTestId("qr-video").evaluate((v: HTMLVideoElement) => v.videoWidth)).toBe(1920);
      // Ohne Zoom bleibt der Code unlesbar.
      await page.waitForTimeout(2_000);
      await expect(page.getByTestId("qr-scanner")).toBeVisible();
      await lab.shot(page, "scan-zoom-1x");
      await page.getByTestId("qr-zoom").fill("4");
      await expect(page.getByTestId("profile-room")).toHaveText(roomLabel(await tv.code()));
    } finally {
      await browser.close();
      rmSync(video, { force: true });
    }
  });

  test("ohne Kamera-Zugriff: Foto vom QR-Code", async ({ lab }) => {
    const tv = await lab.openTv();
    const phone = await lab.newPhone("scan-foto");
    await phone.page.addInitScript(() => Object.defineProperty(navigator, "mediaDevices", { value: undefined }));
    await phone.page.goto("/");
    await phone.tid("scan-open").click();
    await expect(phone.tid("qr-scanner")).toHaveAttribute("data-problem", "insecure");
    await lab.shot(phone.page, "scan-foto");
    // Foto des ganzen Bildschirms: Der Code ist darauf nur klein zu sehen.
    await phone.tid("qr-photo").setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: await tv.page.screenshot() });
    await expect(phone.tid("profile-room")).toHaveText(roomLabel(await tv.code()));
  });
});
