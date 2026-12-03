"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { en, type Dictionary } from "./en";
import { ptBR } from "./pt-BR";
import {
  DEFAULT_LOCALE,
  LOCALE_KEY,
  browserLocale,
  type Locale,
} from "./locales";

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  "pt-BR": ptBR,
};

interface I18n {
  locale: Locale;
  /** The active dictionary: `t.lobby.title`, `t.lobby.players(3)`. */
  t: Dictionary;
  /** Switches the language and remembers it in this browser. */
  setLocale: (locale: Locale) => void;
  /** False until the browser's language is applied (the first render is English, as in the static HTML). */
  ready: boolean;
}

const I18nContext = createContext<I18n>({
  locale: DEFAULT_LOCALE,
  t: en,
  setLocale: () => {},
  ready: false,
});

/** Saves the picked language; the next page load starts in it. */
export function storeLocale(locale: Locale) {
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // storage blocked: the choice lasts for this page only
  }
}

/**
 * The UI language. The site is static, so the HTML is rendered in English and
 * hydrates in English (no mismatch); right after, before the browser paints,
 * this switches to the player's language. For a non-English player the inline
 * script in layout.tsx keeps the page hidden until then (`i18n-wait`).
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(DEFAULT_LOCALE);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();

  useLayoutEffect(() => {
    setLocaleState(browserLocale());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const html = document.documentElement;
    html.lang = locale;
    html.classList.remove("i18n-wait");
    // The <title> comes from the (English) metadata: put it in this language.
    // Next may write it again after this effect (Next 16 applies metadata
    // late), so keep watching the head while this language is on.
    const translateTitle = () => {
      for (const dict of Object.values(DICTIONARIES)) {
        const key = (
          Object.keys(dict.meta) as (keyof Dictionary["meta"])[]
        ).find((k) => dict.meta[k] === document.title);
        if (key) {
          const wanted = DICTIONARIES[locale].meta[key];
          if (document.title !== wanted) document.title = wanted;
          return;
        }
      }
    };
    translateTitle();
    const observer = new MutationObserver(translateTitle);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [locale, ready, pathname]);

  const setLocale = useCallback((next: Locale) => {
    storeLocale(next);
    setLocaleState(next);
  }, []);

  const value = useMemo(
    () => ({ locale, t: DICTIONARIES[locale], setLocale, ready }),
    [locale, setLocale, ready],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}

/** Just the dictionary of the active language. */
export function useT(): Dictionary {
  return useContext(I18nContext).t;
}
