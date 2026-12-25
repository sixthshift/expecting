// The names game, on two phones.
import { expect, logIn, test } from "./fixtures";

test("the names game: a name is shortlisted only when you both like it, or one of you superlikes it", async ({ page, open, browser }) => {
  // It comes with the Choosing a name extra.
  await open("/drawer");
  await page.getByRole("region", { name: "Baby names" }).getByRole("link", { name: "Turn it on in settings" }).click();
  await page.getByRole("switch", { name: "Choosing a name" }).click();
  await expect(page.getByRole("switch", { name: "Choosing a name" })).toBeChecked();

  // The Drawer opens it as a page of its own. Jason adds two names: adding one likes it.
  await open("/drawer");
  await page.getByRole("link", { name: /^Baby names/ }).click();
  await expect(page).toHaveURL(/\/drawer\/names$/);
  await expect(page.getByRole("heading", { level: 1, name: "Baby names" })).toBeVisible();
  const names = page.getByRole("main");
  for (const name of ["ada", "Iris"]) {
    await names.getByRole("textbox", { name: "A name to add" }).fill(name);
    await names.getByRole("button", { name: "Add name" }).click();
    await expect(names.getByRole("textbox", { name: "A name to add" })).toHaveValue("");
  }
  await expect(names.getByRole("heading", { name: "The shortlist is empty" })).toBeVisible();

  // Then the deck: a card at a time, liked, and undone, it comes back.
  const card = names.getByRole("article");
  const first = await card.getAttribute("aria-label");
  await names.getByRole("button", { name: `Like ${first}`, exact: true }).click();
  await expect(card).not.toHaveAttribute("aria-label", first!);
  await names.getByRole("button", { name: `Undo ${first}` }).click();
  await expect(card).toHaveAttribute("aria-label", first!);
  // Only girls' names (and those given to either), in the address.
  await names.getByRole("radio", { name: "Girls" }).click();
  await expect(page).toHaveURL(/names=girls/);
  await expect(card.getByText("Girl", { exact: true })).toHaveCount(0);

  // Sam, on another phone, sees the names but not Jason's votes, and likes one.
  const phone = await browser.newContext();
  const sam = await phone.newPage();
  await logIn(sam, "Sam");
  await sam.goto("/drawer/names", { waitUntil: "networkidle" });
  const samNames = sam.getByRole("main");
  // The names Jason added come first.
  await expect(samNames.getByRole("article", { name: "Ada" })).toBeVisible();
  await samNames.getByRole("button", { name: "Pass on Ada" }).click();
  await samNames.getByRole("button", { name: "Like Iris", exact: true }).click();
  const samList = samNames.getByRole("region", { name: "Shortlist" });
  await expect(samList.getByText("Iris")).toBeVisible();
  // A superlike puts the next one on without Jason: one a day.
  const samCard = samNames.getByRole("article");
  const loved = await samCard.getAttribute("aria-label");
  await samNames.getByRole("button", { name: `Superlike ${loved}` }).click();
  await expect(samList.getByText(loved!)).toBeVisible();
  await expect(samList.getByRole("img", { name: "Superliked" })).toHaveCount(1);
  await expect(samNames.getByRole("button", { name: "Today's superlike is used" })).toBeDisabled();
  await phone.close();

  // Jason sees both, the superliked one starred, and no list of anyone's votes.
  await open("/drawer/names");
  const shortlist = names.getByRole("region", { name: "Shortlist" });
  await expect(shortlist.getByRole("heading", { name: "The shortlist: 2 names" })).toBeVisible();
  await expect(shortlist.getByText("Iris")).toBeVisible();
  await expect(shortlist.getByText(loved!)).toBeVisible();
  await expect(shortlist.getByText("Ada")).toHaveCount(0);
  await expect(names.getByText(/^Your votes/)).toHaveCount(0);
  // Either of you can take one off: a second tap to be sure.
  await shortlist.getByRole("button", { name: `Take ${loved} off the shortlist` }).click();
  await shortlist.getByRole("button", { name: "Take off" }).click();
  await expect(shortlist.getByRole("heading", { name: "The shortlist: one name" })).toBeVisible();
  await expect(shortlist.getByText(loved!)).toHaveCount(0);

  // Off means gone.
  await open("/settings/extras");
  await page.getByRole("switch", { name: "Choosing a name" }).click();
  await open("/drawer");
  await expect(page.getByRole("link", { name: /^Baby names/ })).toHaveCount(0);
  await open("/drawer/names");
  await expect(page.getByRole("link", { name: "Turn it on in settings" })).toBeVisible();
  await expect(page.getByRole("article")).toHaveCount(0);
});
