"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  type Item,
  type MonthlyReport,
  type RationDesk,
  type Result,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk";

const ITEM_UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function downloadCsv(csv: string, month: string): void {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ration-report-${month}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export default function ReportPage() {
  const deskRef = useRef<RationDesk>(createRationDesk());
  const [month, setMonth] = useState("");
  const [error, setError] = useState("");
  const [report, setReport] = useState<Result<MonthlyReport> | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        deskRef.current = createRationDesk(JSON.parse(raw) as unknown);
      } catch {
        deskRef.current = createRationDesk();
      }
    }
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setReport(null);

    const result = deskRef.current.getMonthlyReport(month);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setReport(result);
  }

  const goodReport = report && report.ok ? report : null;

  return (
    <main>
      <h1>Monthly report</h1>
      <p className="subtitle">
        Show the ration record for one month, in YYYY-MM form.
      </p>

      <p>
        <Link href="/">Back to family registration</Link>
      </p>

      <section className="card">
        <h2>Choose a month</h2>
        <form onSubmit={onSubmit} className="form">
          <label>
            Month
            <input
              name="month"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
              placeholder="2026-12"
            />
          </label>
          <button type="submit">Show report</button>
        </form>
        {error && (
          <div className="errors" role="alert" aria-live="polite">
            {error}
          </div>
        )}
      </section>

      {goodReport && (
        <>
          <section className="card">
            <h2>Summary</h2>
            <div className="table-wrap">
              <table>
                <tbody>
                  <tr>
                    <th scope="row">Month</th>
                    <td>{month}</td>
                  </tr>
                  <tr>
                    <th scope="row">Families served</th>
                    <td>{goodReport.familiesServed}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <button
              type="button"
              onClick={() => downloadCsv(goodReport.csv, month)}
            >
              Download CSV
            </button>
          </section>

          <section className="card">
            <h2>Families served by area</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Area</th>
                    <th>Families served</th>
                  </tr>
                </thead>
                <tbody>
                  {AREAS.map((area) => (
                    <tr key={area}>
                      <td>{area}</td>
                      <td>{goodReport.byArea[area]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Stock used</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item</th>
                    <th>Amount used</th>
                    <th>Unit</th>
                  </tr>
                </thead>
                <tbody>
                  {ITEMS.map((item) => (
                    <tr key={item}>
                      <td>{item}</td>
                      <td>{goodReport.stockUsed[item]}</td>
                      <td>{ITEM_UNITS[item]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="card">
            <h2>Eligible families not served</h2>
            {goodReport.notServed.length === 0 ? (
              <p>None.</p>
            ) : (
              <ul>
                {goodReport.notServed.map((cnic, index) => (
                  <li key={`${index}-${cnic}`}>{cnic}</li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </main>
  );
}
