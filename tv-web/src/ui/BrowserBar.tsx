// Leiste für das Hosten im Browser (Laptop, Tablet, PC am Beamer): Menü und Vollbild per Maus oder Touch.
// Erscheint nur, wenn sich die Maus bewegt oder jemand tippt; in der Android-App gibt es sie nicht.
// Bewusst ohne data-nav: Die Fernbedienungs-Navigation soll sie nie ansteuern.
import { useEffect, useState } from "preact/hooks";
import { t } from "../i18n/index.js";
import { hasNative } from "../lib/native.js";
import { tvNav } from "../nav/navigator.js";

/** So lange bleibt die Leiste nach der letzten Bewegung sichtbar. */
export const BAR_VISIBLE_MS = 3000;

export function BrowserBar({ inGame }: { inGame: boolean }) {
  const [visible, setVisible] = useState(false);
  const [full, setFull] = useState(() => Boolean(document.fullscreenElement));

  useEffect(() => {
    if (hasNative()) return undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const show = (): void => {
      setVisible(true);
      clearTimeout(timer);
      timer = setTimeout(() => setVisible(false), BAR_VISIBLE_MS);
    };
    const onFull = (): void => setFull(Boolean(document.fullscreenElement));
    window.addEventListener("pointermove", show);
    window.addEventListener("pointerdown", show);
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", show);
      window.removeEventListener("pointerdown", show);
      document.removeEventListener("fullscreenchange", onFull);
    };
  }, []);

  const canFull = Boolean(document.fullscreenEnabled);
  if (!visible || (!inGame && !canFull)) return null;

  const toggleFull = (): void => {
    const change = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
    // Abgelehnt (z. B. eingebettete Seite) → einfach im Fenster bleiben.
    change.catch(() => undefined);
  };

  // preventDefault bei pointerdown/mousedown: Der Fernbedienungs-Fokus bleibt, wo er ist.
  return (
    <div class="browser-bar" data-testid="browser-bar" onMouseDown={(e) => e.preventDefault()}>
      {inGame && (
        <button type="button" class="browser-bar__btn" tabIndex={-1} data-testid="browser-menu" onClick={() => tvNav.back()}>
          {t.browser.menu}
        </button>
      )}
      {canFull && (
        <button type="button" class="browser-bar__btn" tabIndex={-1} data-testid="browser-fullscreen" onClick={toggleFull}>
          {full ? t.browser.exitFullscreen : t.browser.fullscreen}
        </button>
      )}
    </div>
  );
}
