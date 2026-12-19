// The shopping, the Planner's one list of what to get: a built-in line is
// ticked and opened to say it's arranged, a line of your own goes in a
// section, a section of your own is made, filled and deleted, and every mark
// is still there after a reload. The bag is It's time's, at its own address.
import { expect, test } from "./fixtures";

test("the shopping: a line ticked got, another arranged with a few words, kept across a reload", async ({ page, open }) => {
  await open("/planner");
  await page.getByRole("link", { name: "The whole list" }).click();
  await expect(page).toHaveURL(/\/planner\/shopping$/);
  await expect(page.getByRole("heading", { level: 1, name: "Shopping" })).toBeVisible();

  // Its sections, in order, and the car seat's task beside it.
  await expect(page.getByRole("region", { name: "The car" }).getByText(/^by week 36$/)).toBeVisible();

  const nappies = page.getByRole("checkbox", { name: "Nappies", exact: true });
  await nappies.click();
  await expect(nappies).toBeChecked();

  await page.getByRole("button", { name: "Change: Pram", exact: true }).click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("radio", { name: "Arranged" }).click();
  await sheet.getByRole("textbox", { name: "A few words" }).fill("Mum's lending hers");
  await sheet.getByRole("button", { name: "Save" }).click();
  await expect(sheet).toBeHidden();
  const pram = page.getByRole("region", { name: "The pram" });
  await expect(pram.getByText("Arranged", { exact: true })).toBeVisible();
  await expect(pram.getByText("“Mum's lending hers”")).toBeVisible();

  // For the shop: just what's left, the got hidden.
  await page.getByRole("switch", { name: "Just what's left" }).click();
  await expect(page.getByRole("checkbox", { name: "Nappies", exact: true })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Nappies", exact: true })).toBeChecked();
  await page.getByRole("switch", { name: "Just what's left" }).click();
  await expect(page.getByRole("checkbox", { name: "Nappies", exact: true })).toBeHidden();
  await expect(pram.getByText("“Mum's lending hers”")).toBeVisible();
});

test("a line of your own in a built-in section, and a section of your own: made, filled, ticked, then deleted", async ({ page, open }) => {
  const thing = `Wall hooks ${Date.now()}`;
  const name = `The nursery ${Date.now()}`;
  await open("/planner/shopping");

  // A line of your own, in a section Expecting has.
  const home = page.getByRole("region", { name: "Around the home" });
  await home.getByRole("button", { name: "Add to Around the home" }).click();
  await home.getByRole("textbox", { name: "Something to add to Around the home" }).fill(thing);
  await home.getByRole("button", { name: "Add it" }).click();
  await expect(home.getByRole("checkbox", { name: thing })).toBeVisible();

  // A section of your own, made with its box open to fill.
  await page.getByRole("textbox", { name: "A section of your own" }).fill(name);
  await page.getByRole("button", { name: "Add section" }).click();
  const mine = page.getByRole("region", { name });
  await mine.getByRole("textbox", { name: `Something to add to ${name}` }).fill("Paint");
  await mine.getByRole("button", { name: "Add it" }).click();
  await mine.getByRole("checkbox", { name: "Paint" }).click();
  await expect(mine.getByRole("checkbox", { name: "Paint" })).toBeChecked();

  await page.reload();
  await expect(page.getByRole("region", { name }).getByRole("checkbox", { name: "Paint" })).toBeChecked();
  await expect(page.getByRole("region", { name: "Around the home" }).getByRole("checkbox", { name: thing })).toBeVisible();

  await page.getByRole("button", { name: `More: ${name}` }).click();
  await page.getByRole("menuitem", { name: "Delete section" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByRole("region", { name })).toBeHidden();
});

test("the bag is It's time's, at its own address", async ({ page, open }) => {
  await open("/its-time/bag");
  await expect(page.getByRole("heading", { level: 1, name: "The bag" })).toBeVisible();
  await expect(page.getByRole("link", { name: "It's time" })).toBeVisible();
});
