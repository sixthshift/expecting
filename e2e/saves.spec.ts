// A save, when things go right and when they don't: it keeps your place, is
// turned away, waits out a dead connection, or outlives the session.
import { expect, test, waitingSaves } from "./fixtures";
import { PASSWORDS } from "./playwright.config";

test("a save further down the page keeps your place, and what you had open", async ({ page, open }) => {
  // A save refetches what's on screen with the page still drawn: it isn't swapped for the loading page,
  // which had scrolled it to the top and closed the open row.
  // Each section is a page; a short window puts what's changed further down it.
  await page.setViewportSize({ width: page.viewportSize()?.width ?? 390, height: 360 });
  await open("/settings/extras");
  const shower = page.getByRole("switch", { name: "Baby shower" });
  await shower.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(0);
  await shower.click();
  await expect(page.locator('[id="setting-extra:baby-shower"]').getByText(/^Jason turned it on,/)).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  // As it was, for the tests after.
  await shower.click();
  await expect(shower).not.toBeChecked();

  await open("/settings/care");
  const row = page.getByRole("button", { name: /^Who's looking after the pregnancy/ });
  await row.click();
  await row.scrollIntoViewIfNeeded();
  const at = await page.evaluate(() => window.scrollY);
  await page.getByRole("combobox", { name: "Who's looking after the pregnancy?" }).click();
  await page.getByRole("option").first().click();
  await expect(row).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/^Jason answered,/).first()).toBeVisible();
  // Not back at the top: the row stays in view (a short page may settle a few pixels as the answer's line comes in).
  expect(at).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(row).toBeInViewport();
});

test.describe("a save the server turns away", () => {
  test.use({ allowedErrors: [/Failed to load resource/] });

  test("says so, and leaves things as they were", async ({ page, open }) => {
    await open("/settings/extras");
    // As the server refuses one (a private entry's: src/server/privacy/): a Response thrown, sent back as is.
    await page.route("**/api/rpc/**", (route) =>
      route.request().method() === "POST"
        ? route.fulfill({ status: 400, headers: { "x-tss-raw": "thrown" }, contentType: "application/json", body: '{"error":"No"}' })
        : route.continue()
    );
    const shower = page.getByRole("switch", { name: "Baby shower" });
    await shower.click();
    await expect(page.getByRole("alert").filter({ hasText: "That didn't save" })).toBeVisible();
    await expect(shower).not.toBeChecked();
  });
});

test.describe("a save with a connection that goes nowhere", () => {
  test.use({ allowedErrors: [/Failed to load resource|Failed to fetch/] });

  test("shows at once, waits, and gets there", async ({ page, open }) => {
    await open("/settings/extras");
    await page.route("**/api/rpc/**", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
    const shower = page.getByRole("switch", { name: "Baby shower" });
    await shower.click();
    await expect(shower).toBeChecked();
    await expect.poll(() => waitingSaves(page)).toBe(1);
    await page.unroute("**/api/rpc/**");
    await expect.poll(() => waitingSaves(page), { timeout: 15_000 }).toBe(0);
    await expect(page.getByText("That didn't save")).toHaveCount(0);

    // As it was, for the tests after.
    await shower.click();
    await expect(shower).not.toBeChecked();
  });
});

test.describe("a save after the session ends", () => {
  test.use({ allowedErrors: [/401/] });

  test("waits for whoever made it, if the other of you logs in there first", async ({ page, open, context }) => {
    const note = "From Jason, before his login ran out";
    const logBackIn = async (person: keyof typeof PASSWORDS) => {
      await page.getByRole("button", { name: `I'm ${person}` }).click();
      await page.getByLabel("Password").fill(PASSWORDS[person]);
      await page.getByRole("button", { name: "Log in" }).click();
      await page.waitForURL((url) => url.pathname !== "/login");
    };
    await open("/journal");
    await context.clearCookies();
    await page.getByRole("button", { name: "Add", exact: true }).click();
    const sheet = page.getByRole("dialog");
    await sheet.getByRole("button", { name: "A note" }).click();
    await sheet.getByRole("textbox", { name: "New note" }).fill(note);
    await sheet.getByRole("button", { name: "Keep it" }).click();
    await page.waitForURL((url) => url.pathname === "/login");

    // Sam's Journal hasn't got it, and it's still on the phone.
    await logBackIn("Sam");
    await open("/journal");
    await page.waitForLoadState("networkidle");
    await expect(page.getByText(note)).toHaveCount(0);
    expect(await waitingSaves(page)).toBe(1);

    // Jason back, it goes, and Sam sees it as his.
    await context.clearCookies();
    await page.goto("/journal");
    await logBackIn("Jason");
    await open("/journal");
    await expect.poll(() => waitingSaves(page)).toBe(0);
    await context.clearCookies();
    await page.goto("/journal");
    await logBackIn("Sam");
    await open("/journal");
    await expect(page.getByRole("region", { name: "This week" }).getByRole("listitem").filter({ hasText: note }).first()).toContainText("Jason");
  });

  test("goes to log in", async ({ page, open, context }) => {
    await open("/settings/extras");
    await context.clearCookies();
    await page.getByRole("switch", { name: "Baby shower" }).click();
    await page.waitForURL((url) => url.pathname === "/login");

    // The save waits on the phone, and goes once logged in again.
    await page.getByRole("button", { name: "I'm Jason" }).click();
    await page.getByLabel("Password").fill(PASSWORDS.Jason);
    await page.getByRole("button", { name: "Log in" }).click();
    await expect.poll(() => waitingSaves(page)).toBe(0);
    await open("/settings/extras");
    const shower = page.getByRole("switch", { name: "Baby shower" });
    await expect(shower).toBeChecked();

    // As it was, for the tests after.
    await shower.click();
    await expect(shower).not.toBeChecked();
  });
});
