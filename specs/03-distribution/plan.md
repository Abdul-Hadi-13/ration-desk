# Plan: Distribution day

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach

Extend the same pure rules module, `lib/ration-desk.ts`, so the desk can give ration, track stock, and record slips. `distribute` checks the reasons in the exact R16a order (date, not registered, not eligible, already received this month, not enough stock), changes nothing on any refusal, and on success reduces stock, records the ration, and returns the slip number and package. Stock, ration records, and the slip counter live inside the same `createRationDesk` closure as families (never at module level); `getData`/`createRationDesk(saved)` copy and restore them so reload keeps state. The UI for distribution (Feature 3 screen work) is a separate page/section that calls `distribute`, shows the refusal message or the slip details, and renders CNICs only through `maskCnic`; no rule logic lives in the UI.

## 2. Files

| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `addStock`, `getStock`, `getLowStockItems`, `distribute`, extends saved-data guard/shape, and keeps Feature 1 behavior unchanged. |
| `tests/03-distribution.test.ts` | New | One Vitest test for every R16-R21 acceptance criterion (57 tests). |
| `app/distribution/page.tsx` | New | Distribution form (CNIC + date, default today), refusal/success messages, and slip details; calls rules only. |
| `app/globals.css` | Changed | Small styles for the distribution page/slip (only if needed by the UI task). |

## 3. Data

Extend the internal saved shape (not exported; `getData()` still returns `DeskData`). Feature 1 fields remain valid.

```ts
type Stock = Record<Item, number>;

type DistributionRecord = {
  cnic: string;      // full CNIC stored for lookup/reporting; UI never renders it directly
  date: string;      // "YYYY-MM-DD"
  month: string;     // "YYYY-MM" taken from date
  slip: string;      // "S-0001"
  packageSize: "Small" | "Large";
  amounts: Record<Item, number>; // the five package amounts given
};

type SavedData = {
  version: 1;
  families: Family[];
  stock: Stock;                  // missing in old Feature 1 saves => all zeros
  distributions: DistributionRecord[]; // missing => []
  nextSlipNumber: number;        // next counter value, starts at 1; missing => 1
};
```

Example:

