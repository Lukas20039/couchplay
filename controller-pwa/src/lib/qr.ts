// QR-Codes lesen (jsQR, wird erst beim Scannen geladen – BarcodeDetector fehlt in iOS-Safari).
import { parseJoinPath } from "@couchplay/protocol/util";

/** Kantenlänge (px), auf die Kamerabilder und Fotos vor dem Lesen verkleinert werden. */
const FRAME_SIZE = 640;
const PHOTO_SIZE = 1200;

/**
 * Raumcode aus dem gescannten Inhalt: Join-Link (`…/j/042137`) oder nur die sechs Ziffern.
 * Vom Link zählt nur der Code – die App öffnet nie eine gescannte Adresse.
 */
export function codeFromScan(text: string): string | null {
  const value = text.trim();
  if (/^\d{6}$/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? parseJoinPath(url.pathname) : null;
  } catch {
    return null;
  }
}

export interface DecodeOptions {
  photo?: boolean;
  /** Nur die Bildmitte lesen: 2 = halbe Breite und Höhe, dafür doppelt so fein. */
  zoom?: number;
}
export type Decoder = (source: CanvasImageSource, width: number, height: number, options?: DecodeOptions) => string | null;

/** Lädt jsQR und liefert eine Funktion, die ein Bild prüft (null = kein QR-Code gefunden). */
export async function loadDecoder(): Promise<Decoder> {
  const { default: jsQR } = await import("jsqr");
  const canvas = document.createElement("canvas");
  const g = canvas.getContext("2d", { willReadFrequently: true });
  return (source, width, height, { photo = false, zoom = 1 } = {}) => {
    if (!g || width === 0 || height === 0) return null;
    const [w, h] = [width / zoom, height / zoom];
    const scale = Math.min(1, (photo ? PHOTO_SIZE : FRAME_SIZE) / Math.max(w, h));
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    g.drawImage(source, (width - w) / 2, (height - h) / 2, w, h, 0, 0, canvas.width, canvas.height);
    const { data } = g.getImageData(0, 0, canvas.width, canvas.height);
    return jsQR(data, canvas.width, canvas.height, { inversionAttempts: "dontInvert" })?.data ?? null;
  };
}

/** QR-Inhalt aus einem aufgenommenen oder gespeicherten Foto. */
export async function decodePhoto(file: Blob): Promise<string | null> {
  const decode = await loadDecoder();
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    return decode(img, img.naturalWidth, img.naturalHeight, { photo: true });
  } finally {
    URL.revokeObjectURL(url);
  }
}

export type CameraProblem = "insecure" | "denied" | "missing" | "failed";

export function cameraProblem(error: unknown): CameraProblem {
  const name = (error as { name?: unknown } | null)?.name;
  if (name === "NotAllowedError" || name === "SecurityError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError") return "missing";
  return "failed";
}
