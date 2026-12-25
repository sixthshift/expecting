// The README's and the handbook's pictures. Sets Expecting up through the UI as
// Sam, 30 weeks and 2 days along, with Alex joined by invite; fills it with
// scripts/seed-dev.ts, so there's a pregnancy to look at; then photographs the
// pages, most on a phone. The handbook's prose follows the same two people in
// the same week, so a change here may need a change there.
import { execFileSync } from "node:child_process";
import { type Browser, type BrowserContextOptions, expect, type Page, test } from "@playwright/test";
import { DATA_DIR } from "./config";

const OUT = "docs/screenshots";
const PASSWORD = "screenshots-only";
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const DESKTOP = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };

/** Days to go at 30+2. */
const TO_GO = 280 - (30 * 7 + 2);

/** dd, mm, yyyy of today plus `days`, as the date field takes it. */
function daysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}${d.getFullYear()}`;
}

async function newPhone(browser: Browser, options: BrowserContextOptions = PHONE) {
  const context = await browser.newContext(options);
  return { context, page: await context.newPage() };
}

async function logIn(page: Page, name: string) {
  await page.goto("/login", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: `I'm ${name}` }).click();
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
  await page.waitForURL((url) => url.pathname !== "/login");
}

/** Let entrances and images finish, then keep the screen as `name`. */
async function keep(page: Page, name: string) {
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

/** Open `path`, let it settle, and keep the screen as `name`, scrolled to the heading `at` if given. */
async function shoot(page: Page, path: string, name: string, at?: string | RegExp) {
  await page.goto(path, { waitUntil: "networkidle" });
  await expect(page.locator("h1").first()).toBeVisible();
  if (at)
    await page
      .getByRole("heading", { name: at })
      .first()
      .evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72 }));
  await keep(page, name);
}

/** Every save sent before this phone goes. */
async function sent(page: Page) {
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("expecting-outbox") ?? "[]").length)).toBe(0);
}

test.describe.configure({ mode: "serial" });

test("set up: Sam at 30 weeks, Alex by invite, a pregnancy kept", async ({ browser }) => {
  const { context, page } = await newPhone(browser);
  await page.goto("/", { waitUntil: "networkidle" });
  await keep(page, "set-up");
  await page.getByRole("button", { name: "I'm the one who's pregnant (or will be)" }).click();
  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await page.getByLabel("The same again").fill(PASSWORD);
  await page.getByRole("button", { name: "Set up Expecting" }).click();

  await expect(page.getByRole("heading", { name: "When's the baby due?" })).toBeVisible();
  await page.getByRole("spinbutton", { name: /day/i }).click();
  await page.keyboard.type(daysFromToday(TO_GO));
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Boy", exact: true }).click();
  const allSet = page.getByRole("heading", { name: "You're all set" });
  const skip = page.getByRole("button", { name: "Skip for now" });
  // Skip each question until the last step: the last skip can land as the
  // step changes, so a click that finds no button is let go and the loop looks again.
  for (;;) {
    await expect(allSet.or(skip)).toBeVisible();
    if (await allSet.isVisible()) break;
    const question = await page.getByRole("heading", { level: 1 }).textContent();
    await skip.click({ timeout: 5_000 }).catch(() => {});
    await expect(page.getByRole("heading", { level: 1, name: question ?? "" })).toBeHidden();
  }
  await page.getByRole("button", { name: "Open Expecting" }).click();
  await expect(page.getByRole("heading", { level: 1, name: /Week 30/ })).toBeVisible();

  // Alex joins by Sam's invite.
  await page.goto("/settings/account", { waitUntil: "networkidle" });
  const account = page.getByRole("region", { name: "Account" });
  await account.getByRole("button", { name: "Invite the partner" }).click();
  const link = await account.locator("code").textContent();
  const alex = await newPhone(browser);
  await alex.page.goto(link!, { waitUntil: "networkidle" });
  await alex.page.getByLabel("Your name").fill("Alex");
  await alex.page.getByLabel("Password", { exact: true }).fill(PASSWORD);
  await alex.page.getByLabel("The same again").fill(PASSWORD);
  await alex.page.getByRole("button", { name: "Join" }).click();
  await expect(alex.page.getByRole("heading", { level: 1, name: /Week 30/ })).toBeVisible();
  await alex.context.close();
  await sent(page);
  await context.close();

  // The questions skipped above are answered by the seed, which leaves a database with any answer in it alone.
  // The server's time zone, so they agree on which day is today.
  const env = { ...process.env, DATA_DIR, TZ: "Australia/Sydney" };
  execFileSync("bun", ["-e", `new (require("bun:sqlite").Database)(process.env.DATA_DIR + "/expecting.db").run("DELETE FROM answer")`], { env });
  execFileSync("bun", ["scripts/seed-dev.ts"], { env });
});

