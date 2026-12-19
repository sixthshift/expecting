# Writing an entry

How a Library entry (`content/items/<id>.md`) is written: its frontmatter and
the shape of its body by type. `src/content/schema.ts` and
`src/content/parse.ts` check both, so a file that breaks them fails the gate.
`REVIEW.md`, beside this file, is the bar an entry is reviewed against and the calls
already made. Week notes are
`content/weeks/<week>.md` (`src/content/weeks.ts`).

One file per entry, named for its id. Ids are stable: never rename one.

## Frontmatter

```yaml
---
id: soft-cheese                  # stable slug, the file's name
title: Soft cheese               # for a can-i, the thing asked about, not the answer
type: can-i                      # one of the eight types
topic: food                      # one of TOPICS
ask: Can I eat brie or camembert?
aliases: [brie, camembert, feta]
weeks: [1, 42]                   # optional
who: carrying                    # optional
stakes: high
summary: "One sentence: the answer, or why it matters."
verdict: avoid                   # can-i only: yes | limit | avoid | ask
decide_by: 20                    # decision only: the week to decide by, within its weeks: the source's, else ours (said so in the body); it becomes a task
private: true                    # family violence and the like only: leaves no trace (docs/architecture.md, Content)
discreet: true                   # mental health, drugs, smoking: a question from it isn't named "from <title>" on the shared list
core: true                       # its tasks start on To do: only an entry with tasks, never an extra's (below)
sources:                         # every page a claim in the body comes from
  - title: Publisher — Page title
    url: https://...
related: [deli-meats, listeria-foods]
lines:                           # optional: what to get, a line each on a list (src/lib/planner/lists/builtIn.ts), restating the body
  - id: get-bottles              # stable, unique across items, tasks and lines: marks point at it
    title: Bottles
    hint: "6 to 8, one for each feed in a day."   # optional (≤ 110): how many and which size, from the body
    maybe: true                  # optional: your call, or can wait; after the needed
    skip: true                   # optional, instead of maybe: sold for babies, not needed or not safe; its hint says why
    list: shopping               # one of LISTS: shopping, or bag (It's time's)
    section: feeding             # one of its list's sections
    when: { feeding: [formula, both] }   # optional, narrows the entry's
    task: buy-bottles            # optional, one of this entry's tasks; never on a private entry
appointment:                     # optional, at most 3: what to ask your midwife or doctor about your own case
  - Is soft cheese a risk with my results?   # first person, short (≤ 120), ends in ?; never on a card, term or private entry
checked: 2026-10-29              # only once a second agent confirmed every claim against the sources
---
```

## Body, by type

Plain Markdown, `##` headings as below, en-AU spelling, metric. "The pregnant
parent" (or "you"), not mother or woman. Every claim from a listed source, in
its own urgency wording: never softer, never stronger, never merged.

- `symptom`: `## What's usual`, then only the levels the sources give, most
  urgent first: `## Call 000 or go to emergency` (either or both, as the source says), `## Contact your hospital now`, `## See your
  doctor or midwife`, `## Mention it at your next visit`.
- `can-i`: `## Why`, then `## What to do` when there is anything to do (how to, alternatives, what if you
  already did).
- `guide`: a short opening paragraph, then `##` sections as the subject needs.
  Red flags under `## When to get help`.
- `decision`: `## The options`, `## Things to weigh`, `## When to decide`.
- `moment`, `payment`: what it is, when, what to do and by when; tasks in
  frontmatter if there are any (`tasks:`, each an `id`, `title` and
  optionally `opens`, `due`, `deadline`, `who`, `when` and `keeps`; see CLAUDE.md,
  Content). A task's `when` narrows the entry's, as a line's does: the
  health fund's tasks are `{ cover: yes }`, so they go once you've said
  you're going public. A job each of you does for yourself (notice to
an employer) is a task for each, `who: carrying` and `who: partner`, each
with its own answer (`when: { work.partner: [employee] }`); a deadline
counted from a date (`leaveStart`) then counts from that person's. `keeps` is what doing it keeps, and the task offers the way
  there: `letter` (a letter to the baby), `photo`, or a first
  (`{ first: told-family }`, from `src/lib/journal/firsts.ts`); kept, it's ticked.
