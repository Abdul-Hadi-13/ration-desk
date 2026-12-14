# Spec: Distribution day

- Feature: 03 Distribution
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
- Date: 2026-12-14

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal

The desk needs a reliable way to give monthly ration to registered families without duplicates or stock mistakes. Volunteers use this feature on distribution day to confirm a family is registered and eligible, give the correct package, reduce stock safely, and issue a slip number. This protects limited stock, prevents one family from collecting twice in the same month, and keeps a record for the monthly report.

## 2. User stories

- As a desk volunteer, I want to give ration only to an eligible registered family, so that ration goes to the right families.
- As a desk volunteer, I want the app to refuse review or not-eligible families with clear messages, so that I know what to do next.
- As a desk volunteer, I want a duplicate ration attempt in the same month to be refused, so that one family cannot collect twice.
- As a desk volunteer, I want ration to be refused when stock is not enough, so that stock never becomes wrong or negative.
- As a desk volunteer, I want a slip number and slip details after a successful ration, so that the family and desk have a clear record.
- As a supervisor, I want every refusal to change nothing, so that stock, records, and slip numbers stay trustworthy.

## 3. Rules

- R16: Only a family whose saved status is eligible can receive ration. A family saved as review is refused with a clear message that a supervisor must check it first. A family saved as not eligible is refused with a clear message that the family is not eligible. The review and not-eligible messages are different.
- R16a: When several checks fail, only the first reason in this order is shown: (1) date is not valid, (2) CNIC is not registered, (3) family is not eligible (review or not eligible), (4) family already received ration this month, (5) not enough stock.
- R17: A CNIC that is not in the register is refused with a clear “not registered” message. A CNIC in the wrong format is also treated as not registered. The CNIC is not trimmed and not corrected. The not-registered message shows no CNIC at all, not even masked.
- R18: A family can receive ration only once in the same calendar month as the given date. The month is taken from the given date (for example 2026-12-01 to 2026-12-31 are the same month). A family that already received ration in that month is refused, even on a different day in the same month. 2026-12-31 and 2027-01-01 are different months, so the January attempt is allowed. A refused try does not count as a ration. Pressing the give-ration action twice for the same family in the same month gives ration once.
- R18a: The date must be a real calendar date written in `YYYY-MM-DD` form. The month used by R18 is taken from this date. Invalid or wrongly formatted dates are refused. The screen shows today's date by default and the volunteer can change it. Any real date is accepted, past or future.
- R19: The ration package is decided by family size using the Feature 2 rule and amounts: Small for 1 to 4 members, Large for 5 or more members. If any item does not have enough stock for that package, the ration is refused and nothing changes. The refusal message names every item that is not enough. Stock that is exactly enough is accepted and leaves 0 in that item.
- R20: When ration is given, stock for the five items goes down by the package amounts. Stock never goes below 0. The low-stock warning from Feature 2 updates after each successful ration.
- R21: Every given ration gets a slip number in the form `S-0001`: the letter S, a dash, and a counter with at least 4 digits. The counter starts at S-0001 and goes up by 1 for each given ration. A refused try does not use a slip number. A slip number is never used twice. The counter continues after the page is reloaded. Every successful ration is remembered with the family, the date, the slip number, and the amounts used, so Feature 4 can count families, areas, and stock used by month; this memory is kept after a reload.

## 4. Acceptance criteria

### R16: Eligibility

- R16-a: Given an eligible family (Ali Raza, CNIC 42101-1234567-1, 4 members, Rs 32,000 income) and enough stock for a Small package, when the volunteer gives ration on 2026-12-14, then the ration is accepted.
- R16-b: Given a review family (Sara Khan, CNIC 42201-2345678-2, 1 member, Rs 8,001 income) and enough stock, when the volunteer gives ration on 2026-12-14, then the ration is refused with a message that a supervisor must check the family first.
- R16-c: Given a not-eligible family (Usman Ali, CNIC 42301-3456789-3, 1 member, Rs 12,001 income) and enough stock, when the volunteer gives ration on 2026-12-14, then the ration is refused with a message that the family is not eligible.
- R16-d: Given a review family and a not-eligible family, when each is refused, then the two refusal messages are different.

### R16a: Check order

- R16a-a: Given a CNIC is not registered and the date is also invalid (2026-02-30), when the volunteer gives ration, then the date-invalid reason is shown first.
- R16a-b: Given a review family (Sara Khan, CNIC 42201-2345678-2, 1 member, Rs 8,001 income) is registered but stock is not enough, when the volunteer gives ration on 2026-12-14, then the review reason is shown (not the stock reason) and nothing changes.
- R16a-c: Given an eligible family already received ration this month and stock is also not enough, when the volunteer tries again in the same month, then the already-received reason is shown (not the stock reason).

