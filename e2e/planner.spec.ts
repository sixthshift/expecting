// The Planner and the whole pregnancy: the landmarks, what's to do across the
// weeks, a task of your own that stays ticked, and the To do's own ways of
// adding, putting aside and looking.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

const week = (page: Page, key: string) => page.locator(`[data-week="${key}"]`);

test("the whole pregnancy is the map, from Home: the landmarks, and a week goes to Home", async ({ page, open }) => {
  await open("/");
  await page.getByRole("link", { name: "The whole pregnancy" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "The whole pregnancy" })).toBeVisible();
  await expect(week(page, "20")).toContainText("Halfway");
  await expect(week(page, "28")).toContainText("RSV vaccine opens");

  await week(page, "40").scrollIntoViewIfNeeded();
  await expect(week(page, "40")).toContainText("Due date");
  await page.getByRole("button", { name: "Today" }).click();
  await expect(week(page, "28")).toBeInViewport();

  await week(page, "32").getByRole("link").click();
  await expect(page).toHaveURL(/\/\?at=32$/);
  await expect(page.getByRole("heading", { level: 1, name: "In 4 weeks Week 32" })).toBeVisible();
});

test("the Planner draws what's to do across the weeks, in its stages, opened at one from its card", async ({ page, open }) => {
  await open("/planner");
  await page.getByRole("link", { name: "Across the weeks", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Across the weeks" })).toBeVisible();
  const now = page.getByRole("region", { name: "To do now" });
  await expect(now.getByRole("link", { name: /^Book the RSV vaccine: opens week 28, best by week \d+, closes week 36, open now/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /^Pack the hospital bag: .*, ahead$/ })).toBeVisible();

  await open("/planner");
  await page.getByRole("link", { name: "By full term, on the chart" }).click();
  await expect(page).toHaveURL(/\/planner\/weeks\?stage=37$/);
  await expect(page.getByRole("region", { name: /^By full term/ })).toBeInViewport();
});

test("a task opens the item that explains it, and on to its week", async ({ page, open }) => {
  await open("/planner/todo");
  await page.getByRole("link", { name: "Open: Book the RSV vaccine" }).click();
  await expect(page).toHaveURL(/\/library\/rsv-vaccine$/);
  await expect(page.getByRole("heading", { level: 1, name: "The RSV vaccine" })).toBeAttached();

  await page.getByRole("link", { name: "See week 28 in the whole pregnancy" }).click();
  await expect(week(page, "28")).toBeInViewport();
});

test("the Planner's overview starts with one thing to do next, and ticking it brings up the next", async ({ page, open }) => {
  await open("/planner");
  const next = page.getByRole("region", { name: "Next up" });
  // The same order as Home: at 28+0, the glucose test's deadline leads.
  await expect(next.getByRole("checkbox")).toHaveAccessibleName("Book the glucose tolerance test");
  await expect(page.getByText(/^\d+ left · \d+ done/)).toBeVisible();
  // The run-up as it stands, each stage to its place on the chart.
  await expect(page.getByRole("region", { name: "The run-up" }).getByRole("link", { name: "By full term, on the chart" })).toBeVisible();

  await next.getByRole("checkbox").click();
  await expect(next.getByRole("checkbox")).toHaveAccessibleName("Give your employer written notice of parental leave");
  // Put it back for the tests after.
  await open("/planner/todo");
  await page.getByRole("button", { name: /^Done/ }).click();
  await page.getByRole("checkbox", { name: "Book the glucose tolerance test" }).click();
  await open("/planner");
  await expect(next.getByRole("checkbox")).toHaveAccessibleName("Book the glucose tolerance test");
});

test("an own task is added in To do, and lands on its week", async ({ page, open }) => {
  await open("/planner/todo");
  // Due by the end of this week unless a day is picked, so it lands on week 28.
  await page.getByRole("textbox", { name: "New task" }).fill("Pack the snacks for the hospital");
  await page.getByRole("button", { name: "Add task" }).click();
  const task = page.getByRole("checkbox", { name: "Pack the snacks for the hospital" });
  await expect(task).toBeVisible();
  // The tick shows at once; reload only once it's saved.
  const saved = page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/api/rpc/"));
  await task.click();
  // Ticked this visit, it stays where it was; on the next, it's done.
  await expect(task).toBeChecked();
  await saved;
  await page.reload({ waitUntil: "networkidle" });
  await expect(task).toBeHidden();
  await page.getByRole("button", { name: /^Done/ }).click();
  await expect(task).toBeChecked();

  await open("/timeline");
  await expect(week(page, "28")).toContainText(/✓ \d+ done/);
});

test("To do adds an entry from where it falls, says one task isn't for us and brings it back, and takes the entry off", async ({ page, open }) => {
  await open("/planner/todo");
  await expect(page.getByRole("radio", { name: "When" })).toBeChecked();
  // The hospital tour isn't core: at 28+0 it's offered in week 32, and adding it puts its task there.
  await page.getByRole("button", { name: "Add The hospital tour to your To do" }).click();
  const tour = "Ask your hospital or birth centre whether you can tour the maternity unit";
  await expect(page.getByRole("region", { name: /^Week 32/ }).getByRole("checkbox", { name: tour })).toBeVisible();

  // On its entry: not for us, kept there to bring back.
  await open("/library/hospital-tour");
  const block = page.getByRole("region", { name: "On your To do" });
  await block.getByRole("button", { name: `Not for us: ${tour}` }).click();
  await expect(block.getByText(/you said not for us/)).toBeVisible();
  await block.getByRole("button", { name: `Bring back: ${tour}` }).click();
  await expect(block.getByRole("checkbox", { name: tour })).toBeVisible();

  // Taken off, Tracking keeps it to put back.
  await block.getByRole("button", { name: "Take The hospital tour off your To do" }).click();
  await open("/planner/todo?view=tracking");
  await page.getByRole("button", { name: /^Taken off/ }).click();
  await expect(page.getByRole("button", { name: "Add The hospital tour to your To do" })).toHaveText(/Put back/);
});

test("To do is looked at by topic, and for one of you", async ({ page, open }) => {
  await open("/planner/todo");
  await page.getByRole("radio", { name: "Topic" }).click();
  await expect(page).toHaveURL(/view=topic/);
  await expect(
    page.getByRole("region", { name: /^Money & paperwork/ }).getByRole("checkbox", { name: "Give your employer written notice of parental leave" })
  ).toBeVisible();
  await page.getByRole("radio", { name: "Mine" }).click();
  await expect(page).toHaveURL(/whose=mine/);
  await expect(page.getByText(/more are for both of you, under Everyone/)).toBeVisible();
});
