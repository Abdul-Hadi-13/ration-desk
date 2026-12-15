# Tasks: Monthly report

- Plan: specs/04-report/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R22): Write fixed test data/helpers and tests R22-a to R22-f for served-family counts: zero, one, two, refused review family, other months, and refused duplicate. | Files: `tests/04-report.test.ts` | Done when: the six tests run and fail because the report rule is still the `Not built yet` stub.
- [x] 2 (R22): Write tests R22-g to R22-o for report-month limits: 01, 00, 02, 12, 13, 11, one-digit month, three-digit month, and empty month. | Files: `tests/04-report.test.ts` | Done when: the nine tests run and fail before month validation exists.
- [x] 3 (R22): Change `getMonthlyReport` to return a `Result`, add exact `YYYY-MM` validation, and refuse invalid months with one clear message and no report. | Files: `lib/ration-desk.ts` | Done when: R22-g to R22-o pass and no report test throws.
- [x] 4 (R22): Build `familiesServed` from saved successful distributions for the requested month; count distinct family CNICs and ignore refusals and other months. | Files: `lib/ration-desk.ts` | Done when: R22-a to R22-f pass and earlier Feature 1-3 tests still pass.
- [x] 5 (R23): Write tests R23-a to R23-f for all five areas, zero counts, one and two served families in one area, review/not-eligible exclusion, and no cross-area counting. | Files: `tests/04-report.test.ts` | Done when: the six tests run and fail before byArea is built.
- [x] 6 (R23): Build `byArea` from the served families' saved areas using `AREAS` order, with 0 for every area that has nobody served. | Files: `lib/ration-desk.ts` | Done when: R23-a to R23-f pass and R22 tests still pass.
- [x] 7 (R24): Write tests R24-a to R24-h for item totals: Small plus Large, zero, one Small, one Large, two Small, other months, refused duplicate, and package-used not stock-left. | Files: `tests/04-report.test.ts` | Done when: the eight tests run and fail before stockUsed is built.
- [x] 8 (R24): Build `stockUsed` by summing package amounts from successful ration records in the requested month, in `ITEMS` order, with 0 for unused items. | Files: `lib/ration-desk.ts` | Done when: R24-a to R24-h pass and R22-R23 tests still pass.
- [x] 9 (R25): Write tests R25-a to R25-h for eligible not-served families: order, empty/one/two entries, review/not-eligible exclusion, other-month serving, masking length, and full-CNIC absence. | Files: `tests/04-report.test.ts` | Done when: the eight tests run and fail before notServed is built.
- [x] 10 (R25): Build `notServed` from eligible families registered order with no ration record in the month; reuse `maskCnic` and return masked CNICs only. | Files: `lib/ration-desk.ts` | Done when: R25-a to R25-h pass and R22-R24 tests still pass.
- [x] 11 (R26): Write tests R26-a to R26-i for exact CSV content, zero/one/two counts, no not-served rows, one/two not-served rows, no private fields, and invalid-month refusal with no CSV. | Files: `tests/04-report.test.ts` | Done when: the nine tests run and fail because the report has no `csv` field yet.
- [x] 12 (R26): Add the approved `csv` string to `MonthlyReport` and build rows in one helper: header, summary month/familiesServed, areas, items, then `cnic-1`, `cnic-2` masked not-served values. | Files: `lib/ration-desk.ts` | Done when: R26-a to R26-i pass and all R22-R25 tests still pass.
- [x] 13 (R22-R26): Add the report page and home link: month input, Show report, summary/area/item tables, masked not-served list, and Download CSV using `report.csv`; no rules in UI. | Files: `app/report/page.tsx`, `app/page.tsx`, `app/globals.css` (only if needed) | Done when: manual check confirms correct tables, masked CNICs only, invalid-month refusal, a downloaded CSV matching R26-a, and `npm run build` passes.
- [x] 14 (R22-R26): Run the focused report tests, then full `npm test`, then `npm run build`; report the real output and tick only passing tasks. | Files: `specs/04-report/tasks.md` (tick only) | Done when: all commands are green, output is pasted into the report, and every completed task is ticked.

Total tests added: 46, one for each acceptance criterion in `specs/04-report/spec.md`.

> The CSV is checked by rule tests as exported behavior. The browser download button is a manual UI check because no DOM test library is installed and no new library is allowed.
> Do not set the spec status to Done in this pass; AGENTS.md forbids editing a spec file except ticking `tasks.md`.
