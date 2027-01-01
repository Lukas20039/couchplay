// Lobby: Spielerliste, „Warte auf Start“; Host zusätzlich Spielauswahl, Einstellungen,
// Teilnehmerauswahl und Start-Button.
import type { GameManifest, Player, SettingField, SettingValue } from "@couchplay/protocol";
import { MAX_PLAYERS } from "@couchplay/protocol/constants";
import { unlockedFields } from "@couchplay/protocol/settings";
import { useEffect, useState } from "preact/hooks";
import { Avatar, SelfBar } from "../components/common.js";
import { ConfirmDialog } from "../components/ConfirmDialog.js";
import { EveningCard, EveningPlanner, eveningStartLabel } from "../components/Evening.js";
import { ManageSheet } from "../components/ManageSheet.js";
import { ProfileSheet } from "../components/ProfileSheet.js";
import { useApp, useAppState } from "../hooks.js";
import { t } from "../i18n/index.js";
import { AUTO, effectiveSelection, needsPicker, startCheck, toggleSelection, type Selection } from "../lib/participants.js";
import { isSelfHost, selectedGame, selfPlayer } from "../state/store.js";

export function Lobby() {
  const app = useApp();
  const s = useAppState();
  const room = s.room!;
  const me = selfPlayer(s);
  const host = isSelfHost(s);
  const game = selectedGame(s);
  const hostPlayer = room.players.find((p) => p.id === room.hostId);
  const limits = room.playerLimits;
  const [selection, setSelection] = useState<Selection>(AUTO);
  const [askLeave, setAskLeave] = useState(false);
  const [editing, setEditing] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [managing, setManaging] = useState<string | null>(null);
  const evening = room.evening ?? null;

  // Spielwechsel → wieder automatische Vorauswahl (füllt bis maxPlayers nach).
  useEffect(() => setSelection(AUTO), [room.selectedGameId, limits?.maxPlayers]);

  return (
    <main class="screen screen--lobby">
      {me && <SelfBar player={me} />}
      <section class="lobby">
        <div class="status" data-testid="lobby-status">
          <h1 class="title">{host ? t.lobby.hostTitle : t.lobby.waiting}</h1>
          {!host && (
            <p class="lead">
              {hostPlayer ? t.lobby.waitingHost(hostPlayer.name) : t.lobby.waitingNoHost}
              {" "}
              {game ? t.lobby.selectedGame(game.name) : t.lobby.noGameYet}
            </p>
          )}
          {!room.tvConnected && <p class="hint hint--warn">{t.lobby.tvAway}</p>}
        </div>

        {evening && <EveningCard />}

        {host && !evening && !planning && (
          <section class="panel">
            <button type="button" class="evening-open" data-testid="evening-open" onClick={() => setPlanning(true)}>
              <span class="evening-open__title">{t.evening.open}</span>
              <span class="evening-open__hint">{t.evening.openHint}</span>
            </button>
          </section>
        )}
        {host && !evening && planning && <EveningPlanner onClose={() => setPlanning(false)} />}

        {host && !planning && <HostPanel game={game} selection={selection} setSelection={setSelection} chooseGame={!evening} />}

        <PlayerList players={room.players} selfId={s.playerId} onEditSelf={() => setEditing(true)} onManage={host ? setManaging : null} />

        <button
          type="button"
          class="link link--quiet"
          data-testid="leave-button"
          onClick={() => setAskLeave(true)}
        >
          {t.lobby.leave}
        </button>
      </section>
      {host && !planning && <StartButton selection={selection} label={evening ? eveningStartLabel(evening) : undefined} />}
      {editing && me && <ProfileSheet me={me} onClose={() => setEditing(false)} />}
      {host && managing && <ManageSheet playerId={managing} onClose={() => setManaging(null)} />}
      {askLeave && (
        <ConfirmDialog
          text={t.lobby.leaveConfirm}
          confirmLabel={t.lobby.leaveYes}
          cancelLabel={t.dialog.cancel}
          onConfirm={() => {
            setAskLeave(false);
            app.leave();
          }}
          onCancel={() => setAskLeave(false)}
        />
      )}
    </main>
  );
}

interface PlayerListProps {
  players: readonly Player[];
  selfId: string | null;
  onEditSelf(): void;
  /** Nur Host: andere Spieler antippen → entfernen oder zum Host machen. */
  onManage: ((playerId: string) => void) | null;
}

