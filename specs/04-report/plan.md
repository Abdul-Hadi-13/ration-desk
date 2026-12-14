# Plan: Monthly report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach

Extend the same pure rules module so a requested calendar month is turned into one report from the saved families and saved successful ration records already held by `createRationDesk`. Validate the month first and refuse invalid months with a clear `Result` error; never throw and never produce a partial report. Add a `csv` string to the successful report so the exact CSV can be tested as exported behavior, and let the page download that string. Build the whole feature test-first: one fixed-data test per acceptance criterion in `tests/04-report.test.ts`, then the smallest rule change that makes that group pass. Features 1 to 3 stay unchanged; no new libraries are added.

## 2. Files

| File | New or changed | What it does |
|---|---|---|
| `tests/04-report.test.ts` | New | 46 tests, one for every R22-R26 criterion, using the fixed made-up families and dates from the spec. |
| `lib/ration-desk.ts` | Changed | Validates `YYYY-MM`, changes `getMonthlyReport` to return `Result<MonthlyReport>`, adds `csv` to the report, and builds familiesServed, byArea, stockUsed and notServed from closure data. |
| `app/report/page.tsx` | New | Month input, Show report action, summary/area/item tables, masked not-served list, and Download CSV action. Calls rules only. |
| `app/page.tsx` | Changed | Adds a link to the new report page. |
| `app/globals.css` | Changed only if needed | Small styles for the report page if the existing form/table styles are not enough. |
| `specs/04-report/tasks.md` | New | Ordered 30-minute-or-less tasks, tests before code, with rule numbers and Done-when checks. |

## 3. Data

No new saved state is stored. The report reads the existing `families` and `distributions` arrays from the desk closure and uses `getData`/`createRationDesk(saved)` only to keep those arrays available after reload. Old saved data with no distributions gives an all-zero report.

Example saved data used by the tests (made-up values only):

```text
{
  version: 2,
  families: [
    { name: "Ali Raza", cnic: "42101-1234567-1", phone: "03001234567", area: "Orangi", members: 4, income: 32000, status: "eligible" }
  ],
  stock: { flour: 60, rice: 40, sugar: 20, oil: 20, daal: 20 },
  distributions: [
    {
      cnic: "42101-1234567-1",
      date: "2026-12-14",
      month: "2026-12",
      slip: "S-0001",
      packageSize: "Small",
      amounts: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ],
  nextSlipNumber: 2
}
```

Example successful report for the 2026-12 report described in R26-a:

```text
{
  familiesServed: 2,
  byArea: { "Naya Nazimabad": 1, Orangi: 1, Korangi: 0, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 },
  notServed: ["42701-*******-7", "42601-*******-6"],
  csv: "section,label,value\nsummary,month,2026-12\nsummary,familiesServed,2\n..."
}
```

