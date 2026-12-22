// Hosten im Browser: Leiste erscheint bei Mausbewegung, öffnet das Menü, fehlt in der Android-App.
import { render } from "preact";
import { act } from "preact/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import { tvNav } from "../src/nav/navigator.js";
import { BrowserBar } from "../src/ui/BrowserBar.js";

const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
async function mount(inGame: boolean) {
  const el = document.createElement("div");
  document.body.appendChild(el);
  await act(() => render(<BrowserBar inGame={inGame} />, el));
}
const moveMouse = () => act(() => void window.dispatchEvent(new Event("pointermove")));

afterEach(() => {
  for (const el of document.body.children) render(null, el);
  document.body.innerHTML = "";
  delete (window as { CouchPlayNative?: unknown }).CouchPlayNative;
  vi.restoreAllMocks();
});

describe("BrowserBar", () => {
  it("erst nach einer Mausbewegung; Menü löst Zurück aus und ist nicht per Fernbedienung erreichbar", async () => {
    const back = vi.spyOn(tvNav, "back").mockImplementation(() => undefined);
    await mount(true);
    expect(q("browser-bar")).toBeNull();
    await moveMouse();
    q("browser-menu")!.click();
    expect(back).toHaveBeenCalledOnce();
    expect(q("browser-bar")!.querySelector("[data-nav]")).toBeNull();
  });

  it("fehlt in der Android-App", async () => {
    (window as { CouchPlayNative?: unknown }).CouchPlayNative = { exitApp: () => undefined, openSettings: () => undefined };
    await mount(true);
    await moveMouse();
    expect(q("browser-bar")).toBeNull();
  });
});
