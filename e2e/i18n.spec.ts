import { test, expect } from "@playwright/test";
import { bot, failOnPageErrors } from "./helpers";

// The rest of the suite is pinned to pt-BR (playwright.config.ts); these
// tests choose the browser's language themselves.

test.describe("an English browser", () => {
  test.use({ locale: "en-US" });

  test("gets the English UI, and the language picked stays across pages and reloads", async ({
    page,
  }) => {
    const errors = failOnPageErrors(page);
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(
      page.getByRole("heading", { name: "Scrawl, the drawing party game" }),
    ).toBeVisible();
    await expect(page).toHaveTitle(/a drawing party game/);

    // The landing's switcher reloads the page in the other language.
    const nav = page.locator("header.nav");
    await nav.getByRole("button", { name: "PT" }).click();
    await expect(
      page.getByRole("heading", { name: "Scrawl, party game de desenho" }),
    ).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(page).toHaveTitle(/party game de desenho/);
    expect(
      await page.evaluate(() => localStorage.getItem("scrawl-locale")),
    ).toBe("pt-BR");

    // The choice beats the browser's language, on every page and after a reload.
    await page.goto("/gallery/");
    await expect(page.getByRole("heading", { name: "Galeria" })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: "Galeria" })).toBeVisible();

    // On the other pages the switch is in place, no reload.
    await page
      .getByTestId("language-switcher")
      .getByRole("button", { name: "EN" })
      .click();
    await expect(page.getByRole("heading", { name: "Gallery" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(
      await page.evaluate(() => localStorage.getItem("scrawl-locale")),
    ).toBe("en");
    expect(errors).toEqual([]);
  });

  test("plays in English: modes, lobby and the server's sample theme", async ({
    page,
  }) => {
    const errors = failOnPageErrors(page);
    await page.goto("/");
    await page.getByPlaceholder("Your nickname").fill("Ana");
    await page
      .locator("#jogar")
      .getByRole("button", { name: "Create room" })
      .click();
    for (const mode of [
      "Halfsies (4-10)",
      "Monster Mash (2)",
      "Face Off (2)",
      "Patchwork (2-10)",
    ])
      await expect(page.getByRole("button", { name: mode })).toBeVisible();
    await page.getByRole("button", { name: "Create Halfsies" }).click();
    await expect(page).toHaveURL(/\/room\/\?code=[A-Z0-9]{5}$/);
    const code = new URL(page.url()).searchParams.get("code")!;

    await expect(page.getByText("Halfsies mode")).toBeVisible();
    await expect(page.getByText("Ana (you)")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Waiting for players (1/4)..." }),
    ).toBeDisabled();

    const bots = await Promise.all(
      ["Bia", "Caio", "Duda"].map((n) => bot(code, n)),
    );
    await expect(page.getByText("Players (4/10)")).toBeVisible();
    await page.getByRole("button", { name: "Start game" }).click();
    await expect(
      page.getByRole("heading", { name: "Write a theme" }),
    ).toBeVisible();

    // Nobody writes a theme: the server's sample theme is in the host's language.
    await expect(page.getByText("Round 1 of 3")).toBeVisible({
      timeout: 20_000,
    });
    await expect(
      page.getByRole("heading", {
        name: /^Draw: (A cat riding a unicorn|A shark on a bicycle|A cactus hairdresser|A pizza with legs)$/,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Send drawing" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Brush" })).toBeVisible();
    for (const b of bots) b.close();
    expect(errors).toEqual([]);
  });

  test("a server error is worded in the page's language", async ({ page }) => {
    await page.goto("/");
    await page.getByPlaceholder("Your nickname").fill("Ana");
    await page
      .locator("#jogar")
      .getByRole("button", { name: "Join a room" })
      .click();
    await page.getByPlaceholder("Room code (e.g. ABC12)").fill("ZZZZZ");
    await page.getByRole("button", { name: "Join", exact: true }).click();
    await expect(
      page.getByText("Room not found, full or already started."),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back" }).click();
    await expect(page).toHaveURL("/");
  });
});

test.describe("a Portuguese browser", () => {
  test.use({ locale: "pt-PT" });

  test("gets Brazilian Portuguese, with no English flash and no hydration error", async ({
    page,
  }) => {
    const errors = failOnPageErrors(page);
    const consoleErrors: string[] = [];
    page.on("console", (m) => {
      if (m.type() === "error") consoleErrors.push(m.text());
    });
    // Records every text the hero headline shows while the page loads.
    await page.addInitScript(() => {
      const seen: string[] = [];
      (window as unknown as { __seen: string[] }).__seen = seen;
      const watch = () => {
        const h1 = document.querySelector("h1");
        const hidden =
          document.documentElement.classList.contains("i18n-wait") ||
          document.documentElement.classList.contains("ld-wait");
        if (h1 && !hidden) seen.push(h1.textContent ?? "");
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
    await expect(
      page.getByRole("heading", { name: "Scrawl, party game de desenho" }),
    ).toBeVisible();
    const seen = await page.evaluate(
      () => (window as unknown as { __seen: string[] }).__seen,
    );
    expect(seen.some((s) => s.includes("the drawing party game"))).toBe(false);
    expect(consoleErrors.filter((e) => /hydrat/i.test(e))).toEqual([]);
    expect(errors).toEqual([]);
  });
});
