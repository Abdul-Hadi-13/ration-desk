# Spec: Monthly report

- Feature: 04 Monthly report
- Status: Draft
<!-- Draft = being written. Checked = you checked it against the brief. Done = merged. -->
- Date: 2026-12-14

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal

At the end of each month the desk cannot tell from the paper register how many families were helped, which areas were missed, or how much stock was used. The supervisor needs one trustworthy report made only from saved family records and successful ration records. The report must show every area and every item, list eligible families who did not get ration, and be downloadable as a CSV file. No full CNIC may ever appear.

## 2. User stories

- As a supervisor, I want to see how many families got ration in a month, so that I can report the month's work.
- As a supervisor, I want the count for every area, including areas with 0, so that I can see which areas were missed.
- As a desk volunteer, I want to see how much flour, rice, sugar, oil and daal was used, so that I can plan the next stock order.
- As a supervisor, I want the masked CNICs of eligible families who did not get ration, so that I can follow up with them.
- As a desk volunteer, I want to download the report as a CSV file, so that I can keep or share a simple record.
- As a supervisor, I want a wrong month to be refused clearly, so that I do not report the wrong month by mistake.

## 3. Rules

- R22: For a requested calendar month in YYYY-MM form, the report counts how many different families received ration in that month. Only saved successful ration records count. Refused attempts, review families, not-eligible families, and records from other months do not count. A family is counted once per month. The month must be real: the year part has four digits and the month part is 01 to 12. An invalid month is refused with a clear message and no report is produced.
- R23: The report shows how many of the counted families from R22 belong to each of the five areas: Naya Nazimabad, Orangi, Korangi, Lyari and Malir. All five areas are always shown, with 0 when nobody from that area got ration. The area comes from the saved family record for the family who got ration. Exact area names are used; no area is guessed or added.
- R24: The report shows how much of each of the five items was given in successful rations in the requested month. The items are flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). The amount is the sum of the package amounts from those ration records. An item with no ration in that month shows 0. Current stock left in the store is not part of this rule.
- R25: The report lists the eligible families who did not get ration in the requested month. A family is listed when its saved status is eligible and it has no successful ration record in that month. The list is in the order the families were registered. Review and not-eligible families are never listed. A family that got ration in another month is still listed as not served for this month. Every listed CNIC is masked as 42101-*******-1: first 5 digits, seven stars, last digit. A full CNIC is never shown in the report or in the CSV.
- R26: The report can be downloaded as a CSV file. The CSV has a header row with exactly these three columns: section,label,value. The rows appear in this order: a summary row for the month, a summary row for familiesServed, one row for each of the five areas in the order Naya Nazimabad, Orangi, Korangi, Lyari, Malir, one row for each item in the order flour, rice, sugar, oil, daal, and one row for each not-served masked CNIC with labels cnic-1, cnic-2 and so on in registration order. The CSV contains no names, phone numbers, income values or full CNICs. An invalid month produces no CSV.

## 4. Acceptance criteria

The examples below use these made-up families, registered in this order. Stock is added as needed so the example rations succeed unless stated otherwise.

1. Ali Raza, CNIC 42101-1234567-1, phone 03001234567, Orangi, 4 members, income Rs 32,000, saved as eligible.
2. Sara Khan, CNIC 42201-2345678-2, phone 03001234568, Korangi, 1 member, income Rs 8,001, saved as review.
3. Usman Ali, CNIC 42301-3456789-3, phone 03001234569, Lyari, 1 member, income Rs 12,001, saved as not eligible.
4. Bilal Khan, CNIC 42701-7890123-7, phone 03001234573, Malir, 20 members, income Rs 160,000, saved as eligible.
5. Hira Khan, CNIC 42401-3456789-3, phone 03001234570, Naya Nazimabad, 5 members, income Rs 40,000, saved as eligible.
6. Ayesha Khan, CNIC 42601-6789012-6, phone 03001234572, Lyari, 1 member, income Rs 8,000, saved as eligible.
7. Imran Khan, CNIC 42801-8901234-8, phone 03001234574, Orangi, 2 members, income Rs 16,000, saved as eligible.

### R22: Families served

