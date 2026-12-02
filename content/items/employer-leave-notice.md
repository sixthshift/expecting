---
id: employer-leave-notice
title: Telling your employer about parental leave
summary: "Each working parent must give written notice at least 10 weeks before parental leave starts, and confirm the dates 4 weeks before."
weeks: [24, 34]
type: payment
topic: paperwork
core: true
sources:
  - title: Services Australia — How to claim Parental Leave Pay
    url: https://www.servicesaustralia.gov.au/how-to-claim-parental-leave-pay
  - title: Fair Work Ombudsman — Applying for parental leave
    url: https://www.fairwork.gov.au/leave/parental-leave/before-parental-leave/applying-for-parental-leave
checked: 2026-10-29
tasks:
  - id: give-written-leave-notice
    title: Give your employer written notice of parental leave
    due: 28
    who: carrying
    when: { work.carrying: [employee] }
    # 10 weeks before leave starts: week 30 for leave from the due date, until we know the date.
    deadline: { before: leaveStart, weeks: 10, week: 30 }
  - id: confirm-leave-dates
    title: Confirm your leave dates with your employer
    due: 34
    # 4 weeks before leave starts.
    deadline: { before: leaveStart, weeks: 4, week: 36 }
    who: carrying
    when: { work.carrying: [employee] }
  # The partner's own notice, on the same two deadlines, counted from their own leave.
  - id: partner-written-leave-notice
    title: Give your employer written notice of your parental leave
    due: 28
    deadline: { before: leaveStart, weeks: 10, week: 30 }
    who: partner
    when: { work.partner: [employee] }
  - id: partner-confirm-leave-dates
    title: Confirm your leave dates with your employer
    due: 34
    deadline: { before: leaveStart, weeks: 4, week: 36 }
    who: partner
    when: { work.partner: [employee] }
---
Under the National Employment Standards, employees can access up to 12 months of unpaid parental leave initially, and can request up to a further 12 months. Two notice deadlines apply to each working parent:

- **At least 10 weeks before leave starts:** written notice saying how much leave, and the start and finish dates (for continuous leave).
- **At least 4 weeks before:** confirm the start and end dates, and any changes to them.

If leave is planned to start a couple of weeks before the due date, the 10-week notice lands around week 28. If a baby arrives early and notice wasn't possible, you're still entitled to the leave as long as you give notice as soon as possible.

Services Australia says you can take Parental Leave Pay before, during or after any paid or unpaid employer funded leave, including maternity or parental leave, annual leave and long service leave, so ask your employer what they offer.
