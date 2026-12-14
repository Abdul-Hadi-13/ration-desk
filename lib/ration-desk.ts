/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no browser storage, no database.
 * - Every function returns a result. It never shows anything on the screen.
 */

export const AREAS = ["Naya Nazimabad", "Orangi", "Korangi", "Lyari", "Malir"] as const;
export const ITEMS = ["flour", "rice", "sugar", "oil", "daal"] as const;

export type Area = (typeof AREAS)[number];
export type Item = (typeof ITEMS)[number];
export type Status = "eligible" | "review" | "not_eligible";

/** What the volunteer types when registering a family. */
export type FamilyInput = {
  name: string;
  cnic: string; // like "42101-1234567-1"
  phone: string; // like "03001234567"
  area: string;
  members: number;
  income: number; // monthly income of the whole family, in rupees
};

export type Family = FamilyInput & { status: Status };

/** Every action returns { ok: true, ... } or { ok: false, error: "clear message" }. */
export type Fail = { ok: false; error: string };
export type Result<T = object> = ({ ok: true } & T) | Fail;

export type MonthlyReport = {
  familiesServed: number;
  byArea: Record<Area, number>; // every area, 0 if nobody was served there
  stockUsed: Record<Item, number>; // every item, 0 if none was used
  notServed: string[]; // CNICs of eligible families not served in this month, in the order they were registered
};

/** All saved data. The page saves this (for example in browser storage) and gives it back next time. */
export type DeskData = unknown;

export type RationDesk = {
  registerFamily(input: FamilyInput): Result<{ status: Status }>;
  getFamily(cnic: string): Family | undefined;
  addStock(item: string, quantity: number): Result;
  getStock(): Record<Item, number>;
  getLowStockItems(): Item[];
  distribute(cnic: string, date: string): Result<{ slip: string; package: Record<Item, number> }>; // date like "2026-12-14"
  getMonthlyReport(month: string): MonthlyReport; // month like "2026-12"
  getData(): DeskData;
};

type SavedDataV1 = {
  version: 1;
  families: Family[];
};

type SavedDataV2 = {
  version: 2;
  families: Family[];
  stock: Record<Item, number>;
};

const NAME_ERROR =
  "Name must be 2 to 60 characters using letters, spaces, full stop, hyphen or apostrophe.";
const CNIC_ERROR = "CNIC must be 5 digits, a dash, 7 digits, a dash and 1 digit.";
const PHONE_ERROR = "Phone must be 11 digits and start with 03.";
const AREA_ERROR = `Area must be one of: ${AREAS.join(", ")}.`;
const MEMBERS_ERROR = "Family members must be a whole number from 1 to 20.";
const INCOME_ERROR = "Income must be a whole number of rupees from 0 to 10,000,000.";
const DUPLICATE_PHONE_ERROR =
  "This phone number is already registered. Check the number you typed; if it is correct, ask the supervisor.";
const ITEM_ERROR = `Item must be one of: ${ITEMS.join(", ")}.`;
const QUANTITY_ERROR = "Quantity must be a whole number above 0.";

const LOW_STOCK_LEVELS: Record<Item, number> = {
  flour: 40,
  rice: 20,
  sugar: 8,
  oil: 8,
  daal: 8,
};

export const SMALL_PACKAGE: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

export const LARGE_PACKAGE: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

export function decidePackage(members: number): "small" | "large" {
  return members <= 4 ? "small" : "large";
}

function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

