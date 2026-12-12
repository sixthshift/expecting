# tests-terms

## Overall

Twenty-six entries in two hands. The unprefixed ones (`rubella-immunity`, `urine-culture`, `syphilis-screening`, the hepatitis pair) are the children of `first-blood-tests`: each takes one line of a pathology form and says what it is, why it's done and what a result leads to, and at their best they are exactly what a term should be. The `term-` ones are the Pregnancy, Birth and Baby glossary lightly reworded: correct, but most say no more than a dictionary, and the three that matter most (`term-nipt`, `term-cvs`, `term-amniocentesis`) sit beside a full entry on the same test and don't link to it. Nothing misleads except `term-pre-eclampsia`, but a third of the cluster is thin or duplicated, and none of the 13 unprefixed terms has a body link. There is no partner anywhere, including where one plainly has a part (syphilis, chlamydia, hepatitis B, the other parent's blood group).

On the ids: the long-id entries (`hepatitis-b-screening` and its siblings; they carry no `term-` prefix) are not guides in the wrong type. At 170 to 250 words with no headings they do the term's job, and better than the `term-` ones. Three are the exception, each a topic and not a word someone heard: `neural-tube-defect-screening` (a small guide, half of it about folic acid), `early-diabetes-test` (a "why me" note that wants to be a section of `glucose-tolerance-test` or `gestational-diabetes`) and `term-bp-and-urine` (a heading, duplicating `what-happens-at-each-visit`). What the type costs the good ones is the `appointment` question: a term may carry none, so `rubella-immunity` can't offer "Am I immune to rubella?" and `blood-group-and-antibodies` can't offer "What's my blood group?", the questions these entries exist to prompt. `vaccines-in-one-visit` is a card about vaccines and belongs with them, not under `tests`.

## Patterns

- **A glossary term that dead-ends beside its full entry.** `term-nipt` (no link to `nipt`), `term-cvs` (none to `cvs`), `term-amniocentesis` (none to `amniocentesis`); `related` on each goes only to other glossary terms.
- **No body links.** None of the 13 unprefixed terms has a single `[text](id)`; they name anti-D, CVS, NIPT, gestational diabetes and the 28-week bloods in prose. `blood-group-and-antibodies`, `screening-vs-diagnostic`, `full-blood-count`. Only `term-doppler` and `term-pre-eclampsia` link.
- **The definition without the why or the next step.** `term-afi` (no range, no "what if"), `term-bp-and-urine` (no numbers), `ctg-monitoring` (one reason, the rarest), `term-pre-eclampsia` (the summary repeated).
- **Source seams.** `sti-screening` (two consecutive sentences describing the test, disagreeing), `hiv-screening` ("at the Royal Women's Hospital it comes with counselling"), `hepatitis-c-screening` (five clipped sentences), `vitamin-d-test` ("(August 2026)"), `vaccines-in-one-visit` ("The Department of Health says…", "the Handbook says…").
- **The ask promises more than the body gives.** `syphilis-screening` ("why again later?": never says), `ctg-monitoring` ("why am I on the monitor?"), `hepatitis-c-screening` ("what does it mean for the baby?": no chance given), `term-bp-and-urine` ("every visit": urine isn't), `vitamin-d-test` (the answer comes fourth).
- **No partner.** `syphilis-screening` and `sti-screening` (a partner is tested and treated, or it comes back), `hepatitis-b-screening` (household vaccination), `blood-group-and-antibodies` (the other parent's group).
- **The summary is the whole entry.** `early-diabetes-test` (a 50-word summary), `syphilis-screening`, `neural-tube-defect-screening`.
- **Metadata drift.** `term-` entries have no `weeks` even where the test has a window (`term-cvs`, `term-nipt`, `term-amniocentesis`); `term-ctg` repeats aliases ("the trace", "belts" twice each); `term-nipt` is `stakes: low`; `term-pre-eclampsia` is a condition under `tests`; `term-cvs` cites the amniocentesis page and not the CVS one.

## Best

- `rubella-immunity`: why, what the result means, what happens and when, with the one surprising fact (the vaccine waits until after the birth) said plainly.
- `urine-culture`: answers "why send it to the lab" and "why treat it if I feel fine" in six sentences, and ends on honest reassurance.
- `screening-vs-diagnostic`: the concept every screening entry depends on, explained so the next entry makes sense.

## Worst

- `term-pre-eclampsia`: the body is the summary; calls signs "symptoms" for a condition most people don't feel; high stakes, 95 words, wrong topic.
- `term-afi`: a reader holding a number learns nothing about it; copied from `amniotic-fluid`.
- `ctg-monitoring`: duplicates `term-ctg` and fails its own ask.
- `sti-screening`: an unfinished edit left in, and gonorrhoea is in the title but never discussed.
- `neural-tube-defect-screening`: a guide in a term's clothes that spends half its words on pre-conception folic acid at week 15.

## Overlap and contradictions

- `ctg-monitoring` / `term-ctg` / `the-babys-heartbeat`: the same sentence three times (records heart rate and contractions continuously, two sensors, soft belt). Two terms for one word; keep one.
- `term-doppler` / `fetal-heartbeat-check` / `card-home-dopplers` / `term-pinard`: the home-doppler warning appears in three; `fetal-heartbeat-check` is `term-doppler` plus `term-pinard` in one.
- `term-pre-eclampsia` / `pre-eclampsia` / `signs-of-pre-eclampsia`: the term adds nothing, and its "Symptoms include high blood pressure" sits against "most people notice no symptoms" in the other two.
- `term-nipt` / `nipt`, `term-cvs` / `cvs`, `term-amniocentesis` / `amniocentesis`: duplicates without links. Small disagreements: CVS "between 11 and 13 weeks" vs "11 weeks and 13 weeks 6 days"; amniocentesis "after 15 weeks" vs "from 15 weeks"; `term-cvs` leaves out the miscarriage risk the other three state.
- `neural-tube-defect-screening` / `term-neural-tube-defect`: same facts, no link. Serum screening "14 to 20 weeks" here, "15 to 20" in `second-trimester-serum-screening` and `nipt`. The scan "18 to 20 weeks" here, "18 to 22" in `the-babys-heartbeat`. Folic acid "0.5 mg" here, "at least 400 micrograms" in `folic-acid`.
- `term-afi` / `amniotic-fluid`: the term is one paragraph of the guide.
- `term-bp-and-urine` / `urine-culture` / `what-happens-at-each-visit`: three accounts of the urine test, none linking the others; the "from 28 weeks, if your blood pressure is raised" line is worded differently in each.
- `vitamin-d-test` / `first-blood-tests`: the term (and REVIEW.md) says no routine test; the moment lists vitamin D under "Offered to everyone at the first visit".
- `hiv-screening` ("Most people are offered") / `first-blood-tests` ("Offered to everyone").
- `blood-group-and-antibodies` ("Almost 2 in 10", "You'll be offered anti-D") / `rhd-negative` ("Around 17 in every 100") / `anti-d` ("may be offered").
- `full-blood-count`: "about 28 weeks" in its summary, "26 to 28" in its body, `weeks` to 30.
- `hepatitis-b-screening`: summary "most babies don't catch it" vs body "Untreated, the baby has a very high chance of infection", unreconciled.

## Gaps

In pregnancy and birth:

- **Thalassaemia / haemoglobin screening.** Named in `first-blood-tests` as "sometimes added"; no entry and no term. The partner is tested too, so it is one of the few tests with a real partner part.
- **Ferritin / iron studies.** The word on the form after a low full blood count; only passing mentions in `iron` and `anaemia-in-pregnancy`.
- **HbA1c and OGTT as words.** `early-diabetes-test` uses both; HbA1c appears in only two entries and is never explained in plain words.
- **Blood pressure numbers.** No entry says how to read "130/85"; the 140 over 90 line lives only inside `signs-of-pre-eclampsia`.
- **Doppler on a scan report.** `term-doppler` covers only the handheld device; the umbilical artery Doppler is mentioned in `growth-scans` and `small-for-dates` but has no term.
- **Scan and screening report words:** estimated fetal weight (no mention anywhere), centile (only in `term-sga`, `large-for-dates`), soft markers (none), PAPP-A (none).
- **Bile acids / liver function.** The blood test for itching; one mention, in `itchy-palms-and-soles`.
- **Thyroid test (TSH).** `thyroid-pointer` exists; no term for the test.
- **Chickenpox (varicella) immunity** as an early blood test: only inside `chickenpox-exposure`.
- **The practicalities of bloods:** reading a pathology form, whether to fast, how long results take and how you get them. `first-blood-tests` has one paragraph on where and cost.
- **Kleihauer test** (after a bleed or a knock, for RhD negative readers): no mention anywhere.
- **What a CTG result is called** ("reassuring", "non-reassuring", "normal trace"): neither CTG term says.

After the birth: covered where checked (`newborn-bloodspot-screening`, `card-heel-prick-72-hours`); nothing to add from this cluster.

## Quotes

Faults:

- `sti-screening`: "the test can be a urine sample or a vaginal swab you take yourself. The test is a urine sample, a swab or a blood test, depending on the sexually transmitted infection (STI)."
- `term-pre-eclampsia`: "Symptoms include high blood pressure and protein in the urine."
- `term-afi`: "There is a wide range of healthy levels."
- `hiv-screening`: "at the Royal Women's Hospital it comes with counselling before and after."
- `term-pinard`: "In labour they may place a Pinard or a Doppler on your abdomen and listen to the heartbeat that way."
- `hepatitis-c-screening`: "Treatment is best when you're not pregnant. Your doctor will help choose the safest way to give birth."

At its best:

- `urine-culture`: "The lab checks it for bacteria, which can find an infection even when you have no symptoms."
- `screening-vs-diagnostic`: "A high-chance result isn't a diagnosis, and a screen can miss some babies who have it."
