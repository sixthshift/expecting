---
id: booking-in
title: Booking in with your hospital or birth centre
type: moment
topic: appointments
ask: How do we book into a hospital, and by when?
aliases: [book in, booking in, hospital booking, hospital referral, maternity booking, antenatal clinic referral, book the hospital, register with the hospital]
summary: "Booking in gets you a place where you'll give birth, and it starts with your GP's referral: have it sent at the first visit, so the hospital's own first appointment can fall between 10 and 16 weeks."
weeks: [6, 14]
stakes: medium
core: true
when: { booked: not-yet }
sources:
  - title: Pregnancy, Birth and Baby — Maternity care in Australia
    url: https://www.pregnancybirthbaby.org.au/healthcare-and-services/healthcare-professionals-and-services/maternity-care-in-australia
  - title: Pregnancy, Birth and Baby — Having a baby in hospital
    url: https://www.pregnancybirthbaby.org.au/labour-and-birth/preparing-for-birth/having-a-baby-in-hospital
  - title: Pregnancy, Birth and Baby — Midwife
    url: https://www.pregnancybirthbaby.org.au/healthcare-and-services/healthcare-professionals-and-services/midwife
  - title: Pregnancy, Birth and Baby — Having a baby at a birthing centre
    url: https://www.pregnancybirthbaby.org.au/labour-and-birth/preparing-for-birth/having-a-baby-at-a-birthing-centre
  - title: Royal Hospital for Women (South Eastern Sydney LHD) — Pregnancy
    url: https://www.seslhd.health.nsw.gov.au/royal-hospital-for-women/services-clinics/directory/pregnancy
related: [first-antenatal-visit, booking-visit, choosing-a-hospital, choosing-your-model-of-care, birth-centre, changing-your-care]
checked: 2026-12-12
tasks:
  - id: book-in-hospital
    title: Book in with your hospital or birth centre
    who: carrying
    due: 12
---
Booking in gets you a place at the hospital or birth centre where you'll give birth, and usually where your check-ups happen. You can book as soon as the pregnancy is confirmed, and earlier is better: the hospital's own first appointment, [the booking visit](booking-visit), is usually between 10 and 16 weeks.

{% if equals($care, "obstetrician") %}
**With a private obstetrician,** the hospital comes with the doctor.

1. See your GP for a referral to the obstetrician.
2. Ring the obstetrician's rooms for a first appointment, and ask which hospitals they work at and how the hospital booking is made.
3. Ring your health fund and check what it covers at that hospital. There are usually extra costs the fund doesn't cover, such as an anaesthetist or a paediatrician if you need one: [What a private obstetrician costs](obstetrician-out-of-pocket-costs) lists them.
{% else /%}
{% if equals($care, "private-midwife") %}
**With a private midwife,** you book with the midwife directly; no referral is needed. Ask what arrangements they have with the local maternity hospitals. If you're planning a home birth, book into your local hospital as well, through your GP, in case complications arise: it's worth going to that hospital's booking visit even though you plan not to need it.
{% else /%}
**For public care,** you book at the maternity hospital for your area.

1. See your GP ([the first visit](first-antenatal-visit)) and ask them to send a referral to the hospital. If there's more than one in your area you can choose: [Choosing a hospital](choosing-a-hospital).
2. Tell the GP, and the hospital when it rings, which kind of care you'd like: the hospital's antenatal clinic, [shared care with your GP](gp-shared-care), or [a midwifery group practice](midwifery-group-practice). Say so at the start if you'd like a group practice.
3. The hospital contacts you with a date for the booking visit. If a few weeks pass and you've heard nothing, ring its antenatal clinic and ask whether the referral arrived.
{% /if %}
{% /if %}

**A birth centre** is booked the same way, and they're in demand: see your GP as soon as you can to find out what's in your area and get a referral. Some let you refer yourself. More in [Having the baby at a birth centre](birth-centre).

Not sure yet where or with whom? [Choosing your model of care](choosing-your-model-of-care) sets out the options. And a booking isn't final: you can [change later](changing-your-care) if it isn't working.
