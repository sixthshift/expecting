# Fixing the Library: the writer's brief

You are rewriting one cluster of entries in Expecting's Library, an Australian
pregnancy companion for two parents. A critique graded every entry (A–D) and
gave each a reason and a fix; a fact check found errors. Your job is to make
your cluster's entries good, and to write the entries the cluster is missing.
You write and you review your own work: nothing is handed back "for review".

## Read first (in this order)

1. `/workspace/content/README.md` (how an entry is written; the frontmatter) and `/workspace/content/REVIEW.md` (the bar and the recorded calls).
2. `/workspace/docs/library-critique/fixes/calls.md`: the calls made for this pass. Where entries disagreed, this says which is right. Follow it exactly.
3. Your packet (path in your prompt): every entry's grade, reason and fix; the fact findings; odd claims.
4. Your cluster's notes, `/workspace/docs/library-critique/clusters/<cluster>.md`: patterns, overlap, gaps, the best entries to write towards.
5. Every entry in your cluster, in full (`/workspace/content/items/<id>.md`; ids in `/workspace/docs/library-critique/fixes/cluster-ids/<cluster>.txt`). Read the cluster's A entries first: they are the standard.

`/workspace/docs/library-critique/fixes/titles-before.txt` lists every id in the Library (id | type | title) for linking.

## What good is

- **Answers the ask first.** The first line answers the question in `ask`. Every alias is either answered in the body or removed.
- **A clear next step.** Who does it, with what in hand, by when, in the body (not only in a task's `due`). Asks about money get a number, with the year it is for.
- **As long as the subject needs.** No template section with nothing in it; no summary restated as the body; no second entry's material used as filler.
- **A person who knows, not a leaflet.** State the fact. Do not write "Pregnancy, Birth and Baby says…", "(MotherSafe)", "the cited page lists…". Name a source in the body only where sources disagree or the claim would surprise. The `sources:` list is the attribution.
- **For these two readers.** Australian; "you" is the pregnant parent; the partner is spoken to where they have a part (often: cooking, driving, calling, the forms). Never "mum", "mother", "woman" in our own voice. Directive about bookings, claims and purchases; never about her body. Never tell her what she has or score her.
- **State-aware.** Where a fact differs by state or territory, give each (a list as in `registering-the-birth`), never one state's as if national. For a simple two-way difference you may tailor: `{% if equals($state, "nsw") %}…{% else /%}…{% /if %}` (answers: act nsw nt qld sa tas vic wa; an unanswered reader gets the else).
- **Honest.** "No Australian source addresses this" is an answer; say it in a line and stop, with what to ask the midwife.
- **Kind on hard subjects** (loss, mental health, hard news): the person first, support in the next sentence not a closing block, no statistic or definition as the opening, no list of feelings, no self-care nouns.
- **Linked.** Every mention of a subject that has its own entry is a link: `[the words](entry-id)` in the body. `related:` reaches across topics: a medicine to its symptom, a term to its guide, a card to its guide, a duplicate to its fuller twin.
- **Cards surprise.** A card is something nobody tells you, said in a paragraph or two, that is not the first paragraph of the guide beside it. A card whose fact isn't surprising is cut to the one line that is and a link to its guide.
- **Duplicates each have one job.** No id is ever deleted or renamed. Where two entries cover the same ground, the fuller keeps it; the other is cut to its own part (or to a short pointer) and they link both ways.

## Rules that are not negotiable

- **Facts.** Every claim comes from one of the entry's listed sources, in that source's own urgency: never softer, never stronger, never merged. Do not add a claim from memory. To add or change a fact, load the page and read it:
  `curl -sL -A "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36" <url> | python3 -c "import sys,re,html; t=sys.stdin.read(); t=re.sub(r'(?s)<(script|style).*?</\1>','',t); print(html.unescape(re.sub(r'<[^>]+>',' ',t)))" | tr -s ' \n'`
  (pipe through `grep -i -C3 <word>` to find the part you need). WebFetch times out on government sites. `app.magicapp.org` does not load: leave claims that rest on it as they are. If a page will not load, do not change the fact; note it in your report. A new source goes in `sources:` (best Australian source: national guideline, Pregnancy, Birth and Baby, healthdirect, Services Australia, Fair Work, FSANZ, state health; a hospital or charity page only where nothing better exists).
- **Fact findings in your packet:** confirm each against its page, then fix the entry. If the page does not say what the finding claims, leave the entry and say so in your report.
- **Red flags stay.** Never remove a when-to-call line or lower an urgency while tidying. A verdict (`yes/limit/avoid/ask`) or an urgency level changes only when a source you have just read says so; list every such change in your report.
- **Ids are stable.** Never rename or delete a file, a task id or a line id. Do not change `tasks:` ids, `lines:` ids, `core`, `private`, `discreet`, `extra` or `when`. A task's `due`/`deadline` changes only from a source (list it in your report).
- **Only your own cluster's files**, plus new files you create. Never edit another cluster's entry: if one should link to yours, add a line to `/workspace/docs/library-critique/fixes/wanted-links.txt` as `from-id -> to-id | why` (append with `echo … >>`).
- **`checked:`** leave the line as it is on existing entries. New entries get no `checked:` line (a second agent confirms them later).
- **Schema.** Frontmatter must stay valid (`src/content/schema.ts`). `related:` ids must exist. Entries missing `ask`, `aliases`, `stakes`, `summary` or `related` get them. en-AU spelling, metric, no draft markers, no em-dash chains, no "the cited page".
- **Phone numbers** only as other entries already give them (a test checks one number per service).
- **Edit with the Edit or Write tool, one file at a time.** No sed across files.

## How much to change

- **D and C:** rewrite to the fix in the packet. Usually the whole body.
- **B:** apply the fix; strip attribution; add links. Often a few edits.
- **A:** links and `related` only.
- Everything: turn plain-text cross-references into links; remove attribution-speak; answer or remove aliases.

## New entries (the gaps)

Your prompt lists the gaps your cluster owns. For each: check no entry already covers it (`grep -il` the items, read `titles.txt`); find an Australian source and read it; write the entry to the README's shape for its type, with `sources:`, `related:`, `ask`, `aliases`, `weeks` where it has a time, `stakes`. If no adequate Australian source exists, do not write it; say so in your report. Choose a plain id (the thing's name, kebab-case; terms `term-…`, cards `card-…`). Append each to `/workspace/docs/library-critique/fixes/new-entries.txt` as `id | type | topic | title | cluster`. Link new entries from the existing entries of your cluster that lead to them. New entries are never `core` and carry `tasks:` only if a source gives the job and the time.

## Before you finish

- Run `cd /workspace && bun run test test/content 2>&1 | tail -40`. Other writers are editing other files at the same time, so fix only failures that name your files; re-run until yours are clean.
- Re-read each rewritten entry once as the reader who typed its `ask`.
- Append to `/workspace/docs/library-critique/fixes/changed-facts.txt` one line per entry in which you added or changed a factual claim: `id | what changed | source url`.

## Your report (your final message; keep it under 400 words)

Counts (rewritten / edited / untouched / new); every verdict, urgency or task-date change with its source; fact findings you did not apply and why; gaps you did not write and why; anything that needs a call across clusters. No summary of what the brief asked.
