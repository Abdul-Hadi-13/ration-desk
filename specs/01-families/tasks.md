# Tasks: Register a family

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R1): Write the shared fixed test data (`validInput`, `newDesk`) and tests R1-a to R1-m in `tests/ration-desk.test.ts`. Each test builds its own desk; a test that registers two families gives them different CNICs and phones. Do not change `lib/` yet. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and fail on the missing name rule.
- [ ] 2 (R1): Build `cleanName` (trim ends, collapse inner spaces), the 2-to-60 length check and the allowed characters (letters in English or Urdu, spaces, dot, hyphen, apostrophe); add the smallest `createRationDesk`, `registerFamily` and `getFamily` that make Task 1 pass. | Files: `lib/ration-desk.ts` | Done when: R1-a to R1-m pass.
- [ ] 3 (R2): Write tests R2-a to R2-k with fixed made-up CNICs. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the invalid-CNIC tests fail.
- [ ] 4 (R2): Build `isValidCnic`: exactly 5 digits, a dash, 7 digits, a dash and 1 digit; no trimming. | Files: `lib/ration-desk.ts` | Done when: R2-a to R2-k pass and R1-a to R1-m still pass.
- [ ] 5 (R3): Write tests R3-a to R3-h with fixed made-up phones. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the invalid-phone tests fail.
- [ ] 6 (R3): Build `isValidPhone`: exactly 11 digits, starts with `03`, no `+92`, spaces or dashes; no trimming. | Files: `lib/ration-desk.ts` | Done when: R3-a to R3-h pass and earlier tests still pass.
- [ ] 7 (R4): Write tests R4-a to R4-e. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the invalid-area tests fail.
- [ ] 8 (R4): Build `isValidArea` with `AREAS.includes(area)` and exact spelling/case; do not lowercase or trim. | Files: `lib/ration-desk.ts` | Done when: R4-a to R4-e pass and earlier tests still pass.
- [ ] 9 (R5): Write tests R5-a to R5-g. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the invalid-member tests fail.
- [ ] 10 (R5): Build `isValidMembers`: `Number.isInteger(members)` and 1 to 20 inclusive. | Files: `lib/ration-desk.ts` | Done when: R5-a to R5-g pass and earlier tests still pass.
- [ ] 11 (R6): Write tests R6-a to R6-g. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the invalid-income tests fail.
- [ ] 12 (R6): Build `isValidIncome`: `Number.isInteger(income)` and 0 to 10,000,000 inclusive. | Files: `lib/ration-desk.ts` | Done when: R6-a to R6-g pass and earlier tests still pass.
- [ ] 13 (R7): Write tests R7-a to R7-d. R7-a uses an unused phone so only the CNIC duplicate is triggered; R7-c uses a different phone, as agreed with the lead. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and R7-a and R7-b fail.
- [ ] 14 (R7): Build `findFamilyByCnic` and the duplicate-CNIC message; save only when the CNIC is not already registered. The message has no CNIC yet; Task 22 adds the masked form. | Files: `lib/ration-desk.ts` | Done when: R7-a to R7-d pass and earlier tests still pass.
- [ ] 15 (R7a): Write tests R7a-a to R7a-h with fixed made-up families, including the review family and the cross-area case. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the duplicate-phone tests fail.
- [ ] 16 (R7a): Build `findFamilyByPhone` (exact 11-digit match across all saved families) and the fixed message `This phone number is already registered. Check the number you typed; if it is correct, ask the supervisor.` Do not include any CNIC. | Files: `lib/ration-desk.ts` | Done when: R7a-a to R7a-h pass and earlier tests still pass.
- [ ] 17 (R8): Write tests R8-a to R8-f for 1 member. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the boundary tests fail where the status is still the placeholder.
- [ ] 18 (R8): Build `decideStatus` with exact division and no rounding: `income / members <= 8000` eligible, `<= 12000` review, otherwise not eligible; save the status. | Files: `lib/ration-desk.ts` | Done when: R8-a to R8-f pass and earlier tests still pass.
- [ ] 19 (R8): Write tests R8-g to R8-r for 3, 4 and 20 members, the saved review/not-eligible status, and the income extremes. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and the multi-member and saved-status tests fail.
- [ ] 20 (R8): Apply the same thresholds to every family size with `income <= 8000 * members` and `income <= 12000 * members`; save review and not-eligible families like eligible ones. | Files: `lib/ration-desk.ts` | Done when: R8-a to R8-r pass and earlier tests still pass.
- [ ] 21 (R9): Write tests R9-a to R9-d: the masked family-list value, the masked success value, the masked duplicate-CNIC message, and the 15-character shape. Use `maskCnic` directly for the list and success checks; no DOM library is installed. R9-c registers with the full CNIC and checks the message. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and fail.
- [ ] 22 (R9): Build `maskCnic` (first 5 digits, `-*******-`, last digit) and use it in the duplicate-CNIC message. The page uses it in Tasks 25 to 27. | Files: `lib/ration-desk.ts` | Done when: R9-a to R9-d pass and earlier tests still pass.
- [ ] 23 (R10): Write tests R10-a to R10-d: one wrong field, six wrong fields, a failed duplicate, and a saved family that must not change. | Files: `tests/ration-desk.test.ts` | Done when: the new tests run and fail.
- [ ] 24 (R10): Collect one message per wrong field (field errors, duplicate CNIC, duplicate phone), join them with a newline in `Result.error`, and save nothing when any message exists. | Files: `lib/ration-desk.ts` | Done when: R10-a to R10-d pass and R7-a and R7a-a still pass.
- [ ] 25 (R1-R6, R9): Build the registration form at `/` with name, CNIC, phone, area (select built from `AREAS`), members and income, plus a `Register family` button; style it in `app/globals.css`. | Files: `app/page.tsx`, `app/globals.css` | Done when: `npm run build` passes and a manual check shows all six fields and only the five `AREAS` options.
- [ ] 26 (R1-R10, R7a, R9): Call `registerFamily` on submit; show every newline-separated error as its own list item and keep the typed values; on success show `Family saved. CNIC <masked>. Status: <status>.`, clear the form and add the family. | Files: `app/page.tsx` | Done when: by hand, R10-a, R10-b and R10-d show the right number of messages, a duplicate phone shows the no-CNIC message, success shows the masked CNIC, and `npm run build` passes.
- [ ] 27 (R8, R9, R10): Show saved families in registration order with name, masked CNIC, phone, area, members, income and status; show `No families yet.` when empty; never render the full CNIC. | Files: `app/page.tsx` | Done when: by hand, R9-a holds, review and not-eligible rows show their status, no full CNIC appears, and `npm run build` passes.
- [ ] 28 (R8, R10): Implement `getData`; load saved data with `createRationDesk` in a `useEffect` and save `getData()` to `localStorage` after every successful registration. Keep `localStorage` out of `lib/`. | Files: `lib/ration-desk.ts`, `app/page.tsx` | Done when: by hand, a refresh keeps every family, its phone and its decision; `rg -n "localStorage" lib` returns nothing; `npm run build` passes.
- [ ] 29 (R1-R10, R7a): Run `npm test` and `npm run build` and tick every task above. | Files: `specs/01-families/tasks.md` | Done when: both commands are green and every task is ticked.

> R7-c uses a different phone (lead decision, 2026-12-14). The spec line still says "same phone"; do not edit the spec here.

> The last task does not set the spec status to Done, because AGENTS.md forbids editing a spec file except ticking this file.
