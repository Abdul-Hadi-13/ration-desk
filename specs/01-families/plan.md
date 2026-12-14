# Plan: Register a family

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach

Build Feature 1 as one pure rules module and one page. `lib/ration-desk.ts` owns every check, the duplicate scans, the status decision, masking and saved data; it never touches the screen. `app/page.tsx` collects the form input, calls `registerFamily`, and renders every CNIC through `maskCnic`. All validation messages are collected before anything is saved, so one bad field blocks the whole save. Families are stored in registration order inside each desk's closure, never at module level; `getData()` and `createRationDesk(saved)` keep the register across reloads.

## 2. Files

| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily` and `getData`; keeps every rule in one place. |
| `app/page.tsx` | Changed | Registration form, success/error messages and the family list; calls the rules module. |
| `app/globals.css` | Changed | Simple layout and styles for the form, list and error messages. |
| `tests/ration-desk.test.ts` | New | One Vitest test for every acceptance criterion in the spec (89 tests). |

## 3. Data

Feature 1 stores only families. The saved shape is:

```ts
// Internal shape only; not exported. getData() still returns DeskData.
type SavedData = {
  version: 1;
  families: Family[];
};
```

One example:

```ts
{
  version: 1,
  families: [
    {
      name: "Ali Raza",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 32000,
      status: "eligible"
    }
  ]
}
```

- `families` is in registration order, which Feature 4 will need later.
- The `families` array lives inside the closure made by `createRationDesk`, never at module level. Two desks never share families.
- `getFamily` returns a copy of the family, and `getData` returns a copy of the saved data (a new object, a new `families` array and new family objects), so a caller cannot change the desk by mutating the result.
- The full CNIC is stored only in `families[].cnic`; the page never renders it directly.
- `status` is saved with each family so the decision survives a reload.
- Feature 1 stores no stock or distribution data. Later features add their own fields and keep `version` for shape changes.
- A small `isSavedData(value: unknown): value is SavedData` type guard checks that the value is an object, `version === 1` and `families` is an array. If it does not match, `createRationDesk` starts with an empty desk.

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `maskCnic` | CNIC string | masked CNIC string | R9 |
| `createRationDesk` | `saved?: DeskData` | `RationDesk` | R1-R10, R7a (restores saved families) |
| `registerFamily` | `FamilyInput` | `Result<{ status: Status }>` | R1-R10, R7a |
| `getFamily` | CNIC string | `Family` copy or `undefined` | R9 (lookup only; the caller masks) |
| `getData` | none | `DeskData` copy | persistence |
| `addStock`, `getStock`, `getLowStockItems`, `distribute`, `getMonthlyReport` | as in `lib/ration-desk.ts` | as in `lib/ration-desk.ts` | not part of Feature 1; keep as `throw new Error("Not built yet")` stubs until Features 2-4 |

Internal helpers, not exported: `cleanName` (R1), `isValidCnic` (R2), `isValidPhone` (R3), `isValidArea` (R4), `isValidMembers` (R5), `isValidIncome` (R6), `findFamilyByCnic` (R7), `findFamilyByPhone` (R7a), `decideStatus` (R8), `collectErrors` (R10), `joinErrors` (R10) and `isSavedData` (saved-data guard).

`isValidArea` compares with `(AREAS as readonly string[]).includes(area)`; the cast keeps the plain `string` input compatible with the readonly `AREAS` tuple under strict mode.

`registerFamily` collects one message per wrong field. The `Result` carries one `error` string, so the messages are joined with `\n`, one message per line; the page splits the string for display. Nothing is saved when at least one message exists.

## 5. Screens

One page at `/`:

- **Registration form:** name, CNIC, phone, area (select from `AREAS`), members and income, with a `Register family` button.
- **Success:** `Family saved. CNIC 42101-*******-1. Status: eligible.` with the actual masked CNIC and the display label for the saved status. The form clears.
- **Errors:** every message is shown as a separate list item. The form keeps its values and no family is saved.
- **Family list:** one row per saved family in registration order, showing name, masked CNIC, phone, area, members, income and the display label for its status. An empty list shows `No families yet.`
- No edit, delete or full CNIC anywhere on the page.

Stored value and display label:

| Stored `Status` | Display label |
|---|---|
| `eligible` | `eligible` |
| `review` | `review` |
| `not_eligible` | `not eligible` |

The page owns a local `STATUS_LABELS` map for this table. `lib/` stores and returns only the `Status` value (`eligible`, `review`, `not_eligible`). Tests check the stored value; the label is for the screen only.

Exact messages (the duplicate-phone wording is decided here, as R7a requires):

- Name: `Name must be 2 to 60 characters using letters, spaces, full stop, hyphen or apostrophe.`
- CNIC: `CNIC must be 5 digits, a dash, 7 digits, a dash and 1 digit.`
- Phone: `Phone must be 11 digits and start with 03.`
- Area: `Area must be one of: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.` (built from `AREAS`, not retyped)
- Members: `Family members must be a whole number from 1 to 20.`
- Income: `Income must be a whole number of rupees from 0 to 10,000,000.`
- Duplicate CNIC: `This CNIC is already registered: 42101-*******-1.` (the CNIC is replaced by its masked form)
- Duplicate phone: `This phone number is already registered. Check the number you typed; if it is correct, ask the supervisor.`
- Success: `Family saved. CNIC 42101-*******-1. Status: eligible.` (actual masked CNIC and display label)

The duplicate-phone message has both parts required by R7a and contains no CNIC. The duplicate-CNIC message may show the masked CNIC under R9. When both duplicates exist, both messages are shown at once (R7a-c, R10).

## 6. Test plan

Every acceptance criterion in `specs/01-families/spec.md` has exactly one test, and the test name starts with the criterion ID. All rule tests live in `tests/ration-desk.test.ts`.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a: accepts "Ali Raza" | R1-a | `tests/ration-desk.test.ts` |
| R1-b: trims and collapses spaces | R1-b | `tests/ration-desk.test.ts` |
| R1-c: accepts "Al" at 2 characters | R1-c | `tests/ration-desk.test.ts` |
| R1-d: refuses "A" at 1 character | R1-d | `tests/ration-desk.test.ts` |
| R1-e: accepts "Ali" at 3 characters | R1-e | `tests/ration-desk.test.ts` |
| R1-f: accepts the 60-character name | R1-f | `tests/ration-desk.test.ts` |
| R1-g: refuses the 61-character name | R1-g | `tests/ration-desk.test.ts` |
| R1-h: accepts the 59-character name | R1-h | `tests/ration-desk.test.ts` |
| R1-i: refuses a name with a digit | R1-i | `tests/ration-desk.test.ts` |
| R1-j: refuses a name with a comma | R1-j | `tests/ration-desk.test.ts` |
| R1-k: accepts dot, hyphen and apostrophe | R1-k | `tests/ration-desk.test.ts` |
| R1-l: accepts Urdu letters | R1-l | `tests/ration-desk.test.ts` |
| R1-m: refuses empty or spaces-only name | R1-m | `tests/ration-desk.test.ts` |
| R2-a: accepts a valid CNIC | R2-a | `tests/ration-desk.test.ts` |
| R2-b: refuses a 4-digit area part | R2-b | `tests/ration-desk.test.ts` |
| R2-c: refuses a 6-digit area part | R2-c | `tests/ration-desk.test.ts` |
| R2-d: refuses a 6-digit middle part | R2-d | `tests/ration-desk.test.ts` |
| R2-e: refuses an 8-digit middle part | R2-e | `tests/ration-desk.test.ts` |
| R2-f: refuses a 0-digit last part | R2-f | `tests/ration-desk.test.ts` |
| R2-g: refuses a 2-digit last part | R2-g | `tests/ration-desk.test.ts` |
| R2-h: refuses CNIC without dashes | R2-h | `tests/ration-desk.test.ts` |
| R2-i: refuses CNIC with spaces | R2-i | `tests/ration-desk.test.ts` |
| R2-j: refuses CNIC with a letter | R2-j | `tests/ration-desk.test.ts` |
| R2-k: refuses an empty CNIC | R2-k | `tests/ration-desk.test.ts` |
| R3-a: accepts an 11-digit 03 phone | R3-a | `tests/ration-desk.test.ts` |
| R3-b: refuses a 10-digit phone | R3-b | `tests/ration-desk.test.ts` |
| R3-c: refuses a 12-digit phone | R3-c | `tests/ration-desk.test.ts` |
| R3-d: refuses a phone not starting with 03 | R3-d | `tests/ration-desk.test.ts` |
| R3-e: accepts 0333 number | R3-e | `tests/ration-desk.test.ts` |
| R3-f: refuses +92 | R3-f | `tests/ration-desk.test.ts` |
| R3-g: refuses spaces in the phone | R3-g | `tests/ration-desk.test.ts` |
| R3-h: refuses an empty phone | R3-h | `tests/ration-desk.test.ts` |
| R4-a: accepts Orangi | R4-a | `tests/ration-desk.test.ts` |
| R4-b: refuses lowercase orangi | R4-b | `tests/ration-desk.test.ts` |
| R4-c: refuses NayaNazimabad | R4-c | `tests/ration-desk.test.ts` |
| R4-d: refuses Clifton | R4-d | `tests/ration-desk.test.ts` |
| R4-e: refuses no area | R4-e | `tests/ration-desk.test.ts` |
| R5-a: accepts 1 member | R5-a | `tests/ration-desk.test.ts` |
| R5-b: refuses 0 members | R5-b | `tests/ration-desk.test.ts` |
| R5-c: accepts 2 members | R5-c | `tests/ration-desk.test.ts` |
| R5-d: accepts 19 members | R5-d | `tests/ration-desk.test.ts` |
| R5-e: accepts 20 members | R5-e | `tests/ration-desk.test.ts` |
| R5-f: refuses 21 members | R5-f | `tests/ration-desk.test.ts` |
| R5-g: refuses 2.5 members | R5-g | `tests/ration-desk.test.ts` |
| R6-a: accepts 0 rupees | R6-a | `tests/ration-desk.test.ts` |
| R6-b: refuses -1 rupee | R6-b | `tests/ration-desk.test.ts` |
| R6-c: accepts 1 rupee | R6-c | `tests/ration-desk.test.ts` |
| R6-d: accepts 9,999,999 rupees | R6-d | `tests/ration-desk.test.ts` |
| R6-e: accepts 10,000,000 rupees | R6-e | `tests/ration-desk.test.ts` |
| R6-f: refuses 10,000,001 rupees | R6-f | `tests/ration-desk.test.ts` |
| R6-g: refuses 5,000.5 rupees | R6-g | `tests/ration-desk.test.ts` |
| R7-a: refuses a duplicate CNIC | R7-a | `tests/ration-desk.test.ts` |
| R7-b: refuses the same CNIC with another phone and area | R7-b | `tests/ration-desk.test.ts` |
| R7-c: accepts a different CNIC and different phone | R7-c | `tests/ration-desk.test.ts` |
| R7-d: accepts the CNIC after a failed attempt | R7-d | `tests/ration-desk.test.ts` |
| R7a-a: refuses a phone already registered | R7a-a | `tests/ration-desk.test.ts` |
| R7a-b: accepts an unused phone | R7a-b | `tests/ration-desk.test.ts` |
| R7a-c: shows both duplicate errors at once | R7a-c | `tests/ration-desk.test.ts` |
| R7a-d: a rejected attempt does not hold the phone | R7a-d | `tests/ration-desk.test.ts` |
| R7a-e: a review family still holds its phone | R7a-e | `tests/ration-desk.test.ts` |
| R7a-f: the phone check covers all areas | R7a-f | `tests/ration-desk.test.ts` |
| R7a-g: the phone message has no CNIC | R7a-g | `tests/ration-desk.test.ts` |
| R7a-h: the phone message has both parts | R7a-h | `tests/ration-desk.test.ts` |
| R8-a: 7,999 per person is eligible | R8-a | `tests/ration-desk.test.ts` |
| R8-b: 8,000 per person is eligible | R8-b | `tests/ration-desk.test.ts` |
| R8-c: 8,001 per person is review | R8-c | `tests/ration-desk.test.ts` |
| R8-d: 11,999 per person is review | R8-d | `tests/ration-desk.test.ts` |
| R8-e: 12,000 per person is review | R8-e | `tests/ration-desk.test.ts` |
| R8-f: 12,001 per person is not eligible | R8-f | `tests/ration-desk.test.ts` |
| R8-g: 31,996 for 4 members is eligible | R8-g | `tests/ration-desk.test.ts` |
| R8-h: 32,000 for 4 members is eligible | R8-h | `tests/ration-desk.test.ts` |
| R8-i: 32,004 for 4 members is review | R8-i | `tests/ration-desk.test.ts` |
| R8-j: 47,996 for 4 members is review | R8-j | `tests/ration-desk.test.ts` |
| R8-k: 48,000 for 4 members is review | R8-k | `tests/ration-desk.test.ts` |
| R8-l: 48,004 for 4 members is not eligible | R8-l | `tests/ration-desk.test.ts` |
| R8-m: 24,001 for 3 members is review | R8-m | `tests/ration-desk.test.ts` |
| R8-n: 36,001 for 3 members is not eligible | R8-n | `tests/ration-desk.test.ts` |
| R8-o: a review family is saved as review | R8-o | `tests/ration-desk.test.ts` |
| R8-p: a not-eligible family is saved as not eligible | R8-p | `tests/ration-desk.test.ts` |
| R8-q: 0 rupees for 20 members is eligible | R8-q | `tests/ration-desk.test.ts` |
| R8-r: 10,000,000 for 1 member is not eligible | R8-r | `tests/ration-desk.test.ts` |
| R9-a: the family list CNIC is masked | R9-a | `tests/ration-desk.test.ts` |
| R9-b: the success message CNIC is masked | R9-b | `tests/ration-desk.test.ts` |
| R9-c: the duplicate message CNIC is masked | R9-c | `tests/ration-desk.test.ts` |
| R9-d: the masked form is 15 characters | R9-d | `tests/ration-desk.test.ts` |
| R10-a: name and phone errors are shown together | R10-a | `tests/ration-desk.test.ts` |
| R10-b: six field errors are shown at once | R10-b | `tests/ration-desk.test.ts` |
| R10-c: a failed duplicate changes nothing | R10-c | `tests/ration-desk.test.ts` |
| R10-d: only the income error is shown | R10-d | `tests/ration-desk.test.ts` |

R7-c uses the different phone `03211234567` from the corrected spec (v7), so the test does not trigger R7a.

R8-o and R8-p check the stored `status` value (`review`, `not_eligible`), not the display label. The page maps the stored value to `review` / `not eligible` for the screen.

R9-a and R9-b are checked at the masking boundary with `maskCnic`; the UI task also checks by hand that the page renders every CNIC through `maskCnic`. No DOM test library is installed, and adding one needs approval.

The empty or non-numeric members/income checks in Tasks 25-26 are UI conversion checks. R5 and R6 already refuse `NaN`, so no new rule is added here; if you want the empty-income case pinned in the spec, add a criterion before coding it.

## 7. Risks

- **R7-c phone:** the test uses the different phone from the corrected spec (v7), so R7a is not triggered. Keep that phone different.
- **Multiple errors in one string:** `Result` has one `error` field, so messages are newline-joined. The page must split them; hidden tests that expect a different separator would need an adjustment.
- **CNIC privacy:** the full CNIC exists only in saved data. Every screen string must use `maskCnic`; no full CNIC in logs, URLs, file names or commits.
- **No UI test library:** R9-a and R9-b are unit-tested at the masking boundary and checked by hand on the page. Adding a DOM library needs approval.
- **Persistence:** load saved data in `useEffect` on the page to avoid a server/client mismatch. Keep `localStorage` out of `lib/`.
- **Exact thresholds:** compare with `income <= 8000 * members` and `income <= 12000 * members`; do not round the per-person result. This keeps R8-m and R8-n correct.
- **Unicode names:** use a Unicode letter check (`\p{L}` with the `u` flag) so Urdu names pass R1-l.
- **Empty numeric fields:** convert empty or non-numeric members/income text to `NaN` before calling the rules; never use `Number(raw) || 0` or `parseFloat(raw) || 0`, because income `0` is valid and would be wrongly accepted. Tasks 25-26 cover this.
- **Stored value vs label:** tests check the stored `Status` value; only the page maps `not_eligible` to `not eligible`. Do not store the label.
- **Later features:** `addStock`, `getStock`, `getLowStockItems`, `distribute` and `getMonthlyReport` must stay as `throw new Error("Not built yet")` stubs so the `RationDesk` type compiles. Their own plans replace them; Feature 1 tests must not call them.
