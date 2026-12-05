/**
 * The result cards of the landing's "Sua arte horrível vira lenda" carousel:
 * each finished drawing (captures/drawing-*.png) on a white card, the way
 * the final screen shows it: the round, the theme, who drew it.
 *
 * The carousel draws its cards in WebGL, so every card has to be one picture.
 * This renders them in a browser (for the page's own fonts) into
 * captures/card-*.png; compose.mjs turns them into webp.
 *
 *   npx tsx scripts/landing-art/cards.ts
 *
 * Each card is drawn twice: in Portuguese (card-*.png) and in English
 * (card-*-en.png); the landing shows the one of the page's language.
 *
 * Needs no server. Re-run it after capture.ts changes the drawings.
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const RAW = path.resolve("scripts/landing-art/captures");
type Entry = {
  mode: "party" | "split-body" | "face-builder";
  theme?: string;
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  subject?: string;
};
const index: Record<string, Entry> = JSON.parse(
  readFileSync(path.join(RAW, "drawings.json"), "utf8"),
);

/** The drawings on the carousel, in order. Party drawings alternate with the others. */
export const CARDS = [
  "drawing-party-1",
  "drawing-split-1",
  "drawing-party-2",
  "drawing-face-1",
  "drawing-party-3",
  "drawing-split-2",
  "drawing-party-4",
  "drawing-face-2",
  "drawing-party-5",
  "drawing-split-6",
  "drawing-party-6",
  "drawing-face-4",
];

type Lang = "pt-BR" | "en";

/** The words on the cards in English (drawings.json is in Portuguese). */
const EN: Record<string, string> = {
  "gato astronauta": "astronaut cat",
  "pizza com pernas": "pizza with legs",
  "dinossauro de patins": "dinosaur on roller skates",
  "polvo garçom": "octopus waiter",
  "tubarão de bicicleta": "shark on a bike",
  "cacto cabeleireiro": "cactus hairdresser",
  pirata: "pirate",
  "pernas de galinha": "chicken legs",
  robô: "robot",
  "cauda de sereia": "a mermaid tail",
  "urso de suéter": "bear in a sweater",
  foguete: "a rocket",
  "sujeito de nariz de palhaço": "guy with a clown nose",
  "monstro de um olho só": "one-eyed monster",
  "diva de cabelão": "diva with big hair",
};
const en = (s: string) => {
  if (!(s in EN)) throw new Error(`no English for "${s}" in cards.ts`);
  return EN[s];
};

/** The mode names, as in apps/web/src/i18n. */
const MODE = {
  "pt-BR": { split: "Monstrinho", face: "Caricatura a dois" },
  en: { split: "Monster Mash", face: "Face Off" },
};

function describe(name: string, lang: Lang) {
  const d = index[`${name}.png`];
  const pt = lang === "pt-BR";
  if (d.mode === "party")
    return {
      line: `${pt ? "Rodada" : "Round"} ${((Number(name.at(-1)) - 1) % 3) + 1}`,
      title: pt ? d.theme! : en(d.theme!),
      authors: [d.left!, d.right!],
    };
  if (d.mode === "split-body")
    return {
      line: MODE[lang].split,
      title: pt
        ? `${d.top} com ${d.bottom}`
        : `${en(d.top!)} with ${en(d.bottom!)}`,
      authors: ["Bia", "Léo"],
    };
  return {
    line: MODE[lang].face,
    title: pt ? d.subject! : en(d.subject!),
    authors: ["Bia", "Léo"],
  };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

function html(name: string, lang: Lang) {
  const { line, title, authors } = describe(name, lang);
  const png = readFileSync(path.join(RAW, `${name}.png`)).toString("base64");
  const people = authors
    .map(
      (a) =>
        `<span class="who"><span class="dot">${esc(a[0])}</span>${esc(a)}</span>`,
    )
    .join(`<span class="plus">+</span>`);
  return `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Shantell+Sans:wght@800&family=Figtree:wght@500;600&display=block">
<style>
  html, body { margin: 0; background: transparent; }
  .card { box-sizing: border-box; width: 300px; height: 380px; padding: 22px 16px 16px; background: #fff;
    position: relative; display: flex; flex-direction: column; gap: 8px; color: #33200f; font-family: Figtree, sans-serif; }
  .tape { position: absolute; top: 0; left: 50%; width: 96px; height: 14px; margin-left: -48px; background: #f6e7b9; }
  .pic { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border: 3px solid #efe6cf; box-sizing: border-box; }
  .line { margin: 4px 0 0; font-size: 15px; color: #5a4733; }
  .title { margin: 0; font: 800 23px/1.1 "Shantell Sans", sans-serif; letter-spacing: -0.01em;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .people { margin-top: auto; display: flex; align-items: center; gap: 6px; font-size: 16px; font-weight: 500; }
  .who { display: inline-flex; align-items: center; gap: 6px; }
  .dot { display: inline-grid; place-items: center; width: 22px; height: 22px; border-radius: 50%; background: #ffb224;
    font-size: 11px; font-weight: 600; }
</style></head><body>
<div class="card"><span class="tape"></span>
  <img class="pic" src="data:image/png;base64,${png}">
  <p class="line">${esc(line)}</p>
  <p class="title">“${esc(title)}”</p>
  <div class="people">${people}</div>
</div></body></html>`;
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 300, height: 380 },
    deviceScaleFactor: 2,
  });
  const meta: Record<string, { text: string; alt: string }> = {};
  for (const name of CARDS)
    for (const lang of ["pt-BR", "en"] as const) {
      await page.setContent(html(name, lang), { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const file =
        name.replace("drawing-", "card-") + (lang === "en" ? "-en" : "");
      await page
        .locator(".card")
        .screenshot({ path: path.join(RAW, `${file}.png`) });
      const { line, title, authors } = describe(name, lang);
      const by = lang === "en" ? "by" : "de";
      const and = lang === "en" ? "and" : "e";
      // The page's alt texts (`landing.legends` in apps/web/src/i18n) say the same.
      meta[file] = {
        text: title,
        alt: `${line}: “${title}”, ${by} ${authors.join(` ${and} `)}`,
      };
      console.log(`wrote ${file}.png`);
    }
  // What the page needs to label each card (its alt text).
  writeFileSync(
    path.join(RAW, "cards.json"),
    JSON.stringify(meta, null, 2) + "\n",
  );
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
