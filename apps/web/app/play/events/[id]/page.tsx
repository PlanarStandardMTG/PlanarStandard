import {
  canEndSwiss,
  canMoveRun,
  cutRoundChoices,
  MAX_TOP_CUT,
  roundTitles,
  runCutSeeds,
  runStandings,
} from "@ps/core";
import type { PostedRunPairing } from "@ps/contracts";
import {
  getEntrantArenaUsername,
  listFormatVersions,
  listMemberDecks,
  listRunEntrantContacts,
  listRunEntrantDecks,
  listTournamentsByIds,
} from "@ps/db";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PRIMARY, QUIET, SECONDARY } from "@/components/play/button";
import { EntrantList } from "@/components/play/entrant-list";
import { EventTabs } from "@/components/play/event-tabs";
import { HandPairings } from "@/components/play/hand-pairings";
import { LiveRefresh } from "@/components/play/live-refresh";
import { MyMatch } from "@/components/play/my-match";
import { PlayNotice } from "@/components/play/notice";
import { NotificationsButton } from "@/components/play/notifications-button";
import { RegistrationPanel } from "@/components/play/registration-panel";
import { ResultControls } from "@/components/play/result-controls";
import { RoundList } from "@/components/play/round-list";
import { messageFor, RUN_DONE, RUN_ERRORS, STATE_LABEL } from "@/components/play/run-messages";
import { StandingsTable } from "@/components/play/standings-table";
import { WaitingOn } from "@/components/play/waiting-on";
import { Link } from "@/components/ui/link";
import { LocalTime } from "@/components/ui/local-time";
import { currentViewer } from "@/lib/auth/viewer";
import { loadRun } from "@/lib/runs/load-run";
import { createSessionClient } from "@/lib/supabase/session";

import {
  deleteDraftRunAction,
  endSwissAction,
  finishRunAction,
  moveRunAction,
  pairCutRoundAction,
  pairCutRoundByHandAction,
  pairRoundAction,
  startRunAction,
} from "../actions";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const view = await loadRun(await createSessionClient(), (await params).id);
  return { title: view?.run.name ?? "Event" };
}

function structureOf(swissRounds: number, topCut: number): string {
  const swiss =
    swissRounds === 0 ? "" : `${swissRounds} Swiss round${swissRounds === 1 ? "" : "s"}`;
  const cut = topCut >= 2 ? `top ${topCut}` : "";
  if (swiss === "") return `Single elimination, ${cut}`;
  return cut === "" ? swiss : `${swiss}, then a ${cut}`;
}

