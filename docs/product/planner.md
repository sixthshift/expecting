# The Planner

What to do, what to get, and what to ask: the admin, run for you. The
overview (`/planner`), To do (`/planner/todo`), the shopping, everything
to get (`/planner/shopping`), the appointments (`/planner/appointments`), and the
questions, each for one of them (`/planner/questions`): five places, a phone's tabs under the Planner's
name and a desktop's rail, each its own address. This is where Expecting is directive: about bookings,
claims and purchases, never about her body.

How it's built is [`architecture.md`](../architecture.md), Planner. Tasks themselves (windows, whose, urgency) are in
[`intent.md`](../intent.md#to-do), and how they're written is
[`content/README.md`](../../content/README.md).

## Why you open it

1. **"What do we do next?"** There's always somewhere to start: one thing
   first, with when, whose and why.
2. **"What's coming?"** The admin ahead, without reading every week; and
   when you want the whole run of it, [across the weeks](#across-the-weeks).
3. **"What do we still need?"** In a baby shop, the supermarket, or
   writing down what to ask Mum to bring.
4. **"When's the next appointment?"** The day, the time, where, and what to
   bring, without digging through texts from the clinic.
5. **"What did we want to ask?"** In the waiting room, or straight after,
   writing down what they said.

## What it holds to

- **There's always somewhere to start.** Next up is one task, the top of
  To do now, with when, whose and why. A list of forty open tasks is where
  admin goes to die.
- **The same order everywhere.** Next up and Also now are To do now, in the
  order Home opens with: a deadline coming up or just missed, then
  what slipped in the last four weeks, then what's best done in the next
  two. A tick anywhere is a tick everywhere.
- **Nothing jumps.** A task ticked during a visit stays where it was,
  struck through, until the next visit, so a tick never moves the row you
  just touched. Next up is the exception: ticking it is how you get to the
  next one.
- **Ahead reads as a few goals, not a list.** What's still to come is
  grouped by the week it next asks something of you (when it opens, else
  its best-by, else its deadline) into stages ending at weeks people mark:
  before the first trimester ends, by halfway, before the third trimester,
  by 32 weeks, by full term, before the birth: the overview's run-up, and
  the chart's.
- **With no due date there's no now:** everything open, by its best-by
  week, To do as it was.
- **The overview** (`/planner`) is how the admin stands, a part each and
  no long lists; each leads to its own place, where the doing is. Home is
  this week across every pillar; the overview is the whole of the admin.
  - **To do:** how many are left, done and behind (To do's own words),
    Next up, three more of To do now, and how many more come in the next
    four weeks, week by week in To do.
  - **Appointments:** the next given room, how many questions wait for it
    (to the Questions), the two after it, and adding one.
  - **To get:** each list with what's left and got as a bar.
  - **The run-up:** each stage, how far off, how many are left and done
    as a bar, each to its place on the chart.

  A card each, two across on a desktop, one under
  another on a phone. It was Up next,
  appointments and tasks a week at a time; once To do went week by week
  that was To do's first weeks again, Home's coming up a third time, and
  the stages a fourth. A hub was chosen over making To do the front
  (`docs/mockups/planner-front.html`): the Planner's front says how things
  stand, To do is where you work through them.
- **Whose:** each phone knows who's holding it, so a task says "Yours" or
  "Sam's". Own tasks have no owner yet.

## To do

The tasks of the entries you track, plus your own (a title and the day it's due by), at
`/planner/todo`: one list, looked at one way at a time. The overview says
how it stands; To do is the list itself, and where you choose what's on it. A task that keeps something (a letter, a
photo, a first, a list of your people) offers the way to keep it, and
keeping it ticks the task.

- **Three views, one list** (`?view=`), as the Journal's story has: each
  answers a question you'd ask.
  - **When** (the default), *what do we do now?*: Behind (past its best-by
    week lately), then week by week (This week, Week 24, …), only the weeks
    with something in them. A task goes by its best-by week, or its
    deadline if sooner. Every task has a week, and the app runs on weeks,
    so a week needs no explaining; buckets (Now / Next few weeks / Later,
    then blocks of four weeks) were tried and dropped as invented. Behind
    stays apart, so a slip isn't in a past week you scroll past. On a phone
    weeks more than six off are folded. What slipped long ago is Missed
    earlier, folded, as it is everywhere.
  - **Topic**, *let's sort the money tonight*: Money & paperwork, Care &
    appointments, Getting ready, Telling & celebrating, After the birth,
    each saying how many are behind and done; your own tasks last.
  - **Tracking**, *what are we tracking?*: the entries on To do, a card
    each with its tasks and why it's there (on from the start, from an
    extra, or you added it), soonest first; then what you could add, and
    what you took off, folded, to put back. The one view for managing.
- **A phone draws each view as a list, a desktop as a board.** The width
  shows the groups side by side rather than one under another, each task a
  card. When is a column per group, Behind to Later left to right,
  nothing folded, scrolling sideways a column at a time when there are
  more than fit: the cut-off edge fades, and "N more" and "N before"
  above it move a column, since a mouse can't easily scroll sideways.
  Topic's groups are too many and too uneven to sit in a row, so they flow
  as a masonry board, about three across. Tracking is a column for each
  reason an entry is on (from the start, your extras, you added it) and
  one of what you could add, with what you took off at its foot. A grid of
  topic by time was tried and was too cramped.
- **Whose** (`?whose=`): everyone's, yours alone, or the other one's,
  across every view. A task for both of you is everyone's only, so yours
  says how many more are for both. It's as good as the content's `who`,
  most of which is still to write.
- **The same row everywhere:** the tick, when ("was week 20" in red,
  "deadline week 28" as a warning, "weeks 27–30" before it opens, "by week
  30"), whose, and the way into its entry, which on a desktop opens beside
  the page. The entry says why it's on To do and has "Not for us"; the row
  stays clean. Within a group, what's due first is first, and a tick
  doesn't move a row until the next visit.
- **What you could add is where it belongs:** in When at its time, in
  Topic at the end of its group, dashed, with Add. Nothing is offered
  late: an entry whose weeks have gone isn't.
- **Done and Not for us** close every view, folded, then a task of your
  own: its words and the day it's due by, picked like every date in the
  app (day first, weeks from Monday), starting on the last day of this
  week, from today to the end of week 42. The day is kept, not its week:
  the week is worked out from the due date when it's read, as today's is,
  so a booking on the 12th stays on the 12th if the due date moves. Its
  row says the day ("by Fri 12 Feb", "was due Fri 12 Feb" in red) rather
  than a week.

- **Your answers decide what you see; tracking decides what's on To do.**
  The answers take off what can't be yours (the health fund's tasks once
  you've said you're going public), but they can't know whether you want a
  hospital tour or are on your parents' Medicare card. So To do holds what
  you've chosen, and Expecting chooses the first of it for you.
- **The core starts tracked.** An entry marked core is the admin that costs
  you if it's missed: the claims and registrations, the hard dates, the care
  everyone books, the vaccines, the car seat and the bag. Expecting stays
  directive about these: they're on To do from the start, so nobody has to
  know to switch on Parental Leave Pay.
- **An extra tracks its part in one go.** Turning one on puts its entries'
  tasks on To do, as it always has; an extra brings more than tasks (the
  Drawer's tools), so it stays its own switch.
- **Any other entry is added when you say.** "Add to To do" on the entry,
  or Add where To do offers it. Its tasks join To do, each in its week.
- **Take off anything,** core or not, from its entry or its card in
  Tracking; ticks are kept, so putting it back brings it back as it was. A
  toast offers it back.
- **"Not for us" on one task** of an entry you track, when the rest of it
  is: off To do, folded under "Not for us" with who said so, and brought
  back from there or from its entry. It isn't a tick: you never did it, so
  it's never counted done, and never "set in motion" when something has
  happened.
- **Both of you, one To do.** Tracking and not for us are shared, like a
  tick, and say who did them.

## Across the weeks

To do drawn as a chart, at `/planner/weeks`, for when you want the whole
run of it at once: what overlaps, how long a window has left, what's
bunching up.

- **The same plan as To do, drawn another way.** The same groups in the
  same order: To do now, then a group per stage ahead, each ending at a
  week people mark, then what's earlier and done, folded. The stages' ends
  are dashed lines across the chart, so a stage of the run-up is visibly a slice of
  it.
- **A task a row,** not an entry a row: the Planner thinks in things to
  do. Each is a bar from the week it opens to the week it closes (its
  deadline, else where its entry's weeks end, never before its best-by
  week), with a notch at its best-by week; coloured open now, ahead, past
  its best-by week, or done. A row goes to its entry, for the why.
- **Reached from To do, not a tab of its own:** "Across the weeks" beside
  Ahead's heading opens it at the top, and each stage card's "On the chart"
  opens it at that stage (`?stage=37`), shaded. Each card carries a thin
  bar of the pregnancy with its stage's weeks tinted, so the card and the
  chart speak the same language.
- **For looking, not ticking.** Ticking is To do's, where nothing jumps.
- **Desktop:** the titles in a column beside the bars. **Phone:** the
  chart the width of the screen, each title over its bar, starting where
  the bar does (or ending where it does, late in the pregnancy).

## The shopping: what to get

The Library knows what you need (the car seat, the pram, a cot, nappies),
but as prose spread across entries. The shopping is where you see what's
still to get and tick it off together, over the months and in a shop.

- **The Planner's, not a pillar of its own.** Getting things is doing
  things, and the Planner already holds what to do and when.
- **One list, not a list of lists.** It's a long-term checklist of
  everything to have at home before the baby comes, for the baby and for
  her, from the furniture to the jumpsuits. It was once a page of lists
  (To have ready, Freezer meals, your own), which put a step and a choice
  of list in front of the one list people actually use, and asked you to
  organise categories nobody wanted to make. Its sections are how people
  shop for a baby: Furniture (the big things ordered weeks ahead and built),
  Sleep, The car, The pram (and the sling, the other way out the door),
  Feeding time, Changing time, Bath time, Health and care (the medicine
  cabinet, apart from the bath), Baby clothes, Play and settling, Around the
  home (the safety things), For her.
  - **Freezer meals** is a section, while that extra is on: the pantry and
    the kit to freeze them in. Your own lines in it are the meals.
  - **Sections of your own** ("The nursery", "The car") come after the
    built-in ones, for what a list of your own was for: name one, fill it,
    rename it, delete it with what's in it when it's done.
- **Named for what it is:** "Shopping", at `/planner/shopping`. Not
  everything on it is bought (borrowed, hired, given), but it's the word
  people use.
- **The lines come from the Library,** each restating its entry and
  linking back for the why (standards, second hand, how many). Tailored
  like everything else: a line shows only while its entry does, and the
  formula only unless you've said breastfeeding, the pump only unless you've said formula, and a cot for each baby with twins or more. Bottles are for everyone, saying they can wait if you're only breastfeeding: expressed milk goes in one too, and a list with no bottles on it reads as a list with a hole in it. The feeding
  question is only about what to get, and never steers the choice.
- **Shop words, the essentials first.** A line is what you'd write on a
  note for the shop ("Car seat", "Pram", "Nappy rash cream"), never a spec
  or a standard's number: the entry it links to has that. Lines and hints
  are written as a friend who's done it would say them, plainly; an earlier
  set read as machine-written (spec-sheet titles, "Your call: …" openings,
  quoting who said it), and `content/README.md` keeps the rule. In a section the essentials come
  first, in the order a line's `rank` gives; the nice-to-haves (a
  bassinet, a monitor, a sling) come after, uncounted until one of you
  marks them.
- **How many, and which size, and nothing else.** A hint answers only a
  shopping question: how many, which kind, whether you need it, whether it
  can wait. How to use the thing is the entry's. The big things (a pram, a
  cot) need only their name. The small ones are where a shop stops you: how many cot
  sheets, which size of nappy or jumpsuit for a baby nobody has met. So a
  line can carry a hint under its title, in its entry's own numbers ("55
  to 70 for the first week, in the smallest size", "A few in 0000
  (newborn) and a few in 000"), and says so when something can wait until
  the baby is here. Where the source gives no count it says "a few", not
  a number of ours. The hint goes once the line is got.
- **The whole shop, not only what you need.** A list of only the
  essentials leaves you guessing about everything else on the shelf: is a
  bottle warmer a thing we forgot, or a thing nobody needs? So the list
  names what parents commonly buy, within reason, in three kinds: needed,
  a maybe (your call, or can wait), and one you can skip, each saying
  why in its hint, the unsafe ones (cot bumpers, sleep positioners, amber
  necklaces) plainly. In a section they're all rows in one run, the needed
  first, then the maybes, then the ones to skip, drawn alike: the hint says
  why, and the call is yours. They were once folded away under "Maybe" and
  "You can skip these", which made the decision for you. A
  section has no count of its own (it read as wrong beside rows it didn't
  count); the list's heading says what's left. One you mark joins
  the needed at the next visit. One to skip isn't shown
  under Just what's left, and can still be ticked if you buy it anyway.
  Only the needed are counted ("9 to get"), plus any maybe or skip one of
  you has marked: a list of 120 lines that said "85 to get" would be the
  shop's list, not yours. Coverage is checked against what baby shops
  sell (Baby Bunting's, Baby Kingdom's and Chemist Warehouse's categories,
  December 2026), leaving out what's only for toddlers. Where no source
  speaks to a thing, its hint only says what it's for. Most of the why is
  one entry, The rest of the baby shop.
- **Your own lines** go in any section, for what Expecting couldn't know:
  "Add" at each section's foot, and a line of your own can be moved to
  another section. A built-in line can't be deleted, but it can be not
  needed: folded at the foot, and brought back.
- **More states than got and not got:** to get, arranged (ordered,
  promised, someone's lending it), got, and not needed (the bag says
  them its own way: set aside, packed). Once got, how (bought, borrowed,
  second hand, given, hired: a Kidsafe capsule, a TENS machine), and any
  line can hold a few words ("newborn size, 2 packs"). A tap moves a line
  to got and back; the rest is in a sheet. What's left counts to get and
  arranged.
- **No one's job.** A shopping list doesn't belong to one of you. What an
  owner would be for, not both buying the pram, is covered by arranged and
  by who set it: "Arranged · Sam".
- **A line and its task are ticked apart.** A task bundles more than the
  getting ("Buy and fit the car seat"), so getting the seat doesn't tick
  it. Only a line with a task shows a when ("by week 36 · in To do"); the
  rest stay quiet.
- **In a shop:** "Just what's left", and it saves with no signal.
- **No prices, brands, shops or links to buy.** It isn't a budget and it
  isn't a registry.
- **The hospital bag isn't here.** It's [It's time](its-time.md)'s, with
  its last things, at `/its-time/bag`, drawn the same way.

## Appointments

What's booked, kept where both of you can see it. One-off: an appointment
is what it is ("Midwife", "20-week scan"), its day, and its time, place and
notes if you have them. Added from the "+" or here; either of you can
change one or delete it (a delete can be undone).

- **The next one is given room,** with how soon once it's within a
  fortnight ("Tomorrow"), then the rest still ahead, earliest first. Those
  gone fold away under Been, latest first.
- **"The next appointment" is the earliest still ahead,** today's included
  until the day is over, so its questions are there in the waiting room.
  A question goes to it unless you choose another.
- **One gone by keeps what was asked there:** under Been, each appointment
  holds the questions asked at it with what you were told, and says how
  many weren't asked.
- **Deleted, its questions stay,** for no appointment, until each is moved
  to another; undoing the delete gives them back to it.
- **On its week.** Home shows the next one once it's within a
  fortnight, with the questions waiting; a peek at another week shows that
  week's; the map counts them. Its week is worked out from the due date, so
  a moved due date moves its week, never its day.
- **Add to calendar,** on each one still ahead: the phone's own calendar
  does the reminders, and fits it among the rest of the week. An iPhone
  shows the event with Add to Calendar; a computer downloads the file for
  its calendar app. Without a time it's all day; with one, an hour, as
  nothing says how long. Changed later, add it again: a calendar that
  knows it updates it, one that doesn't keeps both.
- **Nothing repeats, and Expecting doesn't remind.** No recurring
  appointments and no notifications: the calendar does those.
- **Kept while something has happened,** like the questions: there are
  often more appointments, not fewer.

## Questions for each appointment

The midwife has ten minutes, and the question you had on Tuesday is gone
by Thursday. Every question is for one appointment: the next, unless you
choose another still ahead ("Ask the sonographer at the 20-week scan").
Add it, mark it asked with what they said, ask it again.

- **Every question is for an appointment, so one is booked first.** With
  nothing booked, adding a question asks for the appointment first, and
  the question goes to it.
- **The list is by appointment:** the next one always, with what's to ask
  there; each later one that has a question; then what's left over.
- **Not asked stays where it was.** A question still open once its
  appointment has gone stays with it, under "Not asked at Midwife, Thu 30
  Oct", until you mark it asked after all or move it to another. Nothing
  moves on its own.
- **Move to another,** on any open question: to any appointment still
  ahead.
- **Asked, it's that appointment's record:** what you asked there and what
  you were told, under it in Been, and in Asked, by appointment, latest
  first. Marking one asked can be undone. **Ask again** keeps that record
  and adds the question afresh for an appointment still ahead.
- **The Library answers Expecting's questions; the list is for yours.** It
  holds what only your midwife or doctor can answer: your case, your
  results, your medication. A general question the Library answers doesn't
  belong on it, so the Planner never suggests anything.
- **Every Library entry can send one,** "Ask at my next appointment", in
  your own words, while you're reading it, for the next appointment or
  another you choose: you read about low iron and wonder whether yours
  is. Some entries suggest a question or two where your own case matters
  ("Can you check my iron on my next bloods?"), and an entry that says
  "ask first" offers its own question. One tap on a question in an
  entry's words, or the Journal's, sends it to the next appointment. Never
  on a private entry: a saved question would be a trace.
- **It remembers where it came from and whose it is:** "from *Anaemia and
  low iron* · Sam's", linking back. The entry shows which appointment it
  waits for, and once asked, where and what you were told: "You asked at
  Midwife, Mon 3 Nov: ferritin 18, start tablets."
- **Discreet entries** (mental health, drugs, smoking) don't name
  themselves on the shared list: "from *Antidepressants*" would tell the
  partner what the question's wording was careful not to.
- **The same question can't go on twice,** even from two entries.

How the suggested questions are written is in
[`content/README.md`](../../content/README.md), Questions for the
appointment.

## While something has happened

To do is put aside, not deleted, and the lists are put away. The Planner
lists instead what was already set in motion (the ticked tasks): claims
that may still apply, and bookings you might cancel. The appointments and
the questions stay: there are often more appointments, not fewer.
Everything comes back as it was.

## Not doing

- **Prices, brands, shops, a budget or a registry.**
- **Quantities and sizes as fields:** a few words cover them.
- **Suggesting questions in the Planner,** or general ones anywhere.
- **Questions about cost** ("Is it covered?"): the appointment is about
  her care, and the Library answers money.

## Not yet

- **More to an appointment:** the
  Journal's summary since the last one ("sickness on 5 days, easing"), a
  waiting-room mode on the day (your questions, then a few cards while you
  wait), and repeating ones.
- **Decisions you've made:** who decides, what you chose and why. Today a
  decision is a Library entry whose decide-by becomes a task.
- **Own tasks with a window or an owner,** and most built-in tasks'
  windows, which is content work.
- **More of a task's own `when`:** the employer's tasks (notice, confirming
  dates, its paid leave) only for whoever works for one. A `when` can only
  name one of you, and these are for either, so for now a self-employed
  couple says "Not for us".
- **A gift registry** for the baby shower, with Your people.
- **Lists after the birth,** with the weeks after the birth.
- **Asking about a highlighted sentence,** or "The Library has this" as you
  type a question.
- **Two of everything for twins:** a few words cover it for now.

## Open

- Whether Home should offer an entry worth tracking in its week, as it
  offers an extra, or leave that to To do.
- An ask-first entry's own question is offered even when it's general
  ("How do I know if a medicine is safe?").
