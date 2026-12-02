import { describe, expect, it } from "vitest";

import { checkRunDetails } from "./index";

const ok = {
  name: "Weekly #42",
  formatVersionIds: ["v1"],
  swissRounds: 3,
  topCut: 0,
  maxPlayers: null,
};

describe("core/runs/run-details", () => {
  it("accepts any structure the organizer chooses", () => {
    expect(checkRunDetails(ok)).toBeNull();
    expect(checkRunDetails({ ...ok, swissRounds: 0, topCut: 8 })).toBeNull();
    expect(checkRunDetails({ ...ok, swissRounds: 9, topCut: 3 })).toBeNull();
  });

  it("needs a name and a format version", () => {
    expect(checkRunDetails({ ...ok, name: "   " })).toBe("name-empty");
    expect(checkRunDetails({ ...ok, name: "x".repeat(121) })).toBe("name-long");
    expect(checkRunDetails({ ...ok, formatVersionIds: [] })).toBe("no-format");
  });

  it("refuses counts the database would, and a run with nothing to play", () => {
    expect(checkRunDetails({ ...ok, swissRounds: -1 })).toBe("swiss-rounds");
    expect(checkRunDetails({ ...ok, swissRounds: 2.5 })).toBe("swiss-rounds");
    expect(checkRunDetails({ ...ok, swissRounds: 21 })).toBe("swiss-rounds");
    expect(checkRunDetails({ ...ok, topCut: 513 })).toBe("top-cut");
    expect(checkRunDetails({ ...ok, swissRounds: 0, topCut: 1 })).toBe("nothing-to-play");
  });

  it("takes any cap from 2 to 1000, or none", () => {
    expect(checkRunDetails({ ...ok, maxPlayers: 16 })).toBeNull();
    expect(checkRunDetails({ ...ok, maxPlayers: 1 })).toBe("max-players");
    expect(checkRunDetails({ ...ok, maxPlayers: 1001 })).toBe("max-players");
    expect(checkRunDetails({ ...ok, maxPlayers: 8.5 })).toBe("max-players");
  });

  it("refuses a cap below the entries already in", () => {
    expect(checkRunDetails({ ...ok, maxPlayers: 12 }, 12)).toBeNull();
    expect(checkRunDetails({ ...ok, maxPlayers: 10 }, 12)).toBe("max-below-entrants");
    expect(checkRunDetails(ok, 12)).toBeNull();
  });
});
