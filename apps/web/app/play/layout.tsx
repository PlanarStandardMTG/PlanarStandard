import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { DevAccountSwitcher } from "@/components/layout/dev-account-switcher";
import { RegisterServiceWorker } from "@/components/play/register-service-worker";
import { Link } from "@/components/ui/link";
import { PlanarMark } from "@/components/ui/planar-mark";
import { currentViewer } from "@/lib/auth/viewer";

export const metadata: Metadata = {
  title: { default: "Play", template: "%s · Play · Planar Standard" },
  description: "Pairings, results and standings for Planar Standard events.",
  manifest: "/play/manifest.webmanifest",
  appleWebApp: { capable: true, title: "PS Play", statusBarStyle: "black-translucent" },
  // Setting `icons` here replaces the root's, `app/icon.svg` included, so it is named again.
  icons: { icon: "/icon.svg", apple: "/play/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#0d0c17",
  // The app runs edge to edge on a phone; the header and main pad themselves clear of
  // the notch, the home indicator and, in landscape, the rounded corners.
  viewportFit: "cover",
};

/**
 * The play app (E26.23, §28): a phone-first shell for running and following an event,
 * installable on its own and without the site's header and footer.
 */
export default async function PlayLayout({ children }: { children: ReactNode }) {
  const viewer = await currentViewer();
  return (
    <>
      <RegisterServiceWorker />
      <header className="sticky top-0 z-40 border-b border-ink-200 bg-paper/95 pt-[calc(env(safe-area-inset-top)+0.25rem)] backdrop-blur dark:border-ink-800 dark:bg-ink-950/95">
        <div className="mx-auto flex h-14 w-full max-w-2xl items-center justify-between gap-3 pr-[max(1rem,env(safe-area-inset-right))] pl-[max(1rem,env(safe-area-inset-left))]">
          <Link
            href="/play"
            className="flex items-center gap-2 font-display text-lg tracking-tight"
          >
            <PlanarMark className="size-7 text-gold-700 dark:text-gold-400" />
            <span>
              Play{" "}
              <span className="hidden text-ink-500 sm:inline dark:text-ink-400">
                · Planar Standard
              </span>
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <DevAccountSwitcher />
            {viewer === null ? (
              <Link
                href="/play/sign-in"
                className="font-medium text-eclipse-700 hover:underline dark:text-eclipse-400"
              >
                Sign in
              </Link>
            ) : (
              <Link
                href="/play/profile"
                className="max-w-32 truncate text-ink-600 hover:underline dark:text-ink-400"
              >
                {viewer.profile.displayName}
              </Link>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col pt-5 pr-[max(1rem,env(safe-area-inset-right))] pb-[calc(2rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))]">
        {children}
      </main>
    </>
  );
}
