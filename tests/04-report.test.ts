import { describe, expect, it } from "vitest";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  type Area,
  type FamilyInput,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

type ReportShape = {
  familiesServed: number;
  byArea: Record<Area, number>;
  stockUsed: Record<Item, number>;
  notServed: string[];
  csv: string;
};

type GoodReport = { ok: true } & ReportShape;
type ReportResult = GoodReport | { ok: false; error: string };

const MONTH = "2026-12";

const ALI: FamilyInput = {
  name: "Ali Raza",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 32000,
};
const SARA: FamilyInput = {
  name: "Sara Khan",
  cnic: "42201-2345678-2",
  phone: "03001234568",
  area: "Korangi",
  members: 1,
  income: 8001,
};
const USMAN: FamilyInput = {
  name: "Usman Ali",
  cnic: "42301-3456789-3",
  phone: "03001234569",
  area: "Lyari",
  members: 1,
  income: 12001,
};
const BILAL: FamilyInput = {
  name: "Bilal Khan",
  cnic: "42701-7890123-7",
  phone: "03001234573",
  area: "Malir",
  members: 20,
  income: 160000,
};
const HIRA: FamilyInput = {
  name: "Hira Khan",
  cnic: "42401-3456789-3",
  phone: "03001234570",
  area: "Naya Nazimabad",
  members: 5,
  income: 40000,
};
const AYESHA: FamilyInput = {
  name: "Ayesha Khan",
  cnic: "42601-6789012-6",
  phone: "03001234572",
  area: "Lyari",
  members: 1,
  income: 8000,
};
const IMRAN: FamilyInput = {
  name: "Imran Khan",
  cnic: "42801-8901234-8",
  phone: "03001234574",
  area: "Orangi",
  members: 2,
  income: 16000,
};

const FAMILIES = [ALI, SARA, USMAN, BILAL, HIRA, AYESHA, IMRAN];
const ELIGIBLE = [ALI, BILAL, HIRA, AYESHA, IMRAN];

const MASKED_ALI = "42101-*******-1";
const MASKED_SARA = "42201-*******-2";
const MASKED_USMAN = "42301-*******-3";
const MASKED_BILAL = "42701-*******-7";
const MASKED_HIRA = "42401-*******-3";
const MASKED_AYESHA = "42601-*******-6";
const MASKED_IMRAN = "42801-*******-8";

const SMALL_USED: Record<Item, number> = {
  flour: 10,
  rice: 5,
  sugar: 2,
  oil: 2,
  daal: 2,
};
const LARGE_USED: Record<Item, number> = {
  flour: 20,
  rice: 10,
  sugar: 4,
  oil: 4,
  daal: 4,
};

function deskWithFamilies(
  families: FamilyInput[] = FAMILIES,
  stockEach = 1000,
): RationDesk {
  const desk = createRationDesk();
  for (const family of families) {
    const result = desk.registerFamily(family);
    expect(result.ok).toBe(true);
  }
  for (const item of ITEMS) {
    const result = desk.addStock(item, stockEach);
    expect(result.ok).toBe(true);
  }
  return desk;
}

function give(desk: RationDesk, cnic: string, date: string): void {
  const result = desk.distribute(cnic, date);
  expect(result.ok).toBe(true);
}

function refuseDistribution(desk: RationDesk, cnic: string, date: string): void {
  const result = desk.distribute(cnic, date);
  expect(result.ok).toBe(false);
}

function reportResult(desk: RationDesk, month: string): ReportResult {
  return desk.getMonthlyReport(month) as unknown as ReportResult;
}

function goodReport(desk: RationDesk, month = MONTH): GoodReport {
  const result = reportResult(desk, month);
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`Expected a report, got: ${result.error}`);
  }
  return result;
}

function reportRefusal(desk: RationDesk, month: string): string {
  const result = reportResult(desk, month);
  expect(result.ok).toBe(false);
  if (result.ok) {
    throw new Error("Expected an invalid-month refusal");
  }
  expect(result.error.length).toBeGreaterThan(0);
  return result.error;
}

function areaCounts(overrides: Partial<Record<Area, number>> = {}): Record<Area, number> {
  const counts = {} as Record<Area, number>;
  for (const area of AREAS) {
    counts[area] = overrides[area] ?? 0;
  }
  return counts;
}

