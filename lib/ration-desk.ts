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
  csv: string; // exact CSV text for this report, with masked CNICs only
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
  getMonthlyReport(month: string): Result<MonthlyReport>; // month like "2026-12"
  getData(): DeskData;
};

type Stock = Record<Item, number>;

type DistributionRecord = {
  cnic: string;
  date: string;
  month: string;
  slip: string;
  packageSize: "Small" | "Large";
  amounts: Stock;
};

type SavedDataV1 = {
  version: 1;
  families: Family[];
  stock?: Stock;
  distributions?: DistributionRecord[];
  nextSlipNumber?: number;
};

type SavedDataV2 = {
  version: 2;
  families: Family[];
  stock: Stock;
  distributions?: DistributionRecord[];
  nextSlipNumber?: number;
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
const REVIEW_ERROR =
  "This family is marked for review. A supervisor must check it first.";
const NOT_ELIGIBLE_ERROR = "This family is not eligible for ration.";
const DATE_ERROR = "Date must be a real date in YYYY-MM-DD format.";
const NOT_REGISTERED_ERROR = "This CNIC is not registered.";
const ALREADY_RECEIVED_ERROR = "This family has already received ration this month.";
const INVALID_MONTH_ERROR =
  "Month must be a real year and month in YYYY-MM format (01 to 12).";

const LOW_STOCK_LEVELS: Stock = {
  flour: 40,
  rice: 20,
  sugar: 8,
  oil: 8,
  daal: 8,
};

export const SMALL_PACKAGE: Stock = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};