function PlayerList({ players, selfId, onEditSelf, onManage }: PlayerListProps) {
  return (
    <section class="players" aria-labelledby="players-h">
      <h2 id="players-h" class="subtitle">
        {t.lobby.players(players.length, MAX_PLAYERS)}
      </h2>
      <ul class="players__list" data-testid="player-list">
        {players.map((p) => {
          const self = p.id === selfId;
          const inner = (
            <>
              <Avatar player={p} size="s" />
              <span class="player__name">{p.name}</span>
              {self && <span class="tag tag--you">{t.lobby.you}</span>}
              {p.isHost && <span class="tag">{t.lobby.host}</span>}
              {!p.connected && <span class="tag tag--away">{t.lobby.away}</span>}
              {self && (
                <span class="player__edit" aria-hidden="true">
                  {t.lobby.edit}
                </span>
              )}
              {!self && onManage && (
                <span class="player__edit" aria-hidden="true">
                  {t.manage.row}
                </span>
              )}
            </>
          );
          return (
            <li key={p.id} class={`player${p.connected ? "" : " player--away"}${self || onManage ? " player--self" : ""}`} style={{ "--c": `var(--p${p.color})` }}>
              {self ? (
                <button type="button" class="player__btn" data-testid="edit-profile" aria-label={t.lobby.editProfile} onClick={onEditSelf}>
                  {inner}
                </button>
              ) : onManage ? (
                <button type="button" class="player__btn" data-testid={`manage-${p.id}`} aria-label={t.manage.rowLabel(p.name)} onClick={() => onManage(p.id)}>
                  {inner}
                </button>
              ) : (
                inner
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function StartButton({ selection, label: okLabel }: { selection: Selection; label?: string | undefined }) {
  const app = useApp();
  const room = useAppState().room!;
  const limits = room.playerLimits;
  const check = startCheck(room.players, limits, selection);
  const label = check.ok
    ? (okLabel ?? t.lobby.start)
    : check.reason === "noGame"
      ? t.lobby.startNeedsGame
      : t.lobby.startCount(limits!.minPlayers, limits!.maxPlayers);
  return (
    <div class="actions actions--sticky">
      <button
        type="button"
        class="btn btn--primary"
        data-testid="start-button"
        disabled={!check.ok}
        onClick={() => {
          if (!check.ok) return;
          app.send(check.playerIds ? { t: "lobby.start", playerIds: check.playerIds } : { t: "lobby.start" });
        }}
      >
        {label}
      </button>
    </div>
  );
}

interface HostPanelProps {
  game: GameManifest | null;
  /** false im Spieleabend: das Spiel kommt aus dem Plan. */
  chooseGame: boolean;
  selection: Selection;
  setSelection: (sel: Selection) => void;
}

function HostPanel({ game, selection, setSelection, chooseGame }: HostPanelProps) {
  const app = useApp();
  const s = useAppState();
  const room = s.room!;
  const limits = room.playerLimits;
  const picker = needsPicker(room.players, limits);
  const chosen = limits ? effectiveSelection(selection, room.players, limits) : [];
  // Noch nicht freigeschaltete Optionen (Manifest minProgress) bleiben unsichtbar.
  const settingFields = game ? unlockedFields(game.settings, room.progress[game.id] ?? 0) : [];

  return (
    <>
      {chooseGame && (
        <section class="panel" aria-labelledby="games-h">
          <h2 id="games-h" class="subtitle">
            {t.lobby.chooseGame}
          </h2>
          <div class="games" role="radiogroup" aria-labelledby="games-h" data-testid="host-game-select">
            {s.catalog.map((g) => {
              const on = g.id === room.selectedGameId;
              return (
                <button
                  key={g.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  class={`gamecard${on ? " gamecard--on" : ""}`}
                  style={g.accentColor ? { "--a": g.accentColor } : undefined}
                  data-testid={`game-option-${g.id}`}
                  onClick={() => !on && app.send({ t: "lobby.selectGame", gameId: g.id })}
                >
                  <span class="gamecard__name">{g.name}</span>
                  <span class="gamecard__meta">{t.lobby.playersRange(g.minPlayers, g.maxPlayers)}</span>
                  <span class="gamecard__desc">{g.description}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {settingFields.length > 0 && (
        <section class="panel" aria-labelledby="settings-h" data-testid="host-settings">
          <h2 id="settings-h" class="subtitle">
            {t.lobby.settings}
          </h2>
          {settingFields.map((f) => (
            <SettingControl
              key={`${game!.id}:${f.key}`}
              field={f}
              value={room.settings[f.key] ?? f.default}
              onChange={(v) => app.send({ t: "lobby.updateSettings", settings: { [f.key]: v } })}
            />
          ))}
        </section>
      )}

      {picker && limits && (
        <section class="panel" aria-labelledby="pick-h" data-testid="host-participants">
          <h2 id="pick-h" class="subtitle">
            {t.lobby.participants}
          </h2>
          <p class="hint">{t.lobby.participantsHint(limits.maxPlayers)}</p>
          <div class="chips">
            {room.players
              .filter((p) => p.connected)
              .map((p) => {
                const on = chosen.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    class={`chip chip--toggle${on ? " chip--on" : ""}`}
                    style={{ "--c": `var(--p${p.color})` }}
                    data-testid={`participant-${p.id}`}
                    onClick={() => setSelection(toggleSelection(selection, p.id, room.players, limits))}
                  >
                    <Avatar player={p} size="s" />
                    {p.name}
                  </button>
                );
              })}
          </div>
          <p class="hint">{t.lobby.participantsCount(chosen.length, limits.minPlayers, limits.maxPlayers)}</p>
        </section>
      )}

    </>
  );
}

function SettingControl({ field, value, onChange }: { field: SettingField; value: SettingValue; onChange: (v: SettingValue) => void }) {
  const id = `set-${field.key}`;
  switch (field.type) {
    case "select":
      return (
        <div class="setting" role="group" aria-labelledby={id} data-testid={`setting-${field.key}`}>
          <span id={id} class="setting__label">
            {field.label}
          </span>
          {field.options.length <= 4 ? (
            <div class="segmented">
              {field.options.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={value === o.value}
                  class={`segmented__opt${value === o.value ? " segmented__opt--on" : ""}`}
                  onClick={() => value !== o.value && onChange(o.value)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          ) : (
            <select class="input" aria-labelledby={id} value={String(value)} onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}>
              {field.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          )}
        </div>
      );
    case "multiselect": {
      const list = Array.isArray(value) ? value : field.default;
      const min = field.minSelected ?? 0;
      const max = field.maxSelected ?? field.options.length;
      return (
        <div class="setting" role="group" aria-labelledby={id} data-testid={`setting-${field.key}`}>
          <span id={id} class="setting__label">
            {field.label}
          </span>
          <div class="chips">
            {field.options.map((o) => {
              const on = list.includes(o.value);
              const locked = on ? list.length <= min : list.length >= max;
              return (
                <button
                  key={o.value}
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  aria-disabled={locked}
                  class={`chip chip--toggle${on ? " chip--on" : ""}`}
                  onClick={() => {
                    if (locked) return;
                    // Reihenfolge der Optionen beibehalten.
                    const next = field.options.map((x) => x.value).filter((v) => (v === o.value ? !on : list.includes(v)));
                    onChange(next);
                  }}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      );
    }
    case "number": {
      const n = typeof value === "number" ? value : field.default;
      const step = field.step ?? 1;
      return (
        <div class="setting setting--row" data-testid={`setting-${field.key}`}>
          <span id={id} class="setting__label">
            {field.label}
          </span>
          <div class="stepper" role="group" aria-labelledby={id}>
            <button type="button" class="stepper__btn" aria-label={t.lobby.decrease} disabled={n - step < field.min} onClick={() => onChange(Math.max(field.min, n - step))}>
              −
            </button>
            <output class="stepper__value" aria-live="polite">
              {n}
            </output>
            <button type="button" class="stepper__btn" aria-label={t.lobby.increase} disabled={n + step > field.max} onClick={() => onChange(Math.min(field.max, n + step))}>
              +
            </button>
          </div>
        </div>
      );
    }
    case "toggle": {
      const on = value === true;
      return (
        <div class="setting setting--row" data-testid={`setting-${field.key}`}>
          <span id={id} class="setting__label">
            {field.label}
          </span>
          <button type="button" role="switch" aria-checked={on} aria-labelledby={id} class={`switch${on ? " switch--on" : ""}`} onClick={() => onChange(!on)}>
            <span class="switch__knob" />
            <span class="sr-only">{on ? t.lobby.on : t.lobby.off}</span>
          </button>
        </div>
      );
    }
  }
}