/** One run, for everyone who may see it, with its organizer's controls (E26.16). */
export default async function RunPage({
  params,
  searchParams,
}: Params & { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { id } = await params;
  const client = await createSessionClient();
  const [view, viewer, versions] = await Promise.all([
    loadRun(client, id),
    currentViewer(),
    listFormatVersions(client),
  ]);
  if (view === null) notFound();
  const { run, entrants, rounds, pairings, position } = view;

  const query = await searchParams;
  const asked = typeof query["round"] === "string" ? Number(query["round"]) : null;
  const tabRound = rounds.find((r) => r.number === asked) ?? null;
  const error = messageFor(RUN_ERRORS, query["error"]);
  const done = messageFor(RUN_DONE, query["done"]);
  const manages =
    viewer !== null &&
    (viewer.profile.role === "admin" ||
      (viewer.profile.role === "organizer" && run.organizerId === viewer.profile.id));
  const versionName = new Map(versions.map((v) => [v.id, v.name]));
  const mine =
    viewer === null ? null : (entrants.find((e) => e.profileId === viewer.profile.id) ?? null);
  const [decks, memberDecks, contacts] = await Promise.all([
    viewer === null && !run.openDecklists
      ? Promise.resolve([])
      : listRunEntrantDecks(client, run.id),
    viewer === null ? Promise.resolve([]) : listMemberDecks(client, viewer.profile.id),
    manages ? listRunEntrantContacts(client, entrants) : Promise.resolve(new Map()),
  ]);
  const deckOf = new Map(decks.map((d) => [d.entrantId, d]));
  const [tournament] =
    run.tournamentId === null ? [] : await listTournamentsByIds(client, [run.tournamentId]);
  const cutCanStart = run.state === "running" && canMoveRun(run, "top_cut", position).ok;
  const swissCanEnd = canEndSwiss(run, position, run.topCut).ok;
  const cutCanPair =
    run.state === "top_cut" && position.unconfirmedPairings === 0 && !position.cutFinished;
  const canFinish =
    run.state === "finished"
      ? position.unconfirmedPairings === 0
      : canMoveRun(run, "finished", position).ok;
  const latest = rounds.at(-1);
  // What the cut's next round will be called once paired: the bracket is already set.
  const nextCutTitle = roundTitles(
    [
      ...rounds,
      { id: "next", runId: run.id, number: position.nextRound, kind: "elimination", pairedAt: "" },
    ],
    pairings,
  ).get(position.nextRound);
  const controlsFor = (pairing: PostedRunPairing) => (
    <ResultControls
      runId={run.id}
      pairing={pairing}
      side={
        mine === null
          ? null
          : mine.id === pairing.p1EntrantId
            ? "p1"
            : mine.id === pairing.p2EntrantId
              ? "p2"
              : null
      }
      viewerProfileId={viewer?.profile.id ?? null}
      manages={manages}
      elimination={rounds.find((r) => r.id === pairing.roundId)?.kind === "elimination"}
      playing={run.state === "running" || run.state === "top_cut"}
      correcting={run.state === "finished"}
      p1Name={entrants.find((e) => e.id === pairing.p1EntrantId)?.displayName ?? "Player 1"}
      view={tabRound?.number ?? null}
    />
  );
  const playing = run.state === "running" || run.state === "top_cut";
  const vapidKey = process.env["NEXT_PUBLIC_VAPID_PUBLIC_KEY"] || undefined;
  const myPairing =
    mine === null || latest === undefined
      ? null
      : (pairings.find(
          (p) =>
            p.roundId === latest.id && (p.p1EntrantId === mine.id || p.p2EntrantId === mine.id),
        ) ?? null);
  const opponentId =
    myPairing === null || mine === null
      ? null
      : myPairing.p1EntrantId === mine.id
        ? myPairing.p2EntrantId
        : myPairing.p1EntrantId;
  const opponent = entrants.find((e) => e.id === opponentId) ?? null;
  // Readable only while the two are paired (0049, 0050); null otherwise.
  const opponentArena =
    playing && opponent !== null ? await getEntrantArenaUsername(client, opponent) : null;
  // A round nobody has reported in yet can still be re-paired whole.
  const unplayed =
    playing &&
    latest !== undefined &&
    pairings.every(
      (p) => p.roundId !== latest.id || p.p2EntrantId === null || p.status === "pending",
    );

  const handPairing =
    viewer?.profile.role === "admin" &&
    unplayed &&
    run.state === "top_cut" &&
    latest?.kind === "elimination";
  const earlierCut = position.cutPairings.filter((p) => p.round < (latest?.number ?? 0));
  const handChoices = handPairing
    ? cutRoundChoices({
        seeds: runCutSeeds(view.standings, run.topCut, earlierCut),
        entrants,
        pairings: earlierCut,
        round: latest.number,
      })
    : null;

  const myMatch = mine !== null && playing && (
    <MyMatch
      me={mine}
      pairing={myPairing}
      roundTitle={latest === undefined ? null : (view.titles.get(latest.number) ?? null)}
      opponent={opponent}
      opponentArena={opponentArena}
      standing={view.standings.find((s) => s.entrantId === mine.id) ?? null}
      controls={myPairing === null ? null : controlsFor(myPairing)}
      notifications={vapidKey === undefined ? null : <NotificationsButton publicKey={vapidKey} />}
    />
  );
  const currentRound = playing ? (latest?.number ?? null) : null;

  return (
    <div className="space-y-6">
      {run.state !== "draft" && run.state !== "cancelled" && <LiveRefresh runId={run.id} />}
      {error !== null && <PlayNotice tone="warn">{error}</PlayNotice>}
      {done !== null && <PlayNotice tone="good">{done}</PlayNotice>}

      <header>
        <p className="text-xs font-medium tracking-wide text-gold-700 uppercase dark:text-gold-400">
          {STATE_LABEL[run.state] ?? run.state}
        </p>
        <h1 className="font-display text-3xl tracking-tight">{run.name}</h1>
        <p className="mt-1 text-sm text-ink-600 dark:text-ink-400">
          {run.startsAt !== null && (
            <>
              <LocalTime iso={run.startsAt} />
              {" · "}
            </>
          )}
          {structureOf(run.swissRounds, run.topCut)}
        </p>
        {run.formatVersionIds.length > 0 && (
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            {run.formatVersionIds.map((v) => versionName.get(v) ?? "Unknown version").join(" · ")}
          </p>
        )}
        {tournament !== undefined && (
          <p className="mt-2 text-sm">
            <Link
              href={`/tournaments/${tournament.slug}`}
              className="font-medium text-eclipse-700 hover:underline dark:text-eclipse-400"
            >
              Results
            </Link>
          </p>
        )}
        {run.description !== null && (
          <p className="mt-3 text-sm whitespace-pre-line">{run.description}</p>
        )}
      </header>

      {rounds.length > 0 && (
        <EventTabs
          eventId={run.id}
          rounds={rounds}
          titles={view.titles}
          active={tabRound?.number ?? null}
          current={currentRound}
        />
      )}

      {tabRound !== null && (
        <>
          {tabRound.number === currentRound && myMatch}
          <RoundList
            rounds={[tabRound]}
            pairings={pairings}
            entrants={entrants}
            controls={(pairing) =>
              // A player's own match is reported from their card.
              pairing.id === myPairing?.id && !manages ? null : controlsFor(pairing)
            }
          />
          <StandingsTable
            title={
              tabRound.kind === "elimination"
                ? "Standings after Swiss"
                : `Standings after round ${tabRound.number}`
            }
            standings={runStandings({
              entrants,
              pairings: position.swissPairings,
              seed: run.seed,
              throughRound: tabRound.number,
            })}
            entrants={entrants}
          />
        </>
      )}

      {tabRound === null && (
        <>
          {manages && (
            <section
              aria-label="Organizer"
              className="rounded-xl border border-ink-200 p-4 dark:border-ink-800"
            >
              <h2 className="text-sm font-semibold">Organizer</h2>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {run.state === "draft" && (
                  <form action={moveRunAction}>
                    <input type="hidden" name="runId" value={run.id} />
                    <button name="to" value="registration" className={PRIMARY}>
                      Open registration
                    </button>
                  </form>
                )}
                {run.state === "registration" && (
                  <form action={startRunAction}>
                    <input type="hidden" name="runId" value={run.id} />
                    <button className={PRIMARY}>
                      Start ({position.checkedInEntrants} checked in)
                    </button>
                  </form>
                )}
                {run.state === "running" &&
                  position.swissRoundsPaired < run.swissRounds &&
                  position.unconfirmedPairings === 0 && (
                    <form action={pairRoundAction}>
                      <input type="hidden" name="runId" value={run.id} />
                      <button className={PRIMARY}>Pair round {position.nextRound}</button>
                    </form>
                  )}
                {unplayed && (
                  <form
                    action={latest?.kind === "elimination" ? pairCutRoundAction : pairRoundAction}
                  >
                    <input type="hidden" name="runId" value={run.id} />
                    <input type="hidden" name="repair" value="1" />
                    <button className={SECONDARY}>
                      {latest?.kind === "elimination"
                        ? `Re-pair the ${view.titles.get(latest.number) ?? "top cut"}`
                        : `Re-pair round ${latest?.number}`}
                    </button>
                  </form>
                )}
                {swissCanEnd && (
                  <form action={endSwissAction} className="flex items-center gap-2">
                    <input type="hidden" name="runId" value={run.id} />
                    <label className="flex items-center gap-1.5 text-sm">
                      Top cut
                      <input
                        name="topCut"
                        type="number"
                        min={0}
                        max={MAX_TOP_CUT}
                        required
                        defaultValue={run.topCut}
                        className="w-16 rounded-lg border border-ink-300 bg-paper px-2 py-1.5 text-sm dark:border-ink-700 dark:bg-ink-950"
                      />
                    </label>
                    <button className={SECONDARY}>
                      End Swiss after round {position.swissRoundsPaired}
                    </button>
                  </form>
                )}
                {(cutCanStart || cutCanPair) && (
                  <form action={pairCutRoundAction}>
                    <input type="hidden" name="runId" value={run.id} />
                    <button className={PRIMARY}>
                      {cutCanStart ? `Start the top ${run.topCut}` : `Pair the ${nextCutTitle}`}
                    </button>
                  </form>
                )}
                {canFinish && (
                  <form action={finishRunAction}>
                    <input type="hidden" name="runId" value={run.id} />
                    <button className={run.state === "finished" ? SECONDARY : PRIMARY}>
                      {run.state === "finished" ? "Import again" : "Finish and import"}
                    </button>
                  </form>
                )}
                {!["finished", "cancelled"].includes(run.state) && (
                  <Link href={`/play/events/${run.id}/edit`} className={SECONDARY}>
                    Edit
                  </Link>
                )}
                {run.state === "draft" ? (
                  <form action={deleteDraftRunAction}>
                    <input type="hidden" name="runId" value={run.id} />
                    <button className={QUIET}>Delete draft</button>
                  </form>
                ) : (
                  !["finished", "cancelled"].includes(run.state) && (
                    <form action={moveRunAction}>
                      <input type="hidden" name="runId" value={run.id} />
                      <button name="to" value="cancelled" className={QUIET}>
                        Cancel event
                      </button>
                    </form>
                  )
                )}
              </div>
              {handChoices !== null && latest !== undefined && (
                <HandPairings
                  runId={run.id}
                  action={pairCutRoundByHandAction}
                  pairings={pairings.filter((p) => p.roundId === latest.id)}
                  eligible={handChoices.eligible}
                  entrants={entrants}
                />
              )}
              {playing && latest !== undefined && (
                <WaitingOn
                  runId={run.id}
                  pairings={pairings.filter((p) => p.roundId === latest.id)}
                  entrants={entrants}
                  canChase={vapidKey !== undefined}
                />
              )}
            </section>
          )}

          {myMatch}

          <RegistrationPanel
            run={run}
            viewer={viewer}
            entrant={mine}
            full={run.maxPlayers !== null && entrants.length >= run.maxPlayers}
            deck={mine === null ? null : (deckOf.get(mine.id) ?? null)}
            decks={memberDecks}
          />

          <StandingsTable title="Standings" standings={view.standings} entrants={entrants} />

          <EntrantList
            run={run}
            entrants={entrants}
            decks={deckOf}
            contacts={contacts}
            manages={manages}
          />
        </>
      )}
    </div>
  );
}
