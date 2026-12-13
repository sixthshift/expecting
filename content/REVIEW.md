# Reviewing content

What an entry has to be before it ships, the calls that hold for every
entry, and what is still open. Every entry and week note meets this bar; a
new or changed one must too. The per-entry review records (urgency, bleeding before and after the birth,
when to go in, retinol, vitamin D, trimesters) are in git history, under
`content/map/checks/` before 2026-11-05. How an entry is written is
[`README.md`](README.md).

## The bar

An entry is reviewed when it is:

1. **Safe.** Every red flag the Australian guidance gives for it is there,
   at the guidance's urgency, with who to call. Nothing reassures where the
   guidance says to check. (Pregnancy Care Guidelines, RANZCOG, Safer Baby,
   PBB, healthdirect, MotherSafe, FSANZ.)
2. **Right.** Each claim matches its source, and the source is the best
   Australian one: a national guideline over a hospital page, a current page
   over an old one.
3. **Consistent.** It says what every other entry on the same fact says: the
   same weeks, number and urgency. Where sources disagree, it takes a
   position and says why, rather than giving two.
4. **Current.** Money, leave and standards are true as at the review date,
   and the entry says which year's figures it gives.
5. **Useful.** It answers its `ask` in the first lines; the next step is
   plain (who, by when); nothing is padding. Directive about bookings,
   claims and purchases, never about her body.
6. **Written** in our voice ([`README.md`](README.md)): "you" or the
   pregnant parent, en-AU, metric, kind on the hard subjects, the partner in
   it where they have a part.

Two rules are tests (`test/content/review.test.ts`): no lines left over
from the drafting template, and every phone number the one a single table
gives its service. Not a test: mother, woman and she, which sources' names
and statistics use legitimately.

## Re-checking

- **Money:** every 1 July, and Services Australia's 20 March and 20
  September indexations.
- **Money, added 2026-12-12:** the shared figures the rewrite brought in:
  the PBS Safety Net thresholds, the Child Care Subsidy rates and caps, the
  Medicare Levy Surcharge tiers and rebate rates (the rebate rates change
  on 1 April), the MBS psychology rebates (items 80110, 80010 and 81000,
  in-person sessions), MBS 16590, Parenting Payment rates, the Health Care
  Card income limits, and the Stillborn Baby Payment income limit
  (Services Australia's pages disagree: the entry says to confirm it).
- **Phone numbers:** the state lines in `medicines-information-lines` and
  `parenting-helplines`, and QLife's hours, once a year. A number goes into
  the table in `test/content/review.test.ts` before it goes into an entry.
- **Clinical:** when a national guideline is revised. The guidelines' iron
  and omega-3 recommendations are drafts, said as drafts; re-check when the
  NHMRC approves them. RANZCOG's 2017 screening leaflet and C-Obs 11 and 36
  are its current documents; re-check when revised.
- **A new pass:** calibrate on the red flags by hand first, then work a
  cluster at a time (entries on one subject read together, so they agree
  and link), with every verdict or urgency change read again before it
  lands.

## Calls to follow

- **Private is for danger from the other parent:** family violence and
  reproductive coercion only. Reading leaves no trace anyway, so entries
  that may disclose something (`previous-trauma-and-pregnancy`,
  `relationship-breakdown`, `arguments-and-stress`, `unplanned-pregnancy`)
  are `discreet`, not private: private would also hide them from the entries
  that lead to them.
- **No id is deleted to merge duplicates.** Saved questions and papers keep
  an entry's id, so each of a pair gets one job and they link both ways
  (`listeria`, `pets` and `staying-active` cut to the extra's part and
  pointing to the full entry; `braxton-hicks-contractions` without weeks, the
  symptom the one on the timeline; `card-brain-fog` only that pregnancy brain
  is real).
- **"No source says" is an answer.** Entries whose sources don't address
  pregnancy (`probiotics`, `sleeping-on-your-stomach`, `electric-blankets`,
  `loud-noise`, `hemp-seeds`, `artificial-sweeteners`, `rock-climbing`,
  `surfing-and-water-sports`) are kept and say so plainly, unless a source
  settles them (`computer-screens` and `airport-scanners`: `yes`, from
  ARPANSA).
- `kombucha-and-fermented-drinks`: `avoid`, shop-bought included (NSW Food
  Authority).
- `cooking-with-alcohol`: its own entry, verdict `ask`, linked to `alcohol`.
- `cord-prolapse` and `waters-breaking-early`: one position to wait in,
  bottom higher than head.
- Vitamin D: no routine test or supplement; hepatitis C: offered to everyone
  at the first visit (national guidelines, a draft of August 2025).
- `stillborn-baby-payment`: the income test is $79,955 (Services Australia's
  "Who can get it", 1 July 2026). Its "Deciding between Parental Leave Pay
  and Stillborn Baby Payment" page still shows $77,177, so the entry says to
  confirm the limit when claiming. Settle it at the next money re-check.
- `bassinet`, `portable-cot` and the cot entries cite the ACCC's mandatory
  standard (from 19 January 2026); `pram` its own.
- `farm-animals-and-lambing`: `avoid` (Darling Downs Health).
- `term-golden-hour` says the name isn't a clinical term;
  `term-gravida-para` cites Queensland Health's Pregnancy Health Record.
- `brain-fog` is a card, not a symptom (PBB gives one sentence).
- `anaemia-in-pregnancy` gives no thresholds: PBB's table has a unit error.
- The weeks' sizes: what it's like (`size.like`) is PBB's "How big is your
  baby?" for weeks 4 to 40, as it has them (its grouped weeks each get the
  group's: 22–24 an eggplant, 25–28 a papaya, 29–32 a pumpkin, 33–36 a
  honeydew melon, 37–40 a watermelon; "naval orange" spelt navel). Weeks 1
  to 3, 41 and 42 have none. The length and weight, weeks 8 to 41, are
  BabyCenter Australia's average fetal length and weight chart, every week
  from the one table (Jason's call: no Australian health source has one;
  Better Health gives ten weeks and Raising Children refuses automated
  reads). A commercial site, below the bar, accepted for a line that's for
  fun. Its length is crown to rump to week 13, crown to heel from 14 (`to:
  bottom`, `to: heel`), so the jump from 13 to 14 is the measure, not the
  baby.

