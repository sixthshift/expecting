# Fixing the Library: where it stands and how to resume

**2026-12-12: every step below is done.** What is left is Jason's: the decisions in [todo.txt](todo.txt) and committing (e2e has not been run). The ten pages to open by hand were read in Chrome the same day (factcheck/log.md, "browser pass"); the calcium draft changed five places.

## 2026-12-13: committed, and the rest re-checked

The rewrite was committed on 2026-12-13 after the full gate (efbbdad, fa359a6). Then batches 35 to 45 re-checked the 230 entries the rewrite had reworded without recording a changed fact (Sonnet, one at a time): 179 ok, 45 corrected, 10 with no sources (the celebration ideas), 1 waiting on a page (`push-present`, the ACCC). The national guidelines can be read by an agent after all: their published PDF loads (URL in factcheck/PROMPT.md), and many of its recommendations are drafts not yet approved by NHMRC. `home-birth`, `birth-centre` and `breech-birth` are tailored by It's time's two answers. What is open is in content/REVIEW.md, Open.

## Resume here (2026-12-12, after the browser pass)

A second session read the ten blocked pages in Jason's Chrome and finished them. What it did is logged in [factcheck/log.md](factcheck/log.md) under "browser pass". In short:

- **All ten entries are now `checked: 2026-12-12`.** The pages were the national guidelines on magicapp.org (its screen-reader view loads in a real browser), Darling Downs Health and the ACCC.
- **Calcium changed.** The guidelines' calcium section is a draft (3 December 2026, consultation until 22 January 2027) that says not to routinely recommend calcium supplements in pregnancy. Five places were rewritten to say so: `calcium`, `pre-eclampsia`, `pregnancy-supplements`, `aspirin` and `days/14/5`. Jason has not yet confirmed this; revert with `git diff` on those files if he wants to wait for NHMRC approval. REVIEW.md's Open list carries the recheck.
- **Vitamin D test:** the "likely to be low" groups were cut (on no cited page).
- **portable-cot:** gained the ACCC supplier guide as a source (it gives the 19 January 2026 date).

Still open after that pass:

1. **`bun run check` fails** with 160 type errors, starting in `src/pillars/planner/features/tasks/components/addTask/AddTask.tsx` (`onValueChange` not on `DatePickerProps`; implicit `any`). The file has no uncommitted changes and the browser pass edited only markdown, yet step 4 below recorded `check` passing earlier the same day. Find what changed (dependencies?) before committing. `bun run test test/content` passes (121).
2. **Jason's decisions** in [todo.txt](todo.txt), including the carpal tunnel line added by the browser pass.
3. **Commit,** after e2e (not yet run).

## Background

The fixes that follow the critique ([../README.md](../README.md)). Started
2026-12-10. Nothing is committed; all changes are uncommitted on `main` in
`content/items/` and `content/REVIEW.md`. **One subagent at a time** (Jason,
2026-12-11): the usage limit was hit three times running ten at once.

## The method

One Fable writer per cluster, given [brief.md](brief.md) (rules), [calls.md](calls.md)
(the one position on each fact entries disagreed on, and which duplicate
keeps what), its packet in [packets/](packets/) (grade, reason, fix and fact
findings per entry), its ids in [cluster-ids/](cluster-ids/), and its gaps in
[gaps.md](gaps.md). Each writer fixes every entry in its cluster, writes the
missing entries, and logs to:

