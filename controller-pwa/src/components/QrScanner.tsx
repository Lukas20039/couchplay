// QR-Code vom Bildschirm scannen: Kamerabild live prüfen. Ohne Kamera-Zugriff (kein HTTPS, abgelehnt,
// keine Kamera) bleibt der Weg über ein Foto – das geht auch auf unsicheren Seiten.
import { useEffect, useRef, useState } from "preact/hooks";
import { t } from "../i18n/index.js";
import { cameraProblem, codeFromScan, decodePhoto, loadDecoder, type CameraProblem } from "../lib/qr.js";
import { clampZoom, createCameraZoom, MAX_ZOOM, MIN_ZOOM } from "../lib/zoom.js";

/** Abstand zwischen zwei Prüfungen (ms): flott genug und schont den Akku. */
const SCAN_INTERVAL_MS = 150;
/** Zoom-Schritt der Tasten − und +. */
const ZOOM_STEP = 0.5;

export function QrScanner({ onCode, onClose }: { onCode: (code: string) => void; onClose: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [problem, setProblem] = useState<CameraProblem | null>(() => {
    // Ohne HTTPS fehlt mediaDevices ganz (anders als in den DOM-Typen).
    const devices = navigator.mediaDevices as MediaDevices | undefined;
    return devices ? null : "insecure";
  });
  const [hint, setHint] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const done = useRef(false);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  /** Anteil, den die Kamera selbst zoomt; den Rest macht der Bildausschnitt. */
  const [cameraFactor, setCameraFactor] = useState(1);
  const crop = Math.max(1, zoom / cameraFactor);
  // Prüfschleife und Gesten brauchen den aktuellen Stand, nicht den vom letzten Rendern.
  const cropNow = useRef(crop);
  cropNow.current = crop;
  const zoomNow = useRef(zoom);
  const cameraZoom = useRef<((zoom: number) => void) | null>(null);
  const fingers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);

  const changeZoom = (value: number): void => {
    const next = clampZoom(value);
    zoomNow.current = next;
    setZoom(next);
    cameraZoom.current?.(next);
  };

  const fingerDistance = (): number => {
    const [a, b] = [...fingers.current.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  };
  const onFingerDown = (e: PointerEvent): void => {
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const distance = fingerDistance();
    pinch.current = fingers.current.size === 2 && distance > 0 ? { distance, zoom: zoomNow.current } : null;
  };
  const onFingerMove = (e: PointerEvent): void => {
    if (!fingers.current.has(e.pointerId)) return;
    fingers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch.current) changeZoom(pinch.current.zoom * (fingerDistance() / pinch.current.distance));
  };
  const onFingerUp = (e: PointerEvent): void => {
    fingers.current.delete(e.pointerId);
    pinch.current = null;
  };

  /** true = Code übernommen. */
  const accept = (text: string): boolean => {
    if (done.current) return true;
    const code = codeFromScan(text);
    if (!code) {
      setHint(t.scan.notOurs);
      return false;
    }
    done.current = true;
    onCode(code);
    return true;
  };

  useEffect(() => {
    if (problem) return undefined;
    let closed = false;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = (): void => {
      closed = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
    const run = async (): Promise<void> => {
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1920 } } });
      // Während der Freigabe-Frage geschlossen: Kamera sofort wieder aus.
      if (closed) return stop();
      const el = video.current!;
      el.srcObject = stream;
      cameraZoom.current = createCameraZoom(stream.getTracks()[0], (factor) => {
        if (!closed) setCameraFactor(factor);
      });
      cameraZoom.current(zoomNow.current);
      const [decode] = await Promise.all([loadDecoder(), el.play()]);
      const tick = (): void => {
        if (closed) return;
        const text = decode(el, el.videoWidth, el.videoHeight, { zoom: cropNow.current });
        if (text !== null && accept(text)) return stop();
        timer = setTimeout(tick, SCAN_INTERVAL_MS);
      };
      tick();
    };
    run().catch((e: unknown) => {
      if (closed) return;
      stop();
      setProblem(cameraProblem(e));
    });
    return stop;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const onPhoto = async (e: Event): Promise<void> => {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;
    setHint(null);
    setReading(true);
    const text = await decodePhoto(file).catch(() => null);
    setReading(false);
    if (text === null) setHint(t.scan.photoEmpty);
    else accept(text);
  };

  return (
    <div class="scan" role="dialog" aria-modal="true" aria-label={t.scan.title} data-testid="qr-scanner" data-problem={problem ?? undefined}>
      <h2 class="scan__title">{t.scan.title}</h2>
      {problem ? (
        <p class="scan__problem" role="alert">
          {t.scan.problems[problem]}
        </p>
      ) : (
        <>
          <div
            class="scan__view"
            data-testid="qr-view"
            onPointerDown={onFingerDown}
            onPointerMove={onFingerMove}
            onPointerUp={onFingerUp}
            onPointerCancel={onFingerUp}
            onPointerLeave={onFingerUp}
          >
            <video ref={video} class="scan__video" style={{ transform: `scale(${crop})` }} playsInline muted data-testid="qr-video" />
            <span class="scan__frame" aria-hidden="true" />
          </div>
          <div class="scan__zoom" role="group" aria-label={t.scan.zoom}>
            <button type="button" class="scan__zoom-btn" aria-label={t.scan.zoomOut} disabled={zoom <= MIN_ZOOM} data-testid="qr-zoom-out" onClick={() => changeZoom(zoomNow.current - ZOOM_STEP)}>
              −
            </button>
            <input
              type="range"
              class="scan__zoom-range"
              min={MIN_ZOOM}
              max={MAX_ZOOM}
              step={0.1}
              value={zoom}
              aria-label={t.scan.zoom}
              aria-valuetext={t.scan.zoomValue(zoom)}
              data-testid="qr-zoom"
              onInput={(e) => changeZoom(Number(e.currentTarget.value))}
            />
            <button type="button" class="scan__zoom-btn" aria-label={t.scan.zoomIn} disabled={zoom >= MAX_ZOOM} data-testid="qr-zoom-in" onClick={() => changeZoom(zoomNow.current + ZOOM_STEP)}>
              +
            </button>
            <span class="scan__zoom-value" aria-hidden="true" data-testid="qr-zoom-value">
              {t.scan.zoomValue(zoom)}
            </span>
          </div>
        </>
      )}
      <p class="scan__hint" role="status" data-testid="qr-hint">
        {reading ? t.scan.reading : (hint ?? (problem ? "" : t.scan.aim))}
      </p>
      <div class="scan__actions">
        {problem && (
          <label class="btn btn--primary scan__photo">
            {t.scan.photo}
            <input type="file" accept="image/*" capture="environment" class="sr-only" data-testid="qr-photo" onChange={(e) => void onPhoto(e)} />
          </label>
        )}
        <button type="button" class="btn btn--ghost" data-testid="qr-close" onClick={onClose}>
          {t.scan.close}
        </button>
      </div>
    </div>
  );
}