function itemCounts(overrides: Partial<Record<Item, number>> = {}): Record<Item, number> {
  const counts = {} as Record<Item, number>;
  for (const item of ITEMS) {
    counts[item] = overrides[item] ?? 0;
  }
  return counts;
}

function expectedCsv(
  month: string,
  familiesServed: number,
  areas: Record<Area, number>,
  items: Record<Item, number>,
  notServed: string[],
): string {
  const lines = [
    "section,label,value",
    `summary,month,${month}`,
    `summary,familiesServed,${familiesServed}`,
  ];
  for (const area of AREAS) {
    lines.push(`area,${area},${areas[area]}`);
  }
  for (const item of ITEMS) {
    lines.push(`item,${item},${items[item]}`);
  }
  notServed.forEach((cnic, index) => {
    lines.push(`notServed,cnic-${index + 1},${cnic}`);
  });
  return lines.join("\n");
}

function serveAllExcept(desk: RationDesk, excluded: FamilyInput[]): void {
  let day = 1;
  for (const family of ELIGIBLE) {
    if (excluded.includes(family)) {
      continue;
    }
    give(desk, family.cnic, `${MONTH}-${String(day).padStart(2, "0")}`);
    day += 1;
  }
}

describe("R22: Families served", () => {
  it("R22-a: zero successful rations gives familiesServed 0", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk).familiesServed).toBe(0);
  });

  it("R22-b: one Small ration for Ali gives familiesServed 1", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    expect(goodReport(desk).familiesServed).toBe(1);
  });

  it("R22-c: Ali Small plus Hira Large gives familiesServed 2", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).familiesServed).toBe(2);
  });

  it("R22-d: a refused review family is not counted", () => {
    const desk = deskWithFamilies();
    refuseDistribution(desk, SARA.cnic, "2026-12-15");
    expect(goodReport(desk).familiesServed).toBe(0);
  });

  it("R22-e: rations in other months are not counted", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-11-30");
    give(desk, HIRA.cnic, "2027-01-01");
    expect(goodReport(desk).familiesServed).toBe(0);
  });

  it("R22-f: a refused duplicate does not add a served family", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    refuseDistribution(desk, ALI.cnic, "2026-12-20");
    expect(goodReport(desk).familiesServed).toBe(1);
  });

  it("R22-g: month 2026-01 is accepted at the lowest month", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk, "2026-01").familiesServed).toBe(0);
  });

  it("R22-h: month 2026-00 is refused just below the lowest month", () => {
    const desk = deskWithFamilies();
    reportRefusal(desk, "2026-00");
  });

  it("R22-i: month 2026-02 is accepted just above the lowest month", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk, "2026-02").familiesServed).toBe(0);
  });

  it("R22-j: month 2026-12 is accepted at the highest month", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk, "2026-12").familiesServed).toBe(0);
  });

  it("R22-k: month 2026-13 is refused just above the highest month", () => {
    const desk = deskWithFamilies();
    const error = reportRefusal(desk, "2026-13");
    expect(error.toLowerCase()).toContain("month");
  });

  it("R22-l: month 2026-11 is accepted just below the highest month", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk, "2026-11").familiesServed).toBe(0);
  });

  it("R22-m: month 2026-1 is refused for a one-digit month part", () => {
    const desk = deskWithFamilies();
    reportRefusal(desk, "2026-1");
  });

  it("R22-n: month 2026-012 is refused for a three-digit month part", () => {
    const desk = deskWithFamilies();
    reportRefusal(desk, "2026-012");
  });

  it("R22-o: an empty month is refused", () => {
    const desk = deskWithFamilies();
    reportRefusal(desk, "");
  });
});