function isValidName(name: string): boolean {
  const cleaned = cleanName(name);
  if (cleaned.length < 2 || cleaned.length > 60) {
    return false;
  }
  return /^[\p{L} .'-]+$/u.test(cleaned);
}

function isValidCnic(cnic: string): boolean {
  return /^\d{5}-\d{7}-\d$/.test(cnic);
}

function isValidPhone(phone: string): boolean {
  return /^03\d{9}$/.test(phone);
}

function isValidArea(area: string): boolean {
  return (AREAS as readonly string[]).includes(area);
}

function isValidMembers(members: number): boolean {
  return Number.isInteger(members) && members >= 1 && members <= 20;
}

function isValidIncome(income: number): boolean {
  return Number.isInteger(income) && income >= 0 && income <= 10_000_000;
}

function findFamilyByCnic(families: Family[], cnic: string): Family | undefined {
  return families.find((family) => family.cnic === cnic);
}

function findFamilyByPhone(families: Family[], phone: string): Family | undefined {
  return families.find((family) => family.phone === phone);
}

function decideStatus(members: number, income: number): Status {
  if (income <= 8000 * members) {
    return "eligible";
  }
  if (income <= 12000 * members) {
    return "review";
  }
  return "not_eligible";
}

function collectErrors(input: FamilyInput, families: Family[]): string[] {
  const errors: string[] = [];

  if (!isValidName(input.name)) {
    errors.push(NAME_ERROR);
  }
  if (!isValidCnic(input.cnic)) {
    errors.push(CNIC_ERROR);
  }
  if (!isValidPhone(input.phone)) {
    errors.push(PHONE_ERROR);
  }
  if (!isValidArea(input.area)) {
    errors.push(AREA_ERROR);
  }
  if (!isValidMembers(input.members)) {
    errors.push(MEMBERS_ERROR);
  }
  if (!isValidIncome(input.income)) {
    errors.push(INCOME_ERROR);
  }

  if (isValidCnic(input.cnic) && findFamilyByCnic(families, input.cnic)) {
    errors.push(`This CNIC is already registered: ${maskCnic(input.cnic)}.`);
  }
  if (isValidPhone(input.phone) && findFamilyByPhone(families, input.phone)) {
    errors.push(DUPLICATE_PHONE_ERROR);
  }

  return errors;
}

function joinErrors(errors: string[]): string {
  return errors.join("\n");
}

function copyFamily(family: Family): Family {
  return { ...family };
}

function emptyStock(): Record<Item, number> {
  return { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 };
}

function copyStock(stock: Record<Item, number>): Record<Item, number> {
  return {
    flour: stock.flour,
    rice: stock.rice,
    sugar: stock.sugar,
    oil: stock.oil,
    daal: stock.daal,
  };
}

function isStockRecord(value: unknown): value is Record<Item, number> {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return ITEMS.every((item) => {
    const quantity = record[item];
    return typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0;
  });
}

function isSavedDataV1(value: unknown): value is SavedDataV1 {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as { version?: unknown; families?: unknown };
  return record.version === 1 && Array.isArray(record.families);
}

function isSavedDataV2(value: unknown): value is SavedDataV2 {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as { version?: unknown; families?: unknown; stock?: unknown };
  return (
    record.version === 2 &&
    Array.isArray(record.families) &&
    isStockRecord(record.stock)
  );
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  return `${cnic.slice(0, 5)}-*******-${cnic.slice(-1)}`;
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(saved?: DeskData): RationDesk {
  const families: Family[] = isSavedDataV2(saved)
    ? saved.families.map((family) => ({ ...family }))
    : isSavedDataV1(saved)
      ? saved.families.map((family) => ({ ...family }))
      : [];

  const stock: Record<Item, number> = isSavedDataV2(saved)
    ? copyStock(saved.stock)
    : emptyStock();

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const errors = collectErrors(input, families);
      if (errors.length > 0) {
        return { ok: false, error: joinErrors(errors) };
      }

      const family: Family = {
        ...input,
        name: cleanName(input.name),
        status: decideStatus(input.members, input.income),
      };
      families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = findFamilyByCnic(families, cnic);
      return found ? copyFamily(found) : undefined;
    },

    addStock(item: string, quantity: number): Result {
      const errors: string[] = [];
      const validItem = (ITEMS as readonly string[]).includes(item);
      const validQuantity = Number.isInteger(quantity) && quantity > 0;

      if (!validItem) {
        errors.push(ITEM_ERROR);
      }
      if (!validQuantity) {
        errors.push(QUANTITY_ERROR);
      }
      if (errors.length > 0) {
        return { ok: false, error: errors.join("\n") };
      }

      stock[item as Item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return copyStock(stock);
    },

    getLowStockItems(): Item[] {
      return ITEMS.filter((item) => stock[item] <= LOW_STOCK_LEVELS[item]);
    },

    distribute(
      _cnic: string,
      _date: string,
    ): Result<{ slip: string; package: Record<Item, number> }> {
      throw new Error("Not built yet");
    },

    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return {
        version: 2,
        families: families.map(copyFamily),
        stock: copyStock(stock),
      };
    },
  };
}