```ts
{
  version: 1,
  families: [
    { name: "Ali Raza", cnic: "42101-1234567-1", phone: "03001234567", area: "Orangi", members: 4, income: 32000, status: "eligible" }
  ],
  stock: { flour: 20, rice: 15, sugar: 8, oil: 8, daal: 8 },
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

- All mutable state lives inside the `createRationDesk` closure; two desks never share families, stock, distributions, or slip counter.
- `getData` returns a deep-enough copy (new object, copied families, copied stock, copied distribution records/amounts) so callers cannot mutate desk state.
- `getStock` returns a copy of the stock record.
- `createRationDesk(saved)` restores state only when the saved value passes the guard. Old Feature 1 saves (`version:1`, `families` only) are accepted: stock defaults to zeros, distributions to `[]`, next slip to `1`.
- `isSavedData` remains the guard for `unknown` input; it must accept valid old Feature 1 data and reject mismatched shapes. It must not trust inner fields without checks.
- Stock starts at 0 for every item in `ITEMS` on a new desk.
- `nextSlipNumber` is the counter value (1 means `S-0001` is next). It increases only after a successful ration. Refused tries do not increment it.
- Distribution records are stored in the order they were given; Feature 4 will use them for monthly counts.

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `createRationDesk` | `saved?: DeskData` | `RationDesk` | Restores families/stock/distributions/slip counter; old Feature 1 saves load safely. |
| `addStock` | `item: string`, `quantity: number` | `Result` | Feature 2 rule boundary used by distribution setup: only known `ITEMS`, whole number > 0; invalid input changes nothing. |
| `getStock` | none | `Record<Item, number>` | Returns current stock for every item (copy). |
| `getLowStockItems` | none | `Item[]` | Returns low-stock items by the Feature 2 rule; updates after successful stock changes/distributions. |
| `distribute` | `cnic: string`, `date: string` | `Result<{ slip: string; package: Record<Item, number> }>` | R16, R16a, R17, R18, R18a, R19, R20, R21. |
| `getData` | none | `DeskData` | Returns copied saved shape including distributions and slip counter. |
| `getMonthlyReport` | `month: string` | `MonthlyReport` | Feature 4; keep as `throw new Error("Not built yet")` until Feature 4. |

Internal helpers (not exported, names may vary but keep them small/clear):
- `isValidDate(value)` - accepts only real `YYYY-MM-DD` calendar dates (R18a).
- `monthFromDate(date)` - returns `YYYY-MM` from a valid date (R18).
- `packageForMembers(members)` - returns `Small`/`Large` and the five amounts using the Feature 2 package rule/amounts (R19).
- `findDistributionByCnicMonth(cnic, month)` - duplicate-month check (R18).
- `missingStockItems(stock, pkg)` - lists items where stock is less than the package amount, in `ITEMS` order (R19).
- `formatSlipNumber(n)` - `S-` + zero-padded counter, at least 4 digits (`S-0001` ... `S-9999`, `S-10000`) (R21).
- `isSavedData(value)` / small stock/distribution guards - safe restore of unknown saved data.

`distribute` behavior (order is the rule):
1. Validate date first (R18a, R16a). If invalid, return the date error; change nothing.
2. Find family by exact CNIC (no trim/correction). If not found or CNIC malformed/not registered, return not-registered error with no CNIC text at all (R17, R16a).
3. If family status is `review`, return the review-specific supervisor message; if `not_eligible`, return the different not-eligible message (R16, R16a).
4. If a distribution record already exists for this family CNIC in the same calendar month as the given date, return the already-received message (R18, R16a).
5. Compute package from family size (Small 1-4, Large 5+). If any item is short, return one refusal naming every short item; change nothing (R19, R16a).
6. Success only after all checks pass: deduct stock, append distribution record (family cnic, date, month, slip, package size, amounts), increment slip counter, return `{ ok: true, slip, package }` (R20, R21).

Exact messages (planned so tests can assert them; they follow the spec, not new rules):
- Date invalid: `Date must be a real date in YYYY-MM-DD format.`
- Not registered: `This CNIC is not registered.` (must contain no CNIC, not even masked)
- Review: `This family is marked for review. A supervisor must check it first.`
- Not eligible: `This family is not eligible for ration.`
- Already received: `This family has already received ration this month.`
- Not enough stock: `Not enough stock for: <item, ...>.` (names every short item, in `ITEMS` order)

## 5. Screens

Add a distribution page/section (route decided during UI task, e.g. `/distribution`, with a link from the home page):

- **Inputs:** CNIC text field and date field (`YYYY-MM-DD`), date defaults to today's date on screen load; volunteer can change it. A `Give ration` button.
- **Success slip:** shows slip number, family name, masked CNIC (`maskCnic`), area, date, package size, and the five amounts. The page gets name/area/masked CNIC from the saved family record and package/amounts/slip from the `distribute` result.
- **Refusal:** shows the single error message returned by `distribute` as clear text. No stock/ration/slip changes are shown because rules did not change.
- **No raw CNIC:** the page never renders a full CNIC; not-registered errors already contain no CNIC.
- **State:** page loads desk from `localStorage` through `createRationDesk` and saves `getData()` after successful ration; `localStorage` stays outside `lib/`.

R21-h is a hand-checked page criterion because the rules return only slip number and package.

## 6. Test plan

Every acceptance criterion in `specs/03-distribution/spec.md` has exactly one test. Test names start with the criterion ID. All rule tests live in `tests/03-distribution.test.ts`.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: eligible family receives ration | R16-a | `tests/03-distribution.test.ts` |
| R16-b: review family is refused with supervisor message | R16-b | `tests/03-distribution.test.ts` |
| R16-c: not-eligible family is refused | R16-c | `tests/03-distribution.test.ts` |
| R16-d: review and not-eligible messages are different | R16-d | `tests/03-distribution.test.ts` |
| R16a-a: invalid date is checked before not-registered CNIC | R16a-a | `tests/03-distribution.test.ts` |
| R16a-b: review reason comes before stock reason | R16a-b | `tests/03-distribution.test.ts` |
| R16a-c: already-received reason comes before stock reason | R16a-c | `tests/03-distribution.test.ts` |
| R17-a: unregistered CNIC is refused | R17-a | `tests/03-distribution.test.ts` |
| R17-b: unregistered CNIC with spaces is not trimmed | R17-b | `tests/03-distribution.test.ts` |
| R17-c: wrong-format CNIC is treated as not registered | R17-c | `tests/03-distribution.test.ts` |
| R17-d: not-registered message shows no CNIC | R17-d | `tests/03-distribution.test.ts` |
| R18-a: same month different day is refused | R18-a | `tests/03-distribution.test.ts` |
| R18-b: Dec 31 then Jan 1 is allowed | R18-b | `tests/03-distribution.test.ts` |
| R18-c: Nov 30 then Dec 1 is allowed | R18-c | `tests/03-distribution.test.ts` |
| R18-d: same day twice is refused | R18-d | `tests/03-distribution.test.ts` |
| R18-e: Dec 1 then Dec 31 same month is refused | R18-e | `tests/03-distribution.test.ts` |
| R18-f: refused duplicate adds no record and uses no slip | R18-f | `tests/03-distribution.test.ts` |
| R18-g: pressing give-ration twice gives ration once | R18-g | `tests/03-distribution.test.ts` |
| R18-h: duplicate-month refusal survives reload | R18-h | `tests/03-distribution.test.ts` |
| R18a-a: 2026-02-30 is refused and changes nothing | R18a-a | `tests/03-distribution.test.ts` |
| R18a-b: 2027-02-29 is refused and changes nothing | R18a-b | `tests/03-distribution.test.ts` |
| R18a-c: 2028-02-29 is accepted | R18a-c | `tests/03-distribution.test.ts` |
| R18a-d: 2026-13-01 is refused | R18a-d | `tests/03-distribution.test.ts` |
| R18a-e: 14-12-2026 format is refused | R18a-e | `tests/03-distribution.test.ts` |
| R18a-f: empty date is refused | R18a-f | `tests/03-distribution.test.ts` |
| R19-a: 4-member Small package amounts | R19-a | `tests/03-distribution.test.ts` |
| R19-b: 5-member Large package amounts | R19-b | `tests/03-distribution.test.ts` |
| R19-c: exactly enough stock for Small is accepted and flour becomes 0 | R19-c | `tests/03-distribution.test.ts` |
| R19-d: one-short Small stock is refused and nothing changes | R19-d | `tests/03-distribution.test.ts` |
| R19-e: one-over Small stock is accepted and flour becomes 1 | R19-e | `tests/03-distribution.test.ts` |
| R19-f: exactly enough stock for Large is accepted and flour becomes 0 | R19-f | `tests/03-distribution.test.ts` |
| R19-g: one-short Large stock is refused and nothing changes | R19-g | `tests/03-distribution.test.ts` |
| R19-h: one-over Large stock is accepted and flour becomes 1 | R19-h | `tests/03-distribution.test.ts` |
| R19-i: one missing item names oil | R19-i | `tests/03-distribution.test.ts` |
| R19-j: multiple missing items are all named | R19-j | `tests/03-distribution.test.ts` |
| R19-k: 1-member family uses Small package | R19-k | `tests/03-distribution.test.ts` |
| R19-l: 20-member family uses Large package | R19-l | `tests/03-distribution.test.ts` |
| R19-m: zero stock names all five items | R19-m | `tests/03-distribution.test.ts` |
| R20-a: Small package reduces stock correctly | R20-a | `tests/03-distribution.test.ts` |
| R20-b: Large package reduces stock correctly | R20-b | `tests/03-distribution.test.ts` |
| R20-c: exactly enough stock leaves every item at 0 | R20-c | `tests/03-distribution.test.ts` |
| R20-d: low-stock warning updates after ration | R20-d | `tests/03-distribution.test.ts` |
| R20-e: short-stock refusal leaves all five amounts unchanged | R20-e | `tests/03-distribution.test.ts` |
| R20-f: invalid-date refusal leaves stock/records/slip unchanged | R20-f | `tests/03-distribution.test.ts` |
| R20-g: not-registered refusal leaves stock/records/slip unchanged | R20-g | `tests/03-distribution.test.ts` |
| R20-h: ineligible refusal leaves stock/records/slip unchanged | R20-h | `tests/03-distribution.test.ts` |
| R20-i: already-received refusal leaves stock/records/slip unchanged | R20-i | `tests/03-distribution.test.ts` |
| R20-j: not-enough-stock refusal leaves stock/records/slip unchanged | R20-j | `tests/03-distribution.test.ts` |
| R20-k: successful ration survives reload | R20-k | `tests/03-distribution.test.ts` |
| R21-a: first slip is S-0001 | R21-a | `tests/03-distribution.test.ts` |
| R21-b: second slip is S-0002 | R21-b | `tests/03-distribution.test.ts` |
| R21-c: refused try does not consume slip number | R21-c | `tests/03-distribution.test.ts` |
| R21-d: slip counter continues after reload | R21-d | `tests/03-distribution.test.ts` |
| R21-e: slip numbers are never reused | R21-e | `tests/03-distribution.test.ts` |
| R21-f: slip goes from S-9999 to S-10000 | R21-f | `tests/03-distribution.test.ts` |
| R21-g: end-to-end new desk gives S-0001 and zero stock | R21-g | `tests/03-distribution.test.ts` |
| R21-h: slip shows required fields on page (manual check) | R21-h | `tests/03-distribution.test.ts` (manual/UI check only; rules return slip+package) |

Test setup notes:
- Use fixed made-up families/CNICs/phones/dates only; never depend on today's real date.
- Each test builds its own desk. Tests that need stock use `addStock` (or saved data) with fixed quantities.
- For R21-h, add a test placeholder/commented manual checklist only if needed by project convention; otherwise keep the manual check in the UI task and still keep this row so every criterion is mapped. The test file must not fake a DOM assertion without an approved DOM library.
- R20-d depends on Feature 2 low-stock warning behavior. The test must assert the spec's expected warning after the stated ration; if Feature 2 threshold/rule is not implemented yet, this test will fail until that dependency is completed (see Risks).

## 7. Risks

- **Feature 2 dependency (stock rules/low-stock threshold):** R19/R20/R20-d rely on Feature 2 package amounts and low-stock warning behavior. Package amounts are stated in R19, but the low-stock threshold/rule is not defined in this repo's specs. Implement only what Feature 3 states; if R20-d cannot be made green without an undefined Feature 2 threshold, stop and ask before guessing.
- **Saved-data compatibility:** `createRationDesk` currently accepts only `{version:1,families}`. Extending the guard must still accept old Feature 1 saves and must not corrupt them.
- **Date validation:** use real calendar validation (no `Date` parsing that accepts overflow like 2026-02-30). Keep it pure and deterministic.
- **Check order:** `distribute` must return only the first failing reason in R16a order; tests should prove earlier reasons win.
- **No side effects on refusal:** any refusal must leave stock, distributions, and slip counter identical (R20-e..R20-j, R18-f). Copy/compare snapshots in tests.
- **CNIC privacy:** not-registered errors contain no CNIC; UI must render any shown CNIC with `maskCnic`.
- **Package amounts source of truth:** use the amounts stated by the spec (R19-a/b). Do not invent other package rules.
- **R21-h UI evidence:** no DOM test library is installed; verify slip fields by hand and record evidence in the task report.
