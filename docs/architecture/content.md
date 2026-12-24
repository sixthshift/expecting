# Content and tailoring

Everything Expecting *says* is a file in this repository. Everything a couple *does* is in their database. This page is about how the first gets shaped by the second.

## One entry, two couples

Take `employer-leave-notice.md`, which tells you to give your employer written notice of parental leave. The law says ten weeks before the leave starts. But the file can't know when that is.

So the task in the file doesn't have a fixed deadline. It says:

```yaml
deadline: { before: leaveStart, weeks: 10, week: 30 }
```

Read it as "ten weeks before the day leave starts, or week 30 until we know that day". It also has a condition: only show this to someone who works for an employer.

Sam plans to work right up to the due date and hasn't given a date yet. Her deadline says week 30. Then she decides to stop at 36 weeks, and tells Expecting. The deadline becomes week 26. If week 26 is close, or has only just gone, the task jumps to the top of her list.

Another couple's Expecting has the same file. She's self-employed, so the task isn't there at all.

Nobody edited the entry for either of them. The file says what's true for everyone, the answers say what's true for this couple, and the code puts the two together each time a page is drawn. Change an answer and everything follows. Change it back and everything returns, because nothing was copied.

## Not knowing is different from no

What if Sam never answers whether she works for an employer? The task stays. An entry disappears only when an answer definitely rules it out. "Not sure" doesn't count.

The two mistakes aren't equally bad. Seeing a task you don't need is a small annoyance. Not seeing one you needed could cost you your leave.

Extras are the other way round. They're off until someone turns them on, since nobody loses money by missing a babymoon.

## Why files, and not a database?

An entry can be wrong in ways that matter, so it gets the treatment code gets: a diff someone can read, a history, and a check that runs before it ships. `bun run test` reads every file. A misspelt question, a task due outside its weeks or a link to an entry that doesn't exist fails the build, not somebody's phone at 2 am.

What you give up is editing in the app. Sam can't fix a typo or add her midwife's advice to an entry.

## Content

Each entry is `content/items/<id>.md`. It has a block of settings at the top and Markdown underneath. [Writing an entry](../../content/README.md) covers the format.

There's one kind of item with a `type`, not a different model for each. A symptom and a payment look very different on screen, but underneath they're the same thing with different parts filled in. That's why there's one search, one page and one list for every pillar to draw on.

`src/content/schema.ts` says what's allowed, and `src/content/parse.ts` checks that each type's text has the right sections in the right order. A symptom without its "when to get help" is refused.

### Tags

Some of an entry changes with who's reading. The text can hold a few tags: `{% if %}` for a passage only some readers see, `{% window %}` to draw the entry's weeks against today, and `{% ask %}` to offer a question for the midwife.

The writer decides *where* a tag goes, and a component decides *how* it looks. So a writer never needs to know React, and a redesign never touches a thousand files.

### Getting it to a phone

A thousand entries is too much text to send at once. When the app is built, `src/content/vite.ts` splits every entry in two. The titles, questions and summaries go into one index that loads with the app, which is why search is instant and works offline. The full text of each entry is a separate small file, fetched when it's opened.

### Notes and daily reads

The week's note is `content/weeks/<week>.md`, always in three parts: the baby, your body, the partner. The day reads are `content/days/<week>/<day>.md`. A read names the entries it leads to and has no links in its text. A test looks for the same sentence appearing in two of them.

### Private entries

An entry marked `private: true` is about family violence or being controlled, and the other parent may be the one causing harm. [The Library](../product/library.md#a-few-entries-that-leave-no-trace) explains what that means for the reader. Keeping the promise takes several layers, because any one of them could be forgotten.

- **The format refuses** a private entry that has tasks, shopping lines or questions, so there's nothing to save from one.
- **The server refuses** any save that names one, by its id or its title. It checks every server function's input, in `src/server/privacy/`, so a new function is covered without anyone remembering.
- **Links hide it.** `ItemLink` puts `/library` in the address bar and keeps the real address out of sight. It also replaces the history entry instead of adding one.
- **Search words** that find one stay on the page and out of the address.

There's a subtle one, too. The phone downloads every entry for offline use, so a private one sitting in its storage proves nothing. If it were downloaded only when read, its presence would be a trace.

An entry marked `discreet: true` is milder. It's shared, but its title isn't shown beside a question asked from it.

## Tailoring

The questions are in `src/app/features/settings/model/facts.data.ts`. They're code and not content because the app behaves differently depending on them. TypeScript knows every question's id, so a typo in the code is caught as you type, and a typo in an entry is caught by the tests.

An answer is a row saying what was asked, about whom, what they said and when. Changing your mind adds a row, and the newest counts. A skipped question is a row with no value, which is how it knows to wait four weeks before asking again.

It helps to keep *facts* and *records* apart. "We're having a caesarean" is a fact: it changes what Expecting tells you to do. "The caesarean is on the 14th at 9" is a record, and belongs in appointments. If records crept in here, the questions would slowly become a second copy of everything.

Settings shows each question with who answered it and what it decides. `/settings?ask=<question>` opens at one, so any page can send you there.

## Extras

They're listed in `extras.data.ts`, beside the questions. Any entry with `extra: <id>` stays hidden, with its tasks, until that extra is on. An extra can also name a `tool`, such as the names game, so that places offering it can say there's more to it than reading.

A choice is stored only once someone makes one. "No row" means undecided, which is what lets Home offer each extra once and never again after a no.

## Onboarding

Setup asks one thing per screen, and each screen has its own address, so the phone's back gesture goes back a question.

Which screens come next is worked out fresh after every answer, from what's known by then. Two people may be doing it at once on two phones, so a fixed sequence would ask Alex something Sam answered a minute ago. Each answer is saved as it's given, and closing the tab loses nothing. The logic is `src/lib/onboarding.ts`.

## The names deck

The names game needs thousands of names, with some idea of which are real choices and which are typing errors. They come from the official birth registers of England and Wales, Ireland, Ontario, New Zealand and South Australia, and optionally the United States. Those publish *every* name given each year, with a count. New South Wales, Victoria and Queensland publish only a top 100, which isn't enough.

A name's popularity is its share of babies in each country, averaged across the countries. Averaging the shares, and not adding up the babies, is what stops the biggest country from deciding everything. A name gets in if it reached 1 in 10,000 babies in some decade since 1950, or is in a recent top 100. It's *dealt* only if it's common in at least two places. A name counts as either sex if at least a fifth of the babies given it are the other sex.

`bun run names` builds the deck into `src/lib/drawer/nameDeck.data.json`. Run it again each year when the new registers are out. The United States file has to be downloaded by hand first (`NAMES_US=<path> bun run names`), because its site turns scripts away. The registers' licences, which allow this use, are named in `scripts/names.ts`.

There are no meanings, because no free source of them was found. Names from leaked social media data were ruled out.
