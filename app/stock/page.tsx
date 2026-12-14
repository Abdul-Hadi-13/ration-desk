"use client";

import { useEffect, useRef, useState } from "react";
import {
  ITEMS,
  LARGE_PACKAGE,
  SMALL_PACKAGE,
  createRationDesk,
  type Item,
} from "@/lib/ration-desk";


const STORAGE_KEY = "ration-desk";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

type StockRecord = Record<Item, number>;

const ZERO_STOCK: StockRecord = {
  flour: 0,
  rice: 0,
  sugar: 0,
  oil: 0,
  daal: 0,
};

function parseNumber(raw: string): number {
  return raw.trim() === "" ? Number.NaN : Number(raw);
}

function toStockRecord(value: unknown): StockRecord {
  if (!value || typeof value !== "object") {
    return { ...ZERO_STOCK };
  }
  const record = value as Partial<Record<Item, unknown>>;
  return {
    flour: typeof record.flour === "number" ? record.flour : 0,
    rice: typeof record.rice === "number" ? record.rice : 0,
    sugar: typeof record.sugar === "number" ? record.sugar : 0,
    oil: typeof record.oil === "number" ? record.oil : 0,
    daal: typeof record.daal === "number" ? record.daal : 0,
  };
}

export default function StockPage() {
  const deskRef = useRef(createRationDesk());
  const [item, setItem] = useState("");
  const [quantity, setQuantity] = useState("");
  const [stock, setStock] = useState<StockRecord>({ ...ZERO_STOCK });
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [success, setSuccess] = useState("");

  function refresh() {
    setStock(toStockRecord(deskRef.current.getStock()));
    setLowItems(deskRef.current.getLowStockItems());
  }

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        deskRef.current = createRationDesk(parsed);
      } catch {
        deskRef.current = createRationDesk();
      }
    }
    refresh();
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors([]);
    setSuccess("");

    const result = deskRef.current.addStock(item, parseNumber(quantity));
    if (!result.ok) {
      setErrors(result.error.split("\n"));
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(deskRef.current.getData()),
    );
    refresh();
    setSuccess(`Stock added: ${item} +${quantity.trim()}.`);
    setItem("");
    setQuantity("");
  }

  return (
    <main>
      <h1>Ration Desk</h1>
      <p className="subtitle">Manage stock for the five ration items.</p>

      <nav className="menu" aria-label="Main menu">
        <a href="/">Families</a>
        <a href="/stock" aria-current="page">
          Stock
        </a>
      </nav>

      <section className="card">
        <h2>Add stock</h2>
        <form onSubmit={onSubmit} className="form stock-form">
          <label>
            Item
            <select value={item} onChange={(e) => setItem(e.target.value)}>
              <option value="">Select an item</option>
              {ITEMS.map((stockItem) => (
                <option key={stockItem} value={stockItem}>
                  {stockItem}
                </option>
              ))}
            </select>
          </label>

          <label>
            Quantity
            <input
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              inputMode="numeric"
            />
          </label>

          <button type="submit">Add stock</button>
        </form>

        {errors.length > 0 && (
          <div className="errors" role="alert" aria-live="polite">
            <p>Please fix the following:</p>
            <ul>
              {errors.map((error, index) => (
                <li key={`${index}-${error}`}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {success && (
          <p className="success" role="status" aria-live="polite">
            {success}
          </p>
        )}
      </section>

      <section className="card">
        <h2>Current stock</h2>
        {lowItems.length > 0 && (
          <p className="warning" role="status" aria-live="polite">
            Low stock: {lowItems.join(", ")}.
          </p>
        )}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Amount</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((stockItem) => (
                <tr key={stockItem}>
                  <td>{stockItem}</td>
                  <td>{stock[stockItem]}</td>
                  <td>{ITEM_UNITS[stockItem]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2>Ration packages</h2>
        <div className="packages">
          <div>
            <h3>Small package (1 to 4 members)</h3>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((stockItem) => (
                  <tr key={`small-${stockItem}`}>
                    <td>{stockItem}</td>
                    <td>{SMALL_PACKAGE[stockItem]}</td>
                    <td>{ITEM_UNITS[stockItem]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <h3>Large package (5 or more members)</h3>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Amount</th>
                  <th>Unit</th>
                </tr>
              </thead>
              <tbody>
                {ITEMS.map((stockItem) => (
                  <tr key={`large-${stockItem}`}>
                    <td>{stockItem}</td>
                    <td>{LARGE_PACKAGE[stockItem]}</td>
                    <td>{ITEM_UNITS[stockItem]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
