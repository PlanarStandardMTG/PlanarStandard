// packages/core — pure logic only.
// MUST NEVER import from db, next, react, or @supabase/*.
// If a function needs data, it takes it as an argument.
// Modules land under core/<area>/<name>/ per §8 of the master plan
// (decklist, legality, metrics, similarity, elo, identity, stats, reddit,
// results, content, events, auth, runs).

// stats — presentation-safe aggregation (§8.7)
export { wilson } from "./stats/wilson/index";
export { aggregateBy, countBy, groupBy, shareOf, sum, sumBy } from "./stats/aggregate-by/index";
export {
  ARCHETYPE_RATE,
  CARD_WIN_RATE,
  DECK_WIN_RATE,
  INSUFFICIENT_DATA,
  suppressSmallN,
} from "./stats/suppress-small-n/index";
export type { SuppressionPolicy } from "./stats/suppress-small-n/index";
export { compareWinRates, deckWinRate } from "./stats/deck-win-rate/index";
export type { DeckWinRate } from "./stats/deck-win-rate/index";

// elo — matches to ratings (§8.5)
export { expectedScore } from "./elo/expected-score/index";
export { kTier, pickK } from "./elo/pick-k/index";
export type { KFactorInput, KTier } from "./elo/pick-k/index";
export { applyMatch } from "./elo/apply-match/index";
export type {
  ApplyMatchInput,
  ApplyResult,
  MatchUpdate,
  PlayerSnapshot,
  SideUpdate,
  SkipReason,
} from "./elo/apply-match/index";
export { replay } from "./elo/replay/index";
export { ratedByDefault } from "./elo/rated-by-default/index";
export { inRatingWindow, parseRatingWindow } from "./elo/rating-window/index";

// decklist — text to structured deck (§8.1)
export { normalizeFaces, normalizeName } from "./decklist/normalize-name/index";
export { tokenizeLine } from "./decklist/tokenize-line/index";
export type { LineToken, TokenizeResult } from "./decklist/tokenize-line/index";
export { detectBoard, hasBoardHeader } from "./decklist/detect-board/index";
export type { BoardLine } from "./decklist/detect-board/index";
export { countBoard, parseDecklist } from "./decklist/parse-decklist/index";
export { parseFilename } from "./decklist/parse-filename/index";
export { deckSections, sectionOf } from "./decklist/deck-sections/index";
export type { DeckSection, DeckSectionKey, SectionCard } from "./decklist/deck-sections/index";
export { latestVersions } from "./decklist/latest-versions/index";
export type { LatestVersion, Versioned } from "./decklist/latest-versions/index";
export { deckTraits } from "./decklist/deck-traits/index";
export { matchesDeckFilter } from "./decklist/match-deck-filter/index";
export type { DeckFilter } from "./decklist/match-deck-filter/index";
export { frontImage, pickPrinting } from "./decklist/pick-printing/index";

// reddit — Markdown to Reddit-safe Markdown (§8.8)
export { tablesToLists } from "./reddit/tables-to-lists/index";
export { stripHtml } from "./reddit/strip-html/index";
export { absolutizeLinks } from "./reddit/absolutize-links/index";
export { imagesToLinks } from "./reddit/images-to-links/index";
export { expandChartShortcodes } from "./reddit/expand-chart-shortcodes/index";
export { toRedditMarkdown } from "./reddit/to-reddit-markdown/index";

// similarity — decks to a graph (§8.4)
export { deckVector, isBasicLand } from "./similarity/deck-vector/index";
export { sharedCardCount, weightedJaccard } from "./similarity/weighted-jaccard/index";
export { CLOSE_ENOUGH, matchSavedDeck } from "./similarity/match-saved-deck/index";
export type { ListCard, ListedDeck, SavedDeckMatch } from "./similarity/match-saved-deck/index";
export {
  DEFAULT_THRESHOLD,
  DUPLICATE_THRESHOLD,
  buildSimilarityGraph,
  findDuplicateDecks,
} from "./similarity/build-similarity-graph/index";
export type { DeckEntry, GraphOptions } from "./similarity/build-similarity-graph/index";
export { forceLayout } from "./similarity/force-layout/index";
export type { LayoutNode, LayoutOptions } from "./similarity/force-layout/index";

