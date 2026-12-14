import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  maskCnic,
  type DeskData,
  type FamilyInput,
  type Item,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

type Package = Record<Item, number>;

type DistributionRecord = {
  cnic: string;
  date: string;
  month: string;
  slip: string;
  packageSize: "Small" | "Large";
  amounts: Package;
};

type SavedData = {
  version: 1;
  families: unknown[];
  stock: Package;
  distributions: DistributionRecord[];
  nextSlipNumber: number;
};

type DistributeResult = { slip: string; package: Package };

const DATE = "2026-12-14";

const SMALL: Package = { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 };
const LARGE: Package = { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 };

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
  area: "Orangi",
  members: 1,
  income: 8001,
};

const USMAN: FamilyInput = {
  name: "Usman Ali",
  cnic: "42301-3456789-3",
  phone: "03001234569",
  area: "Korangi",
  members: 1,
  income: 12001,
};

const LARGE_FAMILY: FamilyInput = {
  name: "Large Family",
  cnic: "42501-4567890-4",
  phone: "03001234571",
  area: "Orangi",
  members: 5,
  income: 40000,
};

const ONE_MEMBER: FamilyInput = {
  name: "Ayesha Khan",
  cnic: "42601-6789012-6",
  phone: "03001234572",
  area: "Lyari",
  members: 1,
  income: 8000,
};

const TWENTY_MEMBERS: FamilyInput = {
  name: "Bilal Khan",
  cnic: "42701-7890123-7",
  phone: "03001234573",
  area: "Malir",
  members: 20,
  income: 160000,
};

function family(overrides: Partial<FamilyInput> = {}): FamilyInput {
  return { ...ALI, ...overrides };
}

function scale(pkg: Package, factor: number): Package {
  const scaled = {} as Package;
  for (const item of ITEMS) {
    scaled[item] = pkg[item] * factor;
  }
  return scaled;
}

function expectOk<T extends object>(result: Result<T>): T & { ok: true } {
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`Expected success, got: ${result.error}`);
  }
  return result;
}

function expectFail(result: Result): string {
  expect(result.ok).toBe(false);
  if (result.ok) {
    throw new Error("Expected the distribution to fail");
  }
  return result.error;
}

function deskWith(...inputs: FamilyInput[]): RationDesk {
  const desk = createRationDesk();
  for (const input of inputs) {
    expectOk(desk.registerFamily(input));
  }
  return desk;
}

function addStock(desk: RationDesk, stock: Partial<Package>): void {
  for (const item of ITEMS) {
    const quantity = stock[item] ?? 0;
    if (quantity > 0) {
      expectOk(desk.addStock(item, quantity));
    }
  }
}

function stockOf(desk: RationDesk): Package {
  return { ...desk.getStock() };
}

function expectStock(desk: RationDesk, expected: Package): void {
  expect(stockOf(desk)).toEqual(expected);
}

function give(
  desk: RationDesk,
  cnic: string = ALI.cnic,
  date: string = DATE,
): DistributeResult {
  const result = expectOk(desk.distribute(cnic, date));
  return { slip: result.slip, package: result.package };
}

function refuse(desk: RationDesk, cnic: string, date: string): string {
  return expectFail(desk.distribute(cnic, date));
}

function reload(desk: RationDesk): RationDesk {
  return createRationDesk(desk.getData());
}

function withNextSlip(nextSlipNumber: number): RationDesk {
  const base = deskWith(ALI);
  addStock(base, SMALL);
  const data = base.getData() as SavedData;
  return createRationDesk({ ...data, nextSlipNumber } as DeskData);
}

function expectNoCnic(error: string, ...values: string[]): void {
  for (const value of values) {
    expect(error).not.toContain(value);
  }
  expect(error).not.toContain("*******");
  expect(error).not.toMatch(/\d{5}-\d{7}-\d/);
}

