# The Drawer

Every kitchen has a drawer with the scissors, the takeaway menus and the spare key. This is Expecting's. It holds the things the two of you use together: a game for choosing names, a way to divide up the newborn jobs, a list of the people in your life, and pregnancy bingo.

Each arrives with an [extra](extras.md), so your Drawer only has what you've turned on.

## Two phones, one answer

Most of these work the same way, and the way is the point. **You each answer on your own phone, and neither of you sees the other's answer until you've both given one.**

Here's what that does. Sam and Alex have been through *Who does what*, which lists the jobs nobody discusses until three in the morning.

<img src="../screenshots/who-does-what.png" width="300" alt="Who does what, on Sam's phone. Four jobs to talk about come first, such as bath time, where Sam said together and Alex said Alex. Fourteen more are settled.">

On most of them they'd said the same thing without knowing it. On four they hadn't. Sam thought they'd do bath time together, while Alex had assumed it would be his. That's not an argument. It's a nice conversation, and far better to have now than over a crying baby.

If Alex could have seen Sam's answers first, he'd probably have matched them. Then all eighteen would say they agreed, and they'd have found out in March.

The four they differ on are at the top, because those are the useful ones. Expecting doesn't suggest who should do what.

## Choosing a name

Naming a baby can go wrong in a particular way. One of you says a name you love, the other makes a face, and now it's a *thing*.

So it's a game instead. You each swipe through names, liking or passing. When you both like one, it goes on the shortlist. If Sam likes Harvey and Alex passes, nothing happens. Nobody is told. Sam never learns that Alex made the face.

If you really love a name, you get one **superlike** a day. That puts it on the shortlist whatever the other thinks, with a star that doesn't say whose. One a day is enough to say "please, consider it" and not enough to take over.

You can add names of your own, and the other person is dealt those first. The rest come from the birth registers of several countries, so you'll meet real names you wouldn't have thought to type. Sam and Alex have said they're having a boy, so that's what they're dealt. If you don't know, you'll see both.

It never tells you how many are left. It's for waiting rooms and ad breaks, and nobody wants to feel behind on it.

## Your people

When the baby comes, a lot of people will want to know, visit and help, all in the same week, when you're least able to organise anyone. This is one list of them, filled in while you still have the energy.

Different extras each add a question about the same people. Who should hear first? Who's welcome at the hospital, and who should wait a few weeks? Who offered to cook, and on which night? Who gave you the blanket, and have you thanked them?

You can write the announcement now too, with gaps for the name and the time.

Expecting won't send any of it. On the day you open your phone's own share sheet and choose who gets it, a round at a time. No one gets a message from an app, and nothing goes out because someone brushed a button.

## Bingo, and a question a week

*Pregnancy bingo* gives you a card each, full of the things people can't help saying. "Is it twins?" "Sleep while you can!" Someone at the hardware shop touches the bump, and at least you get a square out of it. You can both see both cards, because it's a race. No square is ever about her body.

*A question a week* appears on [Home](home.md), such as what you're quietly nervous about. It uses the same rule: both answers, or neither. If you've answered and Alex hasn't, it says it's waiting for him. It doesn't say he's late. His answer might be sitting on a phone with no signal.

## Can it keep a secret?

Not really, and it's best not to ask it to. Hiding answers keeps the game fair. It isn't a safe place for a surprise. Anyone holding your unlocked phone sees what you see.

It also only works if you each have your own login. If you share one phone, log out before you hand it over.

## If something goes wrong with the pregnancy

The whole Drawer is put away, and nothing in it is deleted.

## If you're changing the Drawer

A tool belongs here if the two of you would *do* it together and come back to it. Something you'd only read is a Library entry.

If it hides an answer until both are in, do that on the server. It's tempting to send both answers and just not draw one, and it looks identical on screen. But the hidden answer is then on the other person's phone. `JobsRepo.view` shows how it's done.

And if the idea needs friends to log in, it won't work here. There are only ever two accounts.

[The Drawer's README](../../src/pillars/drawer/README.md) has the steps for adding a tool. In the code, your people are called `circle`. How the names were chosen is in [The names deck](../architecture/content.md#the-names-deck).

### Not built yet

Names you both passed on never come round again. Nothing yet checks a shortlisted name against your surname or its initials. You have to type people in, since only Chrome on Android lets an app read contacts. There are more ideas in [plan-extras](../plan-extras.md).
