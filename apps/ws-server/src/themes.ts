import type { Locale } from "./types.js";

/**
 * The only text the server writes itself: a theme for a party round in which
 * nobody wrote one, in the language of the room's host (`room.locale`).
 * Everything else the server says is a code the client puts into words.
 */
export const SAMPLE_THEMES: Record<Locale, readonly string[]> = {
  en: [
    "A cat riding a unicorn",
    "A shark on a bicycle",
    "A cactus hairdresser",
    "A pizza with legs",
  ],
  "pt-BR": [
    "Um gato montado em um unicórnio",
    "Um tubarão de bicicleta",
    "Um cacto cabeleireiro",
    "Uma pizza com pernas",
  ],
};

/** A pair's theme when theirs can't be found (never expected). */
export const FREE_DRAWING: Record<Locale, string> = {
  en: "Free drawing",
  "pt-BR": "Desenho livre",
};

export function sampleTheme(locale: Locale): string {
  const list = SAMPLE_THEMES[locale];
  return list[Math.floor(Math.random() * list.length)];
}
