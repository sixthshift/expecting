# Architecture

Expecting is one Bun process, one SQLite file and one folder of uploads, in one Docker container. A phone keeps enough of it to work with no signal.

```
phone (PWA) ──server functions──▶ TanStack Start (Nitro, Bun) ──▶ expecting.db
Claude ──────/api/mcp───────────▶        the same process     └──▶ uploads/
content/ in the repo ──bundled at build──▶ the Library, week notes and day reads
```

The database holds only what the two of you create. Everything the Library says is a file in the repo, so changing it is a change to the code.

## Follow one tick

The partner ticks "Book the RSV vaccine" in a hospital car park with no signal. What happens?

1. **The phone keeps it first.** The tick is a *save*. It is written to the phone's own storage and shown at once, by running the save's `apply` on the data already on screen. Closing the app now loses nothing.
2. **It waits its turn.** Saves go through one queue, the *outbox* (`src/app/model/outbox.ts`). With no connection the queue pauses.
3. **The gate checks who is asking.** When the signal returns, the save calls its server function. Without a live session the gate answers 401, and the phone keeps the save until someone logs in.
4. **The privacy rule checks what it names.** A save that names a [private entry](product/library.md#a-few-entries-that-leave-no-trace) is refused.
5. **One operation does the work.** `setTicked` in `src/server/ops/checklist.ts` checks the task exists and writes the row. Claude ticking the same task calls the same function, so both keep the same rules.
6. **The phone settles.** Once nothing is waiting, it fetches fresh data. If the server refused the save, the phone drops it, puts the screen back and says so.

The same save may arrive twice after a dropped connection. That's why every `apply` and every operation must give the same answer when run again.

## Where does my change go?

| You're changing | Start in | Read | What would catch a mistake |
|---|---|---|---|
| Something the two of you save | `src/api/rpc/` and `src/server/ops/` | [Code and data flow](architecture/code.md) | `test/server/saves.test.ts` checks that what the phone shows is what the server keeps, and that sending a save twice keeps it once. `test/server/private.test.ts` fails if a new write isn't listed. |
| A page, or part of one | `src/pillars/<pillar>/` | [The pillars, in code](architecture/pillars.md) | `e2e/smoke.spec.ts` opens pages in a real browser |
| How a phone and a desktop differ | `mobile/` or `desktop/` beside the part | [Layout](architecture/layout.md) | `test/app/layout.test.ts` refuses `lg:`. Biome keeps the two apart. |
| What an entry can say or do | `src/content/schema.ts` | [Content and tailoring](architecture/content.md) | `bun run test` reads every content file |
| The database | a new file in `src/db/migrations/` | [Storage](architecture/storage.md), [Development](development.md#database) | `test/db/` |
| Who can get in | `src/server/auth/gate.ts` | [Access](architecture/access.md) | `test/server/gate.test.ts`, `auth.test.ts` |
| Offline behaviour | `src/pwa/worker.js`, the outbox | [Offline](architecture/offline.md) | `test/pwa/worker.test.ts`, `test/app/outbox.test.ts`, `test/server/uploads.test.ts`, `e2e/offline.spec.ts` |
| What Claude can do | `src/api/mcp/tools/` | [Claude](architecture/claude.md) | `test/server/mcp.test.ts`, `e2e/mcp.spec.ts` |
| Colours or motion | `src/styles/` | [Look and motion](architecture/look.md) | `test/styles/theme/contrast.test.ts` |

The rules a change must keep, in short form, are [`CLAUDE.md`](../CLAUDE.md). They bind people as well as agents.

## Three choices that shape the rest

**Content is files, not database rows.** An entry is reviewed like code, with a diff and a build that refuses a bad file. The cost is that the two of you can't edit an entry in the app.

**The current week is never stored.** It is worked out from the due date each time. Correct the due date and every week in the app moves with it. A stored week would need repairing instead.

**There is no birth date and no "phase" in the code.** Expecting covers weeks 1 to 42, and [Raising takes over from the birth](intent.md#the-birth-is-the-border). Adding phases now would complicate every part for a version that has none.

## Not built

Your own Library entries, hiding a built-in entry, contacts as their own store, other symptoms, and getting ready before a pregnancy. Each product page lists its own gaps under "Not yet".
