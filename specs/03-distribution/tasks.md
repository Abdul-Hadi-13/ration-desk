# Tasks: Distribution day

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R16): Write test R16-a for an eligible family receiving ration and fixed test data/helpers (new desk, eligible/review/not-eligible families, stock setup) in `tests/03-distribution.test.ts`. | Files: `tests/03-distribution.test.ts` | Done when: the test runs and fails because distribution rules are not built yet.
- [x] 2 (R16): Implement the smallest `distribute` path for an eligible registered family with enough stock: find family, pick Small/Large package, deduct stock, return `ok` with slip/package. Keep it minimal but do not break Feature 1. | Files: `lib/ration-desk.ts` | Done when: R16-a passes.
- [x] 3 (R16): Write tests R16-b, R16-c, R16-d for review/not-eligible refusals and different messages. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [x] 4 (R16): Add eligibility refusals for `review` and `not_eligible` with the two different messages; change nothing on refusal. | Files: `lib/ration-desk.ts` | Done when: R16-a to R16-d pass.
- [x] 5 (R16a): Write tests R16a-a, R16a-b, R16a-c for check order (date before not-registered, review before stock, already-received before stock). | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail for the wrong reason/order.
- [ ] 6 (R16a): Enforce R16a reason order in `distribute` so only the first failing reason is returned. | Files: `lib/ration-desk.ts` | Done when: R16a-a to R16a-c pass and earlier R16 tests still pass.
- [ ] 7 (R17): Write tests R17-a, R17-b, R17-c, R17-d for not-registered CNIC, no trimming, wrong-format-as-not-registered, and no CNIC in message. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 8 (R17): Add not-registered handling (exact CNIC lookup, no trim/correction) with a message that contains no CNIC at all. | Files: `lib/ration-desk.ts` | Done when: R17-a to R17-d pass.
- [ ] 9 (R18a): Write tests R18a-a to R18a-f for real `YYYY-MM-DD` date validation (invalid calendar dates/formats/empty refused; 2028-02-29 accepted). | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 10 (R18a): Implement strict date validation (real calendar date, `YYYY-MM-DD` only) and return the date-invalid message first; invalid date changes nothing. | Files: `lib/ration-desk.ts` | Done when: R18a-a to R18a-f pass.
- [ ] 11 (R18): Write tests R18-a to R18-e for same-month refusal and month-edge acceptance. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 12 (R18): Record/check distributions by family CNIC and calendar month from the given date; refuse same-month repeats; allow different months. | Files: `lib/ration-desk.ts` | Done when: R18-a to R18-e pass.
- [ ] 13 (R18): Write tests R18-f, R18-g, R18-h for no record/slip on refused duplicate, double-press gives once, and reload keeps duplicate-month block. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 14 (R18): Make duplicate-month refusal side-effect free and persist distribution records through `getData`/`createRationDesk(saved)`. | Files: `lib/ration-desk.ts` | Done when: R18-f to R18-h pass.
- [ ] 15 (R19): Write tests R19-a to R19-e for Small package amounts and exact/short/over stock behavior. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 16 (R19): Implement Small package amounts and stock-availability check for Small families; refuse when short and change nothing. | Files: `lib/ration-desk.ts` | Done when: R19-a to R19-e pass.
- [ ] 17 (R19): Write tests R19-f to R19-j for Large package amounts, exact/short/over stock, and missing-item naming (one and many). | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 18 (R19): Implement Large package amounts and missing-item message naming every short item in `ITEMS` order. | Files: `lib/ration-desk.ts` | Done when: R19-f to R19-j pass.
- [ ] 19 (R19): Write tests R19-k, R19-l, R19-m for 1-member Small, 20-member Large, and zero-stock names all five items. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 20 (R19): Handle package edge sizes and zero-stock case using the same package/shortage logic. | Files: `lib/ration-desk.ts` | Done when: R19-k to R19-m pass.
- [ ] 21 (R20): Write tests R20-a to R20-c for stock reduction (Small/Large) and exact-enough leaves zero. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 22 (R20): Deduct package amounts from stock on success; never let stock go below 0. | Files: `lib/ration-desk.ts` | Done when: R20-a to R20-c pass.
- [ ] 23 (R20): Write tests R20-d and R20-e for low-stock warning update after ration and no stock change on short-stock refusal. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail (or R20-d is blocked by missing Feature 2 threshold rule; stop and ask).
- [ ] 24 (R20): Make low-stock warning reflect current stock after successful ration; keep refusal path side-effect free. | Files: `lib/ration-desk.ts` | Done when: R20-d and R20-e pass, or R20-d is reported blocked with the exact missing Feature 2 rule.
- [ ] 25 (R20): Write tests R20-f to R20-j proving invalid date/not-registered/ineligible/already-received/not-enough-stock refusals leave stock, ration records, and next slip unchanged. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 26 (R20): Ensure every refusal path returns before mutating stock/records/slip counter. | Files: `lib/ration-desk.ts` | Done when: R20-f to R20-j pass.
- [ ] 27 (R21): Write tests R21-a to R21-c for first/second slip and refused try not consuming a slip number. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 28 (R21): Implement slip counter/format (`S-0001`, 4+ digits) incremented only on success. | Files: `lib/ration-desk.ts` | Done when: R21-a to R21-c pass.
- [ ] 29 (R21): Write tests R21-d to R21-f for reload persistence, no reuse, and `S-9999` to `S-10000`. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 30 (R21): Persist/restore slip counter and distribution records in saved data; support counters beyond 9999. | Files: `lib/ration-desk.ts` | Done when: R21-d to R21-f pass.
- [ ] 31 (R20, R21): Write tests R20-k and R21-g for reload keeping stock/record/slip counter and the end-to-end new-desk scenario. | Files: `tests/03-distribution.test.ts` | Done when: the new tests run and fail.
- [ ] 32 (R20, R21): Finalize saved-data guard/copying so old Feature 1 data still loads and new stock/distributions/slip state round-trips safely. | Files: `lib/ration-desk.ts` | Done when: R20-k and R21-g pass and Feature 1 tests still pass.
- [ ] 33 (R16-R21): Add the distribution page UI: CNIC/date inputs (date defaults to today), Give ration action, refusal message, and success slip showing slip number, family name, masked CNIC, area, date, package size, and five amounts. Use `maskCnic`; no rule logic in UI. | Files: `app/distribution/page.tsx`, `app/page.tsx` (link only if needed), `app/globals.css` | Done when: manual check confirms R21-h fields, masked CNIC only, default date shown, and `npm run build` passes.
- [ ] 34 (R16-R21): Run focused distribution tests, then full `npm test`, then `npm run build`; record real output. Do not mark spec Done. | Files: `specs/03-distribution/tasks.md` (tick only) | Done when: commands are run, output is reported, and tasks are ticked only for passing work.

> R21-h is a manual/UI check because rules return only slip number and package and no DOM test library is installed.
> R20-d depends on Feature 2 low-stock warning behavior; if the threshold/rule is missing, stop and ask before guessing.
> The last task does not set the spec status to Done, because AGENTS.md forbids editing a spec file except ticking this file.