- `card`: no headings; a paragraph or two.
- `term`: no headings; one or two short paragraphs.

## Core: what starts on To do

To do holds the tasks of the entries you track (docs/product/planner.md,
To do). An entry with `core: true` starts tracked; an extra's starts tracked
once the extra is on; any other waits until one of you tracks it, offered
on the To do page while its weeks are near. Either of you can stop tracking
any of them, or say one task is "not for us".

Core is the admin that costs you if it's missed and that nearly everyone it
fits has to do: a claim or registration (Parental Leave Pay, Family Tax
Benefit, Medicare, the birth), a hard date (notice to an employer, the
glucose test), the care everyone books (the booking-in, the morphology
scan), the vaccines recommended in every pregnancy, and the car seat and
the bag. Not core: what's a choice (antenatal classes, a hospital tour, a
first aid course, first-trimester screening), what only some need (your own
Medicare card, a cervical screening test that may not be due, the partner's
booster if it's been ten years), and anything about feeding. A task's own
`when` takes off what the answers already rule out, so "core" never has to
mean "everyone": booking the caesarean date is core, for those planning one.

A decision's `decide_by` is offered on To do at its week, as a choice is:
take the week from the source where it gives one. Where none does,
the week may be ours, and `## When to decide` says so and why.

## Lines: what to get

A line restates its entry and adds nothing new: the entry was checked
against its sources, the line wasn't. One per thing to get, on the shopping
(or the bag, for what's packed) and in the section it's used in.

Write it the way you'd tell a friend who asked what to buy. The `title` is
what you'd write on a note for the shop ("Car seat", "Cot mattress",
"Nappy rash cream"), not a spec with its qualifiers after commas. The
`hint` answers only a shopping question: how many, which kind or size,
whether you need it at all, or whether it can wait. How to use the thing
(when to take a bib off, how warm the bath is) stays in the entry, which
the line links to. Most lines need no hint. Where there is one, it's one or
two plain sentences, in the body's own numbers ("55 to 70 for the first
week"): where the source gives none, say "a few", never a count of ours.
No label-and-colon openings ("Your call: …", "Later: …"), no quoting who
said it ("Red Nose says…"), no hooks or superlatives ("the one thing…"), no
"X, but Y" as a habit, and no adjectives telling you how to feel ("cute",
"cosy"). One to skip says why in a few words: "Not safe.", "You don't need
one.", "Not until the baby starts solids." A list names what parents commonly buy, not
only what they need: a `maybe` is their call, and a `skip` is there so
they know of it and why to leave it ("Not safe: …" only where a source
says so). Ids are stable
slugs, unique across items, tasks and lines, and never renamed: the marks
point at them. A line names its entry's task only when that task is the
getting of it. No lines on a `private` entry: a line is shared.

## Questions for the appointment

`appointment:` holds what a reader would want their midwife or doctor to
tell them about *them*: a result, a dose, whether it applies, what to do
next. Most entries have none; the reader can always write their own
(`docs/product/planner.md`).

- **None on** a card, a term, a private entry, or entries on loss, money,
  paperwork, gear, celebrations or the partner's own health (the
  appointment is the carrying parent's).
- **0–3, in the reader's voice,** as they'd say it to the midwife: first
  person, plain, short, ending in `?`. "Can you check my iron?", not "What
  is ferritin?" (the Library answers that). "We" and "us" on a `who:
  together` entry, "I" and "me" elsewhere.
- **Stay inside the entry:** every question follows from what it says. No
  new medical claims, no advice.
- **Not what the entry already says** for everyone ("every 4 to 6 weeks").
- **Never about cost,** even on a decision: "Would you suggest NIPT for me,
  given my age?", never "Is it covered?".
- **Gently on hard news** (a high-chance result, a small baby): what comes
  next for you ("What are my options from here?"), never outcomes or odds.
- **Never the wrong channel:** where the entry says to act now (call, go
  in, tell your doctor immediately, anti-D within 72 hours), no question
  parks it for the next appointment.
- **Never for some readers only** ("If I'm RhD negative, …"): every reader
  sees the suggestions. Put it on the entry for those readers.
- **"What did my … show?" only on the entry about that result,** not on
  every entry that mentions the test.
- **On an `ask` verdict** the entry's own `ask:` is already offered: add
  others only if they're different.
- **The list is shared:** nothing whose wording tells the partner what she
  may not have said (drug use, a medicine she takes). Ask about the need
  ("What else can I try for nausea or sleep?"), not the disclosure. Mark
  the entry `discreet: true` where its title would tell what the question
  doesn't.
- **"The hospital I'm booked into",** not "this hospital": the appointment
  may be with a GP.
- **Have someone else review** each batch against its entry and these
  rules: the writer doesn't catch their own blind spots.


# Writing a day's read

Each week's note is its first day (+0). Every day after it, +1 to +6, brings
one read: `content/days/<week>/<day>.md`, `20/3.md` for 20+3, checked by
`src/content/days.ts` and `test/content/days.test.ts`. On This week the
note and the reads are one thing, the week day by day: the note the first
card, a read each day after, out so far, today's showing, one card at a time. A read is a way into the
Library from where you are now: a short piece about this stage, built from
entries that were already checked, ending in links to them.

**New every day.** Two parents read the day by day in order, every day, and
remember. Read the pregnancy as they do (the note, +1 to +6, the next note)
and every piece tells them something they haven't been told: not the same
fact in other words, not the same warning, not the same "why now", and not
what Home's "Nobody tells you" card has said. `test/content/repeats.test.ts`
reads it in that order and fails on a run of 8 words already read (but runs
naming who to call) and on an entry two reads open; it catches the copied
sentence, not the retold fact, so check that by reading what came before.
The week notes keep the same rule: each section says what's new this week,
a discomfort is named again only when something about it changes, and each
booking or job is named once in the notes, in its week (To do carries the
reminders). A note stays true to its own `source:`: cut freely, add only
from that page. The one repeat on purpose: a line on the baby's movements in
the notes for 28, 32, 36 and 40 to 42.

```yaml
---
title: What the scan is looking at   # a few words, sentence case; what it's about, not a teaser
read: [morphology-scan]              # 1–3 entry ids: the links under it
---
```

- **Only what its entries say.** Every claim in a read is in one of the
  entries in `read`, which were checked against their sources. A read adds
  framing ("this week", "the scan you're having"), never a fact. If it needs
  a fact no entry has, write and check the entry first.
- **Warnings whole or not at all.** Where a read touches something its entry
  gives a red flag for, carry the flag in the entry's own urgency and words
  (call 000 / contact your hospital now / see your doctor), every level of it
  that applies, or leave that subject out. Never softer, never stronger.
  A flag is told whole once, in the read whose subject it is (bleeding and
  pain early at 4, preterm labour at 24, when to call in labour at 37);
  other reads leave that subject out rather than tell it again.
- **About this week.** Why now: what's happening to the baby or the body
  around now, the scan or test due, what's about to start. Something that's
  true for any week goes in the week where it first matters or is most
  likely to be met. A read can come a week or two before its entry's window
  opens, when knowing ahead is the point (the first hour after the birth,
  read at 39).
- **Not the week's note again,** and not a task: To do already says what to
  book. A read can say what something is like; it doesn't tell you to do it.
- **Each entry once.** An entry opens one read across the pregnancy, in
  its most timely week (the test checks). A card a read opens is never a
  week's "Nobody tells you" (`headsUps` skips it), so a read may open one.
- **Never** a private entry, a hard topic (loss, mental health, special
  circumstances) or an extra's entry: reads come unasked. The test checks.
- **Read by both of you.** "You" is the pregnant parent, as in the entries;
  say "the partner" where it's theirs. Never "mum", "mother" or "woman".
- **Short.** 90 to 160 words, two or three paragraphs, no headings, no lists,
  no links in the body (the test refuses them). en-AU, metric.
- **Tailoring** works as in an entry's body (`{% if %}` on the answers), for
  a read that only fits some readers; prefer one that fits everyone.
- **Six a week where there are six worth saying.** Day order is free, but put
  what's soonest first (a scan early in the week, side sleeping late in 27).
