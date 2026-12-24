# Home

Open Expecting and you land on Home. It answers two questions: where are we in all this, and does anything need us today?

<img src="../screenshots/this-week.png" width="300" alt="Home at week 30: the baby's size, a drawing of the baby, a strip of all the weeks, and today's midwife appointment with six questions to ask.">

This is Sam's phone on a Friday at 30 weeks and 2 days. The top half is where they are: the baby is about the size of a pumpkin, with 68 days to go. The strip under the drawing is the whole pregnancy, a bar for each week, with this one standing taller.

The bottom half is what needs them. Today that's the midwife at 10:30. On another day it would be something else, and how Home chooses is the most useful thing to understand about it.

## How it picks one thing

A phone screen has room for one thing done properly. So Home works down a short list and stops at the first that applies:

1. Is there an appointment today?
2. Is something late, or is a deadline close?
3. Have you said how you are today?
4. What's the next thing to do?
5. Otherwise, here's today's read.

Sam has an appointment, so that's what she sees, with a line underneath saying what's next: Alex's overdue myGov account.

On a day with no appointment, the myGov task takes the top spot. Once that and the other late jobs are dealt with, Home asks Sam how she is. On a quiet Sunday with everything done, it simply offers her something to read. A day when nothing is wrong should feel like one.

Only one thing ever goes above this list. If Sam has recorded that the baby is moving less, or that she can't keep fluids down, Home puts the call to make at the very top. It isn't diagnosing anything. She told it something that its health sources say needs a phone call, so it won't let that scroll out of sight.

Below the one thing is a line about Alex, such as "Alex felt the baby move". Then To do, To keep and To read are folded away, with a count on each.

## On a desktop

A desktop has the room, so it shows both halves at once. The week is on the left. The larger share, on the right, goes to today, because that changes every day and the week changes once in seven.

![Home on a desktop. The week and the baby are on the left; today's appointment, the tasks to do now and what's coming up are on the right.](../screenshots/desktop.png)

**To do now** has only a handful of the sixty tasks in the [Planner](planner.md). A task earns its place by being due within the next two weeks, or by having slipped within the last four. Anything older waits in the Planner, so that Home never turns into a list of things you've failed to do. [The Planner's page](planner.md#next-week-that-task-will-be-gone-from-here) follows one task through that.

## Something to read, every day

Each week begins with a note, in three parts: the baby, your body, and a part written for the partner. After that comes one short read a day. Miss a few and they're a swipe back.

They're kept short because the Library is enormous, and nobody sits down to read a thousand entries. A paragraph over breakfast, with a way into the longer piece, is how most of it gets read. No fact is told twice across the forty-two weeks. As soon as you recognise one, you stop opening them.

Once a week there's also a **Nobody tells you** card, for the things friends mention only afterwards. You both get the same one, so you can talk about it.

Loss and mental health are never put in front of you here. Those entries are in the Library whenever you look for them, but nobody should meet one over breakfast without asking.

## The drawing of the baby

It shows roughly how a baby looks that week, and it grows as you step from one week to the next. It drifts and breathes a little, too.

It's worth being clear about what it isn't. It isn't your baby, and the small movements aren't information about yours. If your baby's movements change, call your birth suite, whatever the drawing is doing. For now it shows one baby, even if you're having twins.

## Questions it asks you

From time to time Home asks something, such as where you're planning to give birth. It asks when the answer starts to matter, which for that one is week 20, and one question at a time.

If you skip it, you won't be asked again for four weeks. If you answer, it changes what you see. Say you're planning a home birth, and the page for the night labour starts puts the midwife first and drops the drive to hospital.

It also offers you one [extra](extras.md) at a time, such as freezer meals, in the week it would be useful. Say no and it doesn't ask again.

## Looking at another week

Tap any week on the strip, or step with the arrows, and Home shows that week instead. You can read week 34 in week 8. A link brings you back to now.

## If something goes wrong with the pregnancy

All of this goes: the size, the countdown, the drawing, the tasks. In its place is someone to talk to, and next steps for when you want them. [Something has happened](quiet.md) shows what it looks like.

## If you're changing Home

The hard part of Home is leaving things out. Everything in Expecting could claim to matter this week, and each addition makes the page a bit longer for everyone, every day. The strip is no taller than a progress bar, and the reads show one card at a time, for that reason.

A useful test is to ask what your change looks like to someone who has fallen behind. If it could read as a telling-off, it belongs in the Planner. If it's about looking back, it belongs in the [Journal](journal.md).

The choice of one thing is `src/lib/home/oneThing.ts`, with its tests in `test/lib/home/`. The rest of the code is described in [The pillars, in code](../architecture/pillars.md#home).

### Not built yet

There's no view for the waiting room on the day of an appointment. There's also no discreet mode for the first weeks, when you may not want the word "baby" on a screen at work.
