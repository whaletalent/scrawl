"use client";
import { storeLocale, useI18n } from "@/i18n/provider";
import { LOCALES, type Locale } from "@/i18n/locales";

/** Each language by its own name, whatever the page's language is. */
const NAMES: Record<Locale, { short: string; name: string; lang: string }> = {
  en: { short: "EN", name: "English", lang: "en" },
  "pt-BR": { short: "PT", name: "Português (Brasil)", lang: "pt-BR" },
};

/**
 * EN / PT. The choice is kept in localStorage and wins over the browser's
 * language from then on.
 * `reload`: the landing page's design kit rewrites some of its text in the
 * DOM, so there the switch reloads the page instead of re-rendering it.
 */
export function LanguageSwitcher({
  className = "",
  buttonClassName,
  reload = false,
}: {
  className?: string;
  /** Replaces the desk look of each button (the landing styles its own). */
  buttonClassName?: (active: boolean) => string;
  reload?: boolean;
}) {
  const { locale, setLocale, t } = useI18n();

  function pick(next: Locale) {
    if (next === locale) return;
    if (reload) {
      storeLocale(next);
      window.location.reload();
    } else setLocale(next);
  }

  return (
    <div
      role="group"
      aria-label={t.language.label}
      className={className || "tag inline-flex items-stretch p-1 gap-1"}
      data-testid="language-switcher"
    >
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            lang={NAMES[l].lang}
            title={NAMES[l].name}
            aria-pressed={active}
            onClick={() => pick(l)}
            className={
              buttonClassName
                ? buttonClassName(active)
                : `min-w-10 min-h-9 px-2 font-display font-extrabold text-sm ${
                    active ? "bg-ink text-paper" : "hover:bg-soft"
                  }`
            }
          >
            {NAMES[l].short}
          </button>
        );
      })}
    </div>
  );
}
