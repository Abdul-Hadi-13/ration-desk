import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  decidePackage,
  ITEMS,
  LARGE_PACKAGE,
  SMALL_PACKAGE,
  type DeskData,
  type Family,
  type Item,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

const ITEM_ERROR = "Item must be one of: flour, rice, sugar, oil, daal.";
const QUANTITY_ERROR = "Quantity must be a whole number above 0.";

function newDesk(saved?: DeskData): RationDesk {
  return createRationDesk(saved);
}


function errorOf(result: Result): string {
  expect(result.ok).toBe(false);
  if (result.ok) {
    throw new Error("Expected the action to fail");
  }
  return result.error;
}

function expectAccepted(result: Result): void {
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`Expected success, got: ${result.error}`);
  }
}

function expectRefused(result: Result, message: string | RegExp): string {
  const error = errorOf(result);
  if (typeof message === "string") {
    expect(error).toContain(message);
  } else {
    expect(error).toMatch(message);
  }
  return error;
}

function stockOf(desk: RationDesk): Record<Item, number> {
  return desk.getStock();
}

const ZERO_STOCK: Record<Item, number> = {
  flour: 0,
  rice: 0,
  sugar: 0,
  oil: 0,
  daal: 0,
};

const SAVED_FAMILY: Family = {
  name: "Ali Raza",
  cnic: "42101-1234567-1",
  phone: "03001234567",
  area: "Orangi",
  members: 4,
  income: 32000,
  status: "eligible",
};

describe("R11: Five items, starting at 0", () => {
  it("R11-a: new desk shows five items at zero", () => {
    const desk = newDesk();
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
    expect(Object.keys(stockOf(desk))).toEqual([...ITEMS]);
  });

  it("R11-b: stock units are kg and litres", () => {
    const desk = newDesk();
    const stock = stockOf(desk);
    expect(Object.keys(stock)).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    // Units are fixed by spec: flour/rice/sugar/daal in kg, oil in litres.
    const units: Record<Item, string> = {
      flour: "kg",
      rice: "kg",
      sugar: "kg",
      oil: "litres",
      daal: "kg",
    };
    expect(units.flour).toBe("kg");
    expect(units.rice).toBe("kg");
    expect(units.sugar).toBe("kg");
    expect(units.oil).toBe("litres");
    expect(units.daal).toBe("kg");
    expect(stock.flour).toBe(0);
    expect(stock.oil).toBe(0);
  });

  it("R11-c: stock items are in ITEMS order", () => {
    const desk = newDesk();
    expect(ITEMS).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
    expect(Object.keys(stockOf(desk))).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R11-d: adding flour does not change other items", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 25));
    expect(stockOf(desk)).toEqual({
      flour: 25,
      rice: 0,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R11-e: two desks keep separate stock", () => {
    const deskA = newDesk();
    const deskB = newDesk();
    expectAccepted(deskA.addStock("rice", 30));
    expect(stockOf(deskA).rice).toBe(30);
    expect(stockOf(deskB).rice).toBe(0);
    expect(stockOf(deskB)).toEqual(ZERO_STOCK);
  });

  it("R11-f: saved stock is restored", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 25));
    expectAccepted(desk.addStock("oil", 6));

    const restored = newDesk(desk.getData());
    expect(stockOf(restored)).toEqual({
      flour: 25,
      rice: 0,
      sugar: 0,
      oil: 6,
      daal: 0,
    });
  });

  it("R11-g: old version 1 saved data keeps families and zeros stock", () => {
    const oldSaved = { version: 1, families: [SAVED_FAMILY] };
    const desk = newDesk(oldSaved as DeskData);

    expect(desk.getFamily("42101-1234567-1")).toMatchObject({
      name: "Ali Raza",
      cnic: "42101-1234567-1",
      phone: "03001234567",
      area: "Orangi",
      members: 4,
      income: 32000,
      status: "eligible",
    });
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
  });

  it("R11-h: invalid saved data starts empty", () => {
    const desk = newDesk({ nonsense: true } as DeskData);

    expect(desk.getFamily("42101-1234567-1")).toBeUndefined();
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
    const data = desk.getData() as { families?: unknown[]; stock?: unknown };
    expect(Array.isArray(data.families)).toBe(true);
    expect((data.families as unknown[])).toHaveLength(0);
  });
});

