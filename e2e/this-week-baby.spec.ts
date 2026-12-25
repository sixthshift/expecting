// The baby on Home: drawn from the week's model, a swipe a week, and still
// there with no connection once it's been seen (its model is kept as it's
// first drawn, src/pwa/worker.js), though the models aren't fetched up front.
import { expect, test } from "./fixtures";

// Offline, what isn't kept fails, and the browser says so in the console.
test.use({ serviceWorkers: "allow", allowedErrors: [/ERR_INTERNET_DISCONNECTED|Failed to fetch/] });

test.use({ contextOptions: { reducedMotion: "no-preference" } });

// CI has no graphics chip, so the processor draws every frame and each step waits its turn: all of it works, but not in the usual 30 seconds.
test.setTimeout(120_000);

test("the baby is drawn, a swipe is a week, and it's there offline", async ({ page, context, open }) => {
  await open("/");
  const canvas = page.locator("main canvas");
  // Faded in only once there's something on it.
  const drawn = () => expect(canvas.locator("..")).toHaveCSS("opacity", "1", { timeout: 20_000 });
  await drawn();

  const box = (await canvas.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.8, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.3, y, { steps: 5 });
  await page.mouse.up();
  await expect(page).toHaveURL(/\?at=\d+$/);
  await page.getByRole("link", { name: "Back to this week" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.waitForFunction(async () => Boolean((await navigator.serviceWorker.ready).active && navigator.serviceWorker.controller), undefined, {
    timeout: 60_000,
    polling: 500,
  });
  // Through the worker now, so what it draws is kept.
  await page.reload({ waitUntil: "networkidle" });
  await drawn();
  await context.setOffline(true);
  await page.reload();
  await drawn();
});
