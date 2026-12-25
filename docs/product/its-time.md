# It's time

Imagine it's 2:40 in the morning, some weeks from now. Sam has woken Alex because her waters may have broken. Neither of them has slept much. Everything they've learned over nine months is spread across a dozen Library entries, a phone number they saved somewhere, and a bag that's mostly packed.

It's time is one page for that night. It says who to ring, what they'll ask, what to grab and how to get there, and it already knows most of the answers.

**It won't tell you whether this is labour.** Only your birth suite can do that. If you're worried, ring them, whatever this page says.

## Do this first: a practice run

At 36 weeks a labelled button appears beside the call button (at 32 if you're having twins or more). Sit down with it together, on an ordinary evening.

<img src="../screenshots/its-time-before.png" width="300" alt="It's time before anything has started. It shows the birth suite's number and 000, two buttons to say the waters broke or contractions started, and what's still missing: the bag packed and the car seat fitted.">

Under **Ready for the night** is whatever you haven't sorted out. For Sam and Alex it's the bag and the car seat. For you it might be the after-hours entrance, or who's minding the dog. Each line takes you to the place to fix it.

Everywhere else, Expecting avoids pointing out what you haven't done. Here it does it on purpose. You can do something about a missing phone number on a Tuesday evening. At 2:40 am you can't.

It also suggests ringing the birth suite's number once to check that it works, and asking what they'll want to know. Do that.

**Check it works with no signal as well.** It only does if Expecting is [installed over HTTPS](../getting-started/phone.md). Hospital car parks are where you'll find out otherwise.

## On the night

Alex picks up his phone and taps **Contractions started**.

<img src="../screenshots/its-time-night.png" width="300" alt="It's time once contractions have started, on Alex's phone. It says You ring, you drive, you time, then the calls, then the signs that mean call now.">

The page is talking to him now: *you ring, you drive, you time*. On Sam's phone it wouldn't say that, because she has other things to do. The calls are at the top. Under them are the signs that mean don't wait. This picture was taken at 30 weeks, so there's also a warning you won't see near your due date: this early, you ring and go in.

Further down is one big button for contractions. Tap when one starts and again when it ends. If Alex has to drive, Sam can carry on tapping on her own phone, because it's the same night on both.

When Alex rings, the midwife will ask a string of questions. They're listed with the answers filled in: how many weeks, first baby or not, when the waters broke and what colour they were. One is left blank deliberately. "Is the baby moving?" just says to ask her. Expecting has weeks of movements in the [Journal](journal.md), but none of them says anything about right now.

Then come the last things for the bag, the car seat, the way in after hours, and what to do if the baby arrives before you do.

### Why doesn't it say when to leave?

People expect the timer to announce that it's time to go. It gives you the numbers instead: how far apart, how long, how many in ten minutes. What your own hospital told you to do is right underneath.

There isn't one rule for everyone. It depends on the hospital, the distance, whether it's a first baby, and things only your midwife knows. There's also a quieter danger. If the page sometimes said *go*, then on every other night its silence would seem to say *stay*. Someone might wait because an app hadn't told them to leave.

### If a phone runs out of battery or signal

Carry on with the other one. Each phone keeps what was tapped on it and sends it when it can, and the times come out right even if they arrive late. While a phone is offline, though, the other won't show what was tapped on it.

### When it's over

Tap **We're there**, or **False alarm, we're home**. It asks twice, so a stray thumb can't end the night. False alarms are common, and nothing about one is treated as a mistake.

A real start becomes a single line in the Journal: when the waters broke, when you left, when you arrived. Nothing about the birth itself is kept, because that's [where Expecting's part ends](../intent.md#the-birth-is-the-border).

## The bag

The hospital bag has its own list here, at `/its-time/bag`, rather than being mixed in with the shopping. Pack most of it early. The last things, such as phone chargers and pillows, can't go in until the night, so they wait on It's time itself.

## Before 36 weeks, or at home

If something starts early, open [Emergency info](emergency.md) and choose **Labour started early?** You can do that at any week.

If you're planning a home birth, tell Expecting. The midwife's number comes first, the drive disappears, and the hospital becomes the back-up plan.

It also asks, at 36 weeks, whether you've been told the baby is head down. It isn't idle curiosity. If the waters break and the baby isn't head-first, the cord can slip out ahead of the baby, and the page then puts 000 at the top.

## If you're changing It's time

Picture someone reading your change at arm's length, crying, in a moving car. If it needs reading twice, it belongs in the Library, with a link.

It may repeat a plain "call now" from a source. It must never reach a conclusion of its own from the timings.

And saves here really do arrive late and out of order, from two phones. `test/server/saves.test.ts` checks that they still add up to the same night. How it's built is in [Outside the pillars](../architecture/pillars.md#outside-the-pillars).
