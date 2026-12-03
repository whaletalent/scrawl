/** Why a nickname can't be used; `t.nickname[...]` words it. */
export type NicknameProblem = "too-short" | "too-long";

export function validateNickname(name: string): NicknameProblem | null {
  const trimmed = name.trim();
  if (trimmed.length < 2) return "too-short";
  if (trimmed.length > 16) return "too-long";
  return null;
}
