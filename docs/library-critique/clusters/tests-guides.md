# tests-guides

## Overall

A sound cluster with a clear split. The entries written from a specialist source for one situation (`vasa-praevia`, `rhd-negative`, `high-chance-result`, `gestational-diabetes`, `low-lying-placenta`) are specific, ordered the way a worried reader thinks, and end on what to do. The entries built by stitching Pregnancy, Birth and Baby pages or reading a handbook aloud (`genetic-counselling`, `anaemia-in-pregnancy`, `paying-for-scans`, `covid-vaccine-in-pregnancy`, `partner-flu-vaccine`, `large-for-dates`) explain the subject but don't answer the question they carry. Red flags are present and well tiered almost everywhere, which is the cluster's real strength. Its real weaknesses are that the "you've been told X" guides open on a definition instead of "what now", that bodies name other entries without linking them (one body link in 31 entries), and that several subjects are covered two or three times by entries that don't know about each other.

## Patterns

- **Definition first, answer later.** The ask is "what happens now / should I worry / what does that change", and the opening is what the condition is. `anaemia-in-pregnancy`, `small-for-dates`, `large-for-dates`, `second-trimester-serum-screening`, `cervical-screening-test`.
- **Citation-speak.** The source is the subject of the sentence. `large-for-dates` ("Queensland's guideline" five times), `covid-vaccine-in-pregnancy` and `partner-flu-vaccine` ("The Handbook says"), `live-vaccines-to-avoid`, `second-trimester-serum-screening` ("the Royal Women's Hospital says it offers"), `gestational-diabetes` (last paragraph), `amniocentesis`.
- **No body links.** Every entry names other entries' subjects in plain text (CVS, amniocentesis, anti-D, the glucose test, NIPT) and leaves the link to `related`. Only `growth-scans` and `small-for-dates` link in the body (both to `baby-moving-less`). `first-blood-tests` names eleven tests that each have an entry and links none.
- **The obvious follow-up is missing: how long, how much.** No screening or diagnostic entry says how long results take (`nipt`, `cvs`, `amniocentesis`, `combined-first-trimester-screening`); `paying-for-scans` has no dollar figure; `partner-flu-vaccine` and `partner-whooping-cough-booster` can't say what the partner pays; `genetic-counselling` says nothing on cost or wait.
- **Stitched pages that disagree with themselves.** `carrier-screening` (Medicare rebate "with no family history needed", then "depending on your family history"), `pre-eclampsia` (prevention said twice; one symptom at two urgencies), `uti-found-on-testing` ("your doctor will decide whether" / "it's important to treat"), `live-vaccines-to-avoid` (yellow fever: not recommended, should receive, weigh it up), `first-blood-tests` (vitamin D under "offered to everyone ... if you're likely to be low").
- **One state's source for everyone.** `large-for-dates` is Queensland's induction guideline; `gestational-diabetes`, `high-blood-pressure-in-pregnancy`, `breech-baby`, `second-trimester-serum-screening` lean on the Royal Women's (Victoria) for practice claims; partner vaccine funding differs by state and neither partner entry says so.
- **Hedge stacks.** "may be offered", "might be advised", "doesn't usually seem to affect" (`gestational-diabetes`), "may recommend ways to help" (`small-for-dates`), "you may be tested ... around this time" (`third-trimester-bloods`, about a test everyone is offered).
- **Metadata that misfiles or collides.** The partner's and COVID vaccine entries and `breech-baby` are topic `tests` while `flu-vaccine` and `whooping-cough-vaccine` are `appointments` and `breech` is `baby`; alias "anterior placenta" on `low-lying-placenta`; "28 week scan / 32 week scan" on `vasa-praevia` and "32 week scan / 36 week scan" on `growth-scans`; "home blood pressure" and "polyhydramnios" as aliases of entries that never mention them; `weeks` on `nipt` [10, 16] and `amniocentesis` [15, 20] end where the test doesn't.

## Best

- `vasa-praevia`: turns a scan report into three distances and what each means, gives honest numbers (two incidence figures, 99% survival when found), a dated plan and four reasons to go in now.
- `rhd-negative`: the clearest explanation in the cluster; plan, the NIPT that may spare the injections, the event list, the 72-hour rule, and what to say on the phone.
- `high-chance-result`: kind without being soft; what the result is and isn't, the offers in order, the choice left with the couple, support worth ringing.

## Worst

- `partner-flu-vaccine` (D): asked about "before the baby comes", never mentions the baby; two paragraphs of Handbook paraphrase, one garbled; no where, cost, timing or task.
- `genetic-counselling`: a careers-page description of a profession; nothing on cost, wait or what the couple does; sentences shared verbatim with `high-chance-result`.
- `large-for-dates`: Queensland's induction guideline read to the reader, gram thresholds and all; the answer to "what does that change?" is the last section.
- `paying-for-scans`: an entry about money without a dollar in it; the keepsake-scan section says only that a website advises discussing it.
- `twins-found-at-a-scan`: `twins-and-multiples` again, sentence for sentence, with "more health checks and ultrasounds" as its answer to "what changes in our care?". (`small-for-dates` and `anaemia-in-pregnancy` are close behind: the first makes "measuring small" mean placental insufficiency and stillbirth, the second ends on heart failure.)

## Overlap and contradictions

