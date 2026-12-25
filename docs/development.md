# Development

How to run Expecting from a checkout, change it and check it. To run it at home instead, see [Install Expecting](getting-started/install.md). To find where a change belongs, start with [Architecture](architecture.md#where-does-my-change-go).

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

## The handbook

```bash
bun run docs         # http://localhost:9964, updating as you write
bun run docs:build   # fails on a link to a page that isn't there
```

In VS Code, run the `docs` task. A push to `main` that changes the docs publishes them to https://sixthshift.github.io/expecting/ (`.github/workflows/docs.yml`), which needs Pages turned on once in the repository's settings, with GitHub Actions as its source. The site is these Markdown files, drawn by VitePress. A new page needs a line in the sidebar, in `docs/.vitepress/config.ts`. A link to a file outside `docs/` goes to GitHub, so it won't work until that file is pushed.

The site wears the app's theme. `docs/.vitepress/theme/style.css` imports the token files in `src/styles/theme/` and maps VitePress's variables onto them, so a palette change reaches both. It always wears Baby Purple, the default.

## The gate

Run before every commit; CI runs the same four before it builds the image:

```bash
bun run check   # tsc --noEmit
bun run test    # vitest run, under Bun
bun run lint    # Biome
bun run e2e     # Playwright over the production build
```

`bun test` is a different runner and will not work.

`bun run e2e` builds the app once, then runs the spec files side by side. Each file has its own server, on a free port, and its own database, so the dev server can stay up and no file can lean on what another left behind.

The first evening runs before the rest (`e2e/first-evening.spec.ts`): Jason sets Expecting up on an empty database, answers onboarding, and Sam joins by his invite. Every other file starts from a copy of that household, at 28 weeks. When you add a spec:

- Set up anything else it needs in the file itself. A question needs an appointment, for example, so `bookAhead` books one.
- If it's about what's already in the Journal, put `test.use({ start: "kept" })` at the top. It starts with one of each thing (`e2e/kept.ts`).
- The tests in one file share its database and run in order.
- Animations are off, because drawing the baby on Home without a graphics chip slows everything else down. `this-week-baby.spec.ts` turns them back on.
- The service worker is off too, because every test is a new phone and would fetch the whole app again. A spec about working offline, or sharing in, needs `test.use({ serviceWorkers: "allow" })`.

If a test fails, its database and its server's log are still in the system's temp folder, under `expecting-e2e/<project>-<file>/`, until the next run.

- Runs take turns: where `flock` exists, a run waits on `/tmp/expecting-e2e.lock` until no other checkout's run is going, since two at once (each a build, and several servers and Chromiums) is more than the dev container has.
- It needs Playwright's Chromium once per machine: `bunx playwright install chromium` (and on a bare Debian container, `bunx playwright install-deps chromium`).
- `e2e/fixtures.ts` logs each page in as its `person`, with a test-only password (`PASSWORDS` in `e2e/playwright.config.ts`). Specs import `e2e/fixtures.ts`, not `@playwright/test`.

Tests live in `test/`, mirroring `src/`. A test that needs a database starts from a copy of one already migrated, rather than running every migration again:

- `useTestDb()` (`test/db/helpers.ts`) gives each test its own.
- `useServer()` (`test/server/helpers.ts`) puts one behind the server's own code, for a whole file. `twoPhones()` then logs both of you in, and calls server functions through the real login check, validation and database.
- `databaseBefore(44)` (`test/db/helpers.ts`) is a household's database as migration 44 finds it. Use it to test a migration that moves or reshapes what people already have.

A file named `*.dom.test.tsx` runs under happy-dom with Testing Library; everything else runs in plain `node`. Name a file `.dom.test.tsx` only when it presses something.

## Content

Built-in items are Markdown files in `content/`, one per item, with the frontmatter `src/content/schema.ts` defines. `bun run test` parses all of them, and a bad file fails the gate with its name and the problem. An item's `id` and its tasks' ids are what ticks in the database point at, so never rename one. How to write one is [`content/README.md`](../content/README.md); how it's reviewed, [`content/REVIEW.md`](../content/REVIEW.md).

## Database

Tables are declared with Drizzle in `src/db/models/<domain>/schema.ts`. To change the schema:

```bash
bun run db:generate   # drizzle-kit writes SQL into .drizzle/ (gitignored)
```

Review it, then copy the statements into the next `src/db/migrations/NNN_name.sql`. Never edit a migration that has shipped: databases that already ran it won't run it again. The server applies pending migrations on every start, each in its own transaction. `bun run migrate` applies them without starting it.

There are no down migrations. An older build refuses to open a database that a newer one has migrated, so going back means [restoring a backup](guides/maintenance.md#expecting-wont-open-after-a-version-change). Copy `./data` before trying a migration on data you care about.

## Connecting Claude

Connecting an installed Expecting is [Connect Claude](guides/connect-claude.md). In development, Claude Code can connect to the dev server directly: `claude mcp add --transport http expecting http://localhost:9966/api/mcp`, then `/mcp` to authorise in the browser. Set `TZ` to where you are, so "today" is yours. The [MCP Inspector](https://github.com/modelcontextprotocol/inspector) (`bunx @modelcontextprotocol/inspector`) is the quickest way to call a tool by hand.

## Run from a build

```bash
bun run build
bun run start
```

`DATA_DIR` (default `./data`) says where `expecting.db` lives; `PORT` (default 9966) is the server's port. `GET /api/health` answers `{"ok":true,"version":"…","commit":"…"}`.

## Screenshots

The README's and the handbook's pictures are taken by `bun run screenshots`: the production build on port 9965 over an empty database of its own, set up through the UI as Sam at 30 weeks and 2 days with Alex joined, and filled with sample data, then photographed on a phone and a desktop (`e2e/screenshots/`). It isn't part of the gate. Run it when the look changes, and commit what it writes to `docs/screenshots/`.

## Building the image

GitHub Actions builds and publishes the image on every push to `main` (`.github/workflows/docker.yml`). To run a local build instead:

```bash
docker build -f docker/Dockerfile -t expecting:local .
cd docker && EXPECTING_IMAGE=expecting:local docker compose up -d
```

## Versions and releases

Nobody edits the version by hand. Every push to `main` bumps `package.json` by what the commits since the last tag ask for (Conventional Commits: `feat:` minor, `!` or `BREAKING CHANGE:` major, anything else patch), then commits it back as `chore(release): vX.Y.Z [skip ci]` with a matching tag and GitHub release. `bun run version:next` is the same bump run locally.

The same bump writes the release notes, `content/releases/<version>.md`: the `feat:` commits under New and the `fix:` and `perf:` ones under Fixed, each subject as it was written, so write those subjects for the two of you ("the names game", not "add NamesGame component"). A release with neither gets no file. The build bundles the file, the release commit carries it, and it can be edited by hand afterwards. After an update, each phone shows the notes for every release since the one it last saw, once (`src/app/components/WhatsNew.tsx`). It compares the version the bundle was built with to the one kept in its `localStorage` (`expecting-seen-version`). A phone with none kept starts at the version it is running and shows nothing.
