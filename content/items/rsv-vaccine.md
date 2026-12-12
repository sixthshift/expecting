---
id: rsv-vaccine
title: The RSV vaccine
ask: What is the RSV vaccine, and when do I have it?
aliases: [RSV, Abrysvo, respiratory syncytial virus, bronchiolitis, RSV shot, nirsevimab]
stakes: medium
related: [whooping-cough-vaccine, flu-vaccine, vaccines-in-one-visit, what-medicare-covers, hepatitis-b-birth-dose]
summary: "A free vaccine from 28 weeks protects the baby from birth against respiratory syncytial virus (RSV), which often puts young babies in hospital."
weeks: [28, 36]
type: moment
topic: appointments
core: true
surprise: true
appointment:
  - Where can I have the RSV vaccine, and when?
sources:
  - title: "Department of Health — Immunisation for pregnancy"
    url: https://www.health.gov.au/topics/immunisation/national-immunisation-program/vaccination-during-pregnancy
  - title: Australian Immunisation Handbook — RSV vaccine in pregnancy
    url: https://immunisationhandbook.health.gov.au/recommendations/pregnant-women-are-recommended-to-receive-an-rsv-vaccine-during-each-pregnancy-to-protect-their-infant
checked: 2026-12-12
tasks:
  - id: book-rsv-vaccine
    title: Book the RSV vaccine
    due: 30
    who: carrying
---
Respiratory syncytial virus (RSV) is a common virus that can cause bronchiolitis and pneumonia in babies. It's most likely to be severe in the first 6 months, often needing a hospital stay.

{% window from=28 to=36 /%}

A single dose of the maternal RSV vaccine (Abrysvo) is recommended **from 28 weeks in each pregnancy**, and it's free under the National Immunisation Program. Antibodies pass through the placenta, so the baby is protected from birth, in their vulnerable early months. It works best if the baby is born at least 2 weeks after the vaccine; if not, the baby is recommended an infant RSV antibody (nirsevimab) for extra protection.

{% if equals($cover, "yes") %}
Seeing a private obstetrician? Ask them where it's done.
{% else /%}
Ask at your next appointment where yours is done.
{% /if %}

If 36 weeks has passed, have it as soon as possible.

It can go in the same visit as the others: see [The three pregnancy vaccines can be one visit](vaccines-in-one-visit).

{% ask "Where should I get the RSV vaccine, and can I have it on the same day as whooping cough?" /%}

{% ask "If the baby comes within 2 weeks of the vaccine, will they need the infant antibody?" /%}
