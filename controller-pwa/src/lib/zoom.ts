// Zoom im QR-Scanner: Kamera-Zoom, soweit das Gerät ihn anbietet; den Rest (oder alles) macht ein Bildausschnitt.
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 5;

/** Auf den erlaubten Bereich begrenzen, in Zehntelschritten. */
export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(zoom * 10) / 10));
}

/** `zoom` fehlt in den DOM-Typen. */
type ZoomTrack = Pick<MediaStreamTrack, "applyConstraints"> & {
  getCapabilities?: () => { zoom?: { min: number; max: number } };
  getSettings?: () => { zoom?: number };
};

/**
 * Steuert den Kamera-Zoom. `onApplied` meldet, welchen Anteil die Kamera gerade selbst übernimmt (1 = keinen).
 * Beim Ziehen kommen viele Werte: Es läuft immer nur eine Anfrage, danach zählt der neueste Wert.
 */
export function createCameraZoom(track: MediaStreamTrack | undefined, onApplied: (factor: number) => void): (zoom: number) => void {
  const cam = track as ZoomTrack | undefined;
  const range = cam?.getCapabilities?.().zoom;
  // Einheit je nach Gerät verschieden: Der Startwert gilt als 1×.
  const base = cam?.getSettings?.().zoom ?? range?.min ?? 0;
  let max = range && base > 0 ? range.max / base : 1;
  let wanted = 1;
  let applied = 1;
  let busy = false;

  const run = async (): Promise<void> => {
    if (busy) return;
    busy = true;
    try {
      while (max > 1 && Math.min(wanted, max) !== applied) {
        const next = Math.min(wanted, max);
        await cam!.applyConstraints({ advanced: [{ zoom: next * base } as MediaTrackConstraintSet] });
        applied = next;
        onApplied(applied);
      }
    } catch {
      // Kamera lehnt ab: ab jetzt nur noch Bildausschnitt.
      max = 1;
    } finally {
      busy = false;
    }
  };
  return (zoom) => {
    wanted = zoom;
    void run();
  };
}