- [new-entries.txt](new-entries.txt): `id | type | topic | title | cluster`
- [changed-facts.txt](changed-facts.txt): `id | what changed | source url`
- [wanted-links.txt](wanted-links.txt): `from-id -> to-id | why` (links into another cluster's entry, not yet applied)
- [todo.txt](todo.txt): things the writers' reports raised for the checker or for a call

To start a writer on a cluster, the prompt is: "You are the writer for the
`<cluster>` cluster of Expecting's Library. Read
/workspace/docs/library-critique/fixes/brief.md in full and follow it. Ids:
fixes/cluster-ids/`<cluster>`.txt. Packet: fixes/packets/`<cluster>`.md.
Notes: docs/library-critique/clusters/`<cluster>`.md. Gaps: the `## <cluster>`
section of fixes/gaps.md. Part of the cluster is already rewritten: run
`git diff --stat -- content/items` and skip entries already changed unless
they still break the brief. Read wanted-links.txt and new-entries.txt first."

A stopped writer in the same session resumes with SendMessage to its agent
id; in a new session start a fresh writer with the prompt above.

## Clusters

Counts are existing entries changed, as at the pause (2026-12-11). No writer is running. The shared logs here were copied from the session scratchpad at the pause; from now on writers log to these files. "Report in"
means the writer finished and reported.

| Cluster | Changed | State |
|---|---|---|
| money-paperwork | 37/37 + 8 new | done, report in |
| loss | 30/30 + 5 new | done, report in |
| food | 43/43 + 4 new | done, report in |
| drink | 20/20 + 2 new | done, report in |
| medicines | 51/51 + 5 new | done, report in |
| labour-guides | 29/29 + 2 new | done, report in |
| labour-other | 26/26 + 4 new | done, report in |
| body-guides | 30/30 + 1 new | done, report in |
| mental-health | 23/23 + 4 new | done, report in |
| special-circumstances | 27/27 + 13 new | done, report in |
| tests-guides | 31/31 + 3 new | done, report in |
| body-symptoms | 66/66 + 5 new | done, report in |
| appointments-care | 52/52 + 4 new | done, report in |
| travel-work | 41/41 + 2 new | done, report in |
| birth | 38/38 + 3 new | done, report in |
| body-cani-cards | 49/49 + 1 new | done, report in |
| activities | 41/41 + 2 new | done, report in |
| body-terms | 70/70 + 4 new | done, report in (2026-12-12) |
| partner-relationships | 40/40 + 1 new | done, report in |
| after-the-birth-feeding | 34/34 + 14 new | done, report in |
| gear-celebrations | 33/33 + 5 new | done, report in |
| baby-other | 32/32 + 1 new | done, report in (2026-12-12) |
| baby-terms | 48/48 + 2 new | done, report in (2026-12-12) |
| tests-terms | 26/26 + 2 new | done, report in (2026-12-12) |

All 24 clusters are done (2026-12-12). Next is step 1 below.

## After the clusters

1. **Done 2026-12-12.** 54 `related` ids added in 45 entries (350 of the 407 lines were already met; the three free-text lines too); the one entry nothing linked to, `term-in-utero`, is now related from `term-uterus`. Was: Apply wanted-links.txt. Each line is a link or `related` id to add to the `from` entry. Skip any whose target does not exist. Then list entries nothing links to and give each a way in.
   **`related` side done 2026-12-12** (by script, no writer): 145 ids added, 187 were already there; `its-time` is an app page (no entry), and the two loose lines were handled by hand (jaundice → `newborn-warning-signs` from assisted-birth, special-care-nursery and newborn-hearing-screen; `baby-first-days` already relates `safe-sleep`). The 19 entries nothing linked to each got a parent, linked both ways (some are terms in the unfinished term clusters: their writers keep these `related` ids). **Still open:** links in the body where a line's "why" asks for one (e.g. "link from the medicines paragraph"); rerun the orphan check after the term clusters, since their new entries may add more.
2. **Done 2026-12-12.** The Sonnet checker read all 252 reads and 42 notes and made 51 findings (`reads-findings.md`); 45 further corrections were made from them, 11 of them when-to-call lines, and what was left is in todo.txt. Earlier note: Pass one done: 22 corrections in 21 reads and notes, each bringing one to a call or to its rewritten entry (list in `git diff -- content/days content/weeks`). Pass two: a Sonnet checker compares every read with the entries it names and writes mismatches to `fixes/reads-findings.md`; they are then reworded here. Was: **Day reads and week notes** (`content/days/`, `content/weeks/`): a read may say only what its entries say. Check them against calls.md and the rewritten entries (known: `days/34/6` active-phase ranges, "triple zero" in `days/37/1` and `days/38/2`, morphology weeks, overdue).
3. **Done 2026-12-12.** All 34 batches: 784 entries read against their sources, about 350 corrected, 773 now `checked: 2026-12-12`; ten wait on a page a person must open (content/REVIEW.md, Open). What follows is how it was run. To start a batch: "Read fixes/factcheck/PROMPT.md in full and follow it exactly. Your batch is batch-NN" (Sonnet, one at a time); results in `factcheck/log.md`. Prepared: The lists are `factcheck/batch-NN.txt` (34 batches: 97 new entries, then 687 with a changed fact, highest stakes first) and progress is `factcheck/STATUS.md`. With the rewrite, 782 of 1,014 entries are in scope, so the "547 never checked" below is overtaken: what is left outside is 232 untouched entries, 12 of them with no `checked:`. Was: **Fact check** by Sonnet agents in batches of about 24, each applying its own fixes and setting `checked:` to the date: every new entry (new-entries.txt), every entry in changed-facts.txt, the items in todo.txt, then the 547 entries never checked (the earlier 370 are in `../facts.md`'s scope; the list of what was checked is not in the repo, so re-derive: all `stakes: high`, all topic money/work/paperwork, were checked).
4. **Passing 2026-12-12, run again after the fact check** (`test` 2150, `check`, `lint`), after `src/lib/journal/places.ts` took the morphology scan's new weeks (16 to 22); run again after steps 2 and 3. Was: **Gate:** `bun run test`, `bun run check`, `bun run lint`. `content.test.ts` fails while a cluster is half-written (a link to an entry not yet written, or a half-edited file); it must pass before this is done.
5. **Done 2026-12-12** (Re-checking, Below the bar, Open). Was: **REVIEW.md:** add the new shared figures to the money re-check (Safety Net thresholds, CCS caps, Medicare Levy Surcharge tiers, MBS psychology rebates) and record which entries rest on below-the-bar sources.
6. **Done 2026-12-12.** Was: Update `../README.md` with what was done, and the memory note.

## Changes Jason should know about (so far)

- Calcium (browser pass, 2026-12-12): no longer "strongly recommended if at risk"; the five places listed under Resume here now follow the December 2026 draft that says not routinely.

- `decide_by`: the writers removed it from `pain-relief` (35), `vbac` (26), `water-birth` (34), `support-person` (28) and `third-stage-placenta` (36) because no source gives a week. I put the weeks back so the choices stay on To do; whether an "ours" week is allowed is Jason's call (CLAUDE.md says only from a source).
- `carrier-screening`: `decide_by` 8 → 12 ("in the first trimester").
- `adding-baby-to-private-health-cover`: task due 42 → 26.
- `mygov-and-centrelink-setup`: a partner task added (`partner-link-mygov-to-centrelink`).
- `getting-to-hospital`: new task `plan-the-trip-to-hospital`, due 37.
- New tasks `get-partner-flu-vaccine` and `book-second-trimester-serum-screening` (15–20).
- Verdict: `peppermint-tea` yes → limit.
- Urgency **lowered** in four symptom entries (`cramping-and-pain-in-early-pregnancy`, `dizziness-and-fainting`, `round-ligament-pain`, `itchy-skin`): each must be confirmed by the checker or restored (todo.txt).
- Urgency raised (from sources): a severe headache or blurred vision after 20 weeks → 000 or emergency in six symptom entries; seizure → 000 in `epilepsy-pointer`; `reflux-medicines`; `stillbirth` after-care; `sports-and-electrolyte-drinks`; self-harm thoughts → Lifeline/000 in the depression entries.
- `stillborn-baby-payment`: income limit now $79,955, with "confirm when claiming" (Services Australia's pages disagree).
- Below-the-bar sources: `baby-coming-now` (a Conversation article by a midwifery professor + a Queensland hospital leaflet); King Edward Memorial Hospital, Red Nose and Stillbirth Foundation in the termination and autopsy entries; hospital physiotherapy pages for massage and TENS.
- Not written for want of an Australian source: ADHD medicines, perinatal OCD (folded into `intrusive-thoughts`), worry between scans (folded into `antenatal-anxiety`), NIPT with no result, liquorice, child support (a section of `single-parent-payments`).
- `medicines-information-lines`: the state numbers outside NSW and WA come from a 2016 TGA list and are not yet confirmed.

From 2026-12-11 (after activities) the logs in this folder are the only copy: new writers are started with this folder's brief and write here.