// identity — handles to suggested merges (§8.6)
export { normalizeHandle } from "./identity/normalize-handle/index";
export { resolveHandles } from "./identity/resolve-handles/index";
export { knownHandlesForNames } from "./identity/known-handle-for-name/index";
export { playerSlug } from "./identity/player-slug/index";
export { mergeBlockers } from "./identity/merge-blockers/index";
export type { HandleResolution, ResolvedHandles } from "./identity/resolve-handles/index";
export type { HandleObservation, SignalContext, SignalScorer } from "./identity/signals/types";
export { parenthetical } from "./identity/signals/parenthetical/index";
export { deckFingerprint } from "./identity/signals/deck-fingerprint/index";
export { trigram, trigramSimilarity } from "./identity/signals/trigram/index";
export { containment } from "./identity/signals/containment/index";
export { temporal } from "./identity/signals/temporal/index";
export {
  coAppearanceExclusions,
  exclusionIndex,
  exclusionKey,
} from "./identity/co-appearance-exclusions/index";
export type { EventRoster } from "./identity/co-appearance-exclusions/index";
export {
  DEFAULT_MIN_CONFIDENCE,
  SIGNALS,
  scoreCandidates,
} from "./identity/score-candidates/index";
export type { Candidate, ScoreOptions } from "./identity/score-candidates/index";

// legality — deck plus rules to a verdict (§8.2)
export { buildCardIndex, normalizeSetCode } from "./legality/build-card-index/index";
export {
  MAX_CANDIDATES,
  MIN_CANDIDATE_SCORE,
  resolveCardName,
} from "./legality/resolve-card-name/index";
export type { Resolution, ResolveOptions } from "./legality/resolve-card-name/index";
export { DEFAULT_CONSTRAINTS, resolveFormat } from "./legality/resolve-format/index";
export type { FormatVersionRows } from "./legality/resolve-format/index";
export { checkCard, copyLimit, isInPool } from "./legality/check-card/index";
export type { CardUnderTest } from "./legality/check-card/index";
export { checkDeck } from "./legality/check-deck/index";
export { checkDeckInFormat } from "./legality/check-deck-in-format/index";
export { rulesChange } from "./legality/rules-change/index";
export type { RulesChange } from "./legality/rules-change/index";
export { bestFormat } from "./legality/best-format/index";
export type { BestFormat } from "./legality/best-format/index";
export {
  CARD_RULINGS,
  FORMAT_NAME_MAX,
  checkFormatDraft,
  isIsoDate,
} from "./legality/check-format-draft/index";
export type {
  CardRuleInput,
  FormatDraftCheck,
  FormatDraftInput,
  FormatDraftProblem,
} from "./legality/check-format-draft/index";
export { resolveDeck } from "./legality/resolve-deck/index";
export {
  DECKLIST_MAX,
  DECK_FORMATS,
  DECK_NAME_MAX,
  DECK_VISIBILITIES,
  checkDeckImport,
  readDecklist,
} from "./legality/check-deck-import/index";
export type {
  DeckImport,
  DeckImportCheck,
  DeckImportInput,
  DeckImportProblem,
  DecklistReading,
  UnknownCard,
} from "./legality/check-deck-import/index";

// events — an external calendar to a schedule (E23)
export { parseChallongeEvents } from "./events/parse-challonge-events/index";
export { parseMeleeEvents } from "./events/parse-melee-events/index";
export { eventSlug } from "./events/event-slug/index";
export { seasonProgress, type SeasonProgress } from "./events/season-progress/index";
export { SEASON_NAME_MAX, checkSeasonDraft } from "./events/check-season-draft/index";
export type {
  SeasonDraftCheck,
  SeasonDraftInput,
  SeasonDraftProblem,
  SeasonSpan,
} from "./events/check-season-draft/index";
export { EVENT_SYNC_INTERVAL_MS, isSyncDue, syncCutoff } from "./events/sync-window/index";
export { newlyCompleted } from "./events/newly-completed/index";
export type { CachedEventState } from "./events/newly-completed/index";
export {
  COMPLETION_LEASE_MS,
  COMPLETION_MAX_ATTEMPTS,
  completionStatus,
} from "./events/completion-status/index";
export type { CompletionStatus } from "./events/completion-status/index";
export {
  PAST_EVENT_WINDOW_MS,
  eventSchedule,
  nextEvent,
  upcomingEvents,
} from "./events/event-schedule/index";

