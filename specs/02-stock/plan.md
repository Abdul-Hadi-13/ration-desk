# Plan: Manage stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach

Build Feature 2 as pure stock rules in `lib/ration-desk.ts` and a separate stock page in `app/stock/page.tsx`. The rules module owns the five-item stock record, item/quantity validation, add-stock updates, low-stock detection, package decision by member count, and saved-data restore. The UI collects item + quantity, calls `addStock`/`getStock`/`getLowStockItems`, renders the stock table and both package tables, and shows messages. No React or browser-storage code goes in `lib/`.

Stock is stored per desk inside the `createRationDesk` closure (same pattern as families). `addStock` only increases one item; invalid input returns `Result` errors and changes nothing. `getStock()` returns a full `Record<Item, number>` containing all five items. `getLowStockItems()` returns only low item names in `ITEMS` order.

Saved data becomes version 2 and includes both `families` and `stock`. For backward compatibility, loading old version 1 data keeps families and starts stock at zero for all five items. Invalid saved data starts with an empty desk (no families, zero stock).

## 2. Files

| File | New or changed | What it does |
|---|---|---|
| `lib/ration-desk.ts` | Changed | Implements `addStock`, `getStock`, `getLowStockItems`, package decision helper/constants, stock state, and saved-data restore/guard for v1+v2. |
| `app/stock/page.tsx` | New | Stock page (`/stock`): add-stock form, stock table, low-stock warning, Small/Large package tables. |
| `app/page.tsx` | Changed | Add shared menu links so the user can move between Families (`/`) and Stock (`/stock`). |
| `app/globals.css` | Changed | Small styles for shared menu/nav and stock tables/warning. |
| `tests/02-stock.test.ts` | New | One Vitest test per acceptance criterion R11-a..R15-d. |

## 3. Data

Saved shape (version 2, internal type only; `getData()` still returns `DeskData`):

```ts
type SavedDataV2 = {
  version: 2;
  families: Family[];
  stock: Record<Item, number>;
};
```

Example:

```ts
{
  version: 2,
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
  ],
  stock: { flour: 25, rice: 0, sugar: 0, oil: 6, daal: 0 }
}
```

- `stock` always contains all five `ITEMS` keys.
- Initial stock is `{ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }`.
- `createRationDesk(saved)` accepts:
  - valid v2 (`version === 2`, `families` is an array, `stock` is an object with a whole-number value >= 0 for every `ITEM`) -> restore families + stock.
  - valid v1 (`version === 1`, `families` is an array) -> restore families, stock starts at zeros.
  - anything else -> empty desk (no families, zero stock).
- `getData()` always returns a version 2 copy (new object, copied families, copied stock record).
- `getStock()` returns a copy of stock with all five items.
- No storage API in `lib/`; pages store/load `getData()` using browser storage in UI code.

Type guards/helpers (internal, not exported): `isSavedDataV1`, `isSavedDataV2`, `isStockRecord`/`isValidStock`, `emptyStock()`, `copyStock()`.

## 4. Functions

| Function | Input | Output | Rules |
|---|---|---|---|
| `addStock` | `item: string`, `quantity: number` | `Result` | R11, R12, R15 |
| `getStock` | none | `Record<Item, number>` | R11 |
| `getLowStockItems` | none | `Item[]` | R11, R14 |
| `decidePackage` (new, not in lead contract) | `members: number` | `"small" \| "large"` | R13 |
| `getData` (updated behavior) | none | `DeskData` (v2 copy) | R11-f compatibility/persistence |

Internal helpers (not exported): `emptyStock()`, `copyStock()`, `isValidItem()`, `isValidQuantity()`, `isSavedDataV1()`, `isSavedDataV2()`.

### New function (not in AGENTS.md section 9)

This feature needs a small package-decision rule that is testable in `lib/` and reusable by Feature 3:

```ts
export function decidePackage(members: number): "small" | "large"
```

- Returns `"small"` for 1-4 members.
- Returns `"large"` for 5 or more members.
- **Not in AGENTS.md section 9 right now.** Do not add it to AGENTS.md in this change; lead should confirm and update section 9.

To make R13-a and R13-b fully testable in `tests/02-stock.test.ts` (per the acceptance-criterion test rule), also add exported package constants (new exports, also not in AGENTS.md section 9; lead confirmation needed):

```ts
export const SMALL_PACKAGE: Record<Item, number>;
export const LARGE_PACKAGE: Record<Item, number>;
```

Values:
- `SMALL_PACKAGE`: `{ flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }`
- `LARGE_PACKAGE`: `{ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }`

If the lead wants only one new export, keep `decidePackage` and make R13-a/b manual UI checks (but that conflicts with “every acceptance criterion gets its own test”). Preferred: confirm all three new exports.

### Messages (exact)

- Item: `Item must be one of: ${ITEMS.join(", ")}.` -> `Item must be one of: flour, rice, sugar, oil, daal.`
- Quantity: `Quantity must be a whole number above 0.`
- When item and quantity are both wrong: join the two messages with `\n` in `Result.error` (same pattern as Feature 1). Order: item message first, quantity message second.
- Success (UI): `Stock added: ${item} +${quantity}.` (example: `Stock added: flour +50.`)
- Low-stock warning (UI): `Low stock: ${names.join(", ")}.` where `names` comes from `getLowStockItems()` in `ITEMS` order. No warning shown when the list is empty.

## 5. Screens

### Shared menu

Both `/` and `/stock` show a small shared menu with links:
- `Families` -> `/`
- `Stock` -> `/stock`

### `/stock` page

