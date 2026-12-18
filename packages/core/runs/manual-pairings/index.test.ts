import type { RunEntrant, RunPairing } from "@ps/contracts";
import { describe, expect, it } from "vitest";

import { checkManualPairings, cutRoundChoices } from "./index";

function entrant(id: string, droppedAfterRound: number | null = null): RunEntrant {
  return {
    id,
    runId: "run",
    profileId: null,
    displayName: id,
    handle: id,
    checkedIn: true,
    droppedAfterRound,
  };
}

function played(round: number, p1: string, p2: string, p1Wins: number): RunPairing {
  return {
    id: `${round}-${p1}`,
    roundId: `r${round}`,
    round,
    table: 1,
    p1EntrantId: p1,
    p2EntrantId: p2,
    games: { p1Wins, p2Wins: 2 - p1Wins, draws: 0 },
    status: "confirmed",
  };
}

const field = ["s1", "s2", "s3", "s4", "s5", "s6"].map((id) => entrant(id));
const top4 = ["s1", "s2", "s3", "s4"];

describe("core/runs/manual-pairings", () => {
  it("offers anyone who has not dropped for the cut's first round, seeds first", () => {
    const entrants = [...field, entrant("gone", 2)];
    const choices = cutRoundChoices({ seeds: top4, entrants, pairings: [], round: 4 });
    expect(choices).toEqual({ eligible: [...top4, "s5", "s6"], everyone: false });
  });

  it("offers exactly the players still alive for a later round", () => {
    const pairings = [played(4, "s1", "s4", 2), played(4, "s2", "s3", 0)];
    const choices = cutRoundChoices({ seeds: top4, entrants: field, pairings, round: 5 });
    expect([...choices.eligible].sort()).toEqual(["s1", "s3"]);
    expect(choices.everyone).toBe(true);
  });

  it("numbers tables in order, skips blank rows and makes a lone player a bye", () => {
    const choices = { eligible: [...top4, "s5"], everyone: false };
    const result = checkManualPairings(
      [
        { p1: "s1", p2: "s5" },
        { p1: null, p2: null },
        { p1: null, p2: "s2" },
      ],
      choices,
    );
    expect(result).toEqual({
      ok: true,
      pairings: [
        { table: 1, p1EntrantId: "s1", p2EntrantId: "s5" },
        { table: 2, p1EntrantId: "s2", p2EntrantId: null },
      ],
    });
  });

  it("refuses a player twice, a player not offered, nothing at all, and anyone left out", () => {
    const open = { eligible: top4, everyone: false };
    expect(checkManualPairings([{ p1: "s1", p2: "s1" }], open)).toEqual({
      ok: false,
      reason: "pairings-twice",
    });
    expect(checkManualPairings([{ p1: "s1", p2: "s9" }], open)).toEqual({
      ok: false,
      reason: "pairings-ineligible",
    });
    expect(checkManualPairings([{ p1: null, p2: null }], open)).toEqual({
      ok: false,
      reason: "pairings-empty",
    });
    expect(checkManualPairings([{ p1: "s1", p2: "s2" }], { ...open, everyone: true })).toEqual({
      ok: false,
      reason: "pairings-missing",
    });
  });
});
