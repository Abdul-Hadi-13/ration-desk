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

type SavedData = {
  version: 1;
  families: Family[];
};

type Stock = Record<Item, number>;

const SMALL_PACKAGE: Stock = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE_PACKAGE: Stock = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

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
const QUANTITY_ERROR = "Quantity must be a whole number greater than 0.";
const REVIEW_ERROR =
  "This family is marked for review. A supervisor must check it first.";
const NOT_ELIGIBLE_ERROR = "This family is not eligible for ration.";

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

function emptyStock(): Stock {
  const stock = {} as Stock;
  for (const item of ITEMS) {
    stock[item] = 0;
  }
  return stock;
}

function copyStock(stock: Stock): Stock {
  return { ...stock };
}

function isValidItem(item: string): item is Item {
  return (ITEMS as readonly string[]).includes(item);
}

function isValidQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity > 0;
}

function packageForMembers(members: number): Stock {
  return { ...(members <= 4 ? SMALL_PACKAGE : LARGE_PACKAGE) };
}

function formatSlipNumber(number: number): string {
  return `S-${String(number).padStart(4, "0")}`;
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

function isSavedData(value: unknown): value is SavedData {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as { version?: unknown; families?: unknown };
  return record.version === 1 && Array.isArray(record.families);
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
  const families: Family[] = isSavedData(saved)
    ? saved.families.map((family) => ({ ...family }))
    : [];
  let stock: Stock = emptyStock();
  let nextSlipNumber = 1;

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
      if (!isValidItem(item)) {
        return { ok: false, error: ITEM_ERROR };
      }
      if (!isValidQuantity(quantity)) {
        return { ok: false, error: QUANTITY_ERROR };
      }
      stock[item] += quantity;
      return { ok: true };
    },

    getStock(): Record<Item, number> {
      return copyStock(stock);
    },

    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
    },

    distribute(
      cnic: string,
      date: string,
    ): Result<{ slip: string; package: Record<Item, number> }> {
      const family = findFamilyByCnic(families, cnic);
      if (!family) {
        return { ok: false, error: "This CNIC is not registered." };
      }
      if (family.status === "review") {
        return { ok: false, error: REVIEW_ERROR };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: NOT_ELIGIBLE_ERROR };
      }

      const amounts = packageForMembers(family.members);
      for (const item of ITEMS) {
        stock[item] -= amounts[item];
      }

      const slip = formatSlipNumber(nextSlipNumber);
      nextSlipNumber += 1;
      return { ok: true, slip, package: amounts };
    },

    getMonthlyReport(_month: string): MonthlyReport {
      throw new Error("Not built yet");
    },

    getData(): DeskData {
      return { version: 1, families: families.map(copyFamily) };
    },
  };
}
