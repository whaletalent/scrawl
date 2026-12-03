import type { Metadata, Viewport } from "next";
import { Entry } from "@/components/landing/entry";
import { BASE_PATH } from "@/lib/routes";
import { en } from "@/i18n/en";

// English in the static HTML (link previews); the page itself follows the player's language.
const TITLE = en.meta.homeTitle;
const DESCRIPTION =
  "Create a room, send the link and draw in pairs with 2 to 10 friends. Four game modes, nothing to install and no account needed.";

// Link previews need absolute picture addresses: set NEXT_PUBLIC_SITE_URL to
// the site's public origin at build time (e.g. https://user.github.io).
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  metadataBase: SITE_URL ? new URL(SITE_URL) : undefined,
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    title: TITLE,
    description: DESCRIPTION,
    images: [`${BASE_PATH}/landing/share.jpg`],
  },
  twitter: { card: "summary_large_image" },
  // Read by the landing's design checks (see public/assets/README.md).
  other: { "site-kind": "gaming", "page-type": "software" },
};

export const viewport: Viewport = {
  themeColor: "#d63c17",
  viewportFit: "cover",
};

export default function Page() {
  return <Entry />;
}
