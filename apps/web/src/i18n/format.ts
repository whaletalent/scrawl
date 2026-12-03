import type { MessageParams } from "@/types/game";

/** A dictionary entry that may need params (a server code's text). */
export type Entry = string | ((params: MessageParams) => string);

/** The text of an entry, filled with `params` when it takes any. */
export function say(entry: Entry, params?: MessageParams): string {
  return typeof entry === "function" ? entry(params ?? {}) : entry;
}
