/**
 * Ration Desk: the business rules.
 *
 * This file is the "contract". The lead's hidden tests call these exact names,
 * so keep every name, input and output below. You build the insides.
 *
 * Rules for this file:
 * - Only rules and data here. No React, no page code, no localStorage, no database.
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

/** All saved data. The page saves this (for example in localStorage) and gives it back next time. */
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

function copyFamily(family: Family): Family {
  return { ...family };
}

/** Hides the middle of a CNIC: "42101-1234567-1" becomes "42101-*******-1". */
export function maskCnic(cnic: string): string {
  throw new Error("Not built yet");
}

/**
 * Makes a desk. With saved data (from getData), it continues from that data.
 * Each desk keeps its own data: two desks never share families, stock or slips.
 */
export function createRationDesk(_saved?: DeskData): RationDesk {
  const families: Family[] = [];

  return {
    registerFamily(input: FamilyInput): Result<{ status: Status }> {
      const name = cleanName(input.name);
      if (!isValidName(input.name)) {
        return {
          ok: false,
          error:
            "Name must be 2 to 60 characters using letters, spaces, full stop, hyphen or apostrophe.",
        };
      }

      const family: Family = {
        ...input,
        name,
        status: "eligible",
      };
      families.push(family);
      return { ok: true, status: family.status };
    },

    getFamily(cnic: string): Family | undefined {
      const found = families.find((family) => family.cnic === cnic);
      return found ? copyFamily(found) : undefined;
    },

    addStock(_item: string, _quantity: number): Result {
      throw new Error("Not built yet");
    },

    getStock(): Record<Item, number> {
      throw new Error("Not built yet");
    },

    getLowStockItems(): Item[] {
      throw new Error("Not built yet");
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
      return { version: 1, families: families.map(copyFamily) };
    },
  };
}