### R17: Not registered

- R17-a: Given no family is registered with CNIC 42401-4567890-4, when the volunteer gives ration on 2026-12-14, then the ration is refused with a not-registered message.
- R17-b: Given no family is registered with CNIC 42401-4567890-4, when the volunteer enters ` 42401-4567890-4 ` (with spaces) on 2026-12-14, then the ration is refused as not registered and the input is not trimmed or fixed.
- R17-c: Given no family is registered with CNIC 4240145678904 (wrong format), when the volunteer gives ration on 2026-12-14, then the ration is refused as not registered.
- R17-d: Given a not-registered CNIC is refused, when the message is shown, then the message shows no CNIC at all, not even masked.

### R18: Once a month

- R18-a: Given an eligible family has already received ration on 2026-12-01, when the volunteer tries again on 2026-12-15 (same month), then the ration is refused.
- R18-b: Given an eligible family received ration on 2026-12-31, when the volunteer gives ration on 2027-01-01, then the ration is accepted because the month is different.
- R18-c: Given an eligible family received ration on 2026-11-30, when the volunteer gives ration on 2026-12-01, then the ration is accepted because the month is different.
- R18-d: Given an eligible family received ration on 2026-12-01, when the volunteer tries again on 2026-12-01, then the ration is refused.
- R18-e: Given an eligible family received ration on 2026-12-01, when the volunteer gives ration on 2026-12-31, then the ration is refused because it is the same calendar month.
- R18-f: Given an eligible family was refused because it already received ration this month, when the refusal happens, then no ration record is added and no slip number is used.
- R18-g: Given an eligible family and enough stock, when the volunteer presses give-ration twice for the same family in the same month, then ration is given once and the second attempt is refused.
- R18-h: Given an eligible family received ration on 2026-12-01 and the data is saved and loaded again, when the volunteer tries again on 2026-12-15, then the ration is refused because the family already received ration in that month.

### R18a: Date

- R18a-a: Given a valid eligible family and enough stock, when the volunteer gives ration with date 2026-02-30, then the ration is refused because the date is not valid and nothing changes.
- R18a-b: Given a valid eligible family and enough stock, when the volunteer gives ration with date 2027-02-29, then the ration is refused because the date is not valid and nothing changes.
- R18a-c: Given a valid eligible family and enough stock, when the volunteer gives ration with date 2028-02-29, then the ration is accepted because the date is valid.
- R18a-d: Given a valid eligible family and enough stock, when the volunteer gives ration with date 2026-13-01, then the ration is refused because the date is not valid.
- R18a-e: Given a valid eligible family and enough stock, when the volunteer gives ration with date 14-12-2026, then the ration is refused because the date format is not valid.
- R18a-f: Given a valid eligible family and enough stock, when the volunteer gives ration with an empty date, then the ration is refused because the date is not valid.

### R19: Package and stock

- R19-a: Given an eligible family with 4 members (Small package), when ration is given, then the package uses flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg.
- R19-b: Given an eligible family with 5 members (Large package), when ration is given, then the package uses flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg.
- R19-c: Given a 4-member eligible family and stock flour 10, rice 5, sugar 2, oil 2, daal 2, when ration is given, then the ration is accepted and flour becomes 0.
- R19-d: Given a 4-member eligible family and stock flour 9, rice 5, sugar 2, oil 2, daal 2, when ration is given, then the ration is refused and nothing changes.
- R19-e: Given a 4-member eligible family and stock flour 11, rice 5, sugar 2, oil 2, daal 2, when ration is given, then the ration is accepted and flour becomes 1.
- R19-f: Given a 5-member eligible family and stock flour 20, rice 10, sugar 4, oil 4, daal 4, when ration is given, then the ration is accepted and flour becomes 0.
- R19-g: Given a 5-member eligible family and stock flour 19, rice 10, sugar 4, oil 4, daal 4, when ration is given, then the ration is refused and nothing changes.
- R19-h: Given a 5-member eligible family and stock flour 21, rice 10, sugar 4, oil 4, daal 4, when ration is given, then the ration is accepted and flour becomes 1.
- R19-i: Given a 4-member eligible family and stock flour 10, rice 5, sugar 2, oil 1, daal 2, when ration is given, then the ration is refused and the message names oil as not enough.
- R19-j: Given a 4-member eligible family and stock flour 9, rice 4, sugar 2, oil 1, daal 2, when ration is given, then the ration is refused and the message names every item that is not enough (flour, rice, oil).
- R19-k: Given a 1-member eligible family (Small package) and enough stock, when ration is given on 2026-12-14, then the ration is accepted and the Small package is used.
- R19-l: Given a 20-member eligible family (Large package) and enough stock, when ration is given on 2026-12-14, then the ration is accepted and the Large package is used.
- R19-m: Given a new desk with stock flour 0, rice 0, sugar 0, oil 0, daal 0 and an eligible family, when the volunteer gives ration on 2026-12-14, then the ration is refused and the message names all five items as not enough.

