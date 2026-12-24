# Code and data flow

Suppose you want to let people add a colour to their own tasks. Where does that go? This page should get you to the right five files, and explain why it's five.

## Following one change through

**The rule goes in `src/lib/`.** Which colours exist, and what each means, is a plain function or list. Nothing in this folder knows about React or the database, so you can test it in a few milliseconds. When you wonder what Expecting *thinks* about something, the answer is usually here.

**The column goes in `src/db/`**, with a new migration.

**The change itself goes in `src/server/ops/`.** This is where "you can only colour a task that's yours" lives. It isn't in the server function, because Claude makes the same change through a different door, and both have to obey.

**The door goes in `src/api/rpc/`.** It's a server function: you call it like any function in the browser, and it runs on the server. Beside it is a *save*, which says how to send the change and how to show it on screen before it's sent.

**The button goes in `src/pillars/planner/`**, with the rest of the Planner.

It can feel like a lot of places for one colour. The payoff comes later. The rule can be tested without a browser, Claude can't skip it, and someone looking for the Planner's button doesn't have to know anything about databases.

## Who may use whom

The arrows only point one way. A page may use a rule from `lib/`, and a rule may never use a page. Biome, the linter, enforces it, so if it complains about an import and seems pedantic, that's what it's protecting.

The one people hit first is a component importing something from `src/server/`. It would pull server code into the phone. Go through a server function.

## Where's the state?

People looking for a store or a big provider won't find one. The data on screen is the cached answer to a query, and that's the only copy in the browser. If two parts of a page need the same thing, they both ask for it, and the cache makes sure it's fetched once.

This avoids a familiar bug, where a list says three and the heading above it says four because each kept its own copy. A page's *context* holds what's open or being typed, and never the data.

## One app, the pregnancy

You'll notice there's no idea of a "phase" anywhere, and no birth date. That's deliberate. Getting ready before a pregnancy may come one day, and it's tempting to leave room for it: a phase type here, a segment in the address there. Every part would then carry a choice that only ever has one answer. Leave it out until it's being built. [After the birth](../intent.md#the-birth-is-the-border) isn't coming here at all.

## Code layout

```
src/
  lib/         rules and types: no React, no server
  content/     reading and checking the entries
  pillars/     home, library, planner, journal, drawer
  app/         the app around them: layout, outbox, and features/ outside the pillars
  components/  generic parts that know nothing about pregnancy
  routes/      the top of the address tree
  api/
    rpc/       server functions, called by the app
    rest/      plain addresses for outsiders: health, files, calendar, sign-in for assistants
    mcp/       Claude's tools
  server/      the gate, the operations, files, privacy
  db/          tables, repositories, migrations
  pwa/         the service worker
```

Inside a pillar, anything with its own pages or its own data is a *feature*, in `features/`. The Planner's are tasks, questions, appointments, lists and weeks. Home draws the Planner's tasks too, but they still live in the Planner. A feature has one home, and others borrow from it.

Every pillar and feature has the same folders inside, each only if it's needed:

| Folder | Holds |
|---|---|
| `pages/` | what an address draws |
| `components/` | its parts, a folder for each aspect |
| `hooks/`, `contexts/` | React glue |
| `model/` | its own rules, with no React |
| `routes/` | its addresses |
| `mobile/`, `desktop/`, `quiet/` | what only one version draws |

So once you know one feature, you can find your way around the others. If you're looking for a rule and it isn't in `model/`, it's in `src/lib/`, where rules go when more than one place needs them.

Settings is the one exception to "rules never use features". Its `model/` holds the questions and the extras, and `lib/` and `content/` may import those.

### Addresses

Addresses are written as code, not worked out from file names. Each `routes/` folder has a file for each address and an `index.ts` that joins them, and `src/routes/tree.ts` joins the pillars.

Nothing but another route may import a `routes/` folder. A page that needs its own address's details asks for them by name with `getRouteApi`. If pages imported routes and routes imported pages, you'd have a circle.

The navigation is one list, `PILLARS`, checked against the real addresses. A tab can't point at a page that doesn't exist.

## Data in the app

### Reading

Each file in `src/api/rpc/` holds a server function, the query that calls it, and a hook. To use the appointments, call `useAppointmentsQuery()`. If you only want something worked out from them, pass a `select`, and your component redraws only when *that* changes.

Two things combine several queries: `useItems()`, the entries that fit this couple, and `useTasks()`, their tasks. Both are cheap, so call them wherever you need them instead of passing the result down.

A page may have one *context*. It holds what the page's parts must agree on, such as which week is being looked at. If only one part cares, keep it in that part.

### Changing

There are three hooks, and the choice depends on what happens with no signal.

- **`useSave`** is for almost everything. It shows at once and is sent when it can be, through the [outbox](offline.md).
- **`useAction`** is for a change that has to reach the server before the next step makes sense, such as an answer during setup.
- **`usePending`** is for calls that don't save anything of yours, such as logging in. It shows a spinner and ignores a second tap.

### Refusing

An operation in `src/server/ops/` that won't do something throws `Refused`, with a reason in words. The phone drops the save and says so. Claude is given the reason.

There's a catch with time. Sam moves a question to Friday's appointment while she's offline, and it reaches the server on Saturday. Is it too late? No: an operation judges a save by when it was *made*. That's what `act.at` is for. Use it, and not the clock.

Deleting something that's already gone isn't an error either. The same delete may simply have arrived twice.
