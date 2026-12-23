# Home

Home: where you are, and what matters now. Opening the app asks "where are
we now, and what matters?", not "where are we in all of it" (that's
[the whole pregnancy](timeline.md), a tap away), so the landing page is the
week.

How it's built is [`architecture.md`](../architecture.md), Home.

## Why you open it

- **The weekly ritual:** the baby, my body, this week, often read together.
- **"What do we need to do?"** The few things to do now, each with why.
- **Because something's due:** a question Expecting needs answered, an
  extra in its week, a check-in.

It's the dashboard over every pillar, but only for what's now: from the
Planner what's due (the next appointment and its questions, to do now, what's
coming), from the Journal what's worth keeping now and anything kept that
needs acting on, from the Library what's worth reading this week. Looking
back (the story, the collections, the book) stays in the Journal. That's why
it's called Home, not This week (until 2026-11): it's what every pillar has for
now, of which the week is one part. Its heading is still the week ("This week ·
Week 30"), so a peek at another week says which.

- **A call to make, first:** a movement kept as slower, weaker or stopped in
  the last two days, or can't keep fluids down today, above everything, as
  on the Journal (`Calls`). It's what was kept, said back; never a judgement.
- **Keeping, asked, not offered:** the Journal's part is prompted keeping,
  never a row of keep buttons (the "+" is that, on every page): how you are
  today, the firsts that usually come now ("Has it happened yet?"), the
  places made ready (a scan's picture, this week's bump photo), the week's
  question. Each goes once it's kept or put off, wherever it was kept from.

## What it holds to

- **It stays about the week.** The handy things have the Drawer rather
  than crowding it, and the whole pregnancy is a page off it, not a tab.
- **Where you are, first:** the week, the baby's size, how far along, and
  where that is in the whole pregnancy. The size is one line, the fruit or
  vegetable it's like and any figures ("A papaya · 37.6 cm, 1.2 kg", or
  "The size of a blueberry" before there are figures), kept on every week, even one with none, so stepping week to week
  moves nothing under it; the week's note has it in full. At the
  header's right, a flat drawing of that fruit or vegetable, a little
  whimsy in its own colours (`src/pillars/home/model/sizeIcons.ts`, one
  for every `like`): opposite the week on a desktop, and on a phone, where
  that corner is the call, Emergency info and Settings, under them at the
  size line's end. Its place is kept on a week without one.
