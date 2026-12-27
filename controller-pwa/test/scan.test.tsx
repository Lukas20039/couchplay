// QR-Scanner: Inhalt prüfen, Beitritt nach dem Scan, Ersatzweg ohne Kamera, Kamera wieder aus.
import { render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "../src/App.js";
import { createApp } from "../src/app.js";
import { cameraProblem, codeFromScan } from "../src/lib/qr.js";
import { saveProfile } from "../src/lib/storage.js";
import { clampZoom, createCameraZoom } from "../src/lib/zoom.js";
import { MockSocket } from "./helpers.js";

const qr = vi.hoisted(() => ({ text: null as string | null }));
vi.mock("jsqr", () => ({ default: () => (qr.text === null ? null : { data: qr.text }) }));

const q = <T extends HTMLElement>(id: string) => document.querySelector<T>(`[data-testid="${id}"]`);
const wait = (ms = 20) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

async function openScanner() {
  const app = createApp({ pathname: "/", url: "ws://t/ws", createSocket: (u) => new MockSocket(u), bindWindow: false });
  await act(() => render(<App app={app} />, document.getElementById("app")!));
  await act(() => q("scan-open")!.click());
  await wait();
  return app;
}

function camera(getUserMedia: () => Promise<unknown>) {
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  MockSocket.reset();
  qr.text = null;
  document.body.innerHTML = '<div id="app"></div>';
  // happy-dom hat weder Canvas noch Video.
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({ drawImage: () => undefined, getImageData: () => ({ data: new Uint8ClampedArray(4) }) } as never);
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  Object.defineProperty(HTMLVideoElement.prototype, "srcObject", { configurable: true, writable: true, value: null });
  Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", { configurable: true, get: () => 100 });
  Object.defineProperty(HTMLVideoElement.prototype, "videoHeight", { configurable: true, get: () => 100 });
});
afterEach(() => {
  render(null, document.getElementById("app")!);
  vi.restoreAllMocks();
  Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: undefined });
});

describe("codeFromScan", () => {
  it("nimmt Join-Links und nackte Codes, sonst nichts", () => {
    expect(codeFromScan("https://play.example.org/j/042137")).toBe("042137");
    expect(codeFromScan(" http://192.168.1.5:8080/j/042137/ ")).toBe("042137");
    expect(codeFromScan("042137")).toBe("042137");
    for (const bad of ["", "12345", "https://example.org/", "https://example.org/j/12", "javascript:/j/042137", "WIFI:S:x;;"]) expect(codeFromScan(bad), bad).toBeNull();
  });
  it("ordnet Kamerafehler zu", () => {
    expect(cameraProblem({ name: "NotAllowedError" })).toBe("denied");
    expect(cameraProblem({ name: "NotFoundError" })).toBe("missing");
    expect(cameraProblem(new Error("x"))).toBe("failed");
  });
});

describe("Kamera-Zoom", () => {
  it("bleibt im Bereich 1× bis 5×", () => {
    expect([0.2, 1.26, 9].map(clampZoom)).toEqual([1, 1.3, 5]);
  });

  it("nutzt die Kamera bis zu ihrer Grenze, bezogen auf den Startwert, und überspringt Zwischenwerte", async () => {
    const applyConstraints = vi.fn(() => Promise.resolve());
    const onApplied = vi.fn();
    const zoom = createCameraZoom({ getCapabilities: () => ({ zoom: { min: 50, max: 300 } }), getSettings: () => ({ zoom: 100 }), applyConstraints } as never, onApplied);
    zoom(2);
    zoom(2.5);
    zoom(5);
    await wait(0);
    expect(applyConstraints.mock.calls).toEqual([[{ advanced: [{ zoom: 200 }] }], [{ advanced: [{ zoom: 300 }] }]]);
    expect(onApplied).toHaveBeenLastCalledWith(3);
  });

  it("ohne Kamera-Zoom oder bei Ablehnung übernimmt der Bildausschnitt", async () => {
    const onApplied = vi.fn();
    createCameraZoom({} as never, onApplied)(3);
    createCameraZoom(undefined, onApplied)(3);
    const applyConstraints = vi.fn(() => Promise.reject(new Error("no")));
    const zoom = createCameraZoom({ getCapabilities: () => ({ zoom: { min: 1, max: 8 } }), applyConstraints } as never, onApplied);
    zoom(2);
    await wait(0);
    zoom(3);
    await wait(0);
    expect(applyConstraints).toHaveBeenCalledTimes(1);
    expect(onApplied).not.toHaveBeenCalled();
  });
});

