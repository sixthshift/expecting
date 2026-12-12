---
id: employer-leave-notice
title: Telling your employer about parental leave
ask: When do I have to tell work I'm taking parental leave, and what do I put in writing?
aliases: [notice of parental leave, 10 weeks notice, parental leave letter, confirm leave dates, 4 weeks notice, written notice to employer]
summary: "Each of you who is an employee writes to your own employer at least 10 weeks before your leave starts (week 30 if you'll work until the due date), saying how much leave and the start and end dates, then confirms the dates 4 weeks before."
weeks: [24, 34]
type: payment
topic: paperwork
core: true
stakes: high
sources:
  - title: Fair Work Ombudsman — Applying for parental leave
    url: https://www.fairwork.gov.au/leave/parental-leave/before-parental-leave/applying-for-parental-leave
  - title: Services Australia — How to claim Parental Leave Pay
    url: https://www.servicesaustralia.gov.au/how-to-claim-parental-leave-pay
related: [unpaid-parental-leave, partner-parental-leave, telling-your-employer, casual-employees-parental-leave, employer-paid-parental-leave, parental-leave-pay-claim, extending-parental-leave, flexible-unpaid-parental-leave, changing-jobs-and-redundancy]
checked: 2026-12-12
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
Write to your employer **at least 10 weeks before your leave starts**. The clock runs back from your first day of leave, not from the due date: if you'll work right up to the due date, the letter is due by week 30; if you plan to stop at 36 weeks, by week 26. Aim for week 28 and you're covered either way. This is the formal notice, separate from [telling work you're pregnant](telling-your-employer), which you've probably done long before.

It's a job each. The partner gives the same notice to their own employer, counted from the first day of [their own leave](partner-parental-leave).

## Who this applies to

The right to [unpaid parental leave](unpaid-parental-leave) is for employees who will have worked for their employer for at least 12 months by the due date. [Casuals](casual-employees-parental-leave) qualify if those 12 months were regular and systematic work that would have been expected to continue. If you have less than 12 months, there's no legal right to the leave, so talk to your employer about what they'll agree to.

## What the notice says

It has to be **in writing** and say:

1. **how much leave** you want to take
2. **the date it starts**
3. **the date it ends.**

If you're taking some of it as [flexible days](flexible-unpaid-parental-leave) instead of one block, give the total number of days. Your employer can ask for evidence of the due date, such as a medical certificate, so have one ready. Fair Work has a free template letter.

In the same conversation, ask what [paid leave your employer offers](employer-paid-parental-leave), and tell them you'll be [claiming Parental Leave Pay](parental-leave-pay-claim): they may need to register with Services Australia to pay it to you.

## Four weeks before: confirm

At least 4 weeks before the leave starts, confirm the start and end dates with your employer, and tell them of any change. If you gave notice in week 28 and nothing has moved, this is one line.

## If you miss the 10 weeks, or the baby comes early

You don't lose the leave. If you can't give 10 weeks' notice, give it as soon as you can; that can even be after the leave has started, as when a baby is born early. The same goes for the 4-week confirmation.

You name an end date now, but it isn't final: the first 12 months can later be [extended](extending-parental-leave).