- **The baby, drawn,** under the size: an ink drawing of about how a baby
  is that week, warm but simple, drifting and breathing, in a womb of the
  theme's colour. A week to the next it grows into it, and a jump plays every
  week between, on or back, so the change is what you see. A swipe across it
  is the week after or before. What's drawn follows what we say: the tail in
  week 6 and gone by 10, eyes shut from 9 and open in 25, the vernix, the
  wrinkles, head down from 32 (`scripts/baby/pose.js` has each with the note or
  entry it's from). It's never a picture of *your* baby, and doesn't pretend to
  be: its small movements aren't movements to go by. The first five weeks,
  before there's a body, are drawn flat. It holds still for reduced motion,
  goes straight to a week, and where it can't be drawn it isn't there. It
  isn't in the quiet world.
- **To do now is short and ordered by urgency, not by week:** a deadline
  within two weeks or just missed, then what slipped in the last four
  weeks, then what's best done in the next two. Older slips are left to the
  Planner, so home never becomes a list of failures. It's the same list
  the Planner leads with, and a tick is a tick everywhere. Only what you
  track is on it. A row is To do's: its tick, when and whose, and the way
  into its entry, where it's said not for us; the rest is in To do.
- **Asked, one thing at a time, when it's due.** Whoever is holding the
  phone is asked how they are today ([journal.md](journal.md#how-youre-feeling));
  what Expecting needs to know is asked in the week it starts to matter,
  as close as possible to the task it changes, and again four weeks after
  a "not sure" or "not now"; one undecided [extra](extras.md) is offered
  in its week, once.
- **The week's note is read as you,** tailored by your answers: its own,
  or the latest before it.

## What's on it

- **The week, in the whole pregnancy:** under the heading, a strip of the
  42 weeks (the weeks behind tinted, this one solid, a dot under each week
  ahead with something best done by then, the landmarks above and the
  trimesters below), the days to go, and "The whole pregnancy", the timeline.
  A week on the strip goes to that week, as the steps do. It's no taller
  than a progress bar, so home is no heavier for it.
- **The week, day by day:** one thing, not two. The week's note (The
  baby, Your body, For the partner) is its first day, +0, and each day
  after it (+1 to +6) brings a read, out one a day: at 19+4 there are five
  cards, the note and four reads. One card at a time, today's showing, the
  days missed a swipe back, as tall as the card showing, so the page is no
  taller for them. A peek at another week opens on its note and reads
  forward. Each read is a way into the Library from where you are, built
  from entries already checked and ending in links to them, because the
  Library knows far more about each stage than the note has room for, and
  most of it has windows too wide (weeks 1 to 42) to ever be brought up on
  a week. A week gone shows all seven; a week to come, its note. Never a
  private entry, a hard topic or an extra's. Read in order, every piece
  is new: it's read every day, and what you've read before loses you fast,
  so no fact, warning or subject is told twice across the 42 weeks (a test
  holds the copied sentence out). How one is written is
  `content/README.md`, Writing a day's read.
- **One heads-up a week:** a "nobody tells you" card, under the note.
  Walking the weeks in order, each takes the card covering it that started
  nearest and hasn't been taken, so both phones see the same card all week
  and none repeats. Never a card a day read opens: you'd read it twice.
- **Worth knowing:** what starts this week and belongs to it, meaning it
  asks something of you or its window is twelve weeks or less (longer
  windows are any time, so they stay in the Library). High stakes first,
  then what asks something of you; five, then "Show all". Never a card, a
  hard topic (loss, mental health, special circumstances) or a private
  entry: those wait to be looked for.
- **Coming up:** the next eight weeks after To do now's two, by week.
- **This week's question,** while A question a week is on
  ([drawer.md](drawer.md#a-question-a-week)).
- **The next appointment,** once it's within a fortnight: what, when
  ("Tomorrow · Fri 6 Nov, 10:30 am"), where, and how many questions are
  waiting for it, the way to them. Further off it stays in the Planner, and
  without one close, just **the questions waiting** for the next
  appointment (or, with none booked, for one to be).
- **A peek at another week** (a step back or ahead): its days, heads-up,
  what's worth knowing and what's best done then, that week's appointments,
  and that week's notes and movements, with a way back to this week.

On a desktop it's The week on the left and Now on the right, Now the larger share,
since it changes every day and the week once a week. Each pillar's share
is a card of its own, named for where it comes from, as the Planner's
overview is: To do, from the Planner (the next appointment, to do now,
what Expecting needs to know, what's coming), and To keep, for the Journal
(how you are, has it happened yet, the places ready, the week's question);
on a wide screen the two sit side by side. The week has where you are (the
whole pregnancy in a line), then To read, from the Library, a card too: the day by day as tabs, each shown whole, the heads-up, what's
worth knowing by title. The page grows to 1760px; the reading never gets
wider lines.

On a phone it's a dashboard: too small for everything at once, so one thing
big, the rest at a glance, and every part a tap away. Where you are, with
the steps to another week, a call to make above all, then
**the one thing**: what matters most now, shown whole with what to do about
it. It's an appointment today, then something late, then how you are (until
you've said), then the next thing to do, then the day's read, in that order
(`src/lib/home/oneThing.ts`); under it, what's then. Once it shows something
it keeps it while you're at it; a task ticked gives way to the next. Under
it **the other of you** in a line, what they've kept since yesterday ("Cindy
felt the baby move and felt good"), to the Journal: the one place a phone
shows it's shared, never a count between you
(`src/lib/home/otherNews.ts`). What Expecting needs to ask, and an extra on
offer, stay in sight. Then To do, To keep and To read as numbers, each
opening its **fold** below; the folds (To do, To keep, To read, today's
read, Coming up) are a line each saying what's in them, opened in place, and
the phone remembers which are open.

## While something has happened

Home is support, not a week: the guide's opening lines, its parts for
what happened (someone to talk to, and after a loss your body and how you
might feel), then the next steps when you're ready, only those that fit
the week it happened, so a miscarriage at 8 weeks isn't offered stillbirth.
No week, size, countdown, tasks, questions to answer, check-in or extras on
offer, and no peeking at another week.

## Not yet

- **More than one baby.** Twins see one, drawn.
- **The appointment waiting room** ([planner.md](planner.md#not-yet)).
- **The discreet first weeks,** before you've told anyone.
