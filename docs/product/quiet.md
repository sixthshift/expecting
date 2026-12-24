# Something has happened

If you're reading this because something has: we're so sorry. Go to **Settings**, then **Something has happened**. Choose what fits, then **Make Expecting quiet**. That's all you need to do. If you'd rather, search the Library for "we lost the baby", and you'll find the same switch.

The rest of this page can wait.

---

An app that goes on announcing your baby is the size of a lemon, after your baby has died, is cruel. Expecting was built from the start to be able to stop.

<img src="../screenshots/quiet.png" width="300" alt="Home when Expecting is quiet. It says Take the time you need, then lists people to talk to, with their phone numbers.">

This is Home once it's quiet. There's no week, no size and no countdown. There are people to call, and further down some next steps, for whenever you want them. They fit what happened and when, so someone who miscarried at 8 weeks isn't shown what follows a stillbirth.

## It asks as little as it can

There's one question: have you lost the baby, or had hard news? *Hard news* is for when the pregnancy continues but everything has changed, such as a worrying result or a baby in intensive care. You won't be asked for a date, a reason or a name.

It goes quiet on both your phones, whichever of you does it. A phone with no signal will change the next time it's online.

## What stays, and what goes

Everything that looks forward goes, and nothing is deleted.

The Planner puts your list aside. In its place it shows only what you'd already ticked, because some claims still apply and some bookings need cancelling, and it's awful to have to search for those. Your appointments and questions stay. After a loss there are often more of them, not fewer. So do your papers, and Emergency info.

In the Journal, your notes, letters and feelings stay where they are. The photos, the movements and the firsts are folded behind a single line, "What you kept before". You decide whether to open it. You can also add a photo from there, because some parents want to keep a scan or a picture of their baby, and there should be somewhere to put it.

The names, the shopping and the bag are put away. The "+" stops offering to record movements, or anything else that would hurt to see.

## Coming back

Expecting won't ask whether you're ready. It waits.

After hard news, **Bring the weeks back** in Settings returns everything as it was. If the news becomes a loss, you can say so in the same place.

After a loss there's only one way back, and it's labelled **This was set by mistake**. That may look stark. But there's no pregnancy to go back to, and a button that said "resume" would be a cruel thing to find.

## If you're changing Expecting

This page matters to every feature, not just this one. Before you build something, decide what it does here.

Three questions settle most cases. Does it look forward to the baby? Then it goes. Is it paperwork, or the parents' own words? Then it probably stays. Does it prompt them to do something? Then remove the prompt, even if the thing itself stays.

Don't handle it with an `if` in the middle of a page. The quiet version of a page is a separate page, chosen by its address before anything is drawn. That way, a cheerful line someone adds to the everyday Home next year can't turn up here because they forgot to check. `e2e/quiet.spec.ts` walks through every pillar while it's on. The code is described in [Outside the pillars](../architecture/pillars.md#outside-the-pillars).

### Not built yet

There's no way to move on to a new pregnancy. The due date and anniversaries pass without being marked, and there's no separate list of warning signs for after a loss. The guide in the Library covers when to get help with bleeding after a miscarriage.
