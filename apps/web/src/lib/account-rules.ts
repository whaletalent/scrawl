/**
 * Rules for the things a player types when creating an account.
 * No imports on purpose: the unit tests load this file with plain node.
 */

/** 3–16 characters: letters, digits, `_` and `.`. Uniqueness ignores case. */
export const USERNAME_PATTERN = /^[A-Za-z0-9_.]{3,16}$/;
export const MIN_PASSWORD_LENGTH = 8;

/** What is wrong with what was typed; the dictionary words it (`t.account.errors`). */
export type RuleProblem =
  | "username-short"
  | "username-long"
  | "username-chars"
  | "password-short"
  | "password-mismatch"
  | "email-invalid";

export function validateUsername(username: string): RuleProblem | null {
  if (username.length < 3) return "username-short";
  if (username.length > 16) return "username-long";
  if (!USERNAME_PATTERN.test(username)) return "username-chars";
  return null;
}

export function validatePassword(
  password: string,
  confirmation: string,
): RuleProblem | null {
  if (password.length < MIN_PASSWORD_LENGTH) return "password-short";
  if (password !== confirmation) return "password-mismatch";
  return null;
}

/** Shape only — nothing ever confirms the address exists. */
export function validateEmail(email: string): RuleProblem | null {
  const trimmed = email.trim();
  if (trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
    return "email-invalid";
  return null;
}

/**
 * A profile's avatar URL is written by its owner's browser, so it could point
 * anywhere. Returns it only if it is a file in this Supabase project, inside
 * that account's own avatars folder; otherwise null (show the placeholder).
 */
export function projectAvatarUrl(
  url: string | null | undefined,
  supabaseUrl: string | undefined,
  userId: string,
): string | null {
  if (!url || !supabaseUrl) return null;
  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/avatars/${userId}/`;
  if (!url.startsWith(prefix)) return null;
  // A file directly in that folder, as the game server requires
  // (`isOwnAvatarUrl`): no `../` out of it, no query string, no subfolder.
  return /^[A-Za-z0-9_-]+\.png$/.test(url.slice(prefix.length)) ? url : null;
}
