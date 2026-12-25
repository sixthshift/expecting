// The service worker (src/pwa/worker.js) as a browser would run it: its real
// source, built as the build builds it, over a stand-in for the phone's caches
// and a network each test sets. A real browser with no connection is
// e2e/offline.spec.ts; what's here is what's hard to arrange there: the slow
// connection, the failing server, the new version, the session ended.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { APP_CACHE, DATA_CACHE, FILES_CACHE, SHARED_CACHE } from "../../src/pwa/caches";
import { takeShared } from "../../src/pwa/share";
import { workerSource } from "../../src/pwa/vite";

const HOME = "https://expecting.example";
const SOURCE = readFileSync(new URL("../../src/pwa/worker.js", import.meta.url), "utf8");

type Asked = Request | string;
const urlOf = (asked: Asked) => new URL(typeof asked === "string" ? asked : asked.url, HOME).href;

/** One of the phone's caches: an answer by its address, a copy each time it's read. */
class FakeCache {
  readonly kept = new Map<string, Response>();
  async match(asked: Asked, { ignoreSearch = false } = {}) {
    const bare = (url: string) => (ignoreSearch ? url.split("?")[0] : url);
    for (const [url, response] of this.kept) if (bare(url) === bare(urlOf(asked))) return response.clone();
  }
  async put(asked: Asked, response: Response) {
    // As a browser reads it: the body, whole, before it counts as kept.
    this.kept.set(urlOf(asked), new Response(await response.blob(), { status: response.status, headers: response.headers }));
  }
  async addAll(paths: string[]) {
    for (const path of paths) {
      const response = await network(new Request(urlOf(path)));
      if (!response.ok) throw new TypeError(`${path}: ${response.status}`);
      await this.put(path, response);
    }
  }
}

class FakeCaches {
  readonly all = new Map<string, FakeCache>();
  async open(name: string) {
    if (!this.all.has(name)) this.all.set(name, new FakeCache());
    return this.all.get(name)!;
  }
  has = async (name: string) => this.all.has(name);
  keys = async () => [...this.all.keys()];
  delete = async (name: string) => this.all.delete(name);
}

let phone: FakeCaches;
let network: (request: Request) => Promise<Response>;

const offline = async () => {
  throw new TypeError("Failed to fetch");
};
const page = (words: string) => new Response(words, { headers: { "content-type": "text/html" } });
/** The server, answering every path with its own name. */
const answers = async (request: Request) => page(new URL(request.url).pathname);