// auth — who may do what (§16, E16.5)
export { ROLE_LADDER, isUserRole, meetsRole, roleRank } from "./auth/meets-role/index";
export {
  HANDLE_MAX_LENGTH,
  HANDLE_MIN_LENGTH,
  checkProfileHandle,
} from "./auth/profile-handle/index";
export type { HandleCheck, HandleProblem } from "./auth/profile-handle/index";
export { CONTACT_NAME_MAX_LENGTH, checkContactNames } from "./auth/contact-names/index";
export type { ContactNameProblem, ContactNamesCheck } from "./auth/contact-names/index";
export {
  PASSWORD_MAX_BYTES,
  PASSWORD_MIN_LENGTH,
  checkPassword,
  utf8ByteLength,
} from "./auth/password-policy/index";
export type { PasswordCheck, PasswordProblem } from "./auth/password-policy/index";
export { checkModeration } from "./auth/moderation/index";
export type { ModerationCheck, ModerationProblem } from "./auth/moderation/index";
export { HISTORY_ROLE, canRemoveContent, canViewHistory } from "./auth/member-history/index";

// content — where a post goes, and what it may contain (E14.6, E20.2, E20.23)
export {
  REVIEWER_ROLE,
  canEditOwnPost,
  canReview,
  canWriteKind,
  isReviewDecision,
  reviewedStatus,
  savedStatus,
  submissionStatus,
} from "./content/post-workflow/index";
export type { ReviewDecision, SubmittedStatus } from "./content/post-workflow/index";
export {
  POST_REACTIONS,
  isPostReaction,
  tallyReactions,
  toggledReaction,
} from "./content/post-reaction/index";
export {
  BODY_MAX,
  EXCERPT_MAX,
  SUBTITLE_MAX,
  TAGS_MAX,
  TITLE_MAX,
  checkPostDraft,
  postSlug,
} from "./content/post-draft/index";
export type {
  DraftCheck,
  DraftProblem,
  PostDraft,
  PostDraftInput,
} from "./content/post-draft/index";
export {
  findEmbeds,
  formatEmbed,
  parseEmbedLine,
  replaceEmbeds,
} from "./content/embed-syntax/index";
export type { EmbedCall } from "./content/embed-syntax/index";
export { EXPORT_TARGETS, defineEmbed, expandEmbeds } from "./content/embed-registry/index";
export type {
  EmbedAttribute,
  EmbedData,
  EmbedDefinition,
  EmbedExportContext,
  EmbedParse,
  ExportTarget,
  RegisteredEmbed,
} from "./content/embed-registry/index";
export { EMBEDS, EMBED_REGISTRY, embedsFor } from "./content/embed-catalogue/index";
export type { EmbedName } from "./content/embed-catalogue/index";
export { DISCORD_MESSAGE_LIMIT, exportPost } from "./content/export-post/index";
export { imageEmbed, parseImageEmbed } from "./content/embed-image/index";
export type { ImageEmbed } from "./content/embed-image/index";
export { cardEmbed, parseCardEmbed, scryfallSearchUrl } from "./content/embed-card/index";
export type { CardEmbed, CardEmbedData } from "./content/embed-card/index";
export {
  deckCounts,
  deckHref,
  decklistEmbed,
  parseDecklistEmbed,
} from "./content/embed-decklist/index";
export type { DecklistEmbed, DecklistEmbedData } from "./content/embed-decklist/index";
export {
  TOURNAMENT_SHOW,
  deckOwner,
  formatRecord,
  longDate,
  ordinal,
  parseTournamentEmbed,
  tournamentEmbed,
} from "./content/embed-tournament/index";
export type {
  TournamentEmbed,
  TournamentEmbedData,
  TournamentFinish,
  TournamentShow,
} from "./content/embed-tournament/index";
export type { ExportInput } from "./content/export-post/index";

