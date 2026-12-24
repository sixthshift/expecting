# Why Expecting exists

A couple in Australia find out they're having a baby. Within a few weeks they're expected to know whether to go public or private, that some screening has to happen before 14 weeks, that childcare can book out months ahead, and that one of them should probably stop eating brie. Nobody hands them a list. They piece it together from friends, a government website, a pamphlet from the GP and three apps.

The apps don't help as much as they should. The good ones are written for the United States, or make their money from your data, or both. And they talk to one person. The other parent gets an article called "How to support her".

Expecting was built for one couple in that position. It's public so that others can run their own. It isn't a business, and there's no hosted version.

## Two halves

**One half runs the admin.** It says "claim Parental Leave Pay this week", not "here's an article about Parental Leave Pay". The article is one tap behind, for anyone who wants it.

That sets a high bar. If a reading app is missing an article, you've lost an article. If you've handed your deadlines to something and it misses one, you've lost money or a place, and you had stopped checking for yourself. So a date only goes in when a source gives it, and the list has to be complete enough to lean on.

**The other half is company.** A tool answers when you ask. Something that keeps you company knows it's week 30, remembers that last week was rough, mentions the thing nobody told you just before you need it, and knows when to be quiet.

Neither half works well alone. Admin without the company is a to-do list with a baby at the end. Company without the admin is one more app telling you your baby is a pumpkin.

## Both of you

Everything is shared, by default and on purpose. If Sam books the scan, Alex sees it. Nobody has to be the one who carries it all in their head and hands out jobs.

They still log in as themselves, because a few things need to belong to somebody. Expecting can say whose task something is. It can ask *each* of them how they are. And it can keep Sam's private words about a bad day away from Alex's phone, which would mean nothing if they shared a login.

One person alone is a complete setup. Nothing nags about a missing partner.

## Two different moments

People open a pregnancy app in very different states. Sometimes it's a quick question in a deli queue, or a symptom at 2 am. Sometimes it's both of them at the kitchen table, sorting out leave.

So the phone is for reacting: big targets, one thing at a time, and it works with no signal. The desktop is for planning together, with things side by side. They're [designed separately](architecture/layout.md), because one page stretched to do both would do neither well.

## Why it isn't just a list of weeks

Most pregnancy apps are a timeline. You get week 12, then week 13. It suits "what's happening now", and hardly anything else.

"Can I fly?" isn't about a week. Neither is "is this normal?", or "where's that scan report?", or "what are we calling him?" Force those into weeks and you end up scrolling through October to find out about cheese.

So Expecting is divided by what you came to do. Think of what you'd keep on paper. There's a book you look things up in, a planner for what's ahead, a journal for what's behind, and a drawer of useful things you share. Home brings today's part of each to the front. The weeks run through all of them, so a task turns up in the week it's due and a note stays on its day. But nothing lives only on the weeks. [What each part does](product/README.md) goes through them.

## What it won't do

These rules hold everywhere. If you're thinking about a new feature, start here.

### It won't tell her what to do about her body

It's blunt about paperwork. "Do this by week 30." About her body it explains what usually happens, and sends her to her midwife or doctor.

The line can look odd. Booking a glucose test is admin, so it tells you to. What the result means is medical, so it doesn't say. It won't read a result, or score a mood, or call anything "normal".

### It won't reassure where it should send you to a phone

People often ask for a kick counter. It seems obviously useful. But Australian guidance is to know your own baby's pattern rather than to count, and a counter has a hidden danger. On the one day something is wrong, a tally that looks fine could persuade someone not to ring.

So there isn't one. A change in movements is always a phone call and never a chart. That's the test for anything medical: not "is this helpful on an ordinary day?" but "what does it do on the worst one?"

### It won't keep cheering after a loss

Some pregnancies end. An app that goes on comparing your baby to fruit after that is cruel. Expecting can [go quiet](product/quiet.md) for both of you, and it was designed to from the beginning. Every part has to say what it does then, before it's built.

### It won't make you feel behind

The Journal shows what you've kept and never what you haven't. There are no streaks, no scores and no "don't forget!". The names game doesn't say how many are left.