- R22-a: Given no successful ration was given in 2026-12, when the volunteer asks for the 2026-12 report, then familiesServed is 0 (at the zero limit).
- R22-b: Given Ali got a Small ration on 2026-12-14, when the volunteer asks for the 2026-12 report, then familiesServed is 1 (just above zero, at one).
- R22-c: Given Ali got a Small ration on 2026-12-14 and Hira got a Large ration on 2026-12-31, when the volunteer asks for the 2026-12 report, then familiesServed is 2 (just above one).
- R22-d: Given review family Sara was refused on 2026-12-15 with enough stock, when the 2026-12 report is shown, then Sara is not counted and familiesServed is 0.
- R22-e: Given Ali got ration on 2026-11-30 and Hira got ration on 2027-01-01, when the volunteer asks for the 2026-12 report, then familiesServed is 0 because both rations are in other months.
- R22-f: Given Ali got ration on 2026-12-14 and a second attempt for Ali on 2026-12-20 was refused, when the 2026-12 report is shown, then familiesServed is 1 because the refused attempt does not count.
- R22-g: Given the requested month is 2026-01, when the report is asked for, then it is accepted (at the lowest month, 01).
- R22-h: Given the requested month is 2026-00, when the report is asked for, then it is refused with a clear message and no report is produced (just below the lowest month).
- R22-i: Given the requested month is 2026-02, when the report is asked for, then it is accepted (just above the lowest month).
- R22-j: Given the requested month is 2026-12, when the report is asked for, then it is accepted (at the highest month, 12).
- R22-k: Given the requested month is 2026-13, when the report is asked for, then it is refused with a clear message and no report is produced (just above the highest month).
- R22-l: Given the requested month is 2026-11, when the report is asked for, then it is accepted (just below the highest month).
- R22-m: Given the requested month is 2026-1, when the report is asked for, then it is refused because the month part is one digit instead of two (just below the required length).
- R22-n: Given the requested month is 2026-012, when the report is asked for, then it is refused because the month part is three digits instead of two (just above the required length).
- R22-o: Given the requested month is empty, when the report is asked for, then it is refused with a clear message and no report is produced.

### R23: Families served by area

- R23-a: Given Ali from Orangi and Hira from Naya Nazimabad got ration in 2026-12, when the report is shown, then byArea is Naya Nazimabad 1, Orangi 1, Korangi 0, Lyari 0 and Malir 0.
- R23-b: Given no family got ration in 2026-12, when the report is shown, then all five areas are still present and each count is 0 (at the zero limit).
- R23-c: Given only Ali from Orangi got ration in 2026-12, when the report is shown, then Orangi is 1 (just above zero) and the other four areas are 0.
- R23-d: Given Ali and Imran, both from Orangi, got ration in 2026-12, when the report is shown, then Orangi is 2 (just above one) and the other four areas are 0.
- R23-e: Given Sara from Korangi is review and Usman from Lyari is not eligible, when the 2026-12 report is shown, then Korangi is 0 and Lyari is 0 even though both families exist.
- R23-f: Given only Hira from Naya Nazimabad got ration in 2026-12, when the report is shown, then Naya Nazimabad is 1 and Orangi is 0; serving one area does not add to another area.

### R24: Items used

- R24-a: Given Ali got a Small ration (flour 10, rice 5, sugar 2, oil 2, daal 2) and Hira got a Large ration (flour 20, rice 10, sugar 4, oil 4, daal 4) in 2026-12, when the report is shown, then stockUsed is flour 30, rice 15, sugar 6, oil 6 and daal 6.
- R24-b: Given no ration was given in 2026-12, when the report is shown, then all five stockUsed values are 0 (at the zero limit).
- R24-c: Given only Ali got a Small ration in 2026-12, when the report is shown, then stockUsed is flour 10, rice 5, sugar 2, oil 2 and daal 2 (just above zero).
- R24-d: Given only Hira got a Large ration in 2026-12, when the report is shown, then stockUsed is flour 20, rice 10, sugar 4, oil 4 and daal 4.
- R24-e: Given Ali and Imran each got a Small ration in 2026-12, when the report is shown, then stockUsed is flour 20, rice 10, sugar 4, oil 4 and daal 4 (two rations, just above one).
- R24-f: Given Ali got a Small ration on 2026-11-30 and Hira got a Large ration on 2027-01-01, when the 2026-12 report is shown, then all five stockUsed values are 0.
- R24-g: Given Ali got a Small ration on 2026-12-14 and a duplicate attempt on 2026-12-20 was refused, when the report is shown, then stockUsed is still flour 10, rice 5, sugar 2, oil 2 and daal 2.
- R24-h: Given the store started with flour 100, rice 100, sugar 100, oil 100 and daal 100 and only Ali got ration in 2026-12, when the report is shown, then stockUsed is flour 10, rice 5, sugar 2, oil 2 and daal 2, not the stock left in the store.

### R25: Eligible families not served

- R25-a: Given all seven example families are registered and only Ali and Hira got ration in 2026-12, when the report is shown, then notServed is exactly 42701-*******-7 followed by 42601-*******-6, in that registration order (Bilal registered before Ayesha).
- R25-b: Given all five eligible families Ali, Bilal, Hira, Ayesha and Imran got ration in 2026-12, when the report is shown, then notServed is empty (at the zero limit).
- R25-c: Given every eligible family except Ayesha got ration in 2026-12, when the report is shown, then notServed has exactly one entry, 42601-*******-6 (just above zero).
- R25-d: Given only Ali and Hira got ration in 2026-12, when the report is shown, then notServed has exactly two entries (just above one), in registration order.
- R25-e: Given Sara is review and Usman is not eligible and neither got ration in 2026-12, when the report is shown, then neither 42201-*******-2 nor 42301-*******-3 appears in notServed.
- R25-f: Given Ali got a ration on 2026-11-30 only, when the 2026-12 report is shown, then 42101-*******-1 appears in notServed because Ali did not get ration in December.
- R25-g: Given any family appears in notServed, when the value is shown, then it is exactly 15 characters (5 digits, dash, 7 stars, dash, 1 digit) and no full CNIC appears anywhere in the report.
- R25-h: Given Bilal was registered before Ayesha, when the 2026-12 report is shown, then Bilal's masked CNIC appears before Ayesha's masked CNIC even though both are in the same month.

