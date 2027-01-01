// Host verwaltet Mitspieler: zum Host machen oder aus dem Raum entfernen.
// Lobby öffnet das Sheet direkt für einen Spieler, Spiel/Ergebnis zuerst mit der Liste.
import { useEffect, useState } from "preact/hooks";
import { useApp, useAppState } from "../hooks.js";
import { t } from "../i18n/index.js";
import { Avatar } from "./common.js";
import { ConfirmDialog } from "./ConfirmDialog.js";

export function ManageSheet({ playerId, onClose }: { playerId?: string | undefined; onClose(): void }) {
  const app = useApp();
  const s = useAppState();
  const [picked, setPicked] = useState<string | null>(playerId ?? null);
  const [askKick, setAskKick] = useState(false);
  const others = (s.room?.players ?? []).filter((p) => p.id !== s.playerId);
  const target = others.find((p) => p.id === picked) ?? null;
  // Ziel ist inzwischen gegangen bzw. niemand mehr da → nichts zu verwalten.
  const gone = picked !== null ? target === null : others.length === 0;

  useEffect(() => {
    if (gone) onClose();
  }, [gone]);
  useEffect(() => {
    if (askKick) return; // Escape gehört dann der Rückfrage.
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [askKick]);

  if (gone) return null;
  if (target && askKick) {
    return (
      <ConfirmDialog
        text={t.manage.kickConfirm(target.name)}
        confirmLabel={t.manage.kickYes}
        cancelLabel={t.dialog.cancel}
        onConfirm={() => {
          app.send({ t: "player.kick", playerId: target.id });
          onClose();
        }}
        onCancel={() => setAskKick(false)}
      />
    );
  }

  return (
    <div class="dialog" role="presentation" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div class="dialog__box sheet" role="dialog" aria-modal="true" aria-labelledby="manage-title" data-testid="manage-sheet">
        {target ? (
          <>
            <h2 id="manage-title" class="manage__who" style={{ "--c": `var(--p${target.color})` }}>
              <Avatar player={target} size="m" />
              <span class="player__name">{target.name}</span>
            </h2>
            <p class="hint">{target.connected ? t.manage.makeHostHint : t.manage.makeHostAway}</p>
            <div class="dialog__actions">
              <button
                type="button"
                class="btn btn--primary"
                data-testid="manage-make-host"
                disabled={!target.connected}
                onClick={() => {
                  app.send({ t: "player.makeHost", playerId: target.id });
                  onClose();
                }}
              >
                {t.manage.makeHost}
              </button>
              <button type="button" class="btn btn--danger" data-testid="manage-kick" onClick={() => setAskKick(true)}>
                {t.manage.kick}
              </button>
              <button type="button" class="btn btn--ghost" data-testid="manage-cancel" onClick={onClose}>
                {t.dialog.cancel}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 id="manage-title" class="subtitle">
              {t.manage.title}
            </h2>
            <ul class="players__list">
              {others.map((p) => (
                <li key={p.id} class={`player player--self${p.connected ? "" : " player--away"}`} style={{ "--c": `var(--p${p.color})` }}>
                  <button type="button" class="player__btn" data-testid={`manage-${p.id}`} onClick={() => setPicked(p.id)}>
                    <Avatar player={p} size="s" />
                    <span class="player__name">{p.name}</span>
                    {!p.connected && <span class="tag tag--away">{t.lobby.away}</span>}
                  </button>
                </li>
              ))}
            </ul>
            <button type="button" class="btn btn--ghost" data-testid="manage-cancel" onClick={onClose}>
              {t.dialog.cancel}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/**
 * Symbol-Knopf für die Kopfleiste in Spiel und Ergebnis (nur beim Host einbauen). Das Sheet
 * rendert der Screen selbst, damit es nicht die Farben der Kopfleiste erbt.
 */
export function ManageButton({ onOpen }: { onOpen(): void }) {
  const s = useAppState();
  if (!s.room?.players.some((p) => p.id !== s.playerId)) return null;
  return (
    <button type="button" class="selfbar__manage" data-testid="manage-open" aria-label={t.manage.open} onClick={onOpen}>
      <span aria-hidden="true">{t.manage.icon}</span>
    </button>
  );
}