describe("R23: Families served by area", () => {
  it("R23-a: Ali and Hira serve Orangi and Naya Nazimabad once each", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).byArea).toEqual(
      areaCounts({ "Naya Nazimabad": 1, Orangi: 1 }),
    );
  });

  it("R23-b: no rations still shows all five areas at 0", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk).byArea).toEqual(areaCounts());
  });

  it("R23-c: only Ali serves Orangi 1 and other areas 0", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    expect(goodReport(desk).byArea).toEqual(areaCounts({ Orangi: 1 }));
  });

  it("R23-d: Ali and Imran both serve Orangi 2", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, IMRAN.cnic, "2026-12-15");
    expect(goodReport(desk).byArea).toEqual(areaCounts({ Orangi: 2 }));
  });

  it("R23-e: review and not-eligible families leave Korangi and Lyari at 0", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk).byArea).toEqual(areaCounts());
  });

  it("R23-f: serving Naya Nazimabad does not add to Orangi", () => {
    const desk = deskWithFamilies();
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).byArea).toEqual(
      areaCounts({ "Naya Nazimabad": 1 }),
    );
  });
});

describe("R24: Items used", () => {
  it("R24-a: Small plus Large totals flour 30, rice 15, sugar 6, oil 6, daal 6", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).stockUsed).toEqual(
      itemCounts({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }),
    );
  });

  it("R24-b: no rations gives all five item totals 0", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk).stockUsed).toEqual(itemCounts());
  });

  it("R24-c: one Small ration gives the Small amounts", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    expect(goodReport(desk).stockUsed).toEqual(SMALL_USED);
  });

  it("R24-d: one Large ration gives the Large amounts", () => {
    const desk = deskWithFamilies();
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).stockUsed).toEqual(LARGE_USED);
  });

  it("R24-e: two Small rations give double the Small amounts", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, IMRAN.cnic, "2026-12-15");
    expect(goodReport(desk).stockUsed).toEqual(
      itemCounts({ flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 }),
    );
  });

  it("R24-f: rations in other months add nothing to 2026-12", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-11-30");
    give(desk, HIRA.cnic, "2027-01-01");
    expect(goodReport(desk).stockUsed).toEqual(itemCounts());
  });

  it("R24-g: a refused duplicate does not change item totals", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    refuseDistribution(desk, ALI.cnic, "2026-12-20");
    expect(goodReport(desk).stockUsed).toEqual(SMALL_USED);
  });

  it("R24-h: item totals are package amounts used, not stock left", () => {
    const desk = deskWithFamilies(FAMILIES, 100);
    give(desk, ALI.cnic, "2026-12-14");
    expect(goodReport(desk).stockUsed).toEqual(SMALL_USED);
  });
});

describe("R25: Eligible families not served", () => {
  // The lead confirmed that Imran is included: he is eligible and registered in
  // the seven-family setup, even though R25-a/R25-d/R26-a list only two masks.
  it("R25-a: only Ali and Hira served gives masked Bilal, Ayesha and Imran", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).notServed).toEqual([
      MASKED_BILAL,
      MASKED_AYESHA,
      MASKED_IMRAN,
    ]);
  });

  it("R25-b: all eligible families served gives empty notServed", () => {
    const desk = deskWithFamilies();
    serveAllExcept(desk, []);
    expect(goodReport(desk).notServed).toEqual([]);
  });

  it("R25-c: every eligible family except Ayesha served gives one entry", () => {
    const desk = deskWithFamilies();
    serveAllExcept(desk, [AYESHA]);
    expect(goodReport(desk).notServed).toEqual([MASKED_AYESHA]);
  });

  it("R25-d: only Ali and Hira served gives three masked entries", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).notServed).toHaveLength(3);
  });

  it("R25-e: review and not-eligible families never appear in notServed", () => {
    const desk = deskWithFamilies();
    const notServed = goodReport(desk).notServed;
    expect(notServed).not.toContain(MASKED_SARA);
    expect(notServed).not.toContain(MASKED_USMAN);
  });

  it("R25-f: Ali served only in 2026-11 appears as not served in 2026-12", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-11-30");
    expect(goodReport(desk).notServed).toContain(MASKED_ALI);
  });

  it("R25-g: every entry is 15 masked characters and no full CNIC appears", () => {
    const desk = deskWithFamilies();
    const report = goodReport(desk);
    for (const entry of report.notServed) {
      expect(entry).toHaveLength(15);
      expect(entry).toMatch(/^\d{5}-\*{7}-\d$/);
    }
    const shown = JSON.stringify(report);
    for (const family of FAMILIES) {
      expect(shown).not.toContain(family.cnic);
    }
  });

  it("R25-h: masked Bilal appears before masked Ayesha in registration order", () => {
    const desk = deskWithFamilies();
    const notServed = goodReport(desk).notServed;
    expect(notServed.indexOf(MASKED_BILAL)).toBeGreaterThanOrEqual(0);
    expect(notServed.indexOf(MASKED_AYESHA)).toBeGreaterThanOrEqual(0);
    expect(notServed.indexOf(MASKED_BILAL)).toBeLessThan(
      notServed.indexOf(MASKED_AYESHA),
    );
  });
});

