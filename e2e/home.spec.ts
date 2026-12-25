// Home: what to do now and why, a look ahead, and what Expecting asks and offers.
import { expect, test, unfold } from "./fixtures";

test("Home opens with what to do now: a deadline coming up first, and why", async ({ page, open }, testInfo) => {
  await open("/");
  if (testInfo.project.name === "mobile") {
    // A phone shows the first of them whole, as the one thing, with Done; the list is folded under it.
    const first = page.getByRole("region", { name: "Book the glucose tolerance test" });
    await expect(first.getByRole("button", { name: "Done" })).toBeVisible();
    await expect(page.getByText("Then: how you are today")).toBeVisible();
    await unfold(page, "To do");
  }
  const toDo = page.getByRole("region", { name: "To do now" });
  // At 28+0, the deadlines lead, soonest first: the glucose test (by week 28), then written notice to the employer (week 30).
  const tasks = toDo.getByRole("checkbox");
  await expect(tasks.nth(0)).toHaveAccessibleName("Book the glucose tolerance test");
  await expect(tasks.nth(1)).toHaveAccessibleName("Give your employer written notice of parental leave");
  // Each of you working gives your own notice, so both carry the deadline.
  await expect(toDo.getByText("deadline week 30")).toHaveCount(2);
  await toDo.getByRole("link", { name: "Why: Give your employer written notice of parental leave" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Telling your employer about parental leave" })).toBeAttached();
});

test("Home peeks ahead at the next week, and comes back", async ({ page, open }) => {
  await open("/");
  const weeks = page.getByRole("navigation", { name: "Weeks" });
  await weeks.getByRole("link", { name: "Week 29" }).click();
  await expect(page).toHaveURL(/\/\?at=29$/);
  await expect(page.getByRole("heading", { level: 1, name: "Next week Week 29" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Best done that week" })).toBeVisible();
  // What to do now stays with now.
  await expect(page.getByRole("region", { name: "To do now" })).toHaveCount(0);

  await weeks.getByRole("link", { name: "Week 30" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "In 2 weeks Week 30" })).toBeVisible();
  await weeks.getByRole("link", { name: "Back to this week" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/" && url.search === "");
  await expect(page.getByRole("heading", { level: 1, name: "This week Week 28" })).toBeVisible();
  await unfold(page, "To do");
  await expect(page.getByRole("region", { name: "To do now" })).toBeVisible();
});

test("Home asks what Expecting needs to know, and an answer changes the plan", async ({ page, open }) => {
  const childcareTask = page.getByRole("checkbox", { name: "Shortlist childcare centres and join their waiting lists" });
  await open("/planner/todo?view=topic");
  await expect(childcareTask).toBeVisible();

  // At 28+0, onboarding's questions were skipped this week; the ones whose week has passed are asked now.
  await open("/");
  const ask = page.getByRole("region", { name: "Expecting needs to know" });
  const childcare = ask.getByRole("group", { name: "Will you want childcare in the baby's first two years?" });
  await childcare.getByRole("radio", { name: "No", exact: true }).click();
  await expect(childcare).toHaveCount(0);
  await open("/planner/todo?view=topic");
  await expect(childcareTask).toHaveCount(0);
  // Its item says an answer hid it, and links to that answer.
  await open("/library/childcare-waitlists");
  await page.getByRole("link", { name: "settings", exact: true }).click();
  await expect(page.getByRole("button", { name: /^Will you want childcare in the baby's first two years\?/ })).toHaveAttribute("aria-expanded", "true");

  // Not now puts a question off, without answering it.
  await open("/");
  const rhd = ask.getByRole("group", { name: "Is the pregnant parent's blood group RhD negative?" });
  await rhd.getByRole("button", { name: /^Not now/ }).click();
  await expect(rhd).toHaveCount(0);

  // Settings says who answered, and clearing it puts the plan back.
  await open("/settings/after");
  const childcareRow = page.getByRole("button", { name: /^Will you want childcare in the baby's first two years\?/ });
  await expect(childcareRow).toContainText(/Jason answered,/);
  await childcareRow.click();
  // It says what it decides.
  await expect(
    page.getByRole("region", { name: "Will you want childcare in the baby's first two years?" }).getByRole("link", { name: /childcare/i })
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear answer: Will you want childcare in the baby's first two years?" }).click();
  await open("/planner/todo?view=topic");
  await expect(childcareTask).toBeVisible();
});

test("Home offers an extra nobody has decided on, once", async ({ page, open }) => {
  // At 28+0, onboarding's extras were skipped: the first whose week has come is offered.
  await open("/");
  const offer = page.getByRole("region", { name: "Add food and drink?" });
  await expect(offer).toBeVisible();
  await offer.getByRole("button", { name: "Add it" }).click();
  await expect(offer).toHaveCount(0);
  // The next one takes its place.
  const next = page.getByRole("region", { name: "Add telling people?" });
  await next.getByRole("button", { name: "No thanks" }).click();
  await expect(next).toHaveCount(0);

  await open("/library/listeria");
  await expect(page.getByRole("heading", { level: 1, name: "The listeria rule" })).toBeAttached();
  await open("/settings/extras");
  await expect(page.getByRole("switch", { name: "Food and drink" })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Telling people" })).not.toBeChecked();
});