beforeEach(() => {
  phone = new FakeCaches();
  network = answers;
  vi.stubGlobal("caches", phone);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** A worker of a build with these files, installed and in charge of the phone. */
async function installed(files = { core: ["/assets/app-1.js"], pages: ["/assets/zika-1.js"] }) {
  const on = new Map<string, (event: unknown) => void>();
  const self = {
    addEventListener: (type: string, listener: (event: unknown) => void) => on.set(type, listener),
    skipWaiting: vi.fn(async () => {}),
    clients: { claim: vi.fn(async () => {}) },
    location: new URL(HOME),
  };
  const fetch = (asked: Asked) => network(typeof asked === "string" ? new Request(urlOf(asked)) : asked);
  new Function("self", "caches", "fetch", workerSource(SOURCE, files))(self, phone, fetch);

  const lifecycle = async (type: string) => {
    const until: Promise<unknown>[] = [];
    on.get(type)!({ waitUntil: (p: Promise<unknown>) => until.push(p) });
    await Promise.all(until);
  };
  await lifecycle("install");
  await lifecycle("activate");
  // In charge at once, of the pages already open too: a new version doesn't wait for the app to be closed.
  expect(self.skipWaiting).toHaveBeenCalled();
  expect(self.clients.claim).toHaveBeenCalled();

  return {
    /** What the worker answers, once anything it left to do after is done; undefined when it leaves the request to the browser. */
    ask: async (path: string, { mode, ...init }: RequestInit = {}) => {
      const request = new Request(urlOf(path), init);
      if (mode) Object.defineProperty(request, "mode", { value: mode });
      const until: Promise<unknown>[] = [];
      let answer: Promise<Response> | undefined;
      on.get("fetch")!({ request, respondWith: (p: Promise<Response>) => (answer = Promise.resolve(p)), waitUntil: (p: Promise<unknown>) => until.push(p) });
      const response = await answer;
      return { response, after: () => Promise.all(until) };
    },
  };
}

type Worker = Awaited<ReturnType<typeof installed>>;
/** The words it answers `path` with, all its work done. */
async function read(worker: Worker, path: string, init?: RequestInit) {
  const { response, after } = await worker.ask(path, init);
  const words = await response?.text();
  await after();
  return words;
}

const names = () => [...phone.all.keys()].map((name) => name.replace(/-[0-9a-f]{12}$/, "")).sort();
const PICTURE = "/api/files/11111111-1111-4111-8111-111111111111/thumb";
const ORIGINAL = "/api/files/11111111-1111-4111-8111-111111111111/original";

describe("with no connection", () => {
  test("any page opens, from the shell, and the build's files and every entry are there", async () => {
    const worker = await installed();
    network = offline;
    expect(await read(worker, "/planner/todo", { mode: "navigate" })).toBe("/");
    expect(await read(worker, "/assets/app-1.js")).toBe("/assets/app-1.js");
    expect(await read(worker, "/assets/zika-1.js")).toBe("/assets/zika-1.js");
  });

  test("a query answers with what it last said, marked with when that was asked", async () => {
    const worker = await installed();
    const before = Date.now();
    await read(worker, "/api/rpc/questions");
    network = offline;
    const { response } = await worker.ask("/api/rpc/questions");
    expect(await response!.text()).toBe("/api/rpc/questions");
    expect(Number(response!.headers.get("x-expecting-kept-at"))).toBeGreaterThanOrEqual(before);
    // One never asked has nothing to say, and fails as it would without a worker.
    await expect(worker.ask("/api/rpc/never")).rejects.toThrow("Failed to fetch");
  });

  test("a picture seen is still there; an original isn't kept, unless the page kept it", async () => {
    const worker = await installed();
    await read(worker, PICTURE);
    await read(worker, ORIGINAL);
    network = offline;
    expect(await read(worker, PICTURE)).toBe(PICTURE);
    await expect(worker.ask(ORIGINAL)).rejects.toThrow("Failed to fetch");
    await (await phone.open(FILES_CACHE)).put(ORIGINAL, new Response("the birth plan"));
    expect(await read(worker, `${ORIGINAL}?download`)).toBe("the birth plan");
  });
});

describe("with a connection that goes nowhere", () => {
  test("a page waits four seconds, then answers with what was kept; the late answer is kept for next time", async () => {
    const worker = await installed();
    network = async () => page("old");
    await read(worker, "/api/rpc/questions");

    vi.useFakeTimers();
    let arrive = (_: Response) => {};
    network = () => new Promise((resolve) => (arrive = resolve));
    let answered: string | undefined;
    const asking = worker.ask("/api/rpc/questions").then(async ({ response, after }) => {
      answered = await response!.text();
      return after;
    });
    await vi.advanceTimersByTimeAsync(3_900);
    expect(answered).toBeUndefined();
    await vi.advanceTimersByTimeAsync(200);
    const after = await asking;
    expect(answered).toBe("old");

    vi.useRealTimers();
    arrive(page("new"));
    await after();
    network = offline;
    expect(await read(worker, "/api/rpc/questions")).toBe("new");
  });

  test("with nothing kept, it goes on waiting for the server", async () => {
    const worker = await installed();
    vi.useFakeTimers();
    let arrive = (_: Response) => {};
    network = () => new Promise((resolve) => (arrive = resolve));
    const asking = worker.ask("/api/rpc/questions");
    await vi.advanceTimersByTimeAsync(10_000);
    arrive(page("at last"));
    expect(await (await asking).response!.text()).toBe("at last");
  });
});

describe("what's kept", () => {
  test("the server's error is never kept over a good answer", async () => {
    const worker = await installed();
    await read(worker, "/api/rpc/questions");
    await read(worker, "/planner", { mode: "navigate" });
    network = async () => new Response("Bad Gateway", { status: 502, headers: { "content-type": "text/html" } });
    await read(worker, "/api/rpc/questions");
    await read(worker, "/planner", { mode: "navigate" });
    network = offline;
    expect(await read(worker, "/api/rpc/questions")).toBe("/api/rpc/questions");
    expect(await read(worker, "/planner", { mode: "navigate" })).toBe("/planner");
  });

  test("the session ended: the answers and the pictures go, the app stays", async () => {
    const worker = await installed();
    await read(worker, "/api/rpc/questions");
    await read(worker, PICTURE);
    network = async () => new Response(null, { status: 401 });
    const { response, after } = await worker.ask("/api/rpc/questions");
    expect(response!.status).toBe(401);
    await after();
    network = offline;
    await expect(worker.ask("/api/rpc/questions")).rejects.toThrow();
    await expect(worker.ask(PICTURE)).rejects.toThrow();
    expect(await read(worker, "/", { mode: "navigate" })).toBe("/");
  });

  test("a new version drops the last one's files and answers, and keeps the pictures and a share not yet taken", async () => {
    const old = await installed();
    await read(old, "/api/rpc/questions");
    await read(old, PICTURE);
    await old.ask("/share", { method: "POST", body: shared({ text: "Pram?" }) });
    expect(names()).toEqual([APP_CACHE, DATA_CACHE, FILES_CACHE, SHARED_CACHE].sort());

    await installed({ core: ["/assets/app-2.js"], pages: [] });
    expect(names()).toEqual([APP_CACHE, FILES_CACHE, SHARED_CACHE].sort());
    const app = [...phone.all].find(([name]) => name.startsWith(APP_CACHE))![1];
    expect([...app.kept.keys()].sort()).toEqual([`${HOME}/`, `${HOME}/assets/app-2.js`]);
  });

  test("a build whose files can't all be fetched isn't installed: the last one goes on", async () => {
    network = async (request) => (request.url.endsWith("app-1.js") ? new Response(null, { status: 404 }) : page("/"));
    await expect(installed()).rejects.toThrow("/assets/app-1.js");
  });

  test("an entry that can't be fetched now doesn't stop the rest", async () => {
    network = async (request) => (request.url.includes("zika") ? offline() : answers(request));
    const worker = await installed({ core: [], pages: ["/assets/zika-1.js", "/assets/iron-1.js"] });
    network = offline;
    expect(await read(worker, "/assets/iron-1.js")).toBe("/assets/iron-1.js");
  });
});

test("with no room left on the phone, what the server says still reaches the page", async () => {
  const worker = await installed();
  vi.spyOn(FakeCache.prototype, "put").mockRejectedValue(new DOMException("No room", "QuotaExceededError"));
  try {
    expect(await read(worker, "/planner", { mode: "navigate" })).toBe("/planner");
    expect(await read(worker, "/api/rpc/questions")).toBe("/api/rpc/questions");
    expect(await read(worker, "/assets/week-30.glb")).toBe("/assets/week-30.glb");
    expect(await read(worker, PICTURE)).toBe(PICTURE);
  } finally {
    vi.restoreAllMocks();
  }
});

test("saves, the server's other addresses and other sites are none of its business", async () => {
  const worker = await installed();
  for (const [path, init] of [
    ["/api/rpc/addQuestion", { method: "POST" }],
    ["/api/appointments/1/calendar.ics", { mode: "navigate" as const }],
    ["/api/health", {}],
    ["https://example.org/", { mode: "navigate" as const }],
  ] as const)
    expect((await worker.ask(path, init)).response, path).toBeUndefined();
});

function shared({ text, url, title, file }: { text?: string; url?: string; title?: string; file?: File }) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ text, url, title })) if (value) form.append(name, value);
  if (file) form.append("files", file);
  return form;
}

