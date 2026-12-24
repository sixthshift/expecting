# The pillars, in code

This page is for finding things. You know what the Planner does, and you want to change part of it, so where is it?

If you're new here, read [Code and data flow](code.md) first, since it explains why the pieces are where they are. For what a pillar is meant to do, and the choices behind it, read [its own page](../product/README.md). Each pillar also has a `README.md` beside its code, with a closer map and steps for common changes.

As a rule of thumb: how something *looks* is in `src/pillars/<pillar>/`, what it *decides* is in `src/lib/<pillar>/`, and what it *stores* is in `src/db/models/`.

## Home

`/`, or `/?at=29` for another week. Code: [`src/pillars/home/`](../../src/pillars/home/README.md).

`HomePageProvider` works out which week is shown and whether it's a peek, once, for the whole page. Then `HomeMobile` or `HomeDesktop` draws it. They're different pages and not one that stretches, so a new part usually has to be placed in both.

| To change | Look in |
|---|---|
| Which one thing a phone shows first | `src/lib/home/oneThing.ts` |
| What counts as To do now, or Coming up | `src/lib/planner/todo.ts` (shared with the Planner and Claude) |
| The line about the other parent | `src/lib/home/otherNews.ts` |
| Worth knowing, and the weekly card | `src/lib/library/home.ts` |
| The note and the daily reads | `components/dayByDay/`, `components/weekNote/` |
| The strip of weeks, and `/timeline` | `features/timeline/`, with rules in `src/lib/home/timelineWeeks.ts` |
| A question a week | `features/weekly/`, `src/lib/home/weekly.ts` |

**The baby** is in `features/baby/`, drawn with three.js from one model for each week. Each model knows how to become the next, which is why it grows and doesn't swap. That only works if the same component stays on screen between weeks, so don't give it a key that changes. three.js and the models are heavy and load only when there's a baby to draw. The models are made in `scripts/baby/`, which has its own instructions.

The check-in, the appointment and the tasks on Home belong to other pillars. Change them there.

## Library

`/library`, and `/library/<id>` for an entry. Code: [`src/pillars/library/`](../../src/pillars/library/README.md).

| To change | Look in |
|---|---|
| Search and its ranking | `src/lib/library/search.ts` |
| The doors and what's behind each | `src/lib/library/doors.ts` |
| Right now | `src/lib/library/rightNow.ts` |
| How an entry of some type looks | `ItemCard`, and `components/content/` |
| What has been read | `src/api/rpc/reads.ts`, stored in `item_read` |

Three things here surprise people.

An entry knows which list it was opened from, so you can swipe through it. That list is kept with the browser's history entry and not in the address, because a private entry might be on it.

The Library is the only part of the app that remembers how far you'd scrolled. Everywhere else a page opens at the top.

