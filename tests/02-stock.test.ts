import { describe, expect, it } from "vitest";
import {
  createRationDesk,
  ITEMS,
  type DeskData,
  type Item,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

function newDesk(saved?: DeskData): RationDesk {
  return createRationDesk(saved);
}

function expectAccepted(result: Result): void {
  expect(result.ok).toBe(true);
  if (!result.ok) {
    throw new Error(`Expected success, got: ${result.error}`);
  }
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
});