### R26: CSV download

- R26-a: Given Ali and Hira got ration in 2026-12, when the volunteer downloads the 2026-12 CSV, then the content is exactly:

```csv
section,label,value
summary,month,2026-12
summary,familiesServed,2
area,Naya Nazimabad,1
area,Orangi,1
area,Korangi,0
area,Lyari,0
area,Malir,0
item,flour,30
item,rice,15
item,sugar,6
item,oil,6
item,daal,6
notServed,cnic-1,42701-*******-7
notServed,cnic-2,42601-*******-6
```

- R26-b: Given no ration was given in 2026-12, when the CSV is downloaded, then the header is still present, summary,familiesServed is 0, all five area values are 0, all five item values are 0, and notServed rows exist for all eligible families in registration order (at the zero count limit).
- R26-c: Given only Ali got ration in 2026-12, when the CSV is downloaded, then summary,familiesServed is 1 (just above zero) and there are four notServed rows.
- R26-d: Given Ali and Hira got ration in 2026-12, when the CSV is downloaded, then summary,familiesServed is 2 (just above one).
- R26-e: Given all eligible families got ration in 2026-12, when the CSV is downloaded, then there are no notServed rows (at the zero not-served limit).
- R26-f: Given only Ayesha is eligible and not served in 2026-12, when the CSV is downloaded, then there is exactly one notServed row: notServed,cnic-1,42601-*******-6 (just above zero).
- R26-g: Given Bilal and Ayesha are the only eligible families not served in 2026-12, when the CSV is downloaded, then there are exactly two notServed rows labelled cnic-1 and cnic-2 in registration order (just above one).
- R26-h: Given any report is downloaded, when the CSV is opened, then it contains no full CNIC, no name, no phone number and no income value; the only CNIC text is masked in notServed value cells.
- R26-i: Given the requested month is 2026-13, when the volunteer tries to download the CSV, then the request is refused with the same clear message as R22-k and no CSV is produced.

## 5. Edge cases

- Asking for a report never changes families, stock, ration records or slip numbers.
- A past or future month is allowed when the YYYY-MM form is real; only invalid months are refused.
- The report counts distinct families. Feature 3 already refuses a second ration in one month, but the report still counts each family once.
- Review and not-eligible families are excluded from familiesServed, byArea and notServed.
- notServed uses the saved status at the time of the report; this version does not change family status.
- All five areas and all five items appear even when their value is 0.
- The CSV row order is fixed: summary rows, then areas, then items, then not-served rows.
- The CSV labels cnic-1, cnic-2 and so on are only positions; they are not private data.
- Month limits are explicit: 01 is accepted, 00 is refused, 02 is accepted, 12 is accepted, 13 is refused, 11 is accepted. One-digit and three-digit month parts are refused, and an empty month is refused.
- Count limits are explicit: 0, 1 and 2 are all valid report results for familiesServed, area counts, item usage counts and notServed rows; 0 is not treated as missing.
- The report works after the page is reloaded because it uses saved family and ration records.
- A month with no activity still produces a valid report with zeros, not a refusal.

## 6. Not included

- Editing or undoing a family, a ration or a saved status.
- Printing a PDF report.
- Sending the CSV by email, SMS or WhatsApp.
- Charts or dashboards.
- The supervisor approving a review family.
- Changing the family rules from Feature 1, the stock rules from Feature 2 or the distribution rules from Feature 3.

## 7. Questions and client answers

| Question | Client's answer |
|---|---|
| Which file should hold this spec? | `specs/04-report/spec.md`. `specs/01-families/spec.md` stays as Feature 1. |
| What happens for an invalid month such as 2026-13, 2026-00, 2026-1, 2026-012 or empty? | Refuse with a clear message. Produce no report and no CSV. A later change card may update the function signature so the refusal is a Result instead of a thrown error. |
| Should the report show full CNICs? | No. Every CNIC in the report and in the CSV is masked as 42101-*******-1. |
| What is the CSV shape? | Header `section,label,value`, then summary rows, one row per area, one row per item, and one row per not-served masked CNIC labelled cnic-1, cnic-2 and so on. |
| Which limits need at/just below/just above criteria? | Report-month limits (01/00/02 and 12/13/11) and report-count limits (0/1/2), not all numeric limits from earlier features. |

## 8. Change log

- v1 (2026-12-14): first draft for Feature 4 (Monthly report, R22 to R26) based on CLIENT-BRIEF.md and the lead's answers. Added real-number Given/When/Then criteria, CSV row order, CNIC masking, invalid-month refusal, and at/just below/just above limits.