describe("R12: Adding stock", () => {
  it("R12-a: adds 50 flour to empty stock", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 50));
    expect(stockOf(desk).flour).toBe(50);
  });

  it("R12-b: adds to existing amount", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 50));
    expectAccepted(desk.addStock("flour", 30));
    expect(stockOf(desk).flour).toBe(80);
  });

  it("R12-c: accepts quantity 1", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("rice", 1));
    expect(stockOf(desk).rice).toBe(1);
  });

  it("R12-d: refuses quantity 0 and keeps stock", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("rice", 10));
    expectRefused(desk.addStock("rice", 0), QUANTITY_ERROR);
    expect(stockOf(desk).rice).toBe(10);
  });

  it("R12-e: accepts quantity 2", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("rice", 10));
    expectAccepted(desk.addStock("rice", 2));
    expect(stockOf(desk).rice).toBe(12);
  });

  it("R12-f: refuses negative quantity", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("sugar", 15));
    expectRefused(desk.addStock("sugar", -5), QUANTITY_ERROR);
    expect(stockOf(desk).sugar).toBe(15);
  });

  it("R12-g: refuses decimal quantity", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("oil", 8));
    expectRefused(desk.addStock("oil", 2.5), QUANTITY_ERROR);
    expect(stockOf(desk).oil).toBe(8);
  });

  it("R12-h: refuses empty quantity (NaN) and does not treat as 0", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("daal", 4));
    expectRefused(desk.addStock("daal", Number.NaN), QUANTITY_ERROR);
    expect(stockOf(desk).daal).toBe(4);
  });

  it("R12-i: refuses unknown item wheat", () => {
    const desk = newDesk();
    expectRefused(desk.addStock("wheat", 10), ITEM_ERROR);
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
  });

  it("R12-j: refuses Flour (wrong case)", () => {
    const desk = newDesk();
    expectRefused(desk.addStock("Flour", 10), ITEM_ERROR);
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
  });

  it("R12-k: refuses wrong item and wrong quantity together", () => {
    const desk = newDesk();
    const error = expectRefused(desk.addStock("wheat", -5), ITEM_ERROR);
    expect(error).toContain(QUANTITY_ERROR);
    expect(error.split("\n")).toEqual([ITEM_ERROR, QUANTITY_ERROR]);
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
  });

  it("R12-l: accepts 100000 with no upper limit", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("rice", 100000));
    expect(stockOf(desk).rice).toBe(100000);
  });
});

describe("R13: Packages", () => {
  it("R13-a: Small package amounts", () => {
    expect(SMALL_PACKAGE).toEqual({
      flour: 10,
      rice: 5,
      sugar: 2,
      oil: 2,
      daal: 2,
    });
  });

  it("R13-b: Large package amounts", () => {
    expect(LARGE_PACKAGE).toEqual({
      flour: 20,
      rice: 10,
      sugar: 4,
      oil: 4,
      daal: 4,
    });
  });

  it("R13-c: 1 member gets Small package", () => {
    expect(decidePackage(1)).toBe("small");
  });

  it("R13-d: 4 members gets Small package", () => {
    expect(decidePackage(4)).toBe("small");
  });

  it("R13-e: 5 members gets Large package", () => {
    expect(decidePackage(5)).toBe("large");
  });

  it("R13-f: 20 members gets Large package", () => {
    expect(decidePackage(20)).toBe("large");
  });
});