describe("something shared from another app", () => {
  const LINK = "https://example.com/pram";

  test("opens the app, which takes it once: its words, each once, and its file", async () => {
    const worker = await installed();
    const file = new File(["%PDF-1.7"], "Référral 1.pdf", { type: "application/pdf" });
    const { response } = await worker.ask("/share", { method: "POST", body: shared({ title: "A pram", text: LINK, url: LINK, file }) });
    expect([response!.status, response!.headers.get("location")]).toEqual([303, `${HOME}/`]);

    const taken = await takeShared();
    expect(taken!.text).toBe(`A pram\n${LINK}`);
    expect(taken!.files.map((f) => [f.name, f.type])).toEqual([["Référral 1.pdf", "application/pdf"]]);
    expect(await taken!.files[0]!.text()).toBe("%PDF-1.7");
    expect(await takeShared()).toBeNull();
  });

  test("the last share is the one kept, and an hour on it's let go", async () => {
    const worker = await installed();
    await worker.ask("/share", { method: "POST", body: shared({ text: "First", file: new File(["x"], "x.pdf") }) });
    await worker.ask("/share", { method: "POST", body: shared({ text: "Second" }) });
    expect(await takeShared(Date.now() + 59 * 60_000)).toEqual({ files: [], text: "Second" });
    await worker.ask("/share", { method: "POST", body: shared({ text: "Third" }) });
    expect(await takeShared(Date.now() + 61 * 60_000)).toBeNull();
  });

  test("whatever goes wrong, the app still opens", async () => {
    const worker = await installed();
    const { response } = await worker.ask("/share", { method: "POST", body: "not a form" });
    expect(response!.status).toBe(303);
    expect(await takeShared()).toBeNull();
  });
});
