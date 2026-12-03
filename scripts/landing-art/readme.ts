/**
 * The README's pictures, in English (docs/demo.webp and docs/screens.webp):
 * - demo.webp: the landing page's first screen, 1600×1000;
 * - screens.webp: one Patchwork (Emenda) round of three players, as three
 *   screens side by side: the middle player drawing (the neighbours' zones
 *   hidden, only the seams shared live), the reveal, and the final screen.
 * Every stroke is drawn on the game's own canvas, like capture.ts does.
 *
 * Needs the same two servers as capture.ts (accounts off, see its header):
 *
 *   PORT=8093 npx tsx apps/ws-server/src/server.ts
 *   NEXT_PUBLIC_WS_URL=ws://localhost:8093 NEXT_DIST_DIR=.next-capture \
 *     NEXT_PUBLIC_SUPABASE_URL= NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY= \
 *     npx next dev apps/web --port 3103
 *
 * then, from the repo root:
 *
 *   LANDING_ART_LOCALE=en npx tsx scripts/landing-art/readme.ts
 */
import path from "node:path";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium, type Page } from "playwright";
import sharp from "sharp";
import { drawableRects } from "../../apps/web/src/lib/seam-geometry";
import { PARTY_DESIGNS } from "./art/party";
import { LOCALE, WEB_URL, enter, roomCode, type Player } from "./lib/game";
import { INK, Pen } from "./lib/pen";

const DOCS = path.resolve("docs");
const TMP = mkdtempSync(path.join(tmpdir(), "scrawl-readme-"));
/** The README's dark ground around the screens. */
const GROUND = "#1c162f";
/** The picture the trio draws: the party design's two halves, across three zones. */
const DESIGN = PARTY_DESIGNS.find((d) => d.theme === "tubarão de bicicleta")!;
const SLOW = { timeout: 180_000 };

if (LOCALE !== "en") {
  console.error("Run it with LANDING_ART_LOCALE=en: the README is in English.");
  process.exit(1);
}

/** The game's shadows and the desk trail stay, as players see them. */
async function shot(page: Page, file: string) {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(TMP, file) });
  console.log(`took ${file}`);
}

async function landing() {
  const browser = await chromium.launch();
  const page = await browser.newPage({
    viewport: { width: 1600, height: 1000 },
    locale: "en-US",
  });
  await page.goto(WEB_URL);
  await page
    .getByRole("heading", { name: "Scrawl, the drawing party game" })
    .waitFor();
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" });
  // The words and the crew arrive on load: wait for them to settle.
  await page.waitForTimeout(3000);
  await page.screenshot({ path: path.join(TMP, "demo.png") });
  await browser.close();
  await sharp(path.join(TMP, "demo.png"))
    .webp({ quality: 82 })
    .toFile(path.join(DOCS, "demo.webp"));
  console.log("wrote docs/demo.webp");
}

/** One member's share of the picture: everything of the design inside their paper. */
async function drawShare(player: Player, index: number) {
  const rects = drawableRects(3, index);
  const x = Math.min(...rects.map((r) => r.x));
  const right = Math.max(...rects.map((r) => r.x + r.width));
  const pen = new Pen(player.page, {
    area: { x, y: 0, w: right - x, h: 600 },
    seed: 900 + index * 17,
    shake: 1.6 + index * 0.4,
  });
  // The design's halves meet at x 400 with no line between them, which was
  // fine on Halfsies' separate halves; on one transparent layer a fill would
  // run from one half into the other. A white edge there keeps each fill in
  // its half (it is invisible on the white paper).
  if (x < 400 && right > 400) {
    await pen.ink(INK.white, 4);
    await pen.l(400, 120, 400, 320);
  }
  // The game keeps a fill inside the area (zone or strip) where it starts, so
  // a design's fill is repeated in this player's other areas on the same half.
  // A repeat that lands outside the shape is taken back (`closed`).
  const fill = pen.fill.bind(pen);
  pen.fill = async (fx, fy, color, opts) => {
    await fill(fx, fy, color, opts);
    const [from, to] = fx < 400 ? [0, 400] : [400, 800];
    for (const r of rects) {
      const lo = Math.max(r.x, from);
      const hi = Math.min(r.x + r.width, to);
      if (hi - lo < 20) continue;
      await fill((lo + hi) / 2, fy, color, { closed: true });
    }
  };
  await DESIGN.left(pen);
  await DESIGN.right(pen);
}

async function patchwork() {
  const browser = await chromium.launch();
  try {
    const host = await enter(browser, "Ana", "new", {
      gameMode: "seam",
      totalRounds: 1,
      turnDuration: 300,
    });
    const code = await roomCode(host);
    const players = [host];
    for (const name of ["Bia", "Caio"]) {
      const p = await enter(browser, name, code);
      await roomCode(p);
      players.push(p);
    }
    await host.page.getByText("Players (3/10)").waitFor();
    await host.page.getByRole("button", { name: "Start Patchwork" }).click();

    // Who got which zone is the server's choice.
    const starts = await Promise.all(
      players.map((p) => p.next("seam-round-start", SLOW.timeout)),
    );
    const indexOf = (i: number) => starts[i].index as number;
    await Promise.all(players.map((p, i) => drawShare(p, indexOf(i))));
    const middle = players[starts.findIndex((s) => s.index === 1)];
    // Every strip frame has arrived: the middle player sees both seams.
    await middle.page.waitForTimeout(1500);
    await shot(middle.page, "drawing.png");

    for (const p of players)
      await p.page.getByRole("button", { name: "Send drawing" }).click();
    await middle.page
      .getByRole("heading", { name: "The reveal!" })
      .waitFor(SLOW);
    await middle.page.waitForTimeout(800);
    await shot(middle.page, "reveal.png");
    await middle.page
      .getByRole("button", { name: "Play again" })
      .or(middle.page.getByText("The host can start another game"))
      .first()
      .waitFor(SLOW);
    await shot(middle.page, "final.png");
  } finally {
    await browser.close();
  }

  // Three 600×375 screens on the dark ground, like the README always had.
  const W = 600;
  const H = 375;
  const PAD = 32;
  const GAP = 24;
  const panels = await Promise.all(
    ["drawing.png", "reveal.png", "final.png"].map((f) =>
      sharp(path.join(TMP, f)).resize(W, H).png().toBuffer(),
    ),
  );
  await sharp({
    create: {
      width: PAD * 2 + W * 3 + GAP * 2,
      height: PAD * 2 + H,
      channels: 3,
      background: GROUND,
    },
  })
    .composite(
      panels.map((input, i) => ({
        input,
        left: PAD + i * (W + GAP),
        top: PAD,
      })),
    )
    .webp({ quality: 82 })
    .toFile(path.join(DOCS, "screens.webp"));
  console.log("wrote docs/screens.webp");
}

async function main() {
  await landing();
  await patchwork();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
