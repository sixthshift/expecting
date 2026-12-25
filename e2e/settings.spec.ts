// Settings: the colours, dark mode, what an answer or an extra changes, and
// keeping your place as you choose.
import { expect, test } from "./fixtures";

test("the answer to boy or girl sets the colours and the tab's icon, and they survive a reload", async ({ page, open }) => {
  const theme = () => page.evaluate(() => document.documentElement.dataset.expectingTheme ?? "baby-purple");
  const favicon = page.locator('link[rel="icon"]');
  await open("/settings");
  expect(await theme()).toBe("baby-purple");
  await expect(favicon).toHaveAttribute("href", "/favicon.svg");

  await page.getByRole("radio", { name: "Girl" }).click();
  await expect.poll(theme).toBe("baby-pink");
  await expect(favicon).toHaveAttribute("href", "/favicon-baby-pink.svg");
  await page.reload({ waitUntil: "networkidle" });
  expect(await theme()).toBe("baby-pink");
  await expect(favicon).toHaveAttribute("href", "/favicon-baby-pink.svg");

  await page.getByRole("radio", { name: "Boy" }).click();
  await expect.poll(theme).toBe("baby-blue");
  await page.getByRole("link", { name: "Library" }).first().click();
  await expect(page.getByRole("heading", { level: 1, name: "Library" })).toBeVisible();
  expect(await theme()).toBe("baby-blue");
  await expect(favicon).toHaveAttribute("href", "/favicon-baby-blue.svg");

  await open("/settings");
  await page.getByRole("radio", { name: "Don't know / surprise" }).click();
  await expect.poll(theme).toBe("baby-purple");
  await expect(favicon).toHaveAttribute("href", "/favicon.svg");
});

test("a phone in dark mode opens dark, and the switch on this phone keeps its choice", async ({ page }) => {
  const mode = () => page.evaluate(() => document.documentElement.dataset.theme);
  const page_ = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  await page.emulateMedia({ colorScheme: "dark" });

  // Dark before anything is drawn: the shell's boot script paints it, not the app.
  await page.goto("/settings/appearance", { waitUntil: "domcontentloaded" });
  expect(await mode()).toBe("dark");
  await page.waitForLoadState("networkidle");
  expect(await page_()).toBe("rgb(27, 21, 22)");
  // The phone's own bar carries on the coloured header under it.
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#3b3046");

  // Chosen by hand, it holds against the phone, and over a reload.
  await page.getByRole("radio", { name: "Light" }).click();
  await expect.poll(mode).toBe("light");
  await page.reload({ waitUntil: "domcontentloaded" });
  expect(await mode()).toBe("light");
  await page.waitForLoadState("networkidle");

  // The palette still follows the baby in the dark: the colours are the pregnancy's, a page of its own.
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect.poll(mode).toBe("dark");
  await page.goto("/settings/pregnancy", { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "Boy" }).click();
  await expect.poll(page_).toBe("rgb(23, 23, 22)");
  await page.getByRole("radio", { name: "Don't know / surprise" }).click();
  await expect.poll(page_).toBe("rgb(27, 21, 22)");

  await page.goto("/settings/appearance", { waitUntil: "networkidle" });
  await page.getByRole("radio", { name: "System" }).click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(mode).toBe("light");
});

test("an answer in settings tailors an item, and clearing it puts it back", async ({ page, open }) => {
  const rsv = page.locator("#item-rsv-vaccine");

  // Unanswered: the body reads for public care.
  await open("/library/rsv-vaccine");
  await expect(rsv.getByText("Ask at your next appointment where yours is done.")).toBeVisible();

  const coverQuestion = "Do you have private hospital cover that includes pregnancy and birth?";
  const coverRow = page.getByRole("button", { name: new RegExp(`^${coverQuestion.replace("?", "\\?")}`) });
  await open("/settings/care");
  await expect(coverRow).toContainText("Not answered");
  await coverRow.click();
  await page.getByRole("radiogroup", { name: coverQuestion }).getByRole("radio", { name: "Yes" }).click();
  const clearCover = page.getByRole("button", { name: "Clear answer: Do you have private hospital cover that includes pregnancy and birth?" });
  await expect(clearCover).toBeVisible();

  // Private cover: the RSV item speaks to an obstetrician.
  await open("/library/rsv-vaccine");
  await expect(rsv.getByText("Seeing a private obstetrician?")).toBeVisible();
  await expect(rsv.getByText("Ask at your next appointment where yours is done.")).toHaveCount(0);

  // A link can open settings at a question.
  await open("/settings?ask=cover");
  await expect(coverRow).toHaveAttribute("aria-expanded", "true");
  await expect(coverRow).toContainText("Yes");
  await clearCover.click();
  await expect(coverRow).toContainText("Not answered");
  await open("/library/rsv-vaccine");
  await expect(rsv.getByText("Ask at your next appointment where yours is done.")).toBeVisible();
});

test("an extra is off until one of you turns it on, then it's everywhere it belongs", async ({ page, open }) => {
  const hostTask = page.getByRole("checkbox", { name: "Decide who's hosting the shower, and pick a date" });
  await open("/planner/todo?view=topic");
  await expect(page.getByRole("heading", { level: 1, name: "Planner" })).toBeVisible();
  await expect(hostTask).toHaveCount(0);

  // Its item says why it isn't there, and links to its switch.
  await open("/library/baby-shower");
  await expect(page.getByText("It's part of Baby shower, an extra that's off.")).toBeVisible();
  await page.getByRole("link", { name: "Turn it on in settings" }).click();
  const shower = page.getByRole("switch", { name: "Baby shower" });
  await expect(shower).not.toBeChecked();
  await shower.click();
  await expect(shower).toBeChecked();
  await expect(page.getByText(/^Jason turned it on,/)).toBeVisible();

  await open("/planner/todo?view=topic");
  await expect(hostTask).toBeVisible();
  await open("/library/baby-shower");
  await expect(page.getByRole("heading", { level: 1, name: "The baby shower" })).toBeAttached();

  // Off means gone.
  await open("/settings/extras");
  await page.getByRole("switch", { name: "Baby shower" }).click();
  await expect(page.getByRole("switch", { name: "Baby shower" })).not.toBeChecked();
  await open("/planner/todo?view=topic");
  await expect(page.getByRole("heading", { level: 1, name: "Planner" })).toBeVisible();
  await expect(hostTask).toHaveCount(0);
});

test("opening a choice further down the page keeps your place", async ({ page, open }) => {
  // The design system's Select focused its list before placing it, which scrolled the page to the top
  // (fixed in the design system 0.12.1: focus with preventScroll).
  await open("/settings/care");
  // A section is a short page: a short window puts the row further down it.
  await page.setViewportSize({ width: page.viewportSize()?.width ?? 390, height: 360 });
  const row = page.getByRole("button", { name: /^Who's looking after the pregnancy/ });
  await row.click();
  await row.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  expect(before).toBeGreaterThan(0);
  await page.getByRole("combobox", { name: "Who's looking after the pregnancy?" }).click();
  await expect(page.getByRole("listbox")).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
  await page.keyboard.press("Escape");
});