## One number each (settled 2026-12-10)

Entries disagreed on these; the sources were read again and every entry now
says the one thing:

- Reheating: steaming hot, at least 75 °C (FSANZ; not the NSW Food
  Authority's 60 °C). Mozzarella is a soft cheese: cold, avoid (FSANZ).
- Overdue is from 42 weeks (PBB's overdue page over its glossary).
- Active labour from about 4 cm, contractions about every 3 to 4 minutes;
  each labour guide gives the same call rule and defers to the hospital's own.
- The morphology scan: 18 to 22 weeks, usually about 20.
- Colostrum from about 16 weeks. Meconium black and sticky, then
  greenish-brown.
- Miscarriage: up to 1 in 4 pregnancies; lighter bleeding for around 2 weeks.
- Scans: Medicare pays part and there may be a gap; never "covers the cost".
- Follow-up scans: a low-lying placenta at 32 to 34 weeks; vasa praevia
  confirmed at about 28 to 32.
- Cord clamping: usually once the cord stops pulsating, about a minute.
- ECV from 37 weeks, 36 for a first baby.
- Signs of labour before 37 weeks: contact your midwife, doctor or birth
  unit immediately, and go straight to hospital (PBB's contractions page:
  "call your midwife or doctor for advice and go straight to hospital").
  Every entry and day read that gives the line gives both halves;
  `signs-of-preterm-labour` owns the list and its 000 line. PBB's
  premature-baby and early-signs pages say only "immediately" or "straight
  away", so where an entry cites only those pages the hospital half is ours
  and stricter than the page (see "Stricter than the page, ours" below).
  The waters entries keep their own wording.
- Partners: depression about 1 in 10, anxiety 1 in 6 in pregnancy and 1 in 5
  after (PBB), never mixed with PANDA's combined figure.
- The baby in your room for at least the first 6 months, and up to 12.
- Braxton Hicks: about 30 seconds, sometimes up to 2 minutes.
- The repeat blood count at about 28 weeks; anti-D offered at 28 and 34;
  the glucose tolerance test offered to everyone at 24 to 28.
- A safe job: the same ordinary hours (Fair Work); "the same pay rate" is
  PBB's and SafeWork NSW's, said only in `safe-job-and-no-safe-job-leave`.
- One list of when to stop exercising, in `exercise-in-pregnancy`.
- Antidepressants: most SSRIs are considered safe; don't stop suddenly.
- Zika: men 6 months, women 8 weeks (healthdirect).
- After a stillbirth the postnatal check is at about 6 weeks.
- Alcohol: anyone who drank regularly sees a doctor to stop safely, not
  "stop now" alone.
- **Stricter than the page, ours.** These lines are kept stricter than
  their page on purpose (settled 2026-12-12). Each stands as long as it
  attributes the strictness to no source; a later fact check doesn't reopen
  them:
  - `gastro-and-food-poisoning`: blood or mucus in vomit or poo at "contact
    immediately" (healthdirect: "contact your doctor", no timing).
  - The miscarriage 000 lists (`miscarriage-signs-what-to-do`,
    `heavy-bleeding`, `spotting-and-bleeding-in-early-pregnancy`): chills,
    shortness of breath and a fast heartbeat, on no cited page.
  - `episiotomy` and `perineal-tears`: "contact your doctor or midwife
    straight away if you develop a temperature" (PBB gives no "straight
    away"; no figure is given, since PBB gives none).
  - "Go straight to hospital" for signs of labour before 37 weeks, in
    entries that cite only PBB's premature-baby or early-signs pages.
  - The chest-pain sentence, modelled on `chest-pain` (healthdirect): call
    000 for chest pain that is severe, getting worse, has lasted 10 minutes,
    feels heavy or tight, or comes with breathlessness, nausea, dizziness or
    a cold sweat, or for severe trouble breathing, and call if unsure; any
    other chest pain, stop and see your doctor immediately. It is in the
    exercise entries (`exercise-in-pregnancy`, `staying-active-in-pregnancy`,
    `staying-active`, `walking`, `running`, days/9/5), `anaemia-in-pregnancy`,
    `heartburn`, `antacids`, `reflux-medicines` and `first-days-mum`, whose
    own pages say less (PBB: stop and see your doctor immediately; talk to
    your doctor or midwife straight away).

Duplicates were given one job each and linked both ways (breech, exercise,
the support person, preterm birth, the first visit, the third stage, twins,
leave after a loss, the cord); which entry keeps what is in
`docs/library-critique/`.

## Settled without an entry of their own

Eight planned entries once lacked a source; searched again 2026-11-05 and
closed:

- Written: `chemical-pregnancy` (Pink Elephants for the definition, an
  Australian charity a step below the usual bar, the only Australian page
  that defines it), `term-fundal-placenta`, and from the glossary of
  Queensland Health's Pregnancy Health Record, `term-fhr`, `term-fifths`
  and `term-nad`.
- Merged: `card-one-in-ten-assisted` into `assisted-birth` (it already gives
  the figure); `card-extra-saliva` into `severe-vomiting`, the only official
  word on excess saliva being PBB's on hyperemesis.
- Dropped: `term-nuchal-cord`. No Australian page for parents says what a
  cord around the neck means or what happens; write it only if one appears.
  Unsourced too, and left out: a threshold for engaged ("2/5 or less"),
  the IVF side of a chemical pregnancy, and that extra saliva is common or
  eases after the first trimester.

## Worth reading together

Sources that differ, each entry taking a position: scuba (Better Health's
"reasonably safe to 18 m" against everyone else's avoid), cycling, folic
acid duration, lying on your back (use 16 weeks), exercise amounts (use 2.5
to 5 hours a week), nasal sprays (3 or 5 days), ginger, doxylamine
for sleep, the COVID vaccine, the serum screening window (14–20 or 15–20
weeks).

## Below the bar (recorded 2026-12-12)

Entries that rest on a source short of the bar, kept because nothing
national covers the subject: `baby-coming-now` (a Conversation article by a
midwifery professor and a Queensland hospital leaflet); `term-efw` and
`term-centile` (Mater Mothers' patient page); the termination and autopsy
entries (King Edward Memorial Hospital, Red Nose, Stillbirth Foundation);
massage and TENS (hospital physiotherapy pages); `term-single-umbilical-artery`
(one Victorian clinicians' page); `blood-thinners` (thinly sourced).

## Open

- **Calcium** (2026-12-12): the national guidelines' calcium section is a draft (3 December 2026, consultation to 22 January 2027) that no longer recommends supplements routinely. Five places now say so (`calcium`, `pre-eclampsia`, `pregnancy-supplements`, `aspirin`, `days/14/5`). Recheck once NHMRC approves it or the draft changes.
- **A page a person must open:** `push-present` (the ACCC's gift card page refuses automated readers; the 3-year rule from 1 November 2019 rests on it, and the entry keeps its old `checked:` date).
- **No sources, so never checked:** the ten celebration ideas (`a-question-a-week`, `baby-shower`, `birth-announcement`, `date-nights`, `gender-reveal`, `keepsakes`, `maternity-photos`, `meal-train`, `pregnancy-bingo`, `thank-you-notes`). None states a medical or money fact.
- The questions the 2026-12 fact check left for a decision are in
  `docs/library-critique/fixes/todo.txt`.

- RANZCOG's "Exercise During Pregnancy" leaflet could join the exercise
  entries' sources.
