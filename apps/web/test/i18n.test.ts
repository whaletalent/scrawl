import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { en } from "../src/i18n/en";
import { ptBR } from "../src/i18n/pt-BR";
import {
  BEFORE_PAINT_SCRIPT,
  LOCALE_KEY,
  detectLocale,
  resolveLocale,
} from "../src/i18n/locales";

type Tree = { [key: string]: unknown };

/** Every leaf of a dictionary as "path" → value. */
function leaves(tree: unknown, path = ""): Map<string, unknown> {
  const out = new Map<string, unknown>();
  if (tree && typeof tree === "object" && !Array.isArray(tree)) {
    for (const [k, v] of Object.entries(tree as Tree))
      for (const [p, leaf] of leaves(v, path ? `${path}.${k}` : k))
        out.set(p, leaf);
  } else out.set(path, tree);
  return out;
}

const EN = leaves(en);
const PT = leaves(ptBR);

test("both dictionaries have exactly the same keys", () => {
  assert.deepEqual([...PT.keys()].sort(), [...EN.keys()].sort());
});

test("each entry has the same kind in both languages", () => {
  for (const [key, value] of EN) {
    const other = PT.get(key);
    assert.equal(typeof other, typeof value, key);
    if (typeof value === "function")
      assert.equal(
        (other as () => unknown).length,
        (value as () => unknown).length,
        `${key}: same number of arguments`,
      );
    if (Array.isArray(value))
      assert.equal((other as unknown[]).length, value.length, key);
  }
});

test("no entry is empty, and every function gives text", () => {
  // Sample arguments, chosen by the parameter's name in the function's source.
  const NUMBERS = /^(n|round|total|max|min|sent|used|px|s|rounds|players)$/;
  const sampleFor = (name: string): unknown =>
    name === "names"
      ? ["Ana", "Bia"]
      : name === "p"
        ? { mode: "seam", min: 2 }
        : name === "mine"
          ? true
          : NUMBERS.test(name)
            ? 2
            : "Ana";
  const sample = (fn: (...a: unknown[]) => unknown) => {
    const params = /^\(?([^)=]*)\)?\s*=>/.exec(String(fn))?.[1] ?? "";
    const names = params
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    return fn(...names.map(sampleFor));
  };
  for (const dict of [EN, PT])
    for (const [key, value] of dict) {
      if (typeof value === "string")
        assert.ok(value.trim().length > 0, `${key} is empty`);
      else if (typeof value === "function") {
        const text = sample(value as (...a: unknown[]) => unknown);
        if (Array.isArray(text)) assert.ok(text.length > 0, key);
        else {
          assert.equal(typeof text, "string", key);
          assert.ok((text as string).trim().length > 0, `${key} gives ""`);
          assert.ok(!/undefined|NaN/.test(text as string), `${key}: ${text}`);
        }
      }
    }
});

test("the game modes keep their names: English ones in English, Portuguese ones in Portuguese", () => {
  assert.deepEqual(
    Object.fromEntries(Object.entries(en.modes).map(([k, v]) => [k, v.name])),
    {
      party: "Halfsies",
      seam: "Patchwork",
      "split-body": "Monster Mash",
      "face-builder": "Face Off",
    },
  );
  assert.deepEqual(
    Object.fromEntries(Object.entries(ptBR.modes).map(([k, v]) => [k, v.name])),
    {
      party: "Racha-tema",
      seam: "Emenda",
      "split-body": "Monstrinho",
      "face-builder": "Caricatura a dois",
    },
  );
});

test("server codes are worded with their params", () => {
  assert.equal(
    en.errors["needs-at-least"]({ mode: "seam", min: 2 }),
    "Patchwork needs at least 2 players.",
  );
  assert.equal(
    ptBR.errors["needs-at-least"]({ mode: "seam", min: 2 }),
    "O modo Emenda precisa de pelo menos 2 jogadores",
  );
  assert.match(en.notices["not-enough-players"]({ min: 4 }), /at least 4/);
});

test("plurals", () => {
  assert.equal(
    en.score.detail("Patchwork", 1, 1),
    "Patchwork, 1 round, 1 player",
  );
  assert.equal(
    en.score.detail("Patchwork", 2, 3),
    "Patchwork, 2 rounds, 3 players",
  );
  assert.equal(
    ptBR.score.detail("Emenda", 1, 2),
    "Emenda, 1 rodada, 2 jogadores",
  );
  assert.equal(ptBR.rooms.waiting(0), "nenhuma esperando jogadores");
  assert.equal(en.rooms.waiting(1), "1 room waiting for players");
  assert.equal(en.score.ordinal(1), "1st");
  assert.equal(en.score.ordinal(2), "2nd");
  assert.equal(en.score.ordinal(3), "3rd");
  assert.equal(en.score.ordinal(11), "11th");
  assert.equal(en.score.ordinal(22), "22nd");
  assert.equal(ptBR.score.ordinal(2), "2º");
  assert.equal(en.common.list(["Ana", "Bia", "Caio"]), "Ana, Bia, and Caio");
  assert.equal(ptBR.common.list(["Ana", "Bia", "Caio"]), "Ana, Bia e Caio");
});

test("the browser's first matching language wins; English otherwise", () => {
  assert.equal(detectLocale(["pt-BR"]), "pt-BR");
  assert.equal(detectLocale(["pt"]), "pt-BR");
  assert.equal(detectLocale(["pt-PT", "en"]), "pt-BR");
  assert.equal(detectLocale(["de-DE", "PT-br"]), "pt-BR");
  assert.equal(detectLocale(["en-US", "pt-BR"]), "en");
  assert.equal(detectLocale(["fr", "de"]), "en");
  assert.equal(detectLocale([]), "en");
  // "pta" is not Portuguese.
  assert.equal(detectLocale(["pta"]), "en");
});

test("a language picked by hand beats the browser's", () => {
  assert.equal(resolveLocale("en", ["pt-BR"]), "en");
  assert.equal(resolveLocale("pt-BR", ["en-US"]), "pt-BR");
  assert.equal(resolveLocale("klingon", ["pt-BR"]), "pt-BR");
  assert.equal(resolveLocale(null, ["en"]), "en");
});

/** Runs the inline <head> script against a fake browser. */
function runScript(stored: string | null, languages: string[]) {
  const classes = new Set<string>();
  const html = {
    lang: "en",
    classList: {
      add: (c: string) => classes.add(c),
      remove: (c: string) => classes.delete(c),
    },
  };
  const context = {
    document: { documentElement: html },
    navigator: { languages, language: languages[0] },
    localStorage: {
      getItem: (k: string) => (k === LOCALE_KEY ? stored : null),
    },
    setTimeout: () => 0,
  };
  vm.runInNewContext(BEFORE_PAINT_SCRIPT, context);
  return { lang: html.lang, waiting: classes.has("i18n-wait") };
}

test("the inline script picks the same language as resolveLocale", () => {
  const cases: [string | null, string[]][] = [
    [null, ["pt-BR"]],
    [null, ["pt-PT", "en"]],
    [null, ["en-US", "pt-BR"]],
    [null, ["de-DE"]],
    [null, ["de", "pt"]],
    [null, ["pta"]],
    ["en", ["pt-BR"]],
    ["pt-BR", ["en-US"]],
    ["xx", ["pt-BR"]],
  ];
  for (const [stored, languages] of cases) {
    const expected = resolveLocale(stored, languages);
    const { lang, waiting } = runScript(stored, languages);
    assert.equal(lang, expected, `${stored} ${languages.join(",")}`);
    // Only a page that isn't in English waits for React.
    assert.equal(waiting, expected !== "en");
  }
});