### R20: Stock goes down

- R20-a: Given a 4-member eligible family and stock flour 30, rice 20, sugar 10, oil 10, daal 10, when ration is given on 2026-12-14, then stock becomes flour 20, rice 15, sugar 8, oil 8, daal 8.
- R20-b: Given a 5-member eligible family and stock flour 40, rice 20, sugar 8, oil 8, daal 8, when ration is given on 2026-12-14, then stock becomes flour 20, rice 10, sugar 4, oil 4, daal 4.
- R20-c: Given stock is exactly enough for a Small package, when ration is given, then each item becomes 0 and stock never goes below 0.
- R20-d: Given flour 41, rice 20, sugar 10, oil 10, daal 10 before a 4-member ration (flour is not low by Feature 2), when ration is given and stock becomes flour 31, rice 15, sugar 8, oil 8, daal 8, then the low-stock warning updates to name flour, rice, sugar, oil, and daal.
- R20-e: Given a refusal happens because one item is short, when the refusal is shown, then all five stock amounts remain exactly the same as before.
- R20-f: Given an invalid date, when the ration is refused, then stock, ration records, and the next slip number remain the same as before.
- R20-g: Given a not-registered CNIC, when the ration is refused, then stock, ration records, and the next slip number remain the same as before.
- R20-h: Given a review or not-eligible family, when the ration is refused, then stock, ration records, and the next slip number remain the same as before.
- R20-i: Given a family that already received ration this month, when the ration is refused, then stock, ration records, and the next slip number remain the same as before.
- R20-j: Given not-enough stock, when the ration is refused, then stock, ration records, and the next slip number remain the same as before.
- R20-k: Given a successful ration is given, when the data is saved and loaded again, then stock, the ration record (family, date, slip number, amounts) and the slip counter are the same as before reload.

### R21: Slip number

- R21-a: Given no ration has been given before, when the first eligible ration is given, then the slip number is `S-0001`.
- R21-b: Given the first ration used `S-0001`, when the next eligible ration is given, then the slip number is `S-0002`.
- R21-c: Given the next slip number would be `S-0002` and a ration attempt is refused, when a later eligible ration is given successfully, then that successful ration uses `S-0002` (the refused try used no number).
- R21-d: Given a successful ration was given and slip `S-0001` was recorded, when the data is saved and loaded again, then the next successful ration uses `S-0002`.
- R21-e: Given several successful rations are recorded, when slip numbers are checked, then no slip number is used twice.
- R21-f: Given the last successful ration used slip `S-9999`, when the next eligible ration is given, then the slip number is `S-10000`.
- R21-g: Given a new desk, when a family is registered as eligible (Ali Raza, 42101-1234567-1, 03001234567, Orangi, 4 members, Rs 32,000), stock is added (flour 10, rice 5, sugar 2, oil 2, daal 2), and ration is given on 2026-12-14, then the result is slip `S-0001` and stock becomes flour 0, rice 0, sugar 0, oil 0, daal 0.
- R21-h: Given a successful ration is given, when the slip is shown on the page, then it shows slip number, family name, masked CNIC, area, date, package size, and the five amounts. (Checked by hand on the page, because the rules return only the slip number and package.)

## 5. Edge cases

- A date must be a real calendar date in `YYYY-MM-DD` form. Invalid or wrongly formatted dates are refused (for example 2026-13-01, 2026-02-30, 2027-02-29, 14-12-2026, empty). 2028-02-29 is valid. Any real date is accepted, past or future.
- The distribution screen shows today's date by default, and the volunteer can change it before giving ration.
- When several checks fail, only the first reason in this order is shown: (1) date is not valid, (2) CNIC not registered, (3) family not eligible (review or not eligible), (4) already received this month, (5) not enough stock.
- A wrong-format CNIC is treated as not registered (no trimming, no fixing). The not-registered message shows no CNIC at all, not even masked.
- A refused try changes nothing: no stock change, no ration record, no slip-number use.
- Pressing give-ration twice for the same family in the same month results in one successful ration only.
- “Same month” means the same calendar month of the given date; month edges cross correctly (2026-11-30 to 2026-12-01, 2026-12-31 to 2027-01-01).
- Stock exactly enough is allowed and leaves 0 in that item; stock never goes below 0.
- Slip counter starts at S-0001, increases by 1 for each given ration, skips refused tries, is never reused, continues after reload, and goes from `S-9999` to `S-10000`.
- Every successful ration record keeps family identity, date, slip number, and amounts used so Feature 4 can count families, areas, and stock used by month; this memory survives reload.
- Features 1 and 2 rules/behavior are not changed by Feature 3: family status meanings stay the same, package size rule/amounts stay the same, stock rules stay the same, and the low-stock warning still follows Feature 2 (it only updates after successful rations).