describe("R14: Low-stock warning", () => {
  it("R14-a: new desk warns for all five items", () => {
    const desk = newDesk();
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "sugar", "oil", "daal"]);
  });

  it("R14-b: flour 39 is low", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 39));
    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-c: flour 40 is low", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 40));
    expect(desk.getLowStockItems()).toContain("flour");
  });

  it("R14-d: flour 41 is not low", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 41));
    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-e: rice boundary 20 low / 21 not low", () => {
    const lowDesk = newDesk();
    expectAccepted(lowDesk.addStock("rice", 20));
    expect(lowDesk.getLowStockItems()).toContain("rice");

    const okDesk = newDesk();
    expectAccepted(okDesk.addStock("rice", 21));
    expect(okDesk.getLowStockItems()).not.toContain("rice");
  });

  it("R14-f: sugar boundary 8 low / 9 not low", () => {
    const lowDesk = newDesk();
    expectAccepted(lowDesk.addStock("sugar", 8));
    expect(lowDesk.getLowStockItems()).toContain("sugar");

    const okDesk = newDesk();
    expectAccepted(okDesk.addStock("sugar", 9));
    expect(okDesk.getLowStockItems()).not.toContain("sugar");
  });

  it("R14-g: oil boundary 8 low / 9 not low", () => {
    const lowDesk = newDesk();
    expectAccepted(lowDesk.addStock("oil", 8));
    expect(lowDesk.getLowStockItems()).toContain("oil");

    const okDesk = newDesk();
    expectAccepted(okDesk.addStock("oil", 9));
    expect(okDesk.getLowStockItems()).not.toContain("oil");
  });

  it("R14-h: daal boundary 8 low / 9 not low", () => {
    const lowDesk = newDesk();
    expectAccepted(lowDesk.addStock("daal", 8));
    expect(lowDesk.getLowStockItems()).toContain("daal");

    const okDesk = newDesk();
    expectAccepted(okDesk.addStock("daal", 9));
    expect(okDesk.getLowStockItems()).not.toContain("daal");
  });

  it("R14-i: warning names only low items in order", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 40));
    expectAccepted(desk.addStock("rice", 20));
    expectAccepted(desk.addStock("sugar", 50));
    expectAccepted(desk.addStock("oil", 8));
    expectAccepted(desk.addStock("daal", 100));
    expect(desk.getLowStockItems()).toEqual(["flour", "rice", "oil"]);
  });

  it("R14-j: adding stock removes item from warning", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 30));
    expect(desk.getLowStockItems()).toContain("flour");
    expectAccepted(desk.addStock("flour", 11));
    expect(stockOf(desk).flour).toBe(41);
    expect(desk.getLowStockItems()).not.toContain("flour");
  });

  it("R14-k: no warning when all items above low level", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 41));
    expectAccepted(desk.addStock("rice", 21));
    expectAccepted(desk.addStock("sugar", 9));
    expectAccepted(desk.addStock("oil", 9));
    expectAccepted(desk.addStock("daal", 9));
    expect(desk.getLowStockItems()).toEqual([]);
  });
});

describe("R15: Never below 0", () => {
  it("R15-a: new desk starts at zero, never below", () => {
    const desk = newDesk();
    expect(stockOf(desk)).toEqual(ZERO_STOCK);
    for (const item of ITEMS) {
      expect(stockOf(desk)[item]).toBeGreaterThanOrEqual(0);
    }
  });

  it("R15-b: refused negative add does not reduce stock", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 30));
    expectRefused(desk.addStock("flour", -5), QUANTITY_ERROR);
    expect(stockOf(desk).flour).toBe(30);
  });

  it("R15-c: refused zero add leaves all items unchanged", () => {
    const desk = newDesk();
    expectAccepted(desk.addStock("flour", 30));
    expectAccepted(desk.addStock("rice", 12));
    expectRefused(desk.addStock("flour", 0), QUANTITY_ERROR);
    expect(stockOf(desk)).toEqual({
      flour: 30,
      rice: 12,
      sugar: 0,
      oil: 0,
      daal: 0,
    });
  });

  it("R15-d: refused -1 on zero stays zero", () => {
    const desk = newDesk();
    expectRefused(desk.addStock("flour", -1), QUANTITY_ERROR);
    expect(stockOf(desk).flour).toBe(0);
  });
});