describe("Scanner", () => {
  it("zoomt per Taste und mit zwei Fingern; das Bild folgt", async () => {
    camera(() => Promise.resolve({ getTracks: () => [{ stop: () => undefined }] }));
    await openScanner();
    await act(() => q("qr-zoom-in")!.click());
    expect(q("qr-zoom-value")!.textContent).toBe("1,5×");
    const finger = (type: string, pointerId: number, clientX: number) =>
      act(() => void q("qr-view")!.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId, clientX, clientY: 0 })));
    await finger("pointerdown", 1, 0);
    await finger("pointermove", 1, 10);
    expect(q("qr-zoom-value")!.textContent).toBe("1,5×");
    await finger("pointerdown", 2, 110);
    await finger("pointermove", 2, 210);
    expect(q("qr-zoom-value")!.textContent).toBe("3,0×");
    expect(q("qr-video")!.style.transform).toBe("scale(3)");
    await finger("pointerup", 2, 210);
    await finger("pointermove", 1, 100);
    expect(q("qr-zoom-value")!.textContent).toBe("3,0×");
  });

  it("fremder Code → Hinweis; Raumcode ohne Profil → Namensseite, Kamera aus", async () => {
    const stop = vi.fn();
    camera(() => Promise.resolve({ getTracks: () => [{ stop }] }));
    await openScanner();
    qr.text = "https://example.org/";
    await wait(200);
    expect(q("qr-hint")!.textContent).toContain("kein CouchPlay-Code");
    expect(stop).not.toHaveBeenCalled();
    qr.text = "https://play.example.org/j/042137";
    await wait(200);
    expect(q("qr-scanner")).toBeNull();
    expect(q("profile-room")!.textContent).toBe("Raum 042 137");
    expect(stop).toHaveBeenCalled();
  });

  it("mit gespeichertem Profil tritt der Scan sofort bei", async () => {
    saveProfile({ name: "Anna", avatar: "fuchs" });
    camera(() => Promise.resolve({ getTracks: () => [] }));
    qr.text = "https://play.example.org/j/042137";
    const app = await openScanner();
    await wait(50);
    expect(app.store.getState()).toMatchObject({ code: "042137", autoJoin: true, attemptedName: "Anna" });
    expect(q("auto-joining")).not.toBeNull();
  });

  it("ohne HTTPS bzw. abgelehnt: Foto als Ersatz; schließen führt zurück zum Code", async () => {
    await openScanner();
    expect(q("qr-scanner")!.dataset.problem).toBe("insecure");
    expect(q("qr-photo")).not.toBeNull();
    await act(() => q("qr-close")!.click());
    expect(q("qr-scanner")).toBeNull();
    camera(() => Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" })));
    await act(() => q("scan-open")!.click());
    await wait();
    expect(q("qr-scanner")!.dataset.problem).toBe("denied");
  });

  it("während der Freigabe-Frage geschlossen: Kamera geht wieder aus", async () => {
    const stop = vi.fn();
    let grant: (s: unknown) => void = () => undefined;
    camera(() => new Promise((r) => (grant = r)));
    await openScanner();
    await act(() => q("qr-close")!.click());
    grant({ getTracks: () => [{ stop }] });
    await wait();
    expect(stop).toHaveBeenCalled();
  });
});
