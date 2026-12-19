# The Planner

What to do, what to get and what to ask, so nothing sneaks up on you. What
it does and why is [`docs/product/planner.md`](../../../docs/product/planner.md);
this is the map of the code. Beside it, `src/pillars/planner/features/tasks/` (a task's row
and tick, To do now and Coming up on Home) and
`src/pillars/planner/features/appointments/` (an appointment's card and form).

## Words

| Word | Means | Where |
|---|---|---|
| **task** | One thing to do: built in (from an item, tailored by the answers) or your own (a title and a week). `opens`, `due` (best by), perhaps a `deadline`, and `who`. | `Task`, `src/content/schema.ts`; `useTasks` |
| **To do** | The Planner's list of tasks: next up, also now, ahead, missed earlier, done (a `Plan`), at `/planner/todo`. **To do now** is next up and also now, the same list Home opens with. | `src/lib/planner/plan.ts`, `src/lib/planner/todo.ts` |
| **tracked** | An entry whose tasks are on To do: a core one's from the start, an extra's once it's on, any other's once one of you tracks it; any can be stopped. | `src/lib/planner/tracking.ts`, `item_track` |
| **not for us** | One task of a tracked entry taken off To do, the rest kept; not a tick. | `Skips`, `task_skip` |
| **stage** | A stretch of what's ahead, ending at a week people mark ("By halfway"): what's ahead reads as a few goals. Its address is the week it ends (`?stage=20`). | `STAGES`, `stagesAhead` |
| **ahead** | Still to come, by the week it next asks of you (opens, else best by, else deadline). On screen the run-up. | `Ahead`, `components/overview/RunUp.tsx` |
| **weeks** | To do as a chart, a bar for each task, at `/planner/weeks`. On screen "Across the weeks". | `src/lib/planner/weeks.ts` (`weeksChart`), `features/weeks/` |
| **list** | One of the two built-in lists (`LISTS`): the **shopping**, the Planner's one list of what to get (`/planner/shopping`), and the bag, It's time's (`/its-time/bag`). | `src/lib/planner/lists/builtIn.ts` |
| **section** | A part of a list: built in (sleep, feeding, the freezer meals…) or, on the shopping, one of your own (`own_section`). | `sectionsOf`, `src/lib/planner/lists/sections.ts` |
| **line** | One thing on a list: built in (an item's `lines`, tailored like the item) or your own, in a section or none ("Also"). | `Line`; `src/lib/planner/lists/lines.ts`; `useLines` |
| **mark** | A line's state, set by either of you: arranged, got or not needed, how it was got, a few words. No mark is still to get. | `Mark`, `list_mark` |
| **got** | A line marked got. Each list says it its own way (`words`: the bag's "Packed"). | `wordsFor` |
| **question** | Something to ask at the next appointment. Asked, it folds away. | `src/pillars/planner/features/questions/`; `components/questions/` |
| **appointment** | One-off, with a day and perhaps a time and place. The next is the earliest still ahead, today's included. | `src/lib/planner/appointments.ts` |

`checklist` is only the store's name (`task_tick`, `own_task`, `item_track`,
`task_skip`, `useChecklistQuery`): what's ticked, what's tracked, what's not
for us, and your own tasks. In the code and on
screen it's To do.

## From the store to the screen

```
useTasksForYou (items, answers, due date, own tasks)                         features/tasks/hooks/
  → useTasks             those tracked, less not for us (trackedTasks)       lib/planner/tracking.ts
useTasks  + checklist's ticks
  → planTasks            every task placed: next, now, ahead, earlier, done   lib/planner/plan.ts
  → stagesAhead          what's ahead, by stage                               lib/planner/plan.ts
  → usePlan              the two, as tasks and ticks change                   hooks/usePlan.ts
  → PlannerPageProvider  with what's ticked this visit                        contexts/
  → Overview             how it stands: To do (Next up, a few more),         components/overview/
                         the appointments, To get, the run-up (the stages)

useToDoViews (useTasks, useTasksForYou, toTrack, ?view=, ?whose=)          hooks/useToDoView.ts
  → byWhen | byTopic | byTracking   the open view's groups and cards       lib/planner/views.ts
  → phone: ByWhenView | ByTopicView | ByTrackingView → Group                mobile/components/toDo/
  → desktop: WhenBoard | TopicBoard | TrackingBoard → Board, Column          desktop/components/toDo/
  → ToDoRow (a row, or a card on a board), CouldAdd                         components/toDo/views/
usePlan → weeksChart (a bar for each task, grouped as To do is) → WeeksChart   features/weeks/

useLines (items' lines that apply, and your own)  + lists (own sections, marks)
  → useListSummary       a list summed up (listsOf)   ShoppingPage, BagPage, OverviewShopping, PlannerRail
  → ListPageProvider     one list: its summary, just what's left, its lines' tasks
  → Sections → sectionsOf → SectionCard → ListLine → LineRow, AddLine         features/lists/
```

## Where things are

```
pages/          PlannerPage (/planner: the overview, in PlannerPageProvider; PlannerMobile or
                PlannerDesktop), ToDoPage (/planner/todo: ToDoSummary, ToDoControls, the open view, ToDoFoot), AppointmentsPage,
                QuestionsPage
routes/         planner (/planner, a path only), plannerIndex, todo, appointments, questions; index.ts,
                plannerRoutes, adds the shopping (features/lists/routes/) and the chart's
                (features/weeks/routes/)
contexts/       PlannerPageContext: the plan, its stages, what's ticked this visit
hooks/          usePlan (the plan, To do's and the weeks'); useToDoView (?view=, ?whose=) and useToDoViews; useAppointmentsAhead (those ahead, the next and
                the rest, for both worlds)
model/labels.ts the Planner's words: a bar on the chart read out
components/
  Fold          a titled run of rows, open or folded (Missed earlier, Done, Been, Asked)
  AddOne        something of your own in one line: a task, a line on a list, a section
  PlannerTabs   the five places as tabs in the bar on a phone: Overview, To do, Shopping, Appointments, Questions
  overview/     Overview, how the admin stands, a Part each: OverviewToDo (left, done, behind, Next up,
                a few more), OverviewAppointments (the next, its questions waiting, the two after),
                OverviewShopping (what's left to get), RunUp (the stages as bars, to the chart)
  toDo/         NextUp and when it's now (WhenNow);
                views/, what To do's page draws on both: a row, what you could add, when, the controls,
                the summary and the foot
  appointments/ the appointments, next first, and Been, those gone
  questions/    QuestionsSection, each appointment's questions
quiet/          the Planner while something has happened (below)
mobile/         PlannerMobile: the overview, the first of the tabs; toDo/, To do's
                views as lists
desktop/        PlannerRail: Overview, To do, Appointments, Questions, Across the weeks, Shopping, down
                the left of each page on a desktop (not the quiet one: its chart and shopping are
                put away); PlannerDesktop, the overview there, two across; toDo/, To do's
                views as boards
features/
  tasks/        a task's row, whose it is, keeping one, adding your own; useTasks and
                useTasksForYou (Home, the Library and the "+" draw these too); track/: an entry's
                To do (EntryToDo, on its Library page), TrackButton (Add / Take off), Not for us
  questions/    a question to ask: adding, open, asked, about an entry, waiting
  appointments/ an appointment's card and form, the next one; useAdding, the form opened in place
  lists/        ShoppingPage and BagPage (It's time's route draws it), ListPageContext; useLines,
                useListSummary; the heading, sections, a section of your own, a line and its sheet, adding
  weeks/        WeeksPage and the weeks chart: its scale, a stage's group, the bars, the key
```

## While something has happened

The quiet Planner is a world of its own, in `quiet/`, in the same shape as
the pillar. The route (`routes/plannerIndex.ts`) is the one place that
chooses, `worlds(PlannerPage, QuietPlannerPage)` (and `appointments.ts` and
`questions.ts` likewise: the quiet Planner keeps both on its one page)
(`src/app/features/quiet/worlds.tsx`); each page takes its provider inside
itself (`PlannerPageProvider`, `QuietPlannerPageProvider`). Nothing in the
normal world checks quiet. The weeks and the shopping are put away: their
routes' quiet world is `putAway({ … })`, their top as it is and
`PutAwayNotice` in place of the page. What it
is and why is [`docs/product/quiet.md`](../../../docs/product/quiet.md).

```
quiet/
  pages/QuietPlannerPage   the quiet lead, To do put aside, the appointments, the questions; no shopping
  contexts/                QuietPlannerPageContext: what has happened, and what was set in motion
  components/
    PutAside               To do put aside: claims you've started, what's already booked or done
    InMotion               one of those: a heading, a line, each task to its item
```

Its rule is `setInMotion` (`src/lib/planner/quiet.ts`): the ticked tasks,
claims apart from bookings. `Appointments` and `QuestionsSection` are drawn
by both worlds, so they read neither context: `useAppointmentsAhead`.

## Adding a stage

1. Add `{ end, title }` to `STAGES` (`src/lib/planner/plan.ts`), in order;
   the last ends at week 42, so every week has one.
2. That's all: `stagesAhead` puts tasks in it, the chart draws its dashed
   line, and `?stage=<end>` opens it (`stageEnding`, `features/weeks/routes/weeks.ts`).
   Check the groups in `test/lib/planner/`.

## Adding a section to the shopping

There is one list of what to get, on purpose (`docs/product/planner.md`):
something new to get is a section of it, not a list.

1. Add it to the shopping's `sections` in `LISTS`
   (`src/lib/planner/lists/builtIn.ts`), where it belongs in the order.
2. Give it an icon (`features/lists/components/icons.ts`).
3. Put lines in it from the Library: an item's `lines`, each with its list
   and section (`content/README.md`); the schema checks both against `LISTS`.
   An extra's item's lines show only while it's on, as the freezer meals do.
