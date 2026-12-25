// A photo's way up (src/api/rpc/files.ts, src/app/model/uploads.ts): its bytes
// wait on the phone, go first, then its record, and only then does the phone
// let its copy go. Cut off at any step, it's all done again, and nothing is
// lost or kept twice. The server is the real one; what fails is said here.
// Drawing the smaller copies, and the phone's own storage, take a browser:
// e2e/offline.spec.ts.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, beforeEach, describe, expect, test, vi } from "vitest";
import type { Made } from "../../src/lib/outbox";
import { type Phone, twoPhones, useServer } from "./helpers";

useServer();
let sam: Phone;
let withUploads: typeof import("../../src/api/rpc/files").withUploads;
let photos: typeof import("../../src/api/rpc/photos");
let phone: typeof import("../../src/app/model/uploads");
let made: Made;

beforeAll(async () => {
  ({ sam } = await twoPhones());
  ({ withUploads } = await import("../../src/api/rpc/files"));
  photos = await import("../../src/api/rpc/photos");
  phone = await import("../../src/app/model/uploads");
}, 60_000);

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]);
let fileId: string;

/** A picture made ready and kept on the phone, as the "+" does before it saves. */
async function kept(bytes: Uint8Array<ArrayBuffer> = JPEG): Promise<string> {
  const id = crypto.randomUUID();
  const part = new Blob([bytes]);
  await phone.keepOnPhone(id, {
    name: "bump.jpg",
    type: "image/jpeg",
    size: part.size,
    width: 4,
    height: 3,
    parts: { original: part, display: part, thumb: part },
  });
  return id;
}

beforeEach(async () => {
  fileId = await kept();
  made = { at: new Date().toISOString(), by: sam.person.id };
});

const photo = (id: string) => ({ id: crypto.randomUUID(), fileId: id, kind: "bump" as const, day: "2026-12-20", time: null, caption: null });
const uploads = () => {
  const dir = join(process.env.DATA_DIR!, "uploads");
  return existsSync(dir) ? readdirSync(dir) : [];
};
const send = (then: () => Promise<unknown>, ids = [fileId]) => sam.run(() => withUploads(ids, made, then));

describe("cut off", () => {
  test("after the picture and before its record, both go the next time, and one is kept", async () => {
    const input = photo(fileId);
    await expect(send(() => Promise.reject(new TypeError("Failed to fetch")))).rejects.toThrow("Failed to fetch");
    // The picture is up; the phone still has its own, since the record isn't.
    expect(uploads()).toContain(fileId);
    expect(phone.isOnPhone(fileId)).toBe(true);

    await sam.run(() => photos.photosSaves.addPhoto.send(input, made));
    expect(phone.isOnPhone(fileId)).toBe(false);
    const all = await sam.run(() => photos.photosQuery.queryFn!({} as never) as Promise<{ fileId: string }[]>);
    expect(all.filter((p) => p.fileId === fileId)).toHaveLength(1);
    expect(uploads().filter((id) => id === fileId)).toHaveLength(1);
  });

  test("by the session ending, or the server failing, the phone keeps its copy", async () => {
    await expect(send(() => Promise.reject(new Response(null, { status: 401 })))).rejects.toBeInstanceOf(Response);
    expect(phone.isOnPhone(fileId)).toBe(true);
    await expect(send(() => Promise.reject(new Error("Internal Server Error")))).rejects.toThrow();
    expect(phone.isOnPhone(fileId)).toBe(true);
  });
});

test("turned away for good, the phone lets its copies go, every page of them", async () => {
  const second = await kept();
  await expect(send(() => Promise.reject(Response.json({ error: "No" }, { status: 400 })), [fileId, second])).rejects.toBeInstanceOf(Response);
  expect([fileId, second].map(phone.isOnPhone)).toEqual([false, false]);
});

test("a file that isn't what it says is turned away, and its record never sent", async () => {
  const id = await kept(new TextEncoder().encode("<svg onload=alert(1)>"));
  const record = vi.fn();
  await expect(send(record, [id])).rejects.toBeInstanceOf(Response);
  expect(record).not.toHaveBeenCalled();
  expect(uploads()).not.toContain(id);
  expect(phone.isOnPhone(id)).toBe(false);
});

test("a record whose picture never arrived is refused, not kept without it", async () => {
  await phone.forgetOnPhone(fileId);
  const refused = await sam.run(() => photos.photosSaves.addPhoto.send(photo(fileId), made)).catch((error: unknown) => error);
  expect((refused as Response).status).toBe(400);
  const all = await sam.run(() => photos.photosQuery.queryFn!({} as never) as Promise<{ fileId: string }[]>);
  expect(all.map((p) => p.fileId)).not.toContain(fileId);
});

describe("made ready", () => {
  test("a PDF goes as it is, with no picture and no day of its own", async () => {
    const file = new File(["%PDF-1.7\n"], "Referral.pdf");
    expect(await phone.prepareFile(file)).toEqual({
      name: "Referral.pdf",
      type: "application/pdf",
      size: 9,
      width: null,
      height: null,
      parts: { original: file },
      takenAt: null,
    });
  });

  test("what it can't keep is said before anything's kept: too big, or not a kind it knows", async () => {
    const big = new File(["%PDF-1.7\n"], "scan.pdf");
    Object.defineProperty(big, "size", { value: 10 ** 12 });
    await expect(phone.prepareFile(big)).rejects.toMatchObject({ problem: "big" });
    await expect(phone.prepareFile(new File(["<svg>"], "bump.jpg", { type: "image/jpeg" }))).rejects.toMatchObject({ problem: "type" });
  });
});
