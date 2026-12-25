// Offline: once the service worker has the app (src/pwa/worker.js), a phone
// with no connection still opens it, every built-in item reads, and what was
// last fetched is on screen. A save made offline waits on the phone, through
// a reload, and goes once there's a connection (src/app/model/outbox.ts).
// Hospital Wi-Fi is the case.
import type { Page } from "@playwright/test";
import { bookAhead, expect, logIn, test, waitingSaves } from "./fixtures";

// Offline, a save's request fails, and the browser says so in the console; the save waits.
test.use({ serviceWorkers: "allow", allowedErrors: [/ERR_INTERNET_DISCONNECTED|Failed to fetch/] });

// Each opens the app several times over, on a phone that has just fetched all of it.
test.setTimeout(120_000);

test("the app opens, reads and saves with no connection", async ({ page, context, open }) => {
  await bookAhead(page);
  await open("/");
  // The worker controls the page, and has fetched the items' pages after the app.
  await page.waitForFunction(
    async () => {
      const registration = await navigator.serviceWorker.ready;
      if (!registration.active || !navigator.serviceWorker.controller) return false;
      const names = await caches.keys();
      const app = names.find((name) => name.startsWith("expecting-app-"));
      return app ? (await (await caches.open(app)).keys()).length > 900 : false;
    },
    undefined,
    { timeout: 60_000, polling: 500 }
  );
  // Through the worker now, so the data it keeps is this page's.
  await page.reload({ waitUntil: "networkidle" });
  await open("/planner");

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Planner" })).toBeVisible();
  await page.getByRole("navigation", { name: "Expecting" }).getByRole("link", { name: "Home" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "This week" })).toBeVisible();
  // An item never opened before: its page came with the app.
  await page.goto("/library/rsv-vaccine");
  await expect(page.getByRole("heading", { level: 1, name: "The RSV vaccine" })).toBeVisible();

  // A save waits for a connection: it shows at once, and outlasts closing the app.
  await open("/planner");
  const name = (await page.getByRole("checkbox").first().ariaSnapshot()).match(/checkbox "(.+)"/)![1]!;
  const tick = page.getByRole("checkbox", { name });
  await tick.click();
  // The questions are a page of their own.
  await open("/planner/questions");
  const question = "Can we bring our own pillows?";
  await page.getByRole("textbox", { name: "New question" }).fill(question);
  await page.getByRole("button", { name: "Add question" }).click();
  await expect(page.getByText(question)).toBeVisible();
  await page.reload();
  await expect(page.getByText(question)).toBeVisible();
  // Ticked, it has gone to what's done.
  await open("/planner/todo");
  await page.getByRole("button", { name: /^Done/ }).click();
  await expect(tick).toBeChecked();
  // The tick, the question, and the entry marked read.
  expect(await waitingSaves(page)).toBe(3);
  await expect(page.getByText("That didn't save")).toHaveCount(0);

  // Back online, they go: once nothing waits on this phone, another page has them from the server.
  await context.setOffline(false);
  await expect.poll(() => waitingSaves(page)).toBe(0);
  const other = await context.newPage();
  await other.goto("/planner/questions", { waitUntil: "networkidle" });
  await expect(other.getByText(question)).toBeVisible();
  await other.goto("/planner/todo", { waitUntil: "networkidle" });
  await other.getByRole("button", { name: /^Done/ }).click();
  await expect(other.getByRole("checkbox", { name })).toBeChecked();
});

test("a save that landed stays on screen when the worker answers from what it kept before it", async ({ page, context, open }) => {
  await bookAhead(page);
  await open("/planner/questions");
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active !== null && navigator.serviceWorker.controller !== null, undefined, {
    timeout: 60_000,
    polling: 250,
  });
  // Through the worker now, so it keeps the questions as they are: without this one.
  await page.reload({ waitUntil: "networkidle" });

  // The worker's looks go nowhere (the connection drops as the page looks again); the save itself gets there.
  await context.route("**/api/rpc/**", (route) =>
    route.request().method() === "GET" && route.request().serviceWorker() ? route.abort("internetdisconnected") : route.fallback()
  );
  const kept = page.waitForResponse((response) => response.url().includes("/api/rpc/") && response.headers()["x-expecting-kept-at"] !== undefined);
  const question = "Can we have the room with the bath?";
  await page.getByRole("textbox", { name: "New question" }).fill(question);
  await page.getByRole("button", { name: "Add question" }).click();
  await expect.poll(() => waitingSaves(page)).toBe(0);
  // It landed, so the page looks again, and the worker answers with what it kept, from before it.
  await kept;
  await page.waitForTimeout(250);
  await expect(page.getByText(question)).toBeVisible();
  await context.unrouteAll();
});

/** Once the worker has the page, and has kept what's on it. */
async function throughWorker(page: Page) {
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active !== null && navigator.serviceWorker.controller !== null, undefined, {
    timeout: 60_000,
    polling: 250,
  });
  await page.reload({ waitUntil: "networkidle" });
  // Answered isn't yet kept: every answer the page was given is in the worker's cache before the connection goes.
  await page.waitForFunction(async () => {
    const asked = performance.getEntriesByType("resource").filter((r) => new URL(r.name).pathname.startsWith("/api/rpc/"));
    const kept = await Promise.all(asked.map((r) => caches.match(r.name)));
    return asked.length > 0 && kept.every(Boolean);
  });
}

test("a photo kept with no signal, and the app closed, is still there, and goes up when there is one", async ({ page, context, open, browser }) => {
  await open("/journal/collections/photos");
  await throughWorker(page);
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 800;
    canvas.getContext("2d")!.fillRect(100, 100, 300, 300);
    return canvas.toDataURL("image/jpeg", 0.9).split(",")[1]!;
  });

  await context.setOffline(true);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  const sheet = page.getByRole("dialog");
  await sheet.getByRole("button", { name: "A photo or scan" }).click();
  await sheet.getByLabel("Choose photos").setInputFiles({ name: "scan.jpg", mimeType: "image/jpeg", buffer: Buffer.from(base64, "base64") });
  await sheet.getByRole("radio", { name: "Scan" }).click();
  await sheet.getByRole("textbox", { name: "A few words, if you want" }).fill("He waved at us");
  await sheet.getByRole("button", { name: "Keep it" }).click();
  await expect(sheet).toBeHidden();

  // The app closed, and opened again, still with no signal: drawn from the phone's own copy.
  await page.close();
  const again = await context.newPage();
  await again.goto("/journal/collections/photos");
  const scan = again.getByRole("img", { name: /He waved at us$/ }).first();
  await expect(scan).toBeVisible();
  const drawn = () => scan.evaluate((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0);
  await expect.poll(drawn).toBe(true);
  expect(await scan.getAttribute("src")).toMatch(/^blob:/);
  expect(await waitingSaves(again)).toBe(1);

  await context.setOffline(false);
  await expect.poll(() => waitingSaves(again)).toBe(0);
  // Let go from the phone once it's up.
  expect(await again.evaluate(() => localStorage.getItem("expecting-uploads-waiting"))).toBeNull();

  // Sam, on her own phone, sees it.
  const phone = await browser.newContext();
  const sam = await phone.newPage();
  await logIn(sam, "Sam");
  await sam.goto("/journal/collections/photos");
  const hers = sam.getByRole("img", { name: /He waved at us$/ }).first();
  await hers.scrollIntoViewIfNeeded();
  await expect.poll(() => hers.evaluate((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
  await phone.close();
});
