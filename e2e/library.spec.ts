// The Library: its home and its doors, what each kind of entry looks like, the
// search, and a private entry, which leaves no trace of having been read.
import { expect, test } from "./fixtures";

test("the Library's home lists no entries: its doors, what's open right now, and its topics", async ({ page, open }) => {
  await open("/library");
  const doors = page.getByRole("navigation", { name: "Ways in" });
  await expect(doors.getByRole("link")).toHaveCount(8);
  await expect(page.getByRole("region", { name: "Browse by topic" }).getByRole("link", { name: /Food/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /When it's hard/ })).toBeVisible();

  // At week 28: what closes this week leads, the glucose test among it; the RSV vaccine's window has just opened, further down.
  const rightNow = page.getByRole("region", { name: "Right now, at week 28" });
  await expect(rightNow.getByRole("link").first()).toContainText("Closes this week");
  await expect(rightNow.getByRole("link", { name: /The glucose tolerance test/ })).toContainText("Closes this week");
  await rightNow.getByRole("button", { name: /Show all/ }).click();
  await expect(rightNow.getByRole("link", { name: /The RSV vaccine/ })).toContainText("Opened this week");
});

test("an item is drawn by its type: a verdict, triage with the call to make, a definition, a card", async ({ page, open }) => {
  await open("/library/soft-cheese");
  await expect(page.getByRole("heading", { level: 1, name: "Soft cheese" })).toBeVisible();
  await expect(page.getByText("Avoid", { exact: true })).toBeVisible();
  await page
    .getByRole("region", { name: "Related" })
    .getByRole("link", { name: /Listeria/ })
    .first()
    .click();
  await expect(page).toHaveURL(/\/library\/listeria-foods$/);

  // A symptom: when to get help comes first, most urgent first, each with what to do in one tap.
  await open("/library/fall-or-blow-to-the-belly");
  const help = page.getByRole("region", { name: "When to get help" });
  await expect(help.getByRole("heading", { level: 3 })).toHaveText(["Call 000 or go to emergency", "Contact your hospital now", "See your doctor or midwife"]);
  await expect(help.getByRole("link", { name: "Call 000" })).toHaveAttribute("href", "tel:000");
  await expect(help.getByRole("link", { name: "Add your birth suite's number to Emergency info" })).toBeVisible();
  // Any number in a body is one you can tap.
  await expect(help.getByRole("link", { name: "1800 737 732" })).toHaveAttribute("href", "tel:1800737732");

  await open("/library/blood-group-and-antibodies");
  await expect(page.getByText("Glossary")).toBeVisible();
  await expect(page.getByText(/^Also called blood type/)).toBeVisible();

  await open("/library/card-sterile-water");
  // Its label, and the way back to its door.
  await expect(page.getByText("Nobody tells you", { exact: true })).toHaveCount(2);
  await expect(page.getByRole("link", { name: "Nobody tells you" })).toHaveAttribute("href", /door=surprises/);
});

test("the Library finds things, names first", async ({ page, open }) => {
  await open("/library");
  await page.getByLabel("Search the library").fill("whooping cough");
  await expect(page).toHaveURL(/q=whooping/);
  const results = page.getByRole("region", { name: "Results" });
  await expect(results.getByRole("link").first()).toContainText("whooping cough");
  await expect(results.getByRole("link", { name: /The whooping cough vaccine/ })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Ways in" })).toBeHidden();
});

test("can I…? narrows by topic and answer, and an entry leads back to its door", async ({ page, open }) => {
  await open("/library");
  await page
    .getByRole("navigation", { name: "Ways in" })
    .getByRole("link", { name: /Can I…\?/ })
    .click();
  await expect(page).toHaveURL(/door=can-i/);
  await expect(page.getByRole("heading", { level: 1, name: "Can I…?" })).toBeVisible();

  await page.getByRole("navigation", { name: "Topic" }).getByRole("link", { name: /Food/ }).click();
  await expect(page).toHaveURL(/topic=food/);
  await page.getByRole("navigation", { name: "Answer" }).getByRole("link", { name: /Avoid/ }).click();
  await expect(page).toHaveURL(/verdict=avoid/);
  const cheese = page.getByRole("link", { name: /Soft cheese/ });
  await expect(cheese).toContainText("Avoid");
  await expect(page.getByRole("listitem").getByRole("link", { name: /With limits/ })).toHaveCount(0);

  await cheese.click();
  await expect(page).toHaveURL(/\/library\/soft-cheese$/);
  // The way back is the door's own name; related entries can say "Can I…?" too.
  await page.getByRole("link", { name: "Can I…?", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Can I…?" })).toBeVisible();
});

test("is this normal? says when not to wait before anything else", async ({ page, open }) => {
  await open("/library?door=normal");
  await expect(page.getByRole("complementary", { name: "Worried now?" }).getByRole("link", { name: "Call 000" })).toHaveAttribute("href", "tel:000");
  await expect(page.getByRole("region", { name: "Know these first" }).getByRole("link", { name: /Pain in your belly/ })).toBeVisible();
});

test("the glossary opens a word in place", async ({ page, open }) => {
  await open("/library?door=glossary");
  const link = page.getByRole("link", { name: "Read more about CTG monitoring" });
  await expect(link).toBeHidden();
  await page.getByText("CTG monitoring", { exact: true }).click();
  await expect(page.getByText(/^A cardiotocograph \(CTG\) records the baby.s heart rate/)).toBeVisible();
  await expect(link).toBeVisible();
});

test("a topic on its own, by door, and for the partner", async ({ page, open }) => {
  await open("/library?topic=food");
  await expect(page.getByRole("heading", { level: 1, name: "Food" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Can I…?" }).getByRole("link", { name: /Soft cheese/ })).toBeVisible();

  await open("/library?door=guides");
  await page.getByRole("link", { name: "For the partner" }).click();
  await expect(page).toHaveURL(/for=partner/);
  await expect(page.getByRole("link", { name: "For the partner" })).toHaveAttribute("aria-current", "page");
});

test("a private entry is read, and leaves no trace: not in the address, not in the history, nothing to save, and a quick way out", async ({ page, open }) => {
  await open("/library");
  // Words that find it stay out of the address the browser's history keeps.
  await page.getByLabel("Search the library").fill("family violence");
  const results = page.getByRole("region", { name: "Results" });
  await expect(results.getByRole("link", { name: /Family violence during pregnancy/ })).toBeVisible();
  await expect(page).not.toHaveURL(/q=/);

  await results.getByRole("link", { name: /Family violence during pregnancy/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Family violence during pregnancy" })).toBeVisible();
  // Its address is the Library's.
  await expect(page).toHaveURL(/\/library$/);
  await expect(page.getByRole("button", { name: /Add to your questions/ })).toHaveCount(0);

  // On to another private entry: still the Library's address, and one place in the history.
  await page
    .getByRole("region", { name: "Related" })
    .getByRole("link", { name: /Reproductive coercion/ })
    .click();
  await expect(page.getByRole("heading", { level: 1, name: "Reproductive coercion" })).toBeVisible();
  await expect(page).toHaveURL(/\/library$/);

  // Out to Home, and Back doesn't return to it.
  await page.getByRole("button", { name: "Quick exit" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await expect(page.getByLabel("Search the library")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1, name: /Reproductive coercion|Family violence/ })).toHaveCount(0);

  // Opened by its own address, it is masked in place; Esc leaves it too.
  await open("/library/card-asked-about-safety");
  await expect(page.getByRole("heading", { level: 1, name: /You'll be asked about home/ })).toBeVisible();
  await expect(page).toHaveURL(/\/library$/);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/$/);
});
