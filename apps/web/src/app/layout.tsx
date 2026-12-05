import type { Metadata } from "next";
import "./globals.css";
import { DeskTrail } from "@/components/brand/desk-trail";
import { I18nProvider } from "@/i18n/provider";
import { BEFORE_PAINT_SCRIPT } from "@/i18n/locales";
import { en } from "@/i18n/en";

// English in the static HTML; I18nProvider puts the <title> in the player's language.
export const metadata: Metadata = {
  title: en.meta.title,
  description:
    "Draw, laugh, compete. The party game where your terrible art becomes legend.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The data attributes configure the landing page's design kit (see
    // components/landing/kit.tsx); without its stylesheets they do nothing.
    // The kit also adds classes to <html> before React hydrates, and the
    // language script sets `lang` (hence suppressHydrationWarning).
    <html
      lang="en"
      data-type="software"
      data-radius="sharp"
      data-buttons="solid"
      data-motion=""
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT_SCRIPT }} />
      </head>
      <body className="desk text-ink min-h-screen">
        <I18nProvider>
          <DeskTrail />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