The admin is the exception, because there being honest is kinder. If a deadline is close, it says so. Even then, what slipped long ago is [moved out of the way](product/planner.md#next-week-that-task-will-be-gone-from-here).

### It won't send your pregnancy anywhere

Nothing goes out: no analytics, no messages to your friends, no link for the grandparents. Friends can't log in, so when something needs to reach them, you send it yourself from your phone.

The one door is [Claude](product/mcp.md), and each of you decides whether to open it.

## Why it asks so many questions

Every couple's list is different. A caesarean has different deadlines from a birth centre. A self-employed parent has no employer to give notice to.

So Expecting asks, but each question has to earn its place by changing something you'll see. Some come during setup. Others wait until the answer exists, since there's no point asking your blood type in week 5.

Not answering never hides anything. It would rather show you a task you don't need than quietly drop one you did. [Content and tailoring](architecture/content.md) follows one entry through this.

## To do

A few ideas about tasks are used all through the app.

A task has a *window*, not just a date. It opens at some point, since you can't lodge a claim before it opens. It's best done by some week, which allows for how long things take to book. And it may have a deadline, where missing it really costs you. Keeping those three apart is how it can tell you calmly about one thing and firmly about another.

A task also belongs to the entry that explains it. "Book the RSV vaccine" lives on the RSV vaccine, so the reason is never more than a tap away.

And it's somebody's: hers, the partner's, or both. [The Planner](product/planner.md) shows how these work in practice.

## Decisions

Much of the stress of a pregnancy isn't tasks at all. It's choices, some with deadlines that creep up on you. Private cover can have a 12-month wait. Midwifery group practices fill up in the first trimester.

Today a decision is a Library entry with a week to decide by, and that week becomes a task. What's missing is the other half: what you chose, who decided, and why. That would be worth having, because "why did we pick this hospital?" outlives the choice.

## The birth is the border

Expecting stops at the birth and the hospital stay. After that comes **Raising**, a separate app with its own database and its own library. You move across when the baby comes, and Expecting can be switched off.

Two apps about one baby could easily end up saying the same things twice, and then disagreeing. So each topic has one owner, decided on 19 December 2026:

| Expecting | Raising |
|---|---|
| Everything up to the birth and the hospital stay | Living with the baby: feeds, sleep, crying, nappies |
| Choices made in pregnancy about afterwards, such as the feeding plan, the car seat, where the baby sleeps, and leave | Her recovery from the first weeks on, and jaundice at home |
| Claims made before the birth | The admin after the birth |

Expecting's "After the birth" shelf covers the first days and no further. If you're about to write an entry on settling a six-week-old, it belongs in Raising. To read ahead, the plan is for the two to link to each other instead of keeping copies. Those links are still being designed.

## Australian, all the way down

This isn't an app with a country setting. Medicare, Paid Parental Leave, the vaccination schedule and registering a birth with the state shape what's in it. Claims come from Australian sources first. Exact weeks and amounts are checked against the source when written, never remembered, and looked at again when they change.

If you're somewhere else, the dates will be wrong. It's better to know that before you install it.

## Later

Three larger pieces have been thought through but not built.

**Getting ready.** Some things are best done before a pregnancy, such as health cover with a 12-month wait. That needs a stretch of time with no weeks in it, which the app has no idea of today. There's a rule [against adding it halfway](architecture/code.md#one-app-the-pregnancy).

**Named stretches.** People say "the home stretch", not "the third trimester". The names would be worked out from the week, so they'd be easy to change.

**Your own entries.** A friend's tip or something the midwife said could sit beside the built-in entries with a small mark. Yours would be kept separately, so an update could never overwrite it. Along with that would come contacts, a waiting-room view, and other symptoms.

One thing was considered and dropped. A pool where friends guess the birth date needs friends to log in, and Expecting doesn't record a birth to score it by.

## Open questions

**Should it ever remind you?** Today you see what's due when you open it. Something that runs your admin but waits to be opened is only doing half the job. But a notification has to reach a phone from a computer in your hallway, and it has to be worth the interruption.

**How much should be written twice?** The partner has a part in each week's note. It isn't clear whether that's enough, or whether some weeks need two versions.

**Is the list of admin complete, and who keeps it that way?** Entitlements change every financial year.

**Do health papers need a stronger lock than a login?**

---

This page is about what Expecting *should* do. For what it *does* do, believe the code. If the two disagree about the first, that's a conversation to have, not a bug to fix quietly.