## 6. Not included

- Editing or undoing a given ration.
- Printing the slip.
- SMS or WhatsApp messages.
- The monthly report (Feature 4).
- The supervisor approving a review family.
- Changing family registration rules (Feature 1) or stock/package rules (Feature 2).

## 7. Questions and client answers

| Question | Answer | Source |
|---|---|---|
| R16: Which families can receive ration? | Only a family saved as "eligible" gets ration. | Brief + Assumption, waiting for lead |
| R16: What happens for a review family? | Refused with a message that a supervisor must check it first. | Assumption, waiting for lead |
| R16: What happens for a not-eligible family? | Refused with a message that it is not eligible; message is different from review. | Assumption, waiting for lead |
| R16a: If several checks fail, which message is shown? | Only the first reason in this order: date invalid, CNIC not registered, family not eligible, already received this month, not enough stock. | Assumption, waiting for lead |
| R17: What happens when a CNIC is not registered? | Refused with a "not registered" message. | Brief + Assumption, waiting for lead |
| R17: What happens when CNIC format is wrong? | Treated as not registered; no trimming, no fixing. | Assumption, waiting for lead |
| R17: Can the not-registered message show a CNIC? | No. The not-registered message shows no CNIC at all, not even masked. | Assumption, waiting for lead |
| R18: What does “once a month” mean? | The calendar month of the given date (2026-12-01 to 2026-12-31 same month). | Assumption, waiting for lead |
| R18: Can a family get ration again on a different day in the same month? | No. It is refused. | Assumption, waiting for lead |
| R18: Are 2026-12-31 and 2027-01-01 the same month? | No. They are different months, so the January ration is allowed. | Assumption, waiting for lead |
| R18: Does a refused try count or use a slip number? | No. A refused try does not count as a ration and does not use a slip number. | Assumption, waiting for lead |
| R18: What if the give-ration action is pressed twice? | Ration is given once for the same family in the same month. | Assumption, waiting for lead |
| R18a: Which date formats/values are valid? | Must be a real date in `YYYY-MM-DD` (e.g. 2026-12-14). Refused: 2026-13-01, 2026-02-30, 2027-02-29, 14-12-2026, empty. Accepted: 2028-02-29. Any real date is accepted. | Assumption, waiting for lead |
| R18a: What date is shown by default? | The screen shows today's date by default; volunteer can change it. | Assumption, waiting for lead |
| R19: Which package is used? | Small for 1-4 members, Large for 5+ members, using Feature 2 rule and amounts (not redefined). | Brief + Assumption, waiting for lead |
| R19: What if any item is short? | Refuse and change nothing; message names every item that is not enough. | Brief + Assumption, waiting for lead |
| R19: Is stock that is exactly enough accepted? | Yes. It is accepted and leaves 0 in that item. | Assumption, waiting for lead |
| R20: What happens to stock after a successful ration? | Reduce the five items by the package amounts; stock never goes below 0; Feature 2 low-stock warning updates. | Brief + Assumption, waiting for lead |
| R21: What is the slip number format? | `S-0001` style: `S-`, counter with at least 4 digits; starts at S-0001 and increments by 1 per given ration. | Brief + Assumption, waiting for lead |
| R21: Does a refused try consume a slip number? | No. Numbers are never reused and counter continues after reload. | Assumption, waiting for lead |
| R21: What happens after S-9999? | The next slip number is `S-10000`. | Assumption, waiting for lead |
| R21: What is remembered after a successful ration? | Family, date, slip number, and amounts used (for Feature 4 monthly counts). Kept after reload. | Assumption, waiting for lead |
| R21: What does the slip show? | Slip number, family name, masked CNIC, area, date, package size, and the five amounts. | Assumption, waiting for lead |
| Exact message wording and slip layout? | Decided later in the plan. | Assumption, waiting for lead |

## 8. Change log

- v1 (2026-12-14): first draft for Feature 3 (Distribution day, R16-R21) based on CLIENT-BRIEF.md and client meeting answers (lead approval pending).
- v2 (2026-12-14): moved criteria to their owning rules (added R18a and R16a), split refusal/no-side-effect and slip criteria, clarified not-registered message has no CNIC, added reload/S-10000/zero-stock cases.