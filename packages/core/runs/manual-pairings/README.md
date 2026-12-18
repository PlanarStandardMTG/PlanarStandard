# manual pairings

**Purpose.** An admin pairing a top-cut round by hand, for the edge cases the bracket gets wrong.

**Inputs.** The cut round's `CutRoundInput`; the rows the admin filled in.

**Outputs.** `cutRoundChoices`: who may be placed and whether all must be. `checkManualPairings`:
the pairings to post, or why they were refused.

**Gotchas.** The cut's first round takes anyone who has not dropped, and whoever plays it
becomes the cut's seeds. A later round must place exactly the players still alive.

`pnpm --filter core test -- runs/manual-pairings`