- **Breech, three times:** `breech-baby` (tests), `breech` (baby) and `breech-birth` (decision) have near-identical asks and share figures and sentences (3 in 100, ECV about half, 4 in 10 emergency caesarean, hips at 6 weeks), plus `ecv`. `breech-baby` links to neither sibling. "After 37 / after 36 weeks" (`breech-baby`) vs "from 37+0 / 36+0" (`ecv`, `breech-birth`); only `breech-birth` has the 39-week caesarean and "almost 90 in 100".
- **Twins, twice:** `twins-found-at-a-scan` and `twins-and-multiples` duplicate each other and are not linked. "Twice as likely" (found-at-a-scan) vs "more common" (multiples); weeks end at 40 vs 42. Both list DCDA under identical twins as "the most common type of twin pregnancy", which misreads.
- **High blood pressure / pre-eclampsia:** two different risk lists (IVF and "over 40" in one; first pregnancy, 10-year gap, autoimmune in the other); the urgent tier includes "nausea" in one only; `pre-eclampsia` puts sudden swelling, blurred vision and rib pain at two urgencies; the aspirin detail (before 16 weeks) is only in `pre-eclampsia`, though `high-blood-pressure-in-pregnancy` is the one a reader meets first. `nuchal-translucency-scan` says the 12-week scan helps screen for pre-eclampsia; neither blood pressure entry mentions it.
- **Screening, three entries on one window:** `combined-first-trimester-screening`, `nuchal-translucency-scan` and `first-trimester-screening` (outside the cluster) repeat each other; "high risk" in the first two, "high chance" in `high-chance-result`. `paying-for-scans` gives the nuchal scan as "11 to 14 weeks" against 11 to 13+6 everywhere else.
- **CVS vs amniocentesis:** same source family, but `amniocentesis` has an after-care "seek urgent attention" block and `cvs` has none; anti-D "you'll be given" vs "offers".
- **Low placenta follow-up scan:** "32 to 34 weeks" (`low-lying-placenta`, `growth-scans`) vs "28 to 32 weeks" (`vasa-praevia`, for a low-lying placenta too). Possibly two scans for two purposes; no entry says so.
- **Morphology scan:** "18 to 20 weeks" (`low-lying-placenta`, `vasa-praevia`) vs "18 to 22 weeks" (`growth-scans`, `paying-for-scans`, `second-trimester-serum-screening`).
- **Repeat blood count:** "about 28 weeks" (`anaemia-in-pregnancy`, `third-trimester-bloods`) vs "26 to 28 weeks" (`low-platelets`, `full-blood-count` body).
- **Anti-D:** "may be offered" (`rhd-negative`, `anti-d`) vs "you'll be offered" (`third-trimester-bloods`, `first-blood-tests`).
- **Glucose test:** "everyone is offered" (`gestational-diabetes`, `glucose-tolerance-test`) vs "you may be tested" (`third-trimester-bloods`).
- **Vitamin D:** `first-blood-tests` lists it under "offered to everyone"; `pre-eclampsia` lists vitamin D supplements as something a doctor may recommend; REVIEW's call is no routine test or supplement.
- **Carrier screening / genetic counselling / high-chance result** repeat the same counsellor sentences; `genetic-counselling` has no job the other two don't do.
- **Partner vaccines:** two entries for the same person, same visit, same reason; one has a task and a next step, the other neither.

## Gaps

In pregnancy and birth:

- **An unexpected finding at the morphology scan** (a "soft marker", a heart or kidney finding, "come back for another look", referral to maternal fetal medicine). `high-chance-result` covers screening results only; nothing covers the 20-week scan going wrong, the commoner way couples meet this.
- **NIPT that gives no result, or a result for a sex chromosome condition**; and how long any screening or diagnostic result takes. No entry mentions a failed or repeat NIPT.
- **Cholestasis of pregnancy** (itch, bile acids blood test, early birth): mentioned only inside three itch symptom entries; no entry for the person told they have it.
- **Low or high fluid** (`term-polyhydramnios`, `term-oligohydramnios` are terms only; `large-for-dates` has the alias and no text).
- **Home blood pressure monitoring** (an alias of `high-blood-pressure-in-pregnancy`, never discussed).
- **Thalassaemia / haemoglobin carrier results**: named in `first-blood-tests` and `anaemia-in-pregnancy`, no entry.
- **Not immune / positive results from the booking bloods as "what now" guides** exist for rubella and RhD; check hepatitis B positive and a positive antibody screen have the same (not read here).
- **Placenta accreta** and **short cervix / cervical length scan** are terms only; a couple with a previous caesarean and a low placenta would look for the first.
- **A "which scans will I have" overview** linking dating, nuchal, morphology and growth scans: `paying-for-scans` half does it, about cost.
- **Kidney infection** as its own urgency: `uti-found-on-testing` names the signs without a level.

After the birth (briefly): the 6-to-12-week glucose re-test and the blood pressure follow-up after pre-eclampsia are mentioned only in passing; the non-immune rubella vaccine after birth likewise.

## Quotes

Faults:

- `partner-flu-vaccine`: "It's particularly recommended for household contacts of people in high-risk groups, because people in these groups can pass flu on to people who have a higher risk of complications."
- `large-for-dates`: "the guideline lists 3500 g at approximately 36 weeks, 3700 g at approximately 37, 3900 g at approximately 38"
- `covid-vaccine-in-pregnancy`: "The Australian Immunisation Handbook (COVID-19 chapter updated 1 October 2026) says \"not routinely recommended, but\" all pregnant people can consider a dose"
- `paying-for-scans`: "Healthdirect's advice is to discuss having these, or whether an ultrasound is needed, with your obstetrician or GP."
- `gestational-diabetes`: "Pregnancy, Birth and Baby says to then test for type 2 diabetes every 3 years if you're not planning another pregnancy, and especially if you are."
- `genetic-counselling`: "Genetic counsellors are health professionals qualified in both genetics and counselling, with special skills in explaining health information."

At its best:

- `vasa-praevia`: "If they do, it's the baby who loses blood, not the parent, and that is an emergency."
- `high-chance-result`: "A high-chance result means it's more likely a difference is there, not that it is."
