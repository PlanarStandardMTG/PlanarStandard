import type { ProposedRunPairing, RunEntrantId } from "@ps/contracts";

import { nextCutRound, type CutRoundInput } from "../top-cut/index";

export interface CutRoundChoices {
  /** Who may be placed, seeds first. */
  readonly eligible: readonly RunEntrantId[];
  /** Whether every eligible player must be placed: true once the cut's first round is played. */
  readonly everyone: boolean;
}

/**
 * Who an admin may pair by hand in a cut round. The cut's first round may take anyone who
 * has not dropped, which is how a wrong seed is fixed; a later round is exactly the
 * players still alive, so nobody is lost from the bracket or brought back into it.
 */
export function cutRoundChoices(input: CutRoundInput): CutRoundChoices {
  if (input.pairings.length === 0) {
    const live = input.entrants
      .filter((e) => e.droppedAfterRound === null || e.droppedAfterRound >= input.round)
      .map((e) => e.id);
    const seeds = input.seeds.filter((id) => live.includes(id));
    return { eligible: [...seeds, ...live.filter((id) => !seeds.includes(id))], everyone: false };
  }
  const next = nextCutRound(input);
  const alive =
    next.kind === "pairings"
      ? next.pairings.flatMap((p) =>
          p.p2EntrantId === null ? [p.p1EntrantId] : [p.p1EntrantId, p.p2EntrantId],
        )
      : [];
  return { eligible: alive, everyone: true };
}

export type ManualPairingProblem =
  "pairings-empty" | "pairings-twice" | "pairings-ineligible" | "pairings-missing";

export interface ManualRow {
  readonly p1: RunEntrantId | null;
  readonly p2: RunEntrantId | null;
}

/**
 * An admin's hand-made pairings, checked against `cutRoundChoices`. Blank rows are
 * skipped, a row with one player is a bye, and tables are numbered in row order.
 */
export function checkManualPairings(
  rows: readonly ManualRow[],
  choices: CutRoundChoices,
):
  | { readonly ok: true; readonly pairings: readonly ProposedRunPairing[] }
  | { readonly ok: false; readonly reason: ManualPairingProblem } {
  const placed = new Set<RunEntrantId>();
  const pairings: ProposedRunPairing[] = [];
  for (const row of rows) {
    const players = [row.p1, row.p2].filter((id): id is RunEntrantId => id !== null);
    const [p1, p2 = null] = players;
    if (p1 === undefined) continue;
    for (const id of players) {
      if (placed.has(id)) return { ok: false, reason: "pairings-twice" };
      if (!choices.eligible.includes(id)) return { ok: false, reason: "pairings-ineligible" };
      placed.add(id);
    }
    pairings.push({ table: pairings.length + 1, p1EntrantId: p1, p2EntrantId: p2 });
  }
  if (pairings.length === 0) return { ok: false, reason: "pairings-empty" };
  if (choices.everyone && choices.eligible.some((id) => !placed.has(id))) {
    return { ok: false, reason: "pairings-missing" };
  }
  return { ok: true, pairings };
}