export const LARGE_PACKAGE: Stock = {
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

function isValidArea(area: string): area is Area {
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

function formatSlipNumber(number: number): string {
  return `S-${String(number).padStart(4, "0")}`;
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  if (month < 1 || month > 12 || day < 1) {
    return false;
  }
  const daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day <= daysInMonth[month - 1];
}

function monthFromDate(date: string): string {
  return date.slice(0, 7);
}

function isValidReportMonth(month: string): boolean {
  if (!/^\d{4}-\d{2}$/.test(month)) {
    return false;
  }
  const monthPart = Number(month.slice(5, 7));
  return monthPart >= 1 && monthPart <= 12;
}

function recordsForMonth(
  distributions: DistributionRecord[],
  month: string,
): DistributionRecord[] {
  return distributions.filter((record) => record.month === month);
}

function uniqueServedCnics(records: DistributionRecord[]): string[] {
  return [...new Set(records.map((record) => record.cnic))];
}

function emptyAreaCounts(): Record<Area, number> {
  const counts = {} as Record<Area, number>;
  for (const area of AREAS) {
    counts[area] = 0;
  }
  return counts;
}

function countAreas(
  families: Family[],
  servedCnics: string[],
): Record<Area, number> {
  const counts = emptyAreaCounts();
  for (const cnic of servedCnics) {
    const family = findFamilyByCnic(families, cnic);
    if (family && isValidArea(family.area)) {
      counts[family.area] += 1;
    }
  }
  return counts;
}

function emptyItemCounts(): Record<Item, number> {
  const counts = {} as Record<Item, number>;
  for (const item of ITEMS) {
    counts[item] = 0;
  }
  return counts;
}

function sumItems(records: DistributionRecord[]): Record<Item, number> {
  const totals = emptyItemCounts();
  for (const record of records) {
    for (const item of ITEMS) {
      totals[item] += record.amounts[item];
    }
  }
  return totals;
}

function notServedInMonth(families: Family[], servedCnics: string[]): string[] {
  const served = new Set(servedCnics);
  return families
    .filter(
      (family) => family.status === "eligible" && !served.has(family.cnic),
    )
    .map((family) => maskCnic(family.cnic));
}

function buildReportCsv(
  month: string,
  familiesServed: number,
  byArea: Record<Area, number>,
  stockUsed: Record<Item, number>,
  notServed: string[],
): string {
  const lines = [
    "section,label,value",
    `summary,month,${month}`,
    `summary,familiesServed,${familiesServed}`,
  ];
  for (const area of AREAS) {
    lines.push(`area,${area},${byArea[area]}`);
  }
  for (const item of ITEMS) {
    lines.push(`item,${item},${stockUsed[item]}`);
  }
  notServed.forEach((cnic, index) => {
    lines.push(`notServed,cnic-${index + 1},${cnic}`);
  });
  return lines.join("\n");
}

function packageForMembers(members: number): {
  size: "Small" | "Large";
  amounts: Stock;
} {
  const size = decidePackage(members) === "small" ? "Small" : "Large";
  return {
    size,
    amounts: copyStock(size === "Small" ? SMALL_PACKAGE : LARGE_PACKAGE),
  };
}

function missingStockItems(stock: Stock, amounts: Stock): Item[] {
  return ITEMS.filter((item) => stock[item] < amounts[item]);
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

function isStockRecord(value: unknown): value is Stock {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return ITEMS.every((item) => {
    const quantity = record[item];
    return typeof quantity === "number" && Number.isInteger(quantity) && quantity >= 0;
  });
}

function isFamilyRecord(value: unknown): value is Family {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.name === "string" &&
    isValidName(record.name) &&
    typeof record.cnic === "string" &&
    isValidCnic(record.cnic) &&
    typeof record.phone === "string" &&
    isValidPhone(record.phone) &&
    typeof record.area === "string" &&
    isValidArea(record.area) &&
    typeof record.members === "number" &&
    isValidMembers(record.members) &&
    typeof record.income === "number" &&
    isValidIncome(record.income) &&
    (record.status === "eligible" ||
      record.status === "review" ||
      record.status === "not_eligible")
  );
}

function isDistributionRecord(value: unknown): value is DistributionRecord {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record.cnic === "string" &&
    isValidCnic(record.cnic) &&
    typeof record.date === "string" &&
    isValidDate(record.date) &&
    typeof record.month === "string" &&
    record.month === monthFromDate(record.date) &&
    typeof record.slip === "string" &&
    /^S-\d{4,}$/.test(record.slip) &&
    (record.packageSize === "Small" || record.packageSize === "Large") &&
    isStockRecord(record.amounts)
  );
}

function copyDistribution(record: DistributionRecord): DistributionRecord {
  return { ...record, amounts: copyStock(record.amounts) };
}

function hasValidDistributionExtras(record: {
  distributions?: unknown;
  nextSlipNumber?: unknown;
}): boolean {
  if (
    record.distributions !== undefined &&
    (!Array.isArray(record.distributions) ||
      !record.distributions.every(isDistributionRecord))
  ) {
    return false;
  }
  return (
    record.nextSlipNumber === undefined ||
    (typeof record.nextSlipNumber === "number" &&
      Number.isInteger(record.nextSlipNumber) &&
      record.nextSlipNumber >= 1)
  );
}

function isSavedDataV1(value: unknown): value is SavedDataV1 {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as {
    version?: unknown;
    families?: unknown;
    stock?: unknown;
    distributions?: unknown;
    nextSlipNumber?: unknown;
  };
  return (
    record.version === 1 &&
    Array.isArray(record.families) &&
    record.families.every(isFamilyRecord) &&
    (record.stock === undefined || isStockRecord(record.stock)) &&
    hasValidDistributionExtras(record)
  );
}

function isSavedDataV2(value: unknown): value is SavedDataV2 {
  if (!value || typeof value !== "object") {
    return false;
  }
  const record = value as {
    version?: unknown;
    families?: unknown;
    stock?: unknown;
    distributions?: unknown;
    nextSlipNumber?: unknown;
  };
  return (
    record.version === 2 &&
    Array.isArray(record.families) &&
    record.families.every(isFamilyRecord) &&
    isStockRecord(record.stock) &&
    hasValidDistributionExtras(record)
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
  const savedV1 = isSavedDataV1(saved) ? saved : undefined;
  const savedV2 = isSavedDataV2(saved) ? saved : undefined;
  const savedData = savedV2 ?? savedV1;
  const families: Family[] = savedData
    ? savedData.families.map(copyFamily)
    : [];
  const stock: Stock = savedV2
    ? copyStock(savedV2.stock)
    : savedV1?.stock
      ? copyStock(savedV1.stock)
      : emptyStock();
  const distributions: DistributionRecord[] = savedData?.distributions
    ? savedData.distributions.map(copyDistribution)
    : [];
  let nextSlipNumber = savedData?.nextSlipNumber ?? 1;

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
      const validItem = isValidItem(item);
      const validQuantity = isValidQuantity(quantity);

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
      cnic: string,
      date: string,
    ): Result<{ slip: string; package: Record<Item, number> }> {
      if (!isValidDate(date)) {
        return { ok: false, error: DATE_ERROR };
      }

      const family = findFamilyByCnic(families, cnic);
      if (!family) {
        return { ok: false, error: NOT_REGISTERED_ERROR };
      }
      if (family.status === "review") {
        return { ok: false, error: REVIEW_ERROR };
      }
      if (family.status === "not_eligible") {
        return { ok: false, error: NOT_ELIGIBLE_ERROR };
      }

      const month = monthFromDate(date);
      const alreadyReceived = distributions.some(
        (record) => record.cnic === cnic && record.month === month,
      );
      if (alreadyReceived) {
        return { ok: false, error: ALREADY_RECEIVED_ERROR };
      }

      const { size, amounts } = packageForMembers(family.members);
      const shortItems = missingStockItems(stock, amounts);
      if (shortItems.length > 0) {
        return {
          ok: false,
          error: `Not enough stock for: ${shortItems.join(", ")}.`,
        };
      }

      for (const item of ITEMS) {
        stock[item] -= amounts[item];
      }

      const slip = formatSlipNumber(nextSlipNumber);
      distributions.push({
        cnic,
        date,
        month,
        slip,
        packageSize: size,
        amounts: copyStock(amounts),
      });
      nextSlipNumber += 1;
      return { ok: true, slip, package: amounts };
    },

    getMonthlyReport(month: string): Result<MonthlyReport> {
      if (!isValidReportMonth(month)) {
        return { ok: false, error: INVALID_MONTH_ERROR };
      }

      const monthRecords = recordsForMonth(distributions, month);
      const servedCnics = uniqueServedCnics(monthRecords);
      const familiesServed = servedCnics.length;
      const byArea = countAreas(families, servedCnics);
      const stockUsed = sumItems(monthRecords);
      const notServed = notServedInMonth(families, servedCnics);

      return {
        ok: true,
        familiesServed,
        byArea,
        stockUsed,
        notServed,
        csv: buildReportCsv(month, familiesServed, byArea, stockUsed, notServed),
      };
    },

    getData(): DeskData {
      return {
        version: 2,
        families: families.map(copyFamily),
        stock: copyStock(stock),
        distributions: distributions.map(copyDistribution),
        nextSlipNumber,
      };
    },
  };
}
