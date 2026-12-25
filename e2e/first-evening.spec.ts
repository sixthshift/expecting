// The first evening: Expecting set up on an empty database, as Jason, then
// onboarding, then Sam by his invite. Runs before every other spec, and what it
// leaves is what they start from (./server.ts): the two of you, at 28+0.
import type { Page } from "@playwright/test";
import { expect, test, unfold } from "./fixtures";
import { PASSWORDS } from "./playwright.config";

test.describe.configure({ mode: "serial" });
test.use({ start: "empty" });

/** dd, mm, yyyy of today plus `days`, in this machine's local time, as the app sees it. */
function daysFromToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${String(d.getDate()).padStart(2, "0")}${String(d.getMonth() + 1).padStart(2, "0")}${d.getFullYear()}`;
}

const week = (page: Page, key: string) => page.locator(`[data-week="${key}"]`);

test.describe("on a new phone", () => {
  test.use({ loggedIn: false });

  test("the first evening: set up as Jason, onboarding asks the due date, and opens at this week", async ({ page }) => {
    // The empty database has nobody, so any page goes to /login, which asks to set it up rather than log in.
    await page.goto("/settings", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/login\?next=%2Fsettings$/);
    await page.getByRole("button", { name: "I'm the partner" }).click();
    await page.getByLabel("Your name").fill("Jason");
    await page.getByLabel("Password", { exact: true }).fill(PASSWORDS.Jason);
    await page.getByLabel("The same again").fill(PASSWORDS.Jason);
    await page.getByRole("button", { name: "Set up Expecting" }).click();
    // It logs this phone in; nothing more is asked of who he is.
    await page.waitForURL((url) => url.pathname !== "/login");
    await page.goto("/");
    await expect(page).toHaveURL(/\/onboarding\/due$/);

    await expect(page.getByRole("heading", { name: "When's the baby due?" })).toBeVisible();
    await page.getByRole("spinbutton", { name: /day/i }).click();
    // 12 weeks to go is 28+0.
    await page.keyboard.type(daysFromToday(12 * 7));
    await page.getByRole("button", { name: "Next" }).click();

    // Each new screen after the first takes focus to its question.
    await expect(page.getByRole("heading", { name: "Do you know if it's a boy or a girl?" })).toBeFocused();
    // Each question is its own page: the phone's back gesture goes back one, with the answer kept.
    await expect(page).toHaveURL(/\/onboarding\/baby$/);
    await page.goBack();
    await expect(page.getByRole("heading", { name: "When's the baby due?" })).toBeVisible();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page).toHaveURL(/\/onboarding\/baby$/);

    await page.getByRole("button", { name: "Don't know / surprise" }).click();
    await expect(page.getByRole("heading", { name: "Do you know if it's a boy or a girl?" })).toBeHidden();
    // The questions that build the plan: all skipped, so nothing is hidden.
    // A skip saves, then moves to the next question's page: wait for that page before asking again.
    const allSet = page.getByRole("heading", { name: "You're all set" });
    const skip = page.getByRole("button", { name: "Skip for now" });
    while (!(await allSet.isVisible())) {
      const question = await page.getByRole("heading", { level: 1 }).textContent();
      await skip.click();
      await expect(page.getByRole("heading", { level: 1, name: question ?? "" })).toBeHidden();
      await expect(allSet.or(skip)).toBeVisible();
    }

    await expect(page.getByRole("heading", { name: "You're all set" })).toBeVisible();
    await expect(page.getByText("Expecting opens at week 28 (28+0)")).toBeVisible();
    await page.getByRole("button", { name: "Open Expecting" }).click();

    await expect(page.getByRole("heading", { level: 1, name: "This week Week 28" })).toBeVisible();
    await expect(page).toHaveURL((url) => url.pathname === "/");
    // A phone has 28+0 in the bar at the top, and how long to go under it.
    await expect(page.getByText("· 28+0", { exact: true })).toBeVisible();
    await expect(page.getByText(/84 days to go$/)).toBeVisible();
    // The whole pregnancy opens at this week too.
    await page.getByRole("link", { name: "The whole pregnancy" }).click();
    await expect(week(page, "28").getByRole("link")).toHaveAttribute("aria-current", "date");
  });
});

test("Sam joins by Jason's invite, as the other of them, and goes straight in", async ({ page, open, browser }) => {
  await open("/settings/account");
  const account = page.getByRole("region", { name: "Account" });
  await expect(account.getByText("Logged in as Jason.")).toBeVisible();
  // Only by invite: the login page offers no place to claim.
  await account.getByRole("button", { name: "Invite the pregnant parent" }).click();
  const link = await account.locator("code").textContent();
  expect(link).toMatch(/\/join\?code=/);

  const phone = await browser.newContext();
  const sam = await phone.newPage();
  await sam.goto("/login", { waitUntil: "networkidle" });
  await expect(sam.getByText("Log in as Jason. Joining? Open the invite Jason sent you.")).toBeVisible();
  await sam.goto(link!, { waitUntil: "networkidle" });
  await expect(sam.getByText("Jason has invited you to share Expecting, as the pregnant parent.")).toBeVisible();
  await sam.getByLabel("Your name").fill("Sam");
  await sam.getByLabel("Password", { exact: true }).fill(PASSWORDS.Sam);
  await sam.getByLabel("The same again").fill(PASSWORDS.Sam);
  await sam.getByRole("button", { name: "Join" }).click();

  // It's already set up: straight to Home.
  await expect(sam.getByRole("heading", { level: 1, name: "This week Week 28" })).toBeVisible();
  // The week's note reads as the one holding the phone, and flips to the other. On a phone it's today's read, folded.
  await unfold(sam, "Today's read");
  const note = sam.getByRole("article", { name: "The home stretch begins" });
  await expect(note.getByRole("heading", { name: "Your body" })).toBeVisible();
  await expect(note.getByRole("heading", { name: "For the partner" })).toHaveCount(0);
  await note.getByRole("radio", { name: "For Jason" }).click();
  await expect(note.getByRole("heading", { name: "For the partner" })).toBeVisible();
  await expect(note.getByRole("heading", { name: "Your body" })).toHaveCount(0);
  await sam.goto("/settings/account", { waitUntil: "networkidle" });
  await expect(sam.getByText("Logged in as Sam. Expecting is shared with Jason.")).toBeVisible();

  // The invite worked once, and there's no place left to invite to.
  await sam.goto(link!, { waitUntil: "networkidle" });
  await expect(sam.getByText(/That code isn't live/)).toBeVisible();
  await phone.close();
  await open("/settings/account");
  await expect(page.getByRole("button", { name: /^Invite/ })).toHaveCount(0);
});

test.afterAll(async ({ server }) => {
  await server.keepAsHousehold();
});
