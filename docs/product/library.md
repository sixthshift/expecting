# The Library

Pregnancy is nine months of small, urgent questions. Can I eat this? Is that normal? What did the midwife just say? The Library is where you ask them. It holds about a thousand entries, and most answer their question in the first line or two.

## In the deli queue

Sam is at the deli with a wedge of brie in her hand. She types "brie".

<img src="../screenshots/library.png" width="300" alt="The Library's entry on soft cheese. It says Avoid, unless cooked to at least 75 degrees and eaten straight away, then explains why and what to do.">

No entry is called "Brie". She gets **Soft cheese**, because entries also know the other names people use. The answer comes first, in one word: *Avoid*. The next line has the part she'd want to know, that it's fine cooked and still hot. Baked brie is back on the menu.

The rest is there if she wants it: why, how to do it safely, and where the information came from. In a deli queue she doesn't, and that's fine.

If a search finds nothing, try a plainer word. Search looks at titles, the question an entry answers, its summary and those other names. It doesn't look through the full text, which is what keeps it small and quick enough to work with no signal.

## At two in the morning

A different kind of question needs a different kind of page. Sam's palms have been itching for two nights. She looks it up.

<img src="../screenshots/symptom.png" width="300" alt="The entry on itchy palms and soles. The first section is When to get help, with an orange box saying to contact your hospital now and a button to call the birth suite.">

This page doesn't begin by saying that itching is common. It begins with when to get help, and how fast, with a button that calls their own birth suite. Someone awake at 2 am has already wondered whether it's nothing. What they need to know is whether to ring.

Entries never soften that part. If the source says to call immediately, so does the entry, even where a gentler sentence would be nicer to read.

## Just looking around

<img src="../screenshots/library-home.png" width="300" alt="The Library's home at week 30, opening with Right now: entries whose window closes this week, such as childcare waiting lists.">

The Library opens with what's relevant now. At week 30 that includes a few things whose window closes this week.

Below that are doors, one for each kind of question: *Can I…?*, *Is this normal?*, *What does that mean?*, *What can we claim?* and so on. They're named after what you'd say out loud, because few people arrive thinking "I'd like the topic Tests".

The last door is called **When it's hard**. It holds loss, mental health and special circumstances. It sits quietly at the bottom, and nothing in it is ever pushed at you.

On a phone you can swipe from one entry to the next in whatever list you came from. On a desktop the entry opens beside the list. A small tick marks what you've read. That tick is only yours, so Alex's phone shows what *he* hasn't read.

## Should I believe it?

You should know how it was written. Claude wrote it, working from published sources, and it was then checked against those sources. No midwife has reviewed it.

What makes that workable is that every entry lists where its claims came from, and you can open them. Australian ones come first: Pregnancy, Birth and Baby, Services Australia, RANZCOG (the obstetricians' college), and the state health departments. Where sources disagree, entries are meant to say so. A few, such as ideas for a baby shower, have no source and don't make any medical or money claims.

Be most careful with money. Payment rates and income limits change, often on 1 July, and an entry is only as fresh as its last check. Follow its link before you count on a figure.

And for anything about your own body or your own results, the Library explains and then sends you to your midwife or doctor. It will tell you plainly to lodge a claim by week 30. It won't tell you what to do about your iron.

## Different couples see different things

An entry can depend on your answers. The one on home birth gains a paragraph once you've said you're planning one. The baby shower's entries only appear if you've turned on that [extra](extras.md).

If you expected something and can't find it, that's usually why. Settings shows what each of your answers decides.

## A few entries that leave no trace

Some entries are about family violence, and about being pressured or controlled over a pregnancy. Think about who might need one. Expecting is a space two people share, and one of them might be the reason the other is looking.

So those entries behave differently. You can find and read them. But they're never suggested. They aren't marked as read. They don't appear in the address bar or the browser history. You can't save a question or a task from one, because Alex would see it, and the server refuses even if something tries. There's a quick exit at the top of the page that goes straight to Home. Claude can't see them either.

That protects against what the *app* might reveal. It can't protect against someone looking over your shoulder. And if you type about it in a note, that note is shared like any other. If you're at risk, a phone the other person doesn't handle is safer than any setting here.

There's a gentler version of the same idea for entries on mental health, drugs and smoking. They're shared normally, but if you save a question from one, its title isn't shown beside it.

## If something goes wrong with the pregnancy

The quiet door moves to the top and nothing is measured against the week you'd be in. Everything can still be looked up.

## If you're changing the Library

Every entry is a file in `content/items/`, and [Writing an entry](../../content/README.md) explains the format. There are eight types, each with its own shape:

| Type | For example |
|---|---|
| Moment: something that happens in a window | The RSV vaccine |
| Payment: what you can claim | Parental Leave Pay |
| Decision: options, and what to weigh | Public or private care |
| Can I…?: yes, limit, avoid or ask first | Soft cheese |
| Symptom: when to get help, then what's usual | Itchy palms |
| Guide: a longer read | Early labour |
| Card: a surprise in a paragraph | Bleeding after the birth |
| Term: a word, explained | Effaced |

Never rename an entry's id. Ticks, questions and shopping marks all point at it, and would silently lose their place.

Always link to an entry with `ItemLink`. A plain link works just as well right up to the day it points at a private entry and leaves it in someone's history. For the same reason, every new way of saving something has to be listed in `test/server/private.test.ts`, which checks that each one refuses a private entry.

How a file becomes a page is in [Content and tailoring](../architecture/content.md).

### Not built yet

You can't add entries of your own, hide one you don't want, or record what you chose in a decision.
