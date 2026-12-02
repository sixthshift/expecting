# Development

How to work on Expecting from a checkout. Running it is the [README](../README.md).

## Prerequisites

- [Bun](https://bun.sh) 1.4 or newer (`bun --version`). Older Bun cannot run the built server.
- Docker, only to build the image yourself.

SQLite is built into Bun, and all state is files under one directory.

## Develop

```bash
bun install
bun run dev
```

The dev server runs on http://localhost:9966, bound to all interfaces so the devcontainer's published port reaches it. 9966 is Expecting's port everywhere: dev, `bun run start` and the Docker image. With the machine-wide Traefik proxy running, http://expecting.localhost works too (see `.devcontainer/CLAUDE_CODE_USAGE.md`).

The first start creates `./data/` and migrates `expecting.db`.

The first visit to a new `./data` asks you to set it up as one of you (which, your name and your password), as the image does; the other joins by an invite from Settings. Deleting `./data` starts again. `bun scripts/seed-dev.ts` fills it with a pregnancy's worth of everything, adding whichever of you isn't there yet (Cindy and Jason, each with the password `expecting-dev`). Locked out, `bun run reset-link <name>` prints a link to choose a new password.

In VS Code, the `dev` task (`Cmd/Ctrl+Shift+B`) runs the same command in a dedicated panel.

## The gate

Run before every commit; CI runs the same four before it builds the image:

```bash
bun run check   # tsc --noEmit
bun run test    # vitest run, under Bun
bun run lint    # Biome
bun run e2e     # Playwright over the production build
```

`bun test` is a different runner and will not work.

`bun run e2e` builds the app and serves it on port 9967 over an empty database, so the dev server can stay up.

- A git worktree gets its own port (9968–9998, from its path) and its own database; `E2E_PORT` overrides the port.
- Runs take turns: where `flock` exists, a run waits on `/tmp/expecting-e2e.lock` until no other checkout's run is going, since two at once (each a build, a server and Chromium) is more than the dev container has.
- It needs Playwright's Chromium once per machine: `bunx playwright install chromium` (and on a bare Debian container, `bunx playwright install-deps chromium`).
- `e2e/global-setup.ts` sets the database up as Jason with a test-only password (`PASSWORDS` in `e2e/playwright.config.ts`), `journey.spec.ts` has Sam join by invite, and `e2e/fixtures.ts` logs each page in as its `person` (`logIn`). Specs import `e2e/fixtures.ts`, not `@playwright/test`.

Tests live in `test/`, mirroring `src/`. A file named `*.dom.test.tsx` runs under happy-dom with Testing Library; everything else runs in plain `node`. Name a file `.dom.test.tsx` only when it presses something.

## Content

Built-in items are Markdown files in `content/`, one per item, with the frontmatter `src/content/schema.ts` defines. `bun run test` parses all of them, and a bad file fails the gate with its name and the problem. An item's `id` and its tasks' ids are what ticks in the database point at, so never rename one. How to write one is [`content/README.md`](../content/README.md); how it's reviewed, [`content/REVIEW.md`](../content/REVIEW.md).

## Database

Tables are declared with Drizzle in `src/db/models/<domain>/schema.ts`. To change the schema:

```bash
bun run db:generate   # drizzle-kit writes SQL into .drizzle/ (gitignored)
```

Review it, then copy the statements into `src/db/migrations/NNN_name.sql`. The server applies pending migrations on every start; `bun run migrate` applies them without starting it.

## Connecting Claude

Settings' Claude section gives the address to add as a custom connector: `<origin>/api/mcp`. Claude Code can connect to the dev server directly: `claude mcp add --transport http expecting http://localhost:9966/api/mcp`, then `/mcp` to authorise in the browser. The Claude app and claude.ai connect from Anthropic's servers, so they need Expecting at a public HTTPS address (`tailscale funnel 9966`, or the reverse proxy). Expecting works out its address from the request (the proxy's `X-Forwarded-Proto` and `-Host`), so nothing needs setting; `EXPECTING_URL` overrides it only for a proxy that doesn't forward the host. Set `TZ` to where you are, so "today" is yours (the image is Sydney's; with compose, `EXPECTING_TZ=Australia/Perth` in `docker/.env`). Logins must be on. The [MCP Inspector](https://github.com/modelcontextprotocol/inspector) (`bunx @modelcontextprotocol/inspector`) is the quickest way to call a tool by hand.

## Run from a build

```bash
bun run build
bun run start
```

`DATA_DIR` (default `./data`) says where `expecting.db` lives; `PORT` (default 9966) is the server's port. `GET /api/health` answers `{"ok":true,"version":"…","commit":"…"}`.

## Screenshots

The README's pictures are taken by `bun run screenshots`: the production build on port 9965 over an empty database of its own, set up through the UI as Sam at 26 weeks with Jason joined, then photographed on a phone and a desktop (`e2e/screenshots/`). It isn't part of the gate. Run it when the look changes, and commit what it writes to `docs/screenshots/`.

## Building the image

GitHub Actions builds and publishes the image on every push to `main` (`.github/workflows/docker.yml`). To run a local build instead:

```bash
docker build -f docker/Dockerfile -t expecting:local .
cd docker && EXPECTING_IMAGE=expecting:local docker compose up -d
```

## Versions and releases

Nobody edits the version by hand. Every push to `main` bumps `package.json` by what the commits since the last tag ask for (Conventional Commits: `feat:` minor, `!` or `BREAKING CHANGE:` major, anything else patch), then commits it back as `chore(release): vX.Y.Z [skip ci]` with a matching tag and GitHub release. `bun run version:next` is the same bump run locally.

The same bump writes the release notes, `content/releases/<version>.md`: the `feat:` commits under New and the `fix:` and `perf:` ones under Fixed, each subject as it was written, so write those subjects for the two of you ("the names game", not "add NamesGame component"). A release with neither gets no file. The build bundles the file, the release commit carries it, and it can be edited by hand afterwards. After an update, each phone shows the notes for every release since the one it last saw, once (`src/app/components/WhatsNew.tsx`). It compares the version the bundle was built with to the one kept in its `localStorage` (`expecting-seen-version`). A phone with none kept starts at the version it is running and shows nothing.