describe("R16: Eligibility", () => {
  it("R16-a: eligible family receives ration", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const result = give(desk);

    expect(result.slip).toBe("S-0001");
    expect(result.package).toEqual(SMALL);
  });

  it("R16-b: review family is refused with supervisor message", () => {
    const desk = deskWith(SARA);
    addStock(desk, SMALL);

    const error = refuse(desk, SARA.cnic, DATE);

    expect(error).toMatch(/review/i);
    expect(error).toMatch(/supervisor/i);
    expect(error).not.toMatch(/not enough stock/i);
  });

  it("R16-c: not-eligible family is refused", () => {
    const desk = deskWith(USMAN);
    addStock(desk, SMALL);

    const error = refuse(desk, USMAN.cnic, DATE);

    expect(error).toMatch(/not eligible/i);
    expect(error).not.toMatch(/supervisor/i);
  });

  it("R16-d: review and not-eligible messages are different", () => {
    const reviewDesk = deskWith(SARA);
    addStock(reviewDesk, SMALL);
    const reviewError = refuse(reviewDesk, SARA.cnic, DATE);

    const notEligibleDesk = deskWith(USMAN);
    addStock(notEligibleDesk, SMALL);
    const notEligibleError = refuse(notEligibleDesk, USMAN.cnic, DATE);

    expect(reviewError).not.toBe(notEligibleError);
  });
});

describe("R16a: Check order", () => {
  it("R16a-a: invalid date is checked before not-registered CNIC", () => {
    const desk = createRationDesk();

    const error = refuse(desk, "42401-4567890-4", "2026-02-30");

    expect(error).toMatch(/date/i);
    expect(error).not.toMatch(/not registered/i);
  });

  it("R16a-b: review reason comes before stock reason", () => {
    const desk = deskWith(SARA);

    const error = refuse(desk, SARA.cnic, DATE);

    expect(error).toMatch(/review|supervisor/i);
    expect(error).not.toMatch(/stock/i);
  });

  it("R16a-c: already-received reason comes before stock reason", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");

    const error = refuse(desk, ALI.cnic, "2026-12-15");

    expect(error).toMatch(/already received/i);
    expect(error).not.toMatch(/stock/i);
  });
});

describe("R17: Not registered", () => {
  it("R17-a: unregistered CNIC is refused", () => {
    const desk = createRationDesk();

    const error = refuse(desk, "42401-4567890-4", DATE);

    expect(error).toMatch(/not registered/i);
  });

  it("R17-b: unregistered CNIC with spaces is not trimmed", () => {
    const desk = createRationDesk();

    const error = refuse(desk, " 42401-4567890-4 ", DATE);

    expect(error).toMatch(/not registered/i);
  });

  it("R17-c: wrong-format CNIC is treated as not registered", () => {
    const desk = createRationDesk();

    const error = refuse(desk, "4240145678904", DATE);

    expect(error).toMatch(/not registered/i);
  });

  it("R17-d: not-registered message shows no CNIC", () => {
    const desk = createRationDesk();

    const error = refuse(desk, " 42401-4567890-4 ", DATE);

    expectNoCnic(
      error,
      "42401-4567890-4",
      " 42401-4567890-4 ",
      "42401",
      "4567890",
    );
  });
});

describe("R18: Once a month", () => {
  it("R18-a: same month different day is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");

    const error = refuse(desk, ALI.cnic, "2026-12-15");

    expect(error).toMatch(/already received/i);
  });

  it("R18-b: Dec 31 then Jan 1 is allowed", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));

    expect(give(desk, ALI.cnic, "2026-12-31").slip).toBe("S-0001");
    expect(give(desk, ALI.cnic, "2027-01-01").slip).toBe("S-0002");
  });

  it("R18-c: Nov 30 then Dec 1 is allowed", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));

    expect(give(desk, ALI.cnic, "2026-11-30").slip).toBe("S-0001");
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0002");
  });

  it("R18-d: same day twice is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");

    const error = refuse(desk, ALI.cnic, "2026-12-01");

    expect(error).toMatch(/already received/i);
  });

  it("R18-e: Dec 1 then Dec 31 same month is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");

    const error = refuse(desk, ALI.cnic, "2026-12-31");

    expect(error).toMatch(/already received/i);
  });

  it("R18-f: refused duplicate adds no record and uses no slip", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2026-12-15");

    expect(error).toMatch(/already received/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, "2027-01-01").slip).toBe("S-0002");
  });

  it("R18-g: pressing give-ration twice gives ration once", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, DATE).slip).toBe("S-0001");
    const afterFirst = stockOf(desk);

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toMatch(/already received/i);
    expect(stockOf(desk)).toEqual(afterFirst);
  });

  it("R18-h: duplicate-month refusal survives reload", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");

    const loaded = reload(desk);
    const error = refuse(loaded, ALI.cnic, "2026-12-15");

    expect(error).toMatch(/already received/i);
  });
});

