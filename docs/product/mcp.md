# Claude

Expecting knows about your pregnancy, and nothing about the rest of your life. It doesn't see your email, your work calendar or the form the hospital just sent. Claude can see those, if you let it. Connect the two, and the gap between them closes.

The clinic emails Sam a date for her next scan. She forwards it to Claude and says, "add this to Expecting". It goes in with the time, the place and the note about drinking water. Later she asks, "We're away in week 34. What clashes?" Claude reads the tasks, works out which dates week 34 covers, and tells her.

Those are jobs you'd otherwise do by hand, with two apps open. That's the test for using Claude here: if a tap in the app would do, just tap.

To set it up, follow [Connect Claude](../guides/connect-claude.md).

## What people use it for

- **Turning paperwork into something done.** "Services Australia sent me this. What is it?" "Draft the leave letter to my manager."
- **Getting ready for an appointment.** "What have we kept since the last one, and what did we want to ask?"
- **Writing down the answers afterwards.** "She said the iron's fine" marks that question as asked, with the answer beside it.
- **Writing something nice.** "Write him a letter from this month's notes."

It can read almost everything in Expecting, and add most of what the ["+"](capture.md) adds. It can tick tasks, move questions, change appointments and mark things off the shopping.

It can't add photos or papers, see your photos (only their captions), play the Drawer's games, time contractions, or change your answers and settings. For those you want to see what you're changing.

## It's yours, not the household's

A connection belongs to whoever allowed it. If Sam connects Claude, what it writes down says "Sam". It can read the private words Sam added to her own feelings, but it can't read Alex's, any more than her phone can. Alex would connect his own.

One thing may surprise you. Claude can remove a note that Alex wrote, just as Sam can in the app, because the Journal is shared. It's told to do that only when asked, and it says what it removed, so you can put it back. It can't delete photos or papers, which you couldn't type again.

## What you're agreeing to

When Claude reads something, that text goes to Anthropic as part of your conversation. Normally nothing in Expecting leaves your house, so this is a real change, and each of you decides it for yourself.

It also reaches your papers. The app never reads those, but Claude can if you ask it to, because making sense of a report at 11 pm is hard. It's told to describe what's there and never to call a result normal or abnormal.

Entries about family violence aren't available to Claude at all. A conversation is one more place that someone else might look.

## Is it safe to ask about symptoms?

It's told to do what the app does: find the entry for the symptom, and tell you who that entry says to call. It's also told never to advise you about your body. But those are instructions to an AI, and an AI can get things wrong in a way that a printed page can't. If you're worried, skip Claude and ring your birth suite.

## If you're changing what Claude can do

Each tool should be something the app can't do as well. Adding every button as a tool would give Claude more ways to be wrong and you nothing new.

When a tool changes something, it must call the same operation the app calls, in `src/server/ops/`. The app won't let you attach a question to an appointment that's already been. Claude mustn't be able to either, and sharing the code is how that stays true.

How the connection works is in [Claude, in the architecture](../architecture/claude.md).