test("a phone: the pillars", async ({ browser }) => {
  const { context, page } = await newPhone(browser);
  await logIn(page, "Sam");
  await shoot(page, "/", "this-week");
  await shoot(page, "/planner", "planner");
  await shoot(page, "/planner/todo", "to-do");
  await shoot(page, "/planner/shopping", "shopping", "Sleep");
  await shoot(page, "/planner/questions", "questions");
  await shoot(page, "/library", "library-home");
  await shoot(page, "/library/soft-cheese", "library");
  await shoot(page, "/library/itchy-palms-and-soles", "symptom");
  await shoot(page, "/journal", "journal");
  await shoot(page, "/journal/collections", "collections");
  await shoot(page, "/drawer/jobs", "who-does-what");
  await shoot(page, "/timeline", "timeline");
  await shoot(page, "/emergency", "emergency");
  await shoot(page, "/settings/extras", "extras");
  await page.goto("/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await keep(page, "capture");
  await context.close();
});

test("a desktop: Home, To do, the weeks, the Journal", async ({ browser }) => {
  const { context, page } = await newPhone(browser, DESKTOP);
  await logIn(page, "Sam");
  await shoot(page, "/", "desktop");
  await shoot(page, "/planner/todo", "to-do-desktop");
  await shoot(page, "/planner/weeks", "weeks-desktop");
  await context.close();
});

test("the night, in Alex's hands", async ({ browser }) => {
  const { context, page } = await newPhone(browser);
  await logIn(page, "Alex");
  await shoot(page, "/its-time", "its-time-before");
  await page.getByRole("button", { name: "Contractions started" }).click();
  await page.getByRole("button", { name: /^One's started/ }).click();
  await page.getByRole("button", { name: /^It's ended/ }).click();
  await page.evaluate(() => window.scrollTo(0, 0));
  await keep(page, "its-time-night");
  await page.getByRole("button", { name: "False alarm, we're home" }).click();
  await page.getByRole("button", { name: "False alarm, we're home" }).click();
  await sent(page);
  await context.close();
});

// Last: it quiets Expecting for both of them.
test("something has happened", async ({ browser }) => {
  const { context, page } = await newPhone(browser);
  await logIn(page, "Sam");
  await page.goto("/settings?ask=quiet", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Something has happened" }).click();
  await page.getByRole("radio", { name: /We've had hard news/ }).check();
  await page.getByRole("button", { name: "Make Expecting quiet" }).click();
  await expect(page.getByText(/Expecting has been quiet since/)).toBeVisible();
  await sent(page);
  await page.goto("/", { waitUntil: "networkidle" });
  const next = page.getByRole("heading", { name: "When you're ready" });
  await expect(next).toBeVisible();
  await page.waitForTimeout(800);
  // Only who to talk to: what follows is for someone who has gone looking, not for a picture.
  const { y } = (await next.boundingBox())!;
  await page.screenshot({ path: `${OUT}/quiet.png`, clip: { x: 0, y: 0, width: PHONE.viewport.width, height: y - 16 } });
  await context.close();
});
