"use server";

import { checkContactNames, checkProfileHandle } from "@ps/core";
import { saveProfileContacts, updateProfile } from "@ps/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { currentViewer } from "@/lib/auth/viewer";
import { createSessionClient } from "@/lib/supabase/session";

/**
 * The play app's profile: the handle an event needs and the names an opponent or
 * organizer needs, saved as on `/dashboard/profile` (E20.20, E26.15). The id comes
 * from the session, never the form.
 */
export async function savePlayProfile(form: FormData): Promise<never> {
  const viewer = await currentViewer();
  if (viewer === null) redirect("/play/sign-in?next=/play/profile");
  if (viewer.profile.bannedAt !== null) redirect("/play/profile?error=banned");

  const rawHandle = (form.get("handle")?.toString() ?? "").trim();
  let handle: string | null = null;
  if (rawHandle !== "") {
    const checked = checkProfileHandle(rawHandle);
    if (!checked.ok) redirect(`/play/profile?error=handle-${checked.problem}`);
    handle = checked.handle;
  }

  const contacts = checkContactNames({
    arenaUsername: form.get("arenaUsername")?.toString() ?? "",
    discordName: form.get("discordName")?.toString() ?? "",
  });
  if (!contacts.ok) redirect(`/play/profile?error=${contacts.problem}`);

  const supabase = await createSessionClient();
  const { displayName, bio } = viewer.profile;
  try {
    await updateProfile(supabase, viewer.profile.id, { displayName, handle, bio });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    // 23505 is the unique index on `handle`.
    if (message.includes("23505") || message.toLowerCase().includes("duplicate")) {
      redirect("/play/profile?error=handle-taken");
    }
    throw cause;
  }
  await saveProfileContacts(supabase, {
    profileId: viewer.profile.id,
    arenaUsername: contacts.arenaUsername,
    discordName: contacts.discordName,
  });

  revalidatePath("/play", "layout");
  redirect("/play/profile?saved=1");
}

/** Signs out and stays in the play app, unlike `/auth/sign-out`, which goes to `/`. */
export async function playSignOut(): Promise<never> {
  await (await createSessionClient()).auth.signOut();
  redirect("/play");
}
