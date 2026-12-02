import { expect, test } from "vitest";
import { hardened } from "../../src/server/core/headers";

test("every response refuses to be framed, even a redirect, and keeps its own headers", async () => {
  const response = hardened(Response.redirect("https://expecting.example/login", 302));
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe("https://expecting.example/login");
  expect(response.headers.get("content-security-policy")).toBe("frame-ancestors 'none'");
  expect(response.headers.get("x-frame-options")).toBe("DENY");
  const own = hardened(new Response("x", { headers: { "content-security-policy": "default-src 'none'; frame-ancestors 'none'" } }));
  expect(own.headers.get("content-security-policy")).toBe("default-src 'none'; frame-ancestors 'none'");
  expect(await own.text()).toBe("x");
});