And every link to an entry must be `ItemLink`. [Private entries](content.md#private-entries) explains why.

## Planner

`/planner` and the pages under it. Code: [`src/pillars/planner/`](../../src/pillars/planner/README.md).

A task passes through three filters before it's on screen, each a plain function you can test alone:

1. `tailorTasks` keeps the tasks this couple's answers and extras allow.
2. `trackedTasks` keeps the ones they track, less any marked not for us.
3. `planTasks` or `byWhen` puts each in its place.

If a task is missing and shouldn't be, check them in that order.

| To change | Look in |
|---|---|
| What's tracked from the start | `src/lib/planner/tracking.ts`, and `core` in the entry |
| Next up, and the stages ahead | `src/lib/planner/plan.ts` |
| When, Topic and Tracking | `src/lib/planner/views.ts` |
| The chart | `src/lib/planner/weeks.ts`, `features/weeks/` |
| The shopping and the bag | `src/lib/planner/lists/`, `features/lists/` |
| Appointments | `src/lib/planner/appointments.ts`, `features/appointments/` |
| Questions | `features/questions/` |

Ticks (`task_tick`), tracking (`item_track`) and not for us (`task_skip`) are stored separately, and none of them touches the others. That's what lets you stop tracking something and find the tick still there when you come back. It's also how the quiet Planner can list what you'd started, tracked or not.

The shopping and the bag are the same code with a different list. Their lines come from entries, and `list_mark` holds only what you've done about each.

**Add to calendar** is an ordinary address that returns a file (`src/api/rest/calendar.ts`), because a phone only hands a file to its calendar when it arrives that way. The time has no timezone, so 10:30 stays 10:30.

## Journal

`/journal`, `/journal/collections` and `/journal/book`. Code: [`src/pillars/journal/`](../../src/pillars/journal/README.md).

Each kind of thing kept, such as movements or photos, is a feature with its own form, row and collection. The story gathers them all into lines and sorts them.

| To change | Look in |
|---|---|
| What makes a line in the story | `src/lib/journal/story/` |
| The answer at the top of a collection | `src/lib/journal/summaries/`, a file for each |
| When "sick often" or a hard fortnight is mentioned | `src/lib/journal/appetite.ts`, `feelings.ts` |
| The firsts, the chapters, the places ready | `firsts.ts`, `chapters.ts`, `places.ts` in `src/lib/journal/` |

An entry stores its *day*, and the week is worked out when it's read.

**The private words on a feeling** are held back in the repository. `FeelingsRepo.list(asker)` returns the asker's own in full, and only the step for the other parent. So the words never leave the server, whatever a page does. `e2e/mood.spec.ts` checks what's sent over the network. If you add another way to read feelings, go through that method.

## Drawer

`/drawer` and a page for each tool. Code: [`src/pillars/drawer/`](../../src/pillars/drawer/README.md).

| Tool | Code | Rules |
|---|---|---|
| The names game | `features/names/` | `src/lib/drawer/nameDeck.ts`, `names.ts` |
| Who does what | `features/jobs/` | `src/lib/drawer/jobs.ts` |
| Your people | `features/circle/` | `src/lib/drawer/circle.ts` |
| Pregnancy bingo | `features/bingo/` | `src/lib/drawer/bingo.ts` |

Every tool's page is drawn inside `DrawerTool`, which handles being switched off or put away, so the tool doesn't have to.

"Neither sees until both have answered" is also held on the server, in `JobsRepo.view` and `WeeklyRepo.view`. For names, the server sends only your own votes and the shortlist.

## Outside the pillars

These are in `src/app/features/`.

**The "+"** (`capture/`). `model/choices.ts` decides what's offered and when. `CaptureForm` picks the form, and it's written so that a new kind without a form doesn't compile.

**Emergency info** (`emergency/`). The fields are in `src/lib/emergency.ts`. `model/handover.ts` puts them in the order a paramedic asks, and fills what it can from the couple's answers.

**It's time** (`itsTime/`, with its own [README](../../src/app/features/itsTime/README.md)). The rules are in `src/lib/itsTime.ts`. Two phones are recording the same night, perhaps with no signal, so nothing may depend on the order things arrive. Every save names the night it belongs to, and the end of a contraction carries its beginning. While a night is under way, the page checks for the other phone's news every few seconds and keeps the screen awake.

**Something has happened** (`quiet/`). This is one row in the database, saying which kind, who said so and when. Nothing else is changed, which is why deleting the row brings everything back exactly.

Each page that differs has a second version in a `quiet/` folder, and the route picks one:

```ts
component: worlds(
  lazyRouteComponent(() => import("../pages/HomePage"), "HomePage"),
  lazyRouteComponent(() => import("../quiet/pages/QuietHomePage"), "QuietHomePage")
),
```

A page that's simply put away uses `putAway({ … })`, which keeps its title and says nothing is deleted. The address is the same either way. Everyday pages never ask whether it's quiet. If you find yourself writing `if (quiet)` in one, stop and make a quiet page. The small rules are in `src/lib/<pillar>/quiet.ts`, and `e2e/quiet.spec.ts` walks through all of it.
