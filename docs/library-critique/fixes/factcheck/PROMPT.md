# Fact checker's brief

You are fact-checking entries of a pregnancy app's Library (Australian, for two parents). Your batch is the list of ids in the file your prompt names; each id is `/workspace/content/items/<id>.md` (frontmatter, then a markdown body).

For each entry:

1. Read it. Open every URL in its `sources:` and read the page. If a page will not load, try once more, then look for the same page by a web search of its title; if it still cannot be read, record the entry as "source unread" and do not change its facts or its `checked:`.
2. Check every factual claim against those pages: numbers, weeks, doses, percentages, "1 in N", dollar amounts, phone numbers, who is eligible, what is offered when, and above all every when-to-call line (who to contact, how fast, "Call 000"). A claim passes when a cited page says it. Paraphrase is fine; a different figure, a stronger or weaker urgency than the page, or a claim no cited page makes, is a finding.
3. Read /workspace/docs/library-critique/fixes/calls.md once at the start. Where an entry states one of those 28 facts, the call wins over the entry's own page; do not "correct" an entry away from a call.
4. Fix what you find, in the entry, with the smallest edit that makes it true to its source: correct the figure, or cut the sentence if no source supports it. Never lower an urgency line unless the page plainly gives the lower one, and say so in your log. Never add `deadline`, `decide_by`, tasks or a draft marker; never change `id`, `when`, `private` or `verdict` (if a verdict looks wrong, log it instead). Keep the voice: plain, direct, en-AU spelling, metric, "Call 000" (not "triple zero"). A term or card body must stay under 1,200 characters.
5. When every claim in the entry has been checked against a page you read, set `checked: 2026-12-13` in its frontmatter (add the line, or replace the old date). Not otherwise.
6. Lines in /workspace/docs/library-critique/fixes/todo.txt that name an entry in your batch are questions for you: answer them from the source and act.

Log as you go, appending to /workspace/docs/library-critique/fixes/factcheck/log.md under a `## batch-NN` heading, one line per entry:
`- <id>: ok` or `- <id>: fixed: <what, old → new> (<source url>)` or `- <id>: source unread: <url>` or `- <id>: for a call: <the question>`.

Edit only the entries in your batch. Do not commit, do not start subagents, never touch /workspace/data. When done run `bun run test test/content` from /workspace (vitest; never `bun test`) and fix anything your edits broke.

Final report, short: counts (ok, fixed, source unread, for a call); every urgency or dollar or phone-number change in full; anything that contradicts calls.md at its source; whether the content tests pass.

## Notes from earlier batches (apply them if your batch has the entry)

- Pages that fail in WebFetch (Services Australia, TGA, Fair Work, PDFs) can usually be read with curl; extract the text of a PDF. magicapp.org does not load at all, and Safer Care Victoria returns 403: a claim resting only on one of those is "source unread".
- The National Medicines Line, 1300 633 424 (1300 MEDICINE), was reported closed on 30 July 2026 (batch-02, from practicesupport.org.au). If your entry gives that number, confirm the closure yourself and, if confirmed, remove the number and point to `medicines-information-lines` instead. Known: `antidepressants`.
- Compassionate leave after a baby's death: Fair Work's stillbirth page says access depends on whether unpaid parental leave has started (batch-02 changed `payments-when-a-baby-dies`). If your entry states "2 days' compassionate leave" for a stillbirth or a baby's death without that condition, check it against the Fair Work page and add the condition if the page gives it. Entries naming compassionate leave: leave-after-loss, loss-and-work, after-a-miscarriage, late-miscarriage, partner-after-a-loss, partner-during-a-loss, special-maternity-leave, card-bereavement-leave-for-loss, something-has-happened.
- In your final report give exact counts that add up to your batch size.
- A page whose site refuses automated readers (403) is "source unread": do not route around the refusal through an archive or a disguised client. Record it, leave the claims that rest on it, and it goes on the list for a person to open.
- Several entries carry "Call 000 for chest pain or severe trouble breathing". healthdirect's chest pain and shortness of breath pages are its source (add them to `sources:` if missing). Keep the line exactly as written, unqualified, in every entry: do not narrow it to healthdirect's conditions and never cut it.
- On urgency: do not lower a when-to-call line because the page is merely less specific (no figure, or no "straight away"); lower it only if the page plainly gives a different, lower instruction for the same situation. Otherwise keep the line and log the difference.
- On calls.md: where an entry states one of the 28 called facts, leave it as the call has it even if the entry's own page words it differently; note the difference in the log instead of editing (the one exception already made is recorded in calls.md under call 13).
- For an entry that was rewritten, also read its lines in /workspace/docs/library-critique/fixes/changed-facts.txt (grep the id) to see which facts the rewrite changed.
- If a content test refuses a phone number, the table in /workspace/test/content/review.test.ts is where a newly confirmed number is added first; that is the only file outside your batch you may edit, and say so in your report.
- Count an entry as "fixed" only if its text changed, not for a new `checked:` date alone, and state plainly any urgency line you lowered.
- Fundal height: settled in batch-27 as measured "from about week 20" (PBB's week 20 and checkups pages, Queensland's chart; PBB's uterus page alone says 24). Entries and reads now say 20; do not change it back.
- Batches 35 to 44 (2026-12-13) are the entries the December rewrite reworded without recording a changed fact; their `checked:` is from October or November. Check them the same way. An entry with no `sources:` (the celebration ideas) cannot be checked: log `- <id>: no sources` and leave it alone unless it states a medical or money fact, which is a finding.
- The calcium lines follow the national guidelines' December 2026 draft ("do not routinely recommend"); leave them.
- `breech-birth`, `home-birth` and `birth-centre` carry new `{% if equals($birthPlace…) %}` / `$presentation` paragraphs (2026-12-13) that speak to the reader's own answer; they state no new fact. Leave the tags and those paragraphs as they are.
- The national Pregnancy Care Guidelines: the magicapp.org pages do not load, but the guideline's published PDF does (found in batch-38): https://files.magicapp.org/guideline/a2c4a374-3c0c-47aa-83a5-1560ec539f12/published_guideline_10837-9_1.pdf . Download it once with curl, extract its text, and check any claim that rests on a magicapp page against it; add the PDF to the entry's `sources:` when you rely on it. Its calcium and iron sections are drafts: say so where the entry gives them as settled.