`notServed` holds masked CNICs only. Full CNICs remain inside saved family/distribution records and are never placed in the report object or CSV string.

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk` | `saved?: DeskData` | `RationDesk` | Unchanged. Supplies families and distributions to the report. R22-R25. |
| `getMonthlyReport` | `month: string` in `YYYY-MM` form | `Result<MonthlyReport>` | Changed from the plain stub. Invalid month gives a clear refusal and no report; valid month gives report fields plus `csv`. R22-R26. |
| `isValidReportMonth` (internal) | `month: string` | `boolean` | Checks exactly four digits, dash, two digits, month 01 to 12. R22. |
| `emptyAreaCounts` (internal) | none | counts for all five areas at 0 | Ensures every area is shown. R23. |
| `emptyItemCounts` (internal) | none | counts for all five items at 0 | Ensures every item is shown. R24. |
| `reportForMonth` (internal) | `families`, `distributions`, valid `month` | report fields without CSV | Distinct served families, area counts, item sums, masked not-served CNICs in registration order. R22-R25. |
| `buildReportCsv` (internal) | report fields and valid `month` | `string` | Exact header and row order from R26. |
| `maskCnic` | full CNIC | masked CNIC | Reused; no new masking rule. R25-R26. |
| Download CSV action (UI) | `report.csv` | browser CSV download | Downloads the exact string from the rules; no CSV logic in the page. R26. |

The only exported signature/output changes are `getMonthlyReport` becoming a `Result` and `MonthlyReport` gaining a `csv` string. No other export is added, renamed or removed.

## 5. Screens

Add a report page at `/report`, linked from the home page. The volunteer enters a month as `YYYY-MM` and chooses Show report. On success the page shows the month, familiesServed, a table with all five areas, a table with all five items, and the masked CNICs of eligible families not served, in registration order. On refusal the page shows only the clear invalid-month message and shows no report or download button.

A Download CSV action saves the exact `csv` string returned by the rules. The page never builds report numbers or CSV rows itself, never displays a full CNIC, and never shows phone, income or family name in the CSV. The page may default the month field to the browser's current month; this default is not used by the tests.

## 6. Test plan

One test per acceptance criterion. All rule tests live in `tests/04-report.test.ts`; every test name starts with its criterion ID and uses fixed made-up data and fixed months.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a | Zero successful rations in 2026-12 gives familiesServed 0. | `tests/04-report.test.ts` |
| R22-b | One Small ration for Ali gives familiesServed 1. | `tests/04-report.test.ts` |
| R22-c | Ali Small plus Hira Large gives familiesServed 2. | `tests/04-report.test.ts` |
| R22-d | Refused review family Sara is not counted. | `tests/04-report.test.ts` |
| R22-e | Rations in 2026-11 and 2027-01 are not counted in 2026-12. | `tests/04-report.test.ts` |
| R22-f | Refused duplicate attempt does not add a served family. | `tests/04-report.test.ts` |
| R22-g | Month 2026-01 is accepted at the lowest month. | `tests/04-report.test.ts` |
| R22-h | Month 2026-00 is refused just below the lowest month. | `tests/04-report.test.ts` |
| R22-i | Month 2026-02 is accepted just above the lowest month. | `tests/04-report.test.ts` |
| R22-j | Month 2026-12 is accepted at the highest month. | `tests/04-report.test.ts` |
| R22-k | Month 2026-13 is refused just above the highest month. | `tests/04-report.test.ts` |
| R22-l | Month 2026-11 is accepted just below the highest month. | `tests/04-report.test.ts` |
| R22-m | Month 2026-1 is refused for one-digit month part. | `tests/04-report.test.ts` |
| R22-n | Month 2026-012 is refused for three-digit month part. | `tests/04-report.test.ts` |
| R22-o | Empty month is refused. | `tests/04-report.test.ts` |
| R23-a | Ali and Hira serve Orangi 1 and Naya Nazimabad 1; other areas 0. | `tests/04-report.test.ts` |
| R23-b | No rations still shows all five areas at 0. | `tests/04-report.test.ts` |
| R23-c | Only Ali serves Orangi 1; others 0. | `tests/04-report.test.ts` |
| R23-d | Ali and Imran both from Orangi give Orangi 2. | `tests/04-report.test.ts` |
| R23-e | Review/not-eligible families in Korangi/Lyari leave those areas at 0. | `tests/04-report.test.ts` |
| R23-f | Serving Naya Nazimabad does not add to Orangi. | `tests/04-report.test.ts` |
| R24-a | Small plus Large totals flour 30, rice 15, sugar 6, oil 6, daal 6. | `tests/04-report.test.ts` |
| R24-b | No rations gives all five item totals 0. | `tests/04-report.test.ts` |
| R24-c | One Small ration gives flour 10, rice 5, sugar 2, oil 2, daal 2. | `tests/04-report.test.ts` |
| R24-d | One Large ration gives flour 20, rice 10, sugar 4, oil 4, daal 4. | `tests/04-report.test.ts` |
| R24-e | Two Small rations give flour 20, rice 10, sugar 4, oil 4, daal 4. | `tests/04-report.test.ts` |
| R24-f | Rations in other months add nothing to 2026-12. | `tests/04-report.test.ts` |
| R24-g | Refused duplicate does not change item totals. | `tests/04-report.test.ts` |
| R24-h | Item totals are package amounts used, not stock left in store. | `tests/04-report.test.ts` |
| R25-a | Only Ali and Hira served gives masked Bilal then masked Ayesha in registration order. | `tests/04-report.test.ts` |
| R25-b | All eligible families served gives empty notServed. | `tests/04-report.test.ts` |
| R25-c | Only Ayesha not served gives exactly one masked entry. | `tests/04-report.test.ts` |
| R25-d | Only Ali and Hira served gives exactly two masked entries. | `tests/04-report.test.ts` |
| R25-e | Review and not-eligible families never appear in notServed. | `tests/04-report.test.ts` |
| R25-f | Ali served only in 2026-11 appears as not served in 2026-12. | `tests/04-report.test.ts` |
| R25-g | Every entry is 15 masked characters and no full CNIC appears. | `tests/04-report.test.ts` |
| R25-h | Bilal appears before Ayesha because he was registered first. | `tests/04-report.test.ts` |
| R26-a | Exact CSV header and all rows for Ali plus Hira in 2026-12. | `tests/04-report.test.ts` |
| R26-b | Zero report still has header, zero counts, and notServed rows for eligible families. | `tests/04-report.test.ts` |
| R26-c | One served family gives summary familiesServed 1 and four notServed rows. | `tests/04-report.test.ts` |
| R26-d | Two served families give summary familiesServed 2. | `tests/04-report.test.ts` |
| R26-e | All eligible served gives no notServed rows. | `tests/04-report.test.ts` |
| R26-f | One not-served eligible family gives one `cnic-1` row. | `tests/04-report.test.ts` |
| R26-g | Two not-served eligible families give `cnic-1` and `cnic-2` rows in order. | `tests/04-report.test.ts` |
| R26-h | CSV has no full CNIC, name, phone or income. | `tests/04-report.test.ts` |
| R26-i | Invalid month 2026-13 refuses and produces no CSV. | `tests/04-report.test.ts` |

Total: 46 tests. The page check for the download button is a manual check in the last task; it is not used to replace any rule test.

## 7. Risks

- The stub `getMonthlyReport` currently throws. Tests must be written first and should fail before the rules are built; after implementation, no code path may throw for a user mistake.
- Changing `getMonthlyReport` to a `Result` and adding `csv` to `MonthlyReport` are approved output changes. Full `npm test` and `npm run build` will catch callers that still expect the old shape.
- Month validation must be exact string plus number checks. Do not parse with a date helper that accepts overflow such as `2026-13`.
- Full CNICs live only in saved family/distribution records. Report tests must assert masked values, and CSV tests must fail if a raw CNIC, phone, income or name appears.
- CSV row order and newline style must come from one rule helper so the tested string and downloaded string cannot drift.
- Saved data may lack distributions (old Feature 1/2 saves); the report must produce zeros instead of failing.
- Distribution records could contain more than one entry for a CNIC in a month if saved data is hand-edited. familiesServed and byArea count distinct families; stockUsed still sums every successful record.
- No DOM test library is installed. Rule tests cover CSV content; the UI download is checked by hand and by build output.
