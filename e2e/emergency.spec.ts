// Emergency info, before and after it's filled in.
import { expect, test } from "./fixtures";

test("Emergency info: filled in once, it's the call button and the handover in a hurry", async ({ page, open }) => {
  await open("/");
  await page.getByRole("link", { name: "Emergency info" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Emergency info" })).toBeVisible();
  // Before anything is filled in, 000 is there to call, and the card says what's still blank.
  await expect(page.getByRole("link", { name: "Call 000" })).toHaveAttribute("href", "tel:000");
  await expect(page.getByText(/^Still blank: Full name, Date of birth, Allergies/)).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByRole("textbox", { name: "Birth suite" }).fill("(02) 9999 0000");
  await page.getByRole("textbox", { name: "Allergies" }).fill("Penicillin");
  await page.getByRole("textbox", { name: "Blood group" }).fill("O negative");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByRole("link", { name: "Call the birth suite" })).toHaveAttribute("href", "tel:0299990000");
  const card = page.getByRole("region", { name: "For whoever is treating her" });
  await expect(card.getByText("Penicillin")).toBeVisible();
  await expect(card.getByText("O negative")).toBeVisible();
  await expect(page.getByText(/^Last changed by Jason on/)).toBeVisible();

  // With the number in, the call button calls; Emergency info is still one tap away.
  await open("/");
  await expect(page.getByRole("link", { name: "Call the birth suite" }).filter({ visible: true })).toHaveAttribute("href", "tel:0299990000");
  await page.getByRole("link", { name: "Emergency info" }).filter({ visible: true }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Emergency info" })).toBeVisible();
});