describe("R26: CSV download", () => {
  it("R26-a: exact CSV content for Ali and Hira in 2026-12", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).csv).toBe(
      expectedCsv(
        MONTH,
        2,
        areaCounts({ "Naya Nazimabad": 1, Orangi: 1 }),
        itemCounts({ flour: 30, rice: 15, sugar: 6, oil: 6, daal: 6 }),
        [MASKED_BILAL, MASKED_AYESHA, MASKED_IMRAN],
      ),
    );
  });

  it("R26-b: zero report still has header, zeros and all eligible notServed rows", () => {
    const desk = deskWithFamilies();
    expect(goodReport(desk).csv).toBe(
      expectedCsv(
        MONTH,
        0,
        areaCounts(),
        itemCounts(),
        [MASKED_ALI, MASKED_BILAL, MASKED_HIRA, MASKED_AYESHA, MASKED_IMRAN],
      ),
    );
  });

  it("R26-c: only Ali served gives familiesServed 1 and four notServed rows", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    expect(goodReport(desk).csv).toBe(
      expectedCsv(
        MONTH,
        1,
        areaCounts({ Orangi: 1 }),
        SMALL_USED,
        [MASKED_BILAL, MASKED_HIRA, MASKED_AYESHA, MASKED_IMRAN],
      ),
    );
  });

  it("R26-d: Ali and Hira served give familiesServed 2", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    expect(goodReport(desk).csv).toContain("summary,familiesServed,2");
  });

  it("R26-e: all eligible served gives no notServed rows", () => {
    const desk = deskWithFamilies();
    serveAllExcept(desk, []);
    expect(goodReport(desk).csv).not.toContain("notServed,");
  });

  it("R26-f: one eligible family not served gives one cnic-1 row", () => {
    const desk = deskWithFamilies([AYESHA]);
    const csv = goodReport(desk).csv;
    expect(csv).toContain("notServed,cnic-1,42601-*******-6");
    expect(csv).not.toContain("notServed,cnic-2,");
  });

  it("R26-g: two eligible families not served give cnic-1 and cnic-2 rows", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    give(desk, HIRA.cnic, "2026-12-31");
    give(desk, IMRAN.cnic, "2026-12-15");
    const csv = goodReport(desk).csv;
    expect(csv).toContain("notServed,cnic-1,42701-*******-7");
    expect(csv).toContain("notServed,cnic-2,42601-*******-6");
    expect(csv).not.toContain("notServed,cnic-3,");
  });

  it("R26-h: CSV has no full CNIC, name, phone number or income value", () => {
    const desk = deskWithFamilies();
    give(desk, ALI.cnic, "2026-12-14");
    const csv = goodReport(desk).csv;

    for (const family of FAMILIES) {
      expect(csv).not.toContain(family.name);
      expect(csv).not.toContain(family.phone);
      expect(csv).not.toContain(family.cnic);
      expect(csv).not.toContain(String(family.income));
    }
    expect(csv).not.toMatch(/\d{5}-\d{7}-\d/);

    const notServedLines = csv
      .split("\n")
      .filter((line) => line.startsWith("notServed,"));
    expect(notServedLines.length).toBeGreaterThan(0);
    for (const line of notServedLines) {
      expect(line).toMatch(/^notServed,cnic-\d+,\d{5}-\*{7}-\d$/);
    }
  });

  it("R26-i: invalid month 2026-13 is refused and produces no CSV", () => {
    const desk = deskWithFamilies();
    const error = reportRefusal(desk, "2026-13");
    expect(error.toLowerCase()).toContain("month");
  });
});
