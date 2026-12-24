# The Expecting handbook

Having a baby in Australia is a lot of admin with a baby at the end of it. There are scans to book, leave to arrange, payments to claim and a cot to buy, all with their own deadlines, and all new to you. Meanwhile there are a hundred things to look up and a few you'll want to remember.

Expecting holds all of that for the two of you. It tells you what needs doing this week and why. It answers questions like "can I eat brie?" And it keeps the first kick and the scan photo where you'll find them again. It runs on a computer in your home, so your pregnancy isn't on anyone else's server.

![Home on a desktop at week 30. The baby is the size of a pumpkin, the midwife is at 10:30 today, and there's a short list of what to do now.](screenshots/desktop.png)

If you'd like to see what it's like before deciding, [the Planner](product/planner.md) is the best page to read. It follows a couple through an ordinary Friday.

## Is it for you?

These are the limits most likely to rule it out.

- **It assumes Australian care.** Medicare, Paid Parental Leave and state birth registration are built in. Elsewhere, the dates and entitlements will be wrong.
- **It covers the pregnancy and the hospital stay.** Life with the baby belongs to a separate app, Raising. Getting ready before a pregnancy isn't built.
- **Someone has to run it.** It needs Docker on a computer that stays on. There's no hosted version.
- **Two accounts at most.** One of you alone is fine. Grandparents can't have a login.
- **It never sends reminders.** You see what's due when you open it. An appointment can be added to your phone's own calendar, which does remind you.
- **It isn't medical advice.** It explains what usually happens and tells you when to call. It won't say whether a result is normal.

## Get it running

1. [Install it and set up both of you](getting-started/install.md).
2. [Put it on your phones](getting-started/phone.md), including what needs HTTPS.
3. [Set up a backup](guides/backup.md) before you keep anything you'd miss.

## When something goes wrong

| What's happened | Where to go |
|---|---|
| You've lost the baby, or had hard news | [Something has happened](product/quiet.md). It quiets the app for both of you. |
| One of you forgot their password | [Locked out](guides/maintenance.md#someone-is-locked-out) |
| Every page shows an error after changing version | [Expecting won't open](guides/maintenance.md#expecting-wont-open-after-a-version-change) |
| Something was deleted, or the computer died | [Back up and restore](guides/backup.md#restore-a-backup) |
| The phone won't install it or work offline | [Expecting on your phones](getting-started/phone.md#what-needs-https) |
| Claude can't connect | [Connect Claude](guides/connect-claude.md#if-it-wont-connect) |

## Getting to know it

[What each part does](product/README.md) goes through the app with one couple, Sam and Alex, who are 30 weeks along. It answers the questions people really have, such as why a task disappeared, or what the other parent can see.

## Changing Expecting

1. [Why Expecting exists](intent.md): who it's for and what it won't do. Read this before proposing a feature.
2. [Development](development.md): run it, change it and check it.
3. [Architecture](architecture.md): follow one action through the system, then find where your change goes.
4. [Writing content](../content/README.md) and [the bar it's reviewed against](../content/REVIEW.md).

Three things in this folder are working material, not handbook pages: [ideas not yet built](plan-extras.md), [requests to the design system](design-system/README.md), and the [December 2026 review of the Library](library-critique/README.md), kept as dated evidence.
