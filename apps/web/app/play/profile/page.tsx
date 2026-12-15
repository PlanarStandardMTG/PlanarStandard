import { CONTACT_NAME_MAX_LENGTH, HANDLE_MAX_LENGTH, HANDLE_MIN_LENGTH } from "@ps/core";
import { getProfileContacts } from "@ps/db";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { PRIMARY, SECONDARY } from "@/components/play/button";
import { PlayNotice } from "@/components/play/notice";
import { currentViewer } from "@/lib/auth/viewer";
import { createSessionClient } from "@/lib/supabase/session";

import { playSignOut, savePlayProfile } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profile", robots: { index: false, follow: false } };

const ERRORS: Readonly<Record<string, string>> = {
  "handle-too-short": `A handle needs at least ${HANDLE_MIN_LENGTH} characters.`,
  "handle-too-long": `A handle can be at most ${HANDLE_MAX_LENGTH} characters.`,
  "handle-charset": "Letters, numbers, hyphens and underscores only.",
  "handle-reserved": "That handle is reserved.",
  "handle-taken": "Somebody already has that handle.",
  "arena-tag": "Include the # tag, like Jace#12345.",
  "arena-too-long": "That Arena username is too long.",
  "discord-too-long": "That Discord name is too long.",
  banned: "A banned account cannot edit its profile.",
};

const FIELD =
  "mt-1.5 w-full rounded-lg border border-ink-300 bg-paper px-3 py-2 text-sm " +
  "focus:border-eclipse-500 focus:outline-none dark:border-ink-700 dark:bg-ink-950";

/** The play app's own profile, so the installed app never leaves `/play` to edit it. */
export default async function PlayProfilePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const viewer = await currentViewer();
  if (viewer === null) redirect("/play/sign-in?next=/play/profile");
  const contacts = await getProfileContacts(await createSessionClient(), viewer.profile.id);

  const params = await searchParams;
  const code = typeof params["error"] === "string" ? params["error"] : null;
  const error = code === null ? null : (ERRORS[code] ?? "That could not be saved.");

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl tracking-tight">{viewer.profile.displayName}</h1>
        {viewer.email !== null && (
          <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">{viewer.email}</p>
        )}
      </header>

      {error !== null && <PlayNotice tone="warn">{error}</PlayNotice>}
      {error === null && params["saved"] !== undefined && (
        <PlayNotice tone="good">Saved.</PlayNotice>
      )}

      <form action={savePlayProfile} className="space-y-5">
        <div>
          <label htmlFor="handle" className="text-sm font-medium">
            Handle
          </label>
          <input
            id="handle"
            name="handle"
            defaultValue={viewer.profile.handle ?? ""}
            minLength={HANDLE_MIN_LENGTH}
            maxLength={HANDLE_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="off"
            className={FIELD}
          />
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">Needed to register.</p>
        </div>
        <div>
          <label htmlFor="arenaUsername" className="text-sm font-medium">
            Arena username
          </label>
          <input
            id="arenaUsername"
            name="arenaUsername"
            defaultValue={contacts?.arenaUsername ?? ""}
            maxLength={CONTACT_NAME_MAX_LENGTH}
            placeholder="Jace#12345"
            autoComplete="off"
            autoCapitalize="off"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="discordName" className="text-sm font-medium">
            Discord name
          </label>
          <input
            id="discordName"
            name="discordName"
            defaultValue={contacts?.discordName ?? ""}
            maxLength={CONTACT_NAME_MAX_LENGTH}
            autoComplete="off"
            autoCapitalize="off"
            className={FIELD}
          />
          <p className="mt-1 text-xs text-ink-500 dark:text-ink-400">
            Seen only by your opponent while paired, the event's organizer and admins.
          </p>
        </div>
        <button className={PRIMARY}>Save</button>
      </form>

      <form action={playSignOut} className="border-t border-ink-200 pt-5 dark:border-ink-800">
        <button className={SECONDARY}>Sign out</button>
      </form>
    </div>
  );
}
