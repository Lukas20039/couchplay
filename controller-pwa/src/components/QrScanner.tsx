// QR-Code vom Bildschirm scannen: Kamerabild live prüfen. Ohne Kamera-Zugriff (kein HTTPS, abgelehnt,
// keine Kamera) bleibt der Weg über ein Foto – das geht auch auf unsicheren Seiten.
import { useEffect, useRef, useState } from "preact/hooks";
import { t } from "../i18n/index.js";
import { cameraProblem, codeFromScan, decodePhoto, loadDecoder, type CameraProblem } from "../lib/qr.js";

/** Abstand zwischen zwei Prüfungen (ms): flott genug und schont den Akku. */
const SCAN_INTERVAL_MS = 150;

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
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: "environment", width: { ideal: 1280 } } });
      // Während der Freigabe-Frage geschlossen: Kamera sofort wieder aus.
      if (closed) return stop();
      const el = video.current!;
      el.srcObject = stream;
      const [decode] = await Promise.all([loadDecoder(), el.play()]);
      const tick = (): void => {
        if (closed) return;
        const text = decode(el, el.videoWidth, el.videoHeight);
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
        <div class="scan__view">
          <video ref={video} class="scan__video" playsInline muted data-testid="qr-video" />
          <span class="scan__frame" aria-hidden="true" />
        </div>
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
