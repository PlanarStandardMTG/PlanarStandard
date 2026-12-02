"use client";

import type { FormatVersion, Run } from "@ps/contracts";
import {
  MAX_PLAYERS_CAP,
  MAX_SWISS_ROUNDS,
  MAX_TOP_CUT,
  RUN_NAME_MAX_LENGTH,
  suggestRounds,
} from "@ps/core";
import { useState } from "react";

import { useHydrated } from "@/components/ui/hydrated";

const FIELD =
  "mt-1.5 w-full rounded-lg border border-ink-300 bg-paper px-3 py-2 text-sm " +
  "focus:border-eclipse-500 focus:outline-none dark:border-ink-700 dark:bg-ink-950";

/** `2026-10-17T19:00` in the browser's zone, as a `datetime-local` field wants it. */
function toLocalInput(iso: string): string {
  const date = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  );
}

/**
 * Creating or editing a run (E26.16). Swiss rounds and the top cut are prefilled from
 * MTR Appendix E for 8 players, then follow Max players (E26.37) until the organizer
 * types their own (§28). The start time is typed in the organizer's zone and
 * sent as UTC.
 */
export function RunForm({
  run,
  versions,
  structureLocked,
  action,
  submitLabel,
}: {
  run: Run | null;
  versions: readonly FormatVersion[];
  /** Once a run has started, its shape is fixed. */
  structureLocked: boolean;
  action: (form: FormData) => Promise<void>;
  submitLabel: string;
}) {
  const hydrated = useHydrated();
  const initial = run ?? { ...suggestRounds(8), startsAt: null };
  const [maxPlayers, setMaxPlayers] = useState(run?.maxPlayers?.toString() ?? "");
  const [structure, setStructure] = useState({
    swissRounds: initial.swissRounds,
    topCut: initial.topCut,
  });
  const [touched, setTouched] = useState(run !== null);
  const [startsAt, setStartsAt] = useState(initial.startsAt ?? "");
  const chosen = new Set(
    run?.formatVersionIds ?? versions.filter((v) => v.isCurrent).map((v) => v.id),
  );

  const follow = (typed: string) => {
    setMaxPlayers(typed);
    const players = Number(typed);
    if (!touched && Number.isInteger(players) && players >= 2) {
      setStructure(suggestRounds(players));
    }
  };

  return (
    <form action={action} className="space-y-5">
      {run !== null && <input type="hidden" name="runId" value={run.id} />}
      <div>
        <label htmlFor="name" className="text-sm font-medium">
          Name
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={RUN_NAME_MAX_LENGTH}
          defaultValue={run?.name ?? ""}
          placeholder="Planar Standard Weekly #42"
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="startsLocal" className="text-sm font-medium">
          Starts
        </label>
        <input
          // The local time exists only in the browser, so the field is drawn again there.
          key={hydrated ? "local" : "server"}
          id="startsLocal"
          type="datetime-local"
          disabled={!hydrated}
          defaultValue={hydrated && startsAt !== "" ? toLocalInput(startsAt) : ""}
          onChange={(event) => {
            const date = new Date(event.target.value);
            setStartsAt(Number.isNaN(date.getTime()) ? "" : date.toISOString());
          }}
          className={FIELD}
        />
        <input type="hidden" name="startsAt" value={startsAt} />
        {hydrated && (
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            {Intl.DateTimeFormat().resolvedOptions().timeZone}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-medium">
          Details
        </label>
        <textarea
          id="description"
          name="description"
          rows={3}
          maxLength={2000}
          defaultValue={run?.description ?? ""}
          placeholder="Best of three"
          className={FIELD}
        />
      </div>

      <fieldset>
        <legend className="text-sm font-medium">Format</legend>
        <div className="mt-2 space-y-1.5">
          {versions.map((version) => (
            <label key={version.id} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="formatVersionId"
                value={version.id}
                defaultChecked={chosen.has(version.id)}
              />
              {version.name}
              {version.isCurrent && <span className="text-xs text-ink-500">(current)</span>}
            </label>
          ))}
        </div>
      </fieldset>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="openDecklists" defaultChecked={run?.openDecklists ?? false} />
        Open decklists
        <span className="text-xs text-ink-500">(shown to everyone once it starts)</span>
      </label>

      <div>
        <label htmlFor="maxPlayers" className="text-sm font-medium">
          Max players
        </label>
        <input
          id="maxPlayers"
          name="maxPlayers"
          type="number"
          min={2}
          max={MAX_PLAYERS_CAP}
          value={maxPlayers}
          onChange={(event) => follow(event.target.value)}
          placeholder="No cap"
          className={FIELD}
        />
      </div>

      <fieldset disabled={structureLocked} className="space-y-3">
        <legend className="text-sm font-medium">Structure</legend>
        {structureLocked && (
          <p className="text-xs text-ink-500 dark:text-ink-400">Locked once the event starts.</p>
        )}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="swissRounds" className="text-sm">
              Swiss rounds
            </label>
            <input
              id="swissRounds"
              name="swissRounds"
              type="number"
              min={0}
              max={MAX_SWISS_ROUNDS}
              required
              value={structure.swissRounds}
              onChange={(event) => {
                setTouched(true);
                setStructure((s) => ({ ...s, swissRounds: Number(event.target.value) }));
              }}
              className={FIELD}
            />
          </div>
          <div>
            <label htmlFor="topCut" className="text-sm">
              Top cut
            </label>
            <input
              id="topCut"
              name="topCut"
              type="number"
              min={0}
              max={MAX_TOP_CUT}
              required
              value={structure.topCut}
              onChange={(event) => {
                setTouched(true);
                setStructure((s) => ({ ...s, topCut: Number(event.target.value) }));
              }}
              className={FIELD}
            />
          </div>
        </div>
        <p className="text-xs text-ink-500 dark:text-ink-400">
          0 rounds: single elimination. 0 cut: none.
        </p>
      </fieldset>

      <button
        type="submit"
        className="w-full rounded-lg bg-ink-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-ink-700 dark:bg-ink-100 dark:text-ink-900 dark:hover:bg-paper"
      >
        {submitLabel}
      </button>
    </form>
  );
}