- **Add stock form:** item select built from `ITEMS` (plus a placeholder option), quantity text input, `Add stock` button.
- **Messages:** error list (split on newline) or success message.
- **Current stock table:** all five items in `ITEMS` order with amount and unit (`kg` for flour/rice/sugar/daal, `litres` for oil).
- **Low-stock warning:** shown only when `getLowStockItems()` returns a non-empty list. Text uses the exact warning format above.
- **Packages:** show both Small and Large packages with exact amounts and units (table or list), matching R13-a/b.

Quantity parsing in UI: `raw.trim() === "" ? NaN : Number(raw)` (never `|| 0`).

The page loads saved desk data from browser storage in a `useEffect` (same storage key pattern as Feature 1, using desk `getData()`), and saves after every successful `addStock`.

## 6. Test plan

All tests in `tests/02-stock.test.ts`. Every acceptance criterion has its own test named with the criterion ID.

| Test name | Checks | File |
|---|---|---|
| R11-a: new desk shows five items at zero | R11-a | `tests/02-stock.test.ts` |
| R11-b: stock units are kg and litres | R11-b | `tests/02-stock.test.ts` |
| R11-c: stock items are in ITEMS order | R11-c | `tests/02-stock.test.ts` |
| R11-d: adding flour does not change other items | R11-d | `tests/02-stock.test.ts` |
| R11-e: two desks keep separate stock | R11-e | `tests/02-stock.test.ts` |
| R11-f: saved stock is restored | R11-f | `tests/02-stock.test.ts` |
| R12-a: adds 50 flour to empty stock | R12-a | `tests/02-stock.test.ts` |
| R12-b: adds to existing amount | R12-b | `tests/02-stock.test.ts` |
| R12-c: accepts quantity 1 | R12-c | `tests/02-stock.test.ts` |
| R12-d: refuses quantity 0 and keeps stock | R12-d | `tests/02-stock.test.ts` |
| R12-e: accepts quantity 2 | R12-e | `tests/02-stock.test.ts` |
| R12-f: refuses negative quantity | R12-f | `tests/02-stock.test.ts` |
| R12-g: refuses decimal quantity | R12-g | `tests/02-stock.test.ts` |
| R12-h: refuses empty quantity (NaN) and does not treat as 0 | R12-h | `tests/02-stock.test.ts` |
| R12-i: refuses unknown item wheat | R12-i | `tests/02-stock.test.ts` |
| R12-j: refuses Flour (wrong case) | R12-j | `tests/02-stock.test.ts` |
| R12-k: refuses wrong item and wrong quantity together | R12-k | `tests/02-stock.test.ts` |
| R12-l: accepts 100000 with no upper limit | R12-l | `tests/02-stock.test.ts` |
| R13-a: Small package amounts | R13-a | `tests/02-stock.test.ts` |
| R13-b: Large package amounts | R13-b | `tests/02-stock.test.ts` |
| R13-c: 1 member gets Small package | R13-c | `tests/02-stock.test.ts` |
| R13-d: 4 members gets Small package | R13-d | `tests/02-stock.test.ts` |
| R13-e: 5 members gets Large package | R13-e | `tests/02-stock.test.ts` |
| R13-f: 20 members gets Large package | R13-f | `tests/02-stock.test.ts` |
| R14-a: new desk warns for all five items | R14-a | `tests/02-stock.test.ts` |
| R14-b: flour 39 is low | R14-b | `tests/02-stock.test.ts` |
| R14-c: flour 40 is low | R14-c | `tests/02-stock.test.ts` |
| R14-d: flour 41 is not low | R14-d | `tests/02-stock.test.ts` |
| R14-e: rice boundary 20 low / 21 not low | R14-e | `tests/02-stock.test.ts` |
| R14-f: sugar boundary 8 low / 9 not low | R14-f | `tests/02-stock.test.ts` |
| R14-g: oil boundary 8 low / 9 not low | R14-g | `tests/02-stock.test.ts` |
| R14-h: daal boundary 8 low / 9 not low | R14-h | `tests/02-stock.test.ts` |
| R14-i: warning names only low items in order | R14-i | `tests/02-stock.test.ts` |
| R14-j: adding stock removes item from warning | R14-j | `tests/02-stock.test.ts` |
| R14-k: no warning when all items above low level | R14-k | `tests/02-stock.test.ts` |
| R15-a: new desk starts at zero, never below | R15-a | `tests/02-stock.test.ts` |
| R15-b: refused negative add does not reduce stock | R15-b | `tests/02-stock.test.ts` |
| R15-c: refused zero add leaves all items unchanged | R15-c | `tests/02-stock.test.ts` |
| R15-d: refused -1 on zero stays zero | R15-d | `tests/02-stock.test.ts` |

Notes:
- R13-a/b assert exported package constants (`SMALL_PACKAGE`, `LARGE_PACKAGE`) have exact amounts.
- R13-c..f assert `decidePackage(members)` returns `"small"`/`"large"`.
- R14 tests assert `getLowStockItems()` names/order. The UI warning string is rendered from that list.
- R12-k asserts the two messages are present in one newline-joined `Result.error`.

## 7. Risks

- **Saved-data compatibility:** must not drop existing v1 families when loading. Add guard that accepts v1 and upgrades to v2 in memory.
- **DeskData is `unknown`:** keep exported type unchanged; use internal type guards.
- **Contract surface:** `decidePackage`, `SMALL_PACKAGE`, and `LARGE_PACKAGE` are new exports not in AGENTS.md section 9. Lead must confirm names/signatures and update AGENTS.md section 9.
- **Mutation safety:** `getStock()` / `getData()` must return copies so callers cannot mutate desk state.
- **Quantity parsing in UI:** use `trim() === "" ? NaN : Number(raw)`, never `|| 0`.
- **No DOM test library:** R13-a/b are made testable via exported constants; UI rendering is still manually checked.
- **Existing families tests:** stock/save-shape changes must not break Feature 1 behavior.
