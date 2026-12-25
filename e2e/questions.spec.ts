// A question for the midwife: asked in the Planner, from an entry, or picked from
// the ones an entry offers; then answered, and found where it was asked.
import type { Page } from "@playwright/test";
import { AHEAD, bookAhead, expect, test, unfold } from "./fixtures";

const week = (page: Page, key: string) => page.locator(`[data-week="${key}"]`);

test("a question is added in the Planner, asked, and lands in this week", async ({ page, open }) => {
  await bookAhead(page);
  await open("/planner/questions");
  await page.getByRole("textbox", { name: "New question" }).fill("Which hospital entrance after hours?");
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByText("Which hospital entrance after hours?")).toBeVisible();
  // Its card says whose it is: the one holding this phone added it.
  await expect(page.getByText("Which hospital entrance after hours?").locator("xpath=../..")).toContainText("Yours");

  await page.getByRole("button", { name: "Asked it" }).click();
  await page.getByRole("textbox", { name: "Answer" }).fill("Emergency, then the lift to level 3.");
  await page.getByRole("button", { name: "Save as asked" }).click();
  await expect(page.getByRole("button", { name: "Asked it" })).toBeHidden();

  await open("/");
  // On a phone, what was asked this week is folded under the one thing.
  await unfold(page, "Asked this week");
  await expect(page.getByRole("region", { name: "Asked this week", exact: true }).getByText("Emergency, then the lift to level 3.")).toBeVisible();
  await open("/timeline");
  await expect(week(page, "28")).toContainText("1 question asked");
});

test("a question asked from an entry lands in the Planner, saying where it came from", async ({ page, open }) => {
  await bookAhead(page);
  await open("/library/altitude");
  await page.getByRole("button", { name: "Ask at my next appointment" }).click();
  await page.getByRole("button", { name: "Can I go to high altitude, like Cusco or a Himalayan trek?" }).click();
  await page.getByRole("textbox", { name: "Your question" }).fill("Can I do the Inca Trail at 20 weeks?");
  await page.getByRole("button", { name: "Add to my questions" }).click();

  await open("/planner/questions");
  const card = page.getByText("Can I do the Inca Trail at 20 weeks?").locator("xpath=../..");
  await expect(card).toContainText("from Altitude · Yours");
  await card.getByRole("link", { name: "Altitude" }).click();
  await expect(page).toHaveURL(/\/library\/altitude$/);
  const yours = page.getByRole("region", { name: "Your questions" });
  await expect(yours).toContainText("Can I do the Inca Trail at 20 weeks?");
  await expect(yours).toContainText(`To ask at ${AHEAD}, `);

  // Asked, with what they said: the entry shows the answer.
  await open("/planner/questions");
  await card.getByRole("button", { name: "Asked it" }).click();
  await page.getByRole("textbox", { name: "Answer" }).fill("Not above 2500 m; the trail is too high.");
  await page.getByRole("button", { name: "Save as asked" }).click();
  await open("/library/altitude");
  await expect(yours).toContainText(new RegExp(`You asked at ${AHEAD}, [^:]+: Not above 2500 m; the trail is too high\\.`));
  await expect(yours).not.toContainText("To ask at");
});

test("an item draws its window against today, and offers its questions", async ({ page, open }) => {
  await open("/library/rsv-vaccine");
  const rsv = page.locator("#item-rsv-vaccine");
  await expect(rsv.getByRole("figure", { name: /Weeks 28 to 36/ })).toBeVisible();
  await expect(rsv.getByText("Open now · 8 weeks left")).toBeVisible();

  const text = "If the baby comes within 2 weeks of the vaccine, will they need the infant antibody?";
  await rsv.getByRole("button", { name: `Add to your questions: ${text}` }).click();
  await expect(rsv.getByText("On your list").first()).toBeVisible();

  await open("/planner/questions");
  await expect(page.getByText(text)).toBeVisible();
});
