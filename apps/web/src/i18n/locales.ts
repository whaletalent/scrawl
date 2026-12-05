import type { Locale } from "@/types/game";

export type { Locale };

/** Every UI language, in the order the switcher shows them. */
export const LOCALES: readonly Locale[] = ["en", "pt-BR"];

/** The static HTML is in English; it is also the language for everyone else. */
export const DEFAULT_LOCALE: Locale = "en";

/** localStorage key of the language the player picked by hand. */
export const LOCALE_KEY = "scrawl-locale";

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}

/**
 * The browser's preferred language we have: the first of `languages` that is
 * Portuguese (any `pt*` → pt-BR) or English (`en*`); English otherwise.
 */
export function detectLocale(languages: readonly string[]): Locale {
  for (const lang of languages) {
    const l = lang.toLowerCase();
    if (l === "pt" || l.startsWith("pt-")) return "pt-BR";
    if (l === "en" || l.startsWith("en-")) return "en";
  }
  return DEFAULT_LOCALE;
}

/** The language a picked one (from storage), or else the browser's, gives. */
export function resolveLocale(
  stored: string | null,
  languages: readonly string[],
): Locale {
  return isLocale(stored) ? stored : detectLocale(languages);
}

/** The active language as the browser sees it now (client only). */
export function browserLocale(): Locale {
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(LOCALE_KEY);
  } catch {
    // storage blocked: fall back to the browser's languages
  }
  const languages = navigator.languages?.length
    ? navigator.languages
    : [navigator.language];
  return resolveLocale(stored, languages);
}

/**
 * Runs in <head> before the first paint (layout.tsx). The static HTML is in
 * English; for another language it sets <html lang> and hides the page
 * (`i18n-wait`) until React has rendered it in that language, so nobody sees
 * English flash first. Same rules as `resolveLocale`, kept in step by
 * test/i18n.test.ts. The timeout shows the page even if the app never loads.
 */
export const BEFORE_PAINT_SCRIPT = `(function(){try{var d=document.documentElement,l=null,s=null;try{s=localStorage.getItem(${JSON.stringify(LOCALE_KEY)})}catch(e){}if(s==="en"||s==="pt-BR")l=s;else{var a=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];l="en";for(var i=0;i<a.length;i++){var x=String(a[i]).toLowerCase();if(x==="pt"||x.indexOf("pt-")===0){l="pt-BR";break}if(x==="en"||x.indexOf("en-")===0)break}}d.lang=l;if(l!=="en"){d.classList.add("i18n-wait");setTimeout(function(){d.classList.remove("i18n-wait")},4000)}}catch(e){}})();`;