// metrics — deck to numbers (§8.3)
export { bucketFor, manaCurve } from "./metrics/mana-curve/index";
export { colorCounts, colorIdentity } from "./metrics/color-counts/index";
export { typeCounts } from "./metrics/type-counts/index";
export { attributeCard, setAttribution } from "./metrics/set-attribution/index";
export { rarityCounts } from "./metrics/rarity-counts/index";
export { averageMv } from "./metrics/average-mv/index";
export type { AverageMv } from "./metrics/average-mv/index";
export { computeDeckMetrics } from "./metrics/compute-deck-metrics/index";
export type { ComputeOptions } from "./metrics/compute-deck-metrics/index";

// results — an import's parse to the ledger (E18.20)
export { ledgerMatches } from "./results/ledger-matches/index";
export type { LedgerMatches } from "./results/ledger-matches/index";
export { eventEntries } from "./results/event-entries/index";
export type { EventEntry } from "./results/event-entries/index";
export { eventRounds } from "./results/event-rounds/index";
export type { EventRound, RoundMatch } from "./results/event-rounds/index";
export { readDecklistSheet } from "./results/decklist-sheet/index";
export type { DecklistSheet, SheetDeck, SheetEntry } from "./results/decklist-sheet/index";

// runs — an event run on the site, from pairings to standings (§28, E26)
export { countedGames, isCounted, runRecords } from "./runs/record/index";
export {
  gameWinPct,
  matchWinPct,
  opponentsAverage,
  opponentsOf,
  PERCENTAGE_FLOOR,
  tiebreakers,
} from "./runs/tiebreakers/index";
export type { Tiebreakers } from "./runs/tiebreakers/index";
export { seededRandom, seededShuffle } from "./runs/seeded-random/index";
export { runStandings } from "./runs/standings/index";
export type { StandingsInput } from "./runs/standings/index";
export { assignBye, byeCandidates } from "./runs/assign-bye/index";
export { isPairable, pairSwiss } from "./runs/pair-swiss/index";
export type { PairSwissInput, PairSwissResult } from "./runs/pair-swiss/index";
export { suggestRounds } from "./runs/suggest-rounds/index";
export { maxSwissRounds } from "./runs/swiss-capacity/index";
export { bracketOrder, cutSeeds, nextCutRound, runCutSeeds } from "./runs/top-cut/index";
export type { CutRound, CutRoundInput } from "./runs/top-cut/index";
export { checkManualPairings, cutRoundChoices } from "./runs/manual-pairings/index";
export type {
  CutRoundChoices,
  ManualPairingProblem,
  ManualRow,
} from "./runs/manual-pairings/index";
export { canEndSwiss, canMoveRun, runMoves } from "./runs/run-state/index";
export type { RunMove, RunMoveRefusal, RunProgress } from "./runs/run-state/index";
export { runEntrantHandle, toParsedEvent } from "./runs/to-parsed-event/index";
export type { FinishedRun } from "./runs/to-parsed-event/index";
export {
  checkRunDetails,
  MAX_PLAYERS_CAP,
  MAX_SWISS_ROUNDS,
  MAX_TOP_CUT,
  RUN_NAME_MAX_LENGTH,
} from "./runs/run-details/index";
export type { RunDetailsInput, RunDetailsProblem } from "./runs/run-details/index";
export { runProgress } from "./runs/run-progress/index";
export type { RunPosition, RunProgressInput } from "./runs/run-progress/index";
export { gamesFromChoice, resultChoices } from "./runs/result-choice/index";
export type { ResultChoice } from "./runs/result-choice/index";
export { runScheduleEntry } from "./runs/schedule-entry/index";
export { roundTitles } from "./runs/round-title/index";