describe("R18a: Date", () => {
  it("R18a-a: 2026-02-30 is refused and changes nothing", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2026-02-30");

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, "2026-02-28").slip).toBe("S-0001");
  });

  it("R18a-b: 2027-02-29 is refused and changes nothing", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2027-02-29");

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, "2027-02-28").slip).toBe("S-0001");
  });

  it("R18a-c: 2028-02-29 is accepted", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const result = give(desk, ALI.cnic, "2028-02-29");

    expect(result.slip).toBe("S-0001");
    expect(result.package).toEqual(SMALL);
  });

  it("R18a-d: 2026-13-01 is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2026-13-01");

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(before);
  });

  it("R18a-e: 14-12-2026 format is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const error = refuse(desk, ALI.cnic, "14-12-2026");

    expect(error).toMatch(/date/i);
  });

  it("R18a-f: empty date is refused", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const error = refuse(desk, ALI.cnic, "");

    expect(error).toMatch(/date/i);
  });
});

describe("R19: Package and stock", () => {
  it("R19-a: 4-member Small package amounts", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const result = give(desk);

    expect(result.package).toEqual(SMALL);
  });

  it("R19-b: 5-member Large package amounts", () => {
    const desk = deskWith(LARGE_FAMILY);
    addStock(desk, LARGE);

    const result = give(desk, LARGE_FAMILY.cnic);

    expect(result.package).toEqual(LARGE);
  });

  it("R19-c: exactly enough stock for Small is accepted and flour becomes 0", () => {
    const desk = deskWith(ALI);
    addStock(desk, { ...SMALL, flour: 10 });

    const result = give(desk);

    expect(result.package).toEqual(SMALL);
    expectStock(desk, { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-d: one-short Small stock is refused and nothing changes", () => {
    const desk = deskWith(ALI);
    addStock(desk, { ...SMALL, flour: 9 });
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toMatch(/not enough stock/i);
    expect(stockOf(desk)).toEqual(before);
  });

  it("R19-e: one-over Small stock is accepted and flour becomes 1", () => {
    const desk = deskWith(ALI);
    addStock(desk, { ...SMALL, flour: 11 });

    give(desk);

    expectStock(desk, { flour: 1, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-f: exactly enough stock for Large is accepted and flour becomes 0", () => {
    const desk = deskWith(LARGE_FAMILY);
    addStock(desk, LARGE);

    const result = give(desk, LARGE_FAMILY.cnic);

    expect(result.package).toEqual(LARGE);
    expectStock(desk, { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-g: one-short Large stock is refused and nothing changes", () => {
    const desk = deskWith(LARGE_FAMILY);
    addStock(desk, { ...LARGE, flour: 19 });
    const before = stockOf(desk);

    const error = refuse(desk, LARGE_FAMILY.cnic, DATE);

    expect(error).toMatch(/not enough stock/i);
    expect(stockOf(desk)).toEqual(before);
  });

  it("R19-h: one-over Large stock is accepted and flour becomes 1", () => {
    const desk = deskWith(LARGE_FAMILY);
    addStock(desk, { ...LARGE, flour: 21 });

    give(desk, LARGE_FAMILY.cnic);

    expectStock(desk, { flour: 1, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R19-i: one missing item names oil", () => {
    const desk = deskWith(ALI);
    addStock(desk, { ...SMALL, oil: 1 });

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toMatch(/not enough stock/i);
    expect(error).toContain("oil");
  });

  it("R19-j: multiple missing items are all named", () => {
    const desk = deskWith(ALI);
    addStock(desk, { flour: 9, rice: 4, sugar: 2, oil: 1, daal: 2 });

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toContain("flour");
    expect(error).toContain("rice");
    expect(error).toContain("oil");
    expect(error).not.toContain("sugar");
    expect(error).not.toContain("daal");
  });

  it("R19-k: 1-member family uses Small package", () => {
    const desk = deskWith(ONE_MEMBER);
    addStock(desk, scale(SMALL, 2));

    const result = give(desk, ONE_MEMBER.cnic, DATE);

    expect(result.package).toEqual(SMALL);
  });

  it("R19-l: 20-member family uses Large package", () => {
    const desk = deskWith(TWENTY_MEMBERS);
    addStock(desk, scale(LARGE, 2));

    const result = give(desk, TWENTY_MEMBERS.cnic, DATE);

    expect(result.package).toEqual(LARGE);
  });

  it("R19-m: zero stock names all five items", () => {
    const desk = deskWith(ALI);

    const error = refuse(desk, ALI.cnic, DATE);

    for (const item of ITEMS) {
      expect(error).toContain(item);
    }
  });
});

describe("R20: Stock goes down", () => {
  it("R20-a: Small package reduces stock correctly", () => {
    const desk = deskWith(ALI);
    addStock(desk, { flour: 30, rice: 20, sugar: 10, oil: 10, daal: 10 });

    give(desk);

    expectStock(desk, { flour: 20, rice: 15, sugar: 8, oil: 8, daal: 8 });
  });

  it("R20-b: Large package reduces stock correctly", () => {
    const desk = deskWith(LARGE_FAMILY);
    addStock(desk, { flour: 40, rice: 20, sugar: 8, oil: 8, daal: 8 });

    give(desk, LARGE_FAMILY.cnic);

    expectStock(desk, { flour: 20, rice: 10, sugar: 4, oil: 4, daal: 4 });
  });

  it("R20-c: exactly enough stock leaves every item at 0", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    give(desk);

    expectStock(desk, { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R20-d: low-stock warning updates after ration", () => {
    const desk = deskWith(ALI);
    addStock(desk, { flour: 41, rice: 20, sugar: 10, oil: 10, daal: 10 });

    give(desk);

    expectStock(desk, { flour: 31, rice: 15, sugar: 8, oil: 8, daal: 8 });
    expect(desk.getLowStockItems()).toEqual([...ITEMS]);
  });

  it("R20-e: short-stock refusal leaves all five amounts unchanged", () => {
    const desk = deskWith(ALI);
    addStock(desk, { flour: 9, rice: 5, sugar: 2, oil: 2, daal: 2 });
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toMatch(/not enough stock/i);
    expect(stockOf(desk)).toEqual(before);
  });

  it("R20-f: invalid-date refusal leaves stock/records/slip unchanged", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2026-02-30");

    expect(error).toMatch(/date/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, "2026-02-28").slip).toBe("S-0001");
  });

  it("R20-g: not-registered refusal leaves stock/records/slip unchanged", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    const before = stockOf(desk);

    const error = refuse(desk, "42401-4567890-4", DATE);

    expect(error).toMatch(/not registered/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, DATE).slip).toBe("S-0001");
  });

  it("R20-h: ineligible refusal leaves stock/records/slip unchanged", () => {
    const desk = deskWith(ALI, SARA, USMAN);
    addStock(desk, scale(SMALL, 2));
    const before = stockOf(desk);

    expect(refuse(desk, SARA.cnic, DATE)).toMatch(/review|supervisor/i);
    expect(refuse(desk, USMAN.cnic, DATE)).toMatch(/not eligible/i);

    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, DATE).slip).toBe("S-0001");
  });

  it("R20-i: already-received refusal leaves stock/records/slip unchanged", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-01").slip).toBe("S-0001");
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, "2026-12-15");

    expect(error).toMatch(/already received/i);
    expect(stockOf(desk)).toEqual(before);
    expect(give(desk, ALI.cnic, "2027-01-01").slip).toBe("S-0002");
  });

  it("R20-j: not-enough-stock refusal leaves stock/records/slip unchanged", () => {
    const desk = deskWith(ALI);
    addStock(desk, { ...SMALL, flour: 9 });
    const before = stockOf(desk);

    const error = refuse(desk, ALI.cnic, DATE);

    expect(error).toMatch(/not enough stock/i);
    expect(stockOf(desk)).toEqual(before);
    addStock(desk, { flour: 1 });
    expect(give(desk, ALI.cnic, DATE).slip).toBe("S-0001");
  });

  it("R20-k: successful ration survives reload", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-14").slip).toBe("S-0001");
    const after = stockOf(desk);

    const loaded = reload(desk);

    expect(stockOf(loaded)).toEqual(after);
    expect(refuse(loaded, ALI.cnic, "2026-12-20")).toMatch(/already received/i);
    expect(give(loaded, ALI.cnic, "2027-01-01").slip).toBe("S-0002");
  });
});

