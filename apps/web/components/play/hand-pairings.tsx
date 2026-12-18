import type { PostedRunPairing, RunEntrant, RunEntrantId } from "@ps/contracts";

import { SECONDARY } from "./button";

const SELECT =
  "min-w-0 flex-1 rounded-lg border border-ink-300 bg-paper px-2 py-1.5 text-sm dark:border-ink-700 dark:bg-ink-950";

/**
 * An admin's form for pairing the latest cut round by hand, filled with its pairings as
 * they stand and one spare row. A row with one player is a bye; a blank row is skipped.
 */
export function HandPairings({
  runId,
  action,
  pairings,
  eligible,
  entrants,
}: {
  runId: string;
  action: (form: FormData) => Promise<never>;
  pairings: readonly PostedRunPairing[];
  eligible: readonly RunEntrantId[];
  entrants: readonly RunEntrant[];
}) {
  const name = new Map(entrants.map((e) => [e.id, e.displayName]));
  const rows = [
    ...pairings.map((p) => [p.p1EntrantId, p.p2EntrantId] as const),
    [null, null] as const,
  ];
  const picker = (key: string, value: RunEntrantId | null) => (
    <select name={key} defaultValue={value ?? ""} className={SELECT}>
      <option value="">—</option>
      {eligible.map((id) => (
        <option key={id} value={id}>
          {name.get(id) ?? "?"}
        </option>
      ))}
    </select>
  );

  return (
    <details className="mt-4">
      <summary className="cursor-pointer text-sm font-medium">Pair by hand</summary>
      <form action={action} className="mt-3 space-y-2">
        <input type="hidden" name="runId" value={runId} />
        <input type="hidden" name="rows" value={rows.length} />
        {rows.map(([p1, p2], i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-xs text-ink-500 tabular-nums">{i + 1}</span>
            {picker(`p1-${i}`, p1)}
            <span className="text-xs text-ink-500">vs</span>
            {picker(`p2-${i}`, p2)}
          </div>
        ))}
        <button className={SECONDARY}>Save pairings</button>
      </form>
    </details>
  );
}