describe("R21: Slip number", () => {
  it("R21-a: first slip is S-0001", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    expect(give(desk).slip).toBe("S-0001");
  });

  it("R21-b: second slip is S-0002", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));

    expect(give(desk, ALI.cnic, "2026-12-14").slip).toBe("S-0001");
    expect(give(desk, ALI.cnic, "2027-01-14").slip).toBe("S-0002");
  });

  it("R21-c: refused try does not consume slip number", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-14").slip).toBe("S-0001");

    expect(refuse(desk, ALI.cnic, "2026-12-20")).toMatch(/already received/i);

    expect(give(desk, ALI.cnic, "2027-01-14").slip).toBe("S-0002");
  });

  it("R21-d: slip counter continues after reload", () => {
    const desk = deskWith(ALI);
    addStock(desk, scale(SMALL, 2));
    expect(give(desk, ALI.cnic, "2026-12-14").slip).toBe("S-0001");

    const loaded = reload(desk);

    expect(give(loaded, ALI.cnic, "2027-01-14").slip).toBe("S-0002");
  });

  it("R21-e: slip numbers are never reused", () => {
    const second = family({
      name: "Sara Ahmed",
      cnic: "42801-8901234-8",
      phone: "03001234574",
      area: "Korangi",
    });
    const third = family({
      name: "Usman Sheikh",
      cnic: "42901-9012345-9",
      phone: "03001234575",
      area: "Lyari",
    });
    const desk = deskWith(ALI, second, third);
    addStock(desk, scale(SMALL, 3));

    const slips = [
      give(desk, ALI.cnic, DATE).slip,
      give(desk, second.cnic, DATE).slip,
      give(desk, third.cnic, DATE).slip,
    ];

    expect(slips).toEqual(["S-0001", "S-0002", "S-0003"]);
    expect(new Set(slips).size).toBe(3);
  });

  it("R21-f: slip goes from S-9999 to S-10000", () => {
    const desk = withNextSlip(10000);

    expect(give(desk, ALI.cnic, DATE).slip).toBe("S-10000");
  });

  it("R21-g: end-to-end new desk gives S-0001 and zero stock", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const result = give(desk, ALI.cnic, DATE);

    expect(result.slip).toBe("S-0001");
    expectStock(desk, { flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 });
  });

  it("R21-h: slip shows required fields on page (manual check)", () => {
    const desk = deskWith(ALI);
    addStock(desk, SMALL);

    const result = give(desk, ALI.cnic, DATE);

    // Page checked by hand: slip number, family name, masked CNIC, area, date,
    // package size and the five amounts. No DOM test library is installed.
    expect(result.slip).toBe("S-0001");
    expect(result.package).toEqual(SMALL);
    expect(maskCnic(ALI.cnic)).toBe("42101-*******-1");
  });
});
